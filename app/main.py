from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from .core.config import settings, UPLOAD_DIR, STATIC_DIR
from .core.database import Base, engine
from .api import (
    users_router,
    games_router,
    telemetry_router,
    reminiscence_router,
    analytics_router,
    story_weaver_router,
)

# Initialize Database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="AI-Powered Cognitive Gaming & Health Monitoring Platform for Elderly Care"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API Routers
app.include_router(users_router, prefix=settings.API_PREFIX)
app.include_router(games_router, prefix=settings.API_PREFIX)
app.include_router(telemetry_router, prefix=settings.API_PREFIX)
app.include_router(reminiscence_router, prefix=settings.API_PREFIX)
app.include_router(analytics_router, prefix=settings.API_PREFIX)
app.include_router(story_weaver_router, prefix=settings.API_PREFIX)

# Mount Static and Upload directories
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

# Mount Morning Routine Builder (Research Prototype)
ROUTINE_DIST_DIR = Path(__file__).resolve().parent.parent / "morning-routine-builder" / "dist"
if ROUTINE_DIST_DIR.exists():
    app.mount("/morning-routine", StaticFiles(directory=str(ROUTINE_DIST_DIR), html=True), name="morning-routine")

@app.get("/routine")
def serve_routine():
    index_path = ROUTINE_DIST_DIR / "index.html"
    if index_path.exists():
        return FileResponse(str(index_path))
    return {"message": "Morning Routine Builder dist not found. Please run npm run build."}

# Mount Neighbourhood Walk (Spatial Memory Prototype)
WALK_DIST_DIR = Path(__file__).resolve().parent.parent / "neighbourhood-walk" / "dist"
if WALK_DIST_DIR.exists():
    app.mount("/neighbourhood-walk", StaticFiles(directory=str(WALK_DIST_DIR), html=True), name="neighbourhood-walk")

@app.get("/walk")
def serve_walk():
    index_path = WALK_DIST_DIR / "index.html"
    if index_path.exists():
        return FileResponse(str(index_path))
    return {"message": "Neighbourhood Walk dist not found. Please run npm run build."}

# Mount The Missing Item (Source Memory Prototype)
MISSING_DIST_DIR = Path(__file__).resolve().parent.parent / "the-missing-item" / "dist"
if MISSING_DIST_DIR.exists():
    app.mount("/missing-item", StaticFiles(directory=str(MISSING_DIST_DIR), html=True), name="missing-item")

@app.get("/missing")
def serve_missing():
    index_path = MISSING_DIST_DIR / "index.html"
    if index_path.exists():
        return FileResponse(str(index_path))
    return {"message": "The Missing Item dist not found. Please run npm run build."}

# Mount Story Weaver (Narrative Memory Prototype)
STORY_DIST_DIR = Path(__file__).resolve().parent.parent / "story-weaver" / "dist"
if STORY_DIST_DIR.exists():
    app.mount("/story-weaver", StaticFiles(directory=str(STORY_DIST_DIR), html=True), name="story-weaver")

@app.get("/story")
def serve_story():
    index_path = STORY_DIST_DIR / "index.html"
    if index_path.exists():
        return FileResponse(str(index_path))
    return {"message": "Story Weaver dist not found. Please run npm run build."}

# Mount Cross The Road (Visuospatial Arcade Exercise)
CROSS_DIST_DIR = Path(__file__).resolve().parent.parent / "cross-the-road" / "dist"
if CROSS_DIST_DIR.exists():
    app.mount("/cross-the-road", StaticFiles(directory=str(CROSS_DIST_DIR), html=True), name="cross-the-road")

@app.get("/cross")
def serve_cross():
    index_path = CROSS_DIST_DIR / "index.html"
    if index_path.exists():
        return FileResponse(str(index_path))
    return {"message": "Cross The Road dist not found. Please run npm run build."}

# Mount Word Search (Attention & Visual Scanning Exercise)
WORD_DIST_DIR = Path(__file__).resolve().parent.parent / "word-search" / "dist"
if WORD_DIST_DIR.exists():
    app.mount("/word-search", StaticFiles(directory=str(WORD_DIST_DIR), html=True), name="word-search")

@app.get("/words")
def serve_word_search():
    index_path = WORD_DIST_DIR / "index.html"
    if index_path.exists():
        return FileResponse(str(index_path))
    return {"message": "Word Search dist not found. Please run npm run build."}

# Mount Symbol Race (Coordination & Response Inhibition Exercise)
RACE_DIST_DIR = Path(__file__).resolve().parent.parent / "symbol-race" / "dist"
if RACE_DIST_DIR.exists():
    app.mount("/symbol-race", StaticFiles(directory=str(RACE_DIST_DIR), html=True), name="symbol-race")

@app.get("/race")
def serve_symbol_race():
    index_path = RACE_DIST_DIR / "index.html"
    if index_path.exists():
        return FileResponse(str(index_path))
    return {"message": "Symbol Race dist not found. Please run npm run build."}

# Mount Moving Cells (Spatial Working Memory & Tracking)
CELLS_DIST_DIR = Path(__file__).resolve().parent.parent / "moving-cells" / "dist"
if CELLS_DIST_DIR.exists():
    app.mount("/moving-cells", StaticFiles(directory=str(CELLS_DIST_DIR), html=True), name="moving-cells")

@app.get("/cells")
def serve_moving_cells():
    index_path = CELLS_DIST_DIR / "index.html"
    if index_path.exists():
        return FileResponse(str(index_path))
    return {"message": "Moving Cells dist not found. Please run npm run build."}

@app.get("/health")
def health_check():
    return {"status": "ok", "project": settings.PROJECT_NAME, "version": settings.VERSION}

@app.get("/")
def serve_root():
    landing_file = STATIC_DIR / "landing.html"
    if landing_file.exists():
        return FileResponse(str(landing_file))
    index_file = STATIC_DIR / "index.html"
    if index_file.exists():
        return FileResponse(str(index_file))
    return {"message": "CognitiveAssist API is active. Static files loading..."}

@app.get("/landing")
def serve_landing():
    landing_file = STATIC_DIR / "landing.html"
    if landing_file.exists():
        return FileResponse(str(landing_file))
    return FileResponse(str(STATIC_DIR / "index.html"))

@app.get("/app")
def serve_app():
    index_file = STATIC_DIR / "index.html"
    if index_file.exists():
        return FileResponse(str(index_file))
    return {"message": "CognitiveAssist Platform is loading..."}

@app.get("/portal")
def serve_portal():
    return serve_app()

@app.get("/login")
def serve_login():
    login_file = STATIC_DIR / "login.html"
    if login_file.exists():
        return FileResponse(str(login_file))
    return FileResponse(str(STATIC_DIR / "index.html"))
