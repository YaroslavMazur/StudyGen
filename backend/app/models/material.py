from sqlalchemy import Column, String, Text, DateTime, ForeignKey, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
import enum
from ..core.database import Base


class DifficultyLevel(str, enum.Enum):
    GRADE_5_7 = "grade_5_7"
    GRADE_8_11 = "grade_8_11"
    UNDERGRADUATE = "undergraduate"
    PROFESSIONAL = "professional"


class ContentLength(str, enum.Enum):
    SHORT = "short"  # ~500 words
    MEDIUM = "medium"  # ~1500 words
    DETAILED = "detailed"  # ~3000+ words


class PresentationStyle(str, enum.Enum):
    ACADEMIC = "academic"
    POPULAR = "popular"
    INTERACTIVE = "interactive"


class Material(Base):
    __tablename__ = "materials"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)

    # Content fields
    title = Column(String, nullable=False)
    topic = Column(String, nullable=False)
    content = Column(Text, nullable=False)  # Markdown formatted

    # Generation parameters
    difficulty_level = Column(Enum(DifficultyLevel), nullable=False)
    content_length = Column(Enum(ContentLength), nullable=False)
    presentation_style = Column(Enum(PresentationStyle), nullable=False)
    language = Column(String, nullable=False)  # "en" or "uk"
    keywords = Column(String)  # Comma-separated

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="materials")
