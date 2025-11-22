from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.database import init_db
from app.routers import images, edit, export
import os

app = FastAPI(title="PixelCraft Photo Editor API", version="1.0.0")

# Get frontend URL from environment variable
FRONTEND_URL = os.getenv("FRONTEND_URL", "")

# CORS configuration
# Allow all origins in development, specific origin in production
allowed_origins = ["*"] if not FRONTEND_URL else [
    FRONTEND_URL,
    "http://localhost:5501",
    "http://localhost:8080",
    "http://127.0.0.1:5501",
    "http://127.0.0.1:8080",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database
init_db()

# Create uploads directory if it doesn't exist
os.makedirs("uploads", exist_ok=True)

# Mount static files for uploads
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Include routers
app.include_router(images.router, prefix="/api/images", tags=["images"])
app.include_router(edit.router, prefix="/api/edit", tags=["edit"])
app.include_router(export.router, prefix="/api/export", tags=["export"])


@app.get("/")
def read_root():
    return {"message": "PixelCraft Photo Editor API", "version": "1.0.0"}


@app.get("/api/health")
def health_check():
    return {"status": "healthy"}

