from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional
from uuid import UUID
from ..models.material import DifficultyLevel, ContentLength, PresentationStyle


class MaterialCreate(BaseModel):
    topic: str = Field(..., min_length=3, max_length=500)
    difficulty_level: DifficultyLevel
    content_length: ContentLength
    presentation_style: PresentationStyle
    language: str = Field(..., pattern="^(en|uk)$")
    keywords: Optional[str] = None


class MaterialUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None


class MaterialResponse(BaseModel):
    id: UUID
    user_id: UUID
    title: str
    topic: str
    content: str
    difficulty_level: DifficultyLevel
    content_length: ContentLength
    presentation_style: PresentationStyle
    language: str
    keywords: Optional[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class MaterialListResponse(BaseModel):
    id: UUID
    title: str
    topic: str
    difficulty_level: DifficultyLevel
    language: str
    created_at: datetime

    class Config:
        from_attributes = True
