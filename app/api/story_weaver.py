"""
Optional thin FastAPI proxy for Story Weaver narrative beat realisation.
Off by default in Story Weaver settings; the client always validates outputs
through its deterministic Critic Gate and falls back cleanly to templates.
"""
import json
from typing import List
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from ..core.config import settings

try:
    from google import genai
    GENAI_AVAILABLE = True
except ImportError:
    GENAI_AVAILABLE = False

router = APIRouter(prefix="/story-weaver", tags=["Story Weaver Proxy"])


class StoryFactInput(BaseModel):
    id: str
    type: str
    value: str


class StoryStyleInput(BaseModel):
    max_words: int = Field(default=30, ge=10, le=60)
    reading_grade: str = "<=6"
    tone: str = "warm"


class StoryRealiseRequest(BaseModel):
    beat_id: str
    facts: List[StoryFactInput]
    style: StoryStyleInput = StoryStyleInput()


class RealisedSentenceSchema(BaseModel):
    text: str = Field(description="Warm, gentle single-sentence story prose using only the provided facts.")
    fact_ids: List[str] = Field(description="Exact IDs of facts included in this sentence.")


class StoryRealiseResponseSchema(BaseModel):
    sentences: List[RealisedSentenceSchema] = Field(description="1 to 2 simple story sentences covering all facts.")


@router.post("/realise")
def realise_story_beat(payload: StoryRealiseRequest):
    """
    Turns structured anonymised beat facts into warm story sentences using Gemini.
    Returns 503 if unconfigured so the client falls back seamlessly to templates.
    """
    if not settings.GEMINI_API_KEY or not GENAI_AVAILABLE:
        raise HTTPException(status_code=503, detail="Optional LLM proxy unavailable; using templates.")

    try:
        client = genai.Client(api_key=settings.GEMINI_API_KEY)
        system_prompt = (
            "You are a gentle storytelling assistant writing short story beats for older adults. "
            "Use ONLY the exact fact values supplied in JSON. Do not invent names, places, objects, or numbers. "
            "Keep sentences warm, positive, Grade 6 reading level or lower, with no questions or links."
        )
        user_input = (
            f"Realise beat '{payload.beat_id}' in <= {payload.style.max_words} total words "
            f"covering every fact id and value verbatim:\n"
            f"{json.dumps([f.model_dump() for f in payload.facts])}"
        )
        interaction = client.interactions.create(
            model=settings.GEMINI_MODEL,
            system_instruction=system_prompt,
            input=user_input,
            response_format={
                "type": "text",
                "mime_type": "application/json",
                "schema": StoryRealiseResponseSchema.model_json_schema(),
            },
        )
        if not interaction.output_text:
            raise HTTPException(status_code=502, detail="Empty response from LLM.")
        validated = StoryRealiseResponseSchema.model_validate_json(interaction.output_text)
        return validated.model_dump()
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"LLM proxy fallback: {exc}") from exc
