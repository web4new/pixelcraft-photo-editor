from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ImageUpload(BaseModel):
    aspect_ratio: str = "custom"


class ImageResponse(BaseModel):
    id: int
    filename: str
    aspect_ratio: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ImageEditRequest(BaseModel):
    image_id: int
    operation: str
    parameters: dict


class ExportRequest(BaseModel):
    image_id: int
    format: str  # "png" or "jpg"
    quality: int = 80  # 1-100 for JPG
    keep_metadata: bool = True

