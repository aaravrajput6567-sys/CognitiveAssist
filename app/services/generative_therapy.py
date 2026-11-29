"""
Generative Memory Therapy Service
Powered by Generative AI & Multimodal RAG (Retrieval-Augmented Generation).
Parses uploaded family photos and caregiver backstory to automatically generate
personalized reminiscence trivia questions.
"""
import json
import base64
from pathlib import Path
from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field
from ..core.config import settings

# Attempt import of Google GenAI SDK
try:
    from google import genai
    GENAI_AVAILABLE = True
except ImportError:
    GENAI_AVAILABLE = False

_SUPPORTED_IMAGE_MIME_TYPES: Dict[str, str] = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".heic": "image/heic",
    ".heif": "image/heif",
    ".gif": "image/gif",
    ".bmp": "image/bmp",
    ".tiff": "image/tiff",
    ".tif": "image/tiff",
}


class ReminiscenceQuestion(BaseModel):
    question_text: str = Field(description="Warm, accessible multiple-choice question about the photo memory.")
    options: List[str] = Field(description="Four answer choices: one correct answer and three gentle, plausible alternatives.")
    correct_index: int = Field(description="Zero-based index (0 to 3) of the correct choice in options.")
    hint: str = Field(description="Reassuring gentle hint pointing toward the happy memory.")
    warm_explanation: str = Field(description="Uplifting, affectionate reinforcement celebrating the memory.")


class ReminiscenceQuizPayload(BaseModel):
    questions: List[ReminiscenceQuestion] = Field(description="2 to 3 personalized reminiscence therapy questions.")


