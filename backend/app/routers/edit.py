from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db, Image
from app.models import ImageEditRequest
from app.services import image_processor, advanced_edit, ai_services
from datetime import datetime
import os

router = APIRouter()


@router.post("/adjust")
async def adjust_image(
    request: ImageEditRequest,
    db: Session = Depends(get_db)
):
    """Apply adjustments to image"""
    db_image = db.query(Image).filter(Image.id == request.image_id).first()
    if not db_image:
        raise HTTPException(status_code=404, detail="Image not found")
    
    image_data = db_image.edited_data or db_image.original_data
    params = request.parameters
    
    try:
        if request.operation == "brightness":
            result = image_processor.apply_brightness(image_data, params.get("value", 0))
        elif request.operation == "contrast":
            result = image_processor.apply_contrast(image_data, params.get("value", 0))
        elif request.operation == "saturation":
            result = image_processor.apply_saturation(image_data, params.get("value", 0))
        elif request.operation == "sharpness":
            result = image_processor.apply_sharpness(image_data, params.get("value", 0))
        elif request.operation == "exposure":
            result = image_processor.apply_exposure(image_data, params.get("value", 0.0))
        elif request.operation == "highlights_shadows":
            result = image_processor.apply_highlights_shadows(
                image_data,
                params.get("highlights", 0),
                params.get("shadows", 0)
            )
        elif request.operation == "temperature":
            result = image_processor.apply_temperature(image_data, params.get("value", 0))
        elif request.operation == "tint":
            result = image_processor.apply_tint(image_data, params.get("value", 0))
        elif request.operation == "blur":
            # Blur as adjustment: value is 0-100, convert to radius
            blur_value = params.get("value", 0)
            radius = max(1, int(blur_value / 20))  # Convert 0-100 to 1-5px radius
            result = image_processor.apply_blur(image_data, radius)
        else:
            raise HTTPException(status_code=400, detail="Invalid adjustment operation")
        
        # Update database
        db_image.edited_data = result
        db_image.updated_at = datetime.utcnow()
        db.commit()
        
        return {"message": "Adjustment applied successfully", "image_id": request.image_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/filter")
async def apply_filter(
    request: ImageEditRequest,
    db: Session = Depends(get_db)
):
    """Apply filter to image"""
    db_image = db.query(Image).filter(Image.id == request.image_id).first()
    if not db_image:
        raise HTTPException(status_code=404, detail="Image not found")
    
    image_data = db_image.edited_data or db_image.original_data
    params = request.parameters
    
    try:
        if request.operation == "blur":
            radius = params.get("radius", 5)
            result = image_processor.apply_blur(image_data, radius)
        elif request.operation == "motion_blur":
            result = advanced_edit.apply_motion_blur(
                image_data,
                params.get("size", 15),
                params.get("angle", 0)
            )
        elif request.operation == "radial_blur":
            result = advanced_edit.apply_radial_blur(
                image_data,
                params.get("strength", 10)
            )
        elif request.operation == "black_white":
            result = image_processor.apply_black_white(image_data)
        elif request.operation == "sepia":
            result = image_processor.apply_sepia(image_data)
        elif request.operation == "vintage":
            result = image_processor.apply_vintage(image_data)
        elif request.operation == "unsharp_mask":
            result = advanced_edit.apply_unsharp_mask(
                image_data,
                params.get("radius", 1),
                params.get("amount", 1.0)
            )
        elif request.operation == "noise_reduction":
            result = advanced_edit.reduce_noise(image_data)
        else:
            raise HTTPException(status_code=400, detail="Invalid filter operation")
        
        # Update database
        db_image.edited_data = result
        db_image.updated_at = datetime.utcnow()
        db.commit()
        
        return {"message": "Filter applied successfully", "image_id": request.image_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/transform")
async def transform_image(
    request: ImageEditRequest,
    db: Session = Depends(get_db)
):
    """Transform image (rotate, flip, crop)"""
    db_image = db.query(Image).filter(Image.id == request.image_id).first()
    if not db_image:
        raise HTTPException(status_code=404, detail="Image not found")
    
    image_data = db_image.edited_data or db_image.original_data
    params = request.parameters
    
    try:
        if request.operation == "rotate":
            angle = params.get("angle", 0)
            result = image_processor.rotate_image(image_data, angle)
        elif request.operation == "flip":
            direction = params.get("direction", "horizontal")
            result = image_processor.flip_image(image_data, direction)
        elif request.operation == "crop":
            result = image_processor.crop_image(
                image_data,
                params.get("x", 0),
                params.get("y", 0),
                params.get("width", 100),
                params.get("height", 100)
            )
        elif request.operation == "resize":
            result = image_processor.resize_image(
                image_data,
                params.get("width", 800),
                params.get("height", 600),
                params.get("maintain_aspect", True)
            )
        else:
            raise HTTPException(status_code=400, detail="Invalid transform operation")
        
        # Update database
        db_image.edited_data = result
        db_image.updated_at = datetime.utcnow()
        db.commit()
        
        return {"message": "Transform applied successfully", "image_id": request.image_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/remove-background")
async def remove_background(
    request: ImageEditRequest,
    db: Session = Depends(get_db)
):
    """Remove background from image"""
    db_image = db.query(Image).filter(Image.id == request.image_id).first()
    if not db_image:
        raise HTTPException(status_code=404, detail="Image not found")
    
    image_data = db_image.edited_data or db_image.original_data
    
    try:
        # Try API first if key is available
        api_key = os.getenv("REMOVE_BG_API_KEY")
        result = ai_services.remove_background_api(image_data, api_key)
        
        # Fallback to OpenCV
        if result is None:
            result = advanced_edit.remove_background(image_data)
        
        # Update database
        db_image.edited_data = result
        db_image.updated_at = datetime.utcnow()
        db.commit()
        
        return {"message": "Background removed successfully", "image_id": request.image_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/remove-object")
async def remove_object(
    request: ImageEditRequest,
    db: Session = Depends(get_db)
):
    """Remove object from image"""
    db_image = db.query(Image).filter(Image.id == request.image_id).first()
    if not db_image:
        raise HTTPException(status_code=404, detail="Image not found")
    
    image_data = db_image.edited_data or db_image.original_data
    params = request.parameters
    
    try:
        result = advanced_edit.remove_object(
            image_data,
            params.get("x", 0),
            params.get("y", 0),
            params.get("width", 100),
            params.get("height", 100)
        )
        
        # Update database
        db_image.edited_data = result
        db_image.updated_at = datetime.utcnow()
        db.commit()
        
        return {"message": "Object removed successfully", "image_id": request.image_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/auto-enhance")
async def auto_enhance(
    request: ImageEditRequest,
    db: Session = Depends(get_db)
):
    """Auto enhance image"""
    db_image = db.query(Image).filter(Image.id == request.image_id).first()
    if not db_image:
        raise HTTPException(status_code=404, detail="Image not found")
    
    image_data = db_image.edited_data or db_image.original_data
    
    try:
        result = image_processor.auto_enhance(image_data)
        
        # Update database
        db_image.edited_data = result
        db_image.updated_at = datetime.utcnow()
        db.commit()
        
        return {"message": "Auto enhance applied successfully", "image_id": request.image_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/text")
async def add_text(
    request: ImageEditRequest,
    db: Session = Depends(get_db)
):
    """Add text overlay to image"""
    db_image = db.query(Image).filter(Image.id == request.image_id).first()
    if not db_image:
        raise HTTPException(status_code=404, detail="Image not found")
    
    image_data = db_image.edited_data or db_image.original_data
    params = request.parameters
    
    try:
        import io
        from PIL import Image, ImageDraw, ImageFont
        
        img = Image.open(io.BytesIO(image_data))
        draw = ImageDraw.Draw(img)
        
        # Get text parameters
        text = params.get("text", "")
        x = params.get("x", 10)
        y = params.get("y", 10)
        color = tuple(params.get("color", [0, 0, 0]))
        size = params.get("size", 20)
        
        # Try to load font, fallback to default
        try:
            font = ImageFont.truetype("arial.ttf", size)
        except:
            font = ImageFont.load_default()
        
        draw.text((x, y), text, fill=color, font=font)
        
        output = io.BytesIO()
        img.save(output, format=img.format or 'PNG')
        result = output.getvalue()
        
        # Update database
        db_image.edited_data = result
        db_image.updated_at = datetime.utcnow()
        db.commit()
        
        return {"message": "Text added successfully", "image_id": request.image_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

