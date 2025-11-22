from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from sqlalchemy.orm import Session
from app.database import get_db, Image
from app.models import ExportRequest
import io
from PIL import Image as PILImage

router = APIRouter()


@router.post("/")
async def export_image(
    request: ExportRequest,
    db: Session = Depends(get_db)
):
    """Export image in specified format and quality"""
    db_image = db.query(Image).filter(Image.id == request.image_id).first()
    if not db_image:
        raise HTTPException(status_code=404, detail="Image not found")
    
    image_data = db_image.edited_data or db_image.original_data
    img = PILImage.open(io.BytesIO(image_data))
    
    # Convert to RGB if needed for JPG
    if request.format.lower() == "jpg" or request.format.lower() == "jpeg":
        if img.mode in ("RGBA", "LA", "P"):
            background = PILImage.new("RGB", img.size, (255, 255, 255))
            if img.mode == "P":
                img = img.convert("RGBA")
            background.paste(img, mask=img.split()[-1] if img.mode == "RGBA" else None)
            img = background
        elif img.mode != "RGB":
            img = img.convert("RGB")
    
    # Save to bytes
    output = io.BytesIO()
    save_kwargs = {}
    
    if request.format.lower() == "jpg" or request.format.lower() == "jpeg":
        save_kwargs["format"] = "JPEG"
        save_kwargs["quality"] = request.quality
        save_kwargs["optimize"] = True
    else:
        save_kwargs["format"] = "PNG"
        save_kwargs["optimize"] = True
    
    # Preserve metadata if requested
    if request.keep_metadata and hasattr(img, "info"):
        save_kwargs["exif"] = img.info.get("exif")
    
    img.save(output, **save_kwargs)
    output.seek(0)
    
    # Determine media type
    media_type = "image/jpeg" if request.format.lower() in ("jpg", "jpeg") else "image/png"
    
    return Response(
        content=output.getvalue(),
        media_type=media_type,
        headers={
            "Content-Disposition": f'attachment; filename="{db_image.filename}.{request.format.lower()}"'
        }
    )

