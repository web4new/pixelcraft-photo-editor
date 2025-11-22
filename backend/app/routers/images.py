from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db, Image
from app.models import ImageResponse
from datetime import datetime
import os
from typing import List

router = APIRouter()

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB


@router.post("/upload", response_model=ImageResponse)
async def upload_image(
    file: UploadFile = File(...),
    aspect_ratio: str = "custom",
    db: Session = Depends(get_db)
):
    """Upload an image file"""
    # Validate file type
    if not file.content_type or not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    # Read file
    contents = await file.read()
    
    # Validate file size
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File size exceeds 10MB limit")
    
    # Save to database
    db_image = Image(
        filename=file.filename or "untitled",
        original_data=contents,
        edited_data=contents,
        aspect_ratio=aspect_ratio,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow()
    )
    
    db.add(db_image)
    db.commit()
    db.refresh(db_image)
    
    return ImageResponse(
        id=db_image.id,
        filename=db_image.filename,
        aspect_ratio=db_image.aspect_ratio,
        created_at=db_image.created_at,
        updated_at=db_image.updated_at
    )


# IMPORTANT: /recent must be defined BEFORE /{image_id} to avoid route conflicts
@router.get("/recent", response_model=List[ImageResponse])
async def get_recent_images(
    limit: int = Query(10, ge=1, le=100, description="Maximum number of recent images to return"),
    db: Session = Depends(get_db)
):
    """Get recent images"""
    try:
        images = db.query(Image).order_by(Image.updated_at.desc()).limit(limit).all()
        return [
            ImageResponse(
                id=img.id,
                filename=img.filename,
                aspect_ratio=img.aspect_ratio,
                created_at=img.created_at,
                updated_at=img.updated_at
            )
            for img in images
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching recent images: {str(e)}")


@router.get("/{image_id}")
async def get_image(image_id: int, db: Session = Depends(get_db)):
    """Get image by ID"""
    db_image = db.query(Image).filter(Image.id == image_id).first()
    if not db_image:
        raise HTTPException(status_code=404, detail="Image not found")
    
    from fastapi.responses import Response
    return Response(
        content=db_image.edited_data or db_image.original_data,
        media_type="image/png"
    )


@router.get("/{image_id}/original")
async def get_original_image(image_id: int, db: Session = Depends(get_db)):
    """Get original image by ID"""
    db_image = db.query(Image).filter(Image.id == image_id).first()
    if not db_image:
        raise HTTPException(status_code=404, detail="Image not found")
    
    from fastapi.responses import Response
    return Response(
        content=db_image.original_data,
        media_type="image/png"
    )


@router.put("/{image_id}")
async def update_image(
    image_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """Update edited image"""
    db_image = db.query(Image).filter(Image.id == image_id).first()
    if not db_image:
        raise HTTPException(status_code=404, detail="Image not found")
    
    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File size exceeds 10MB limit")
    
    db_image.edited_data = contents
    db_image.updated_at = datetime.utcnow()
    db.commit()
    
    return {"message": "Image updated successfully"}