class GenerativeReminiscenceTherapy:
    """
    Multimodal Question Generation for elderly reminiscence therapy.
    """

    SYSTEM_PROMPT = """
You are an empathetic, clinical neuropsychology AI assistant specializing in reminiscence therapy for elderly individuals with Mild Cognitive Impairment (MCI) or early Alzheimer's.
Your goal is to generate warm, emotionally uplifting, accessible multiple-choice questions from a personal family photograph and caregiver context.

Guidelines:
1. Focus on positive emotional anchors (family members, cherished vacation spots, celebrations, milestones, pets).
2. Never make questions frustrating, clinical, or overly tricky.
3. Provide exactly 4 choices where 1 is clearly correct based on the photo and backstory, and the other 3 are plausible, gentle alternatives.
4. Set correct_index to the 0-based index (0-3) of the correct choice.
5. Include a reassuring hint and a warm_explanation that reinforces the happy memory.
"""

    @classmethod
    def _read_image_base64(cls, image_path: Path) -> Optional[str]:
        """Reads image file and returns base64 encoded string."""
        if not image_path.exists():
            return None
        with open(image_path, "rb") as img_file:
            return base64.b64encode(img_file.read()).decode("utf-8")

    @classmethod
    def generate_questions_for_memory(
        cls,
        image_path: Path,
        title: str,
        year: str,
        location: str,
        people: str,
        context_notes: str,
        api_key: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """
        Generates personalized trivia questions using Gemini Multimodal AI
        via the Interactions API with structured output, falling back to
        template generation if offline or key is unset.
        """
        active_key = api_key or settings.GEMINI_API_KEY

        # 1. Attempt Live Gemini API generation if key is provided
        if active_key and GENAI_AVAILABLE:
            try:
                client = genai.Client(api_key=active_key)

                prompt_content = (
                    f"Photo Title: {title}\n"
                    f"Approximate Year: {year}\n"
                    f"Location / Setting: {location}\n"
                    f"People in Photo: {people}\n"
                    f"Caregiver Backstory: {context_notes}\n\n"
                    "Generate 2 to 3 personalized reminiscence therapy questions based on this photo and backstory."
                )

                input_items: List[Dict[str, Any]] = [
                    {"type": "text", "text": prompt_content},
                ]

                mime_type = _SUPPORTED_IMAGE_MIME_TYPES.get(image_path.suffix.lower())
                if mime_type:
                    image_b64 = cls._read_image_base64(image_path)
                    if image_b64:
                        input_items.append({
                            "type": "image",
                            "data": image_b64,
                            "mime_type": mime_type,
                        })

                interaction = client.interactions.create(
                    model=settings.GEMINI_MODEL,
                    system_instruction=cls.SYSTEM_PROMPT,
                    input=input_items,
                    response_format={
                        "type": "text",
                        "mime_type": "application/json",
                        "schema": ReminiscenceQuizPayload.model_json_schema(),
                    },
                )

                if interaction.output_text:
                    parsed = ReminiscenceQuizPayload.model_validate_json(interaction.output_text)
                    valid_questions = [
                        q.model_dump()
                        for q in parsed.questions
                        if len(q.options) >= 2 and 0 <= q.correct_index < len(q.options)
                    ]
                    if valid_questions:
                        return valid_questions
            except Exception as e:
                print(f"[GenerativeTherapy] Gemini API call exception, falling back to local heuristic: {e}")

        # 2. Intelligent Heuristic / Template RAG Fallback
        return cls._generate_heuristic_questions(title, year, location, people, context_notes)

    @classmethod
    def _generate_heuristic_questions(
        cls,
        title: str,
        year: str,
        location: str,
        people: str,
        context_notes: str
    ) -> List[Dict[str, Any]]:
        """
        Provides high quality, contextual questions even when offline or without API key.
        """
        questions = []
        people_list = [p.strip() for p in people.split(",") if p.strip()]
        
        # Question 1: Location / Setting Recall
        if location and location.lower() != "unknown":
            loc_options = [
                location,
                "The Old Mountain Lakehouse",
                "Grandma's Downtown Garden",
                "The Seaside Boardwalk"
            ]
            # Ensure unique options
            loc_options = list(dict.fromkeys(loc_options))
            questions.append({
                "question_text": f"Do you remember where this special memory of '{title}' took place?",
                "options": loc_options[:4],
                "correct_index": 0,
                "hint": f"It was a scenic place known for {location}.",
                "warm_explanation": f"Yes, indeed! This cherished moment was spent in {location}."
            })

        # Question 2: People / Relatives Recall
        if people_list:
            primary_person = people_list[0]
            person_options = [
                primary_person,
                "Your college neighbor Suresh",
                "Cousin Rekha from Jaipur",
                "Doctor Kulkarni"
            ]
            questions.append({
                "question_text": f"Who is by your side sharing this smile in '{title}'?",
                "options": person_options,
                "correct_index": 0,
                "hint": f"It's someone very dear to your heart: {primary_person}.",
                "warm_explanation": f"Wonderful! {primary_person} always loved celebrating these family moments with you."
            })

        # Question 3: Time Period / Event Recall
        if year and year.lower() != "unknown":
            try:
                base_year = int("".join(filter(str.isdigit, year))[:4])
                year_options = [
                    f"Around {base_year}",
                    f"In the summer of {base_year - 7}",
                    f"Back in {base_year + 9}",
                    f"Winter of {base_year - 15}"
                ]
            except Exception:
                year_options = [
                    f"Around {year}",
                    "During early elementary school days",
                    "Just after college graduation",
                    "On our 50th wedding anniversary"
                ]

            questions.append({
                "question_text": f"Around what era or time in life was this picture taken?",
                "options": year_options,
                "correct_index": 0,
                "hint": f"Notice the styles and fashion from around {year}.",
                "warm_explanation": f"Spot on! It was around {year}, such a memorable chapter of life."
            })

        # Fallback if fields were sparse
        if not questions:
            questions.append({
                "question_text": f"Looking closely at this photo titled '{title}', what feelings or event does it bring back?",
                "options": [
                    "A joyful family celebration full of laughter",
                    "A quiet weekend spent reading in the study",
                    "A busy day commuting to the old office",
                    "A rainy afternoon sorting old stamps"
                ],
                "correct_index": 0,
                "hint": "Look at the cheerful expressions in the picture.",
                "warm_explanation": f"Exactly! This was a joyful family occasion: {context_notes or 'a wonderful gathering'}."
            })

        return questions
