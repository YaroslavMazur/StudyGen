from pydantic import BaseModel, Field, field_validator
from datetime import datetime
from typing import Optional, List, Dict, Any
from uuid import UUID
from ..models.test import QuestionType, TestDifficulty


class TestCreate(BaseModel):
    topic: str = Field(..., min_length=3, max_length=500)
    total_questions: int = Field(..., ge=5, le=100)
    difficulty: TestDifficulty
    language: str = Field(..., pattern="^(en|uk)$")

    # Question distribution (percentages, must sum to 100)
    single_choice_percent: int = Field(default=0, ge=0, le=100)
    multiple_choice_percent: int = Field(default=0, ge=0, le=100)
    true_false_percent: int = Field(default=0, ge=0, le=100)
    short_answer_percent: int = Field(default=0, ge=0, le=100)

    include_explanations: bool = True

    @field_validator("single_choice_percent", "multiple_choice_percent", "true_false_percent", "short_answer_percent")
    @classmethod
    def check_percentages(cls, v, info):
        """Validate that percentages are valid"""
        if v < 0 or v > 100:
            raise ValueError("Percentage must be between 0 and 100")
        return v

    def model_post_init(self, __context):
        """Validate that percentages sum to 100"""
        total = (
            self.single_choice_percent
            + self.multiple_choice_percent
            + self.true_false_percent
            + self.short_answer_percent
        )
        if total != 100:
            raise ValueError(f"Question type percentages must sum to 100, got {total}")


class QuestionCreate(BaseModel):
    question_text: str
    question_type: QuestionType
    options: Optional[List[str]] = None
    correct_answer: Any
    explanation: Optional[str] = None
    points: int = 1


class QuestionUpdate(BaseModel):
    question_text: Optional[str] = None
    options: Optional[List[str]] = None
    correct_answer: Optional[Any] = None
    explanation: Optional[str] = None
    points: Optional[int] = None


class QuestionResponse(BaseModel):
    id: UUID
    test_id: UUID
    question_text: str
    question_type: QuestionType
    options: Optional[List[str]]
    correct_answer: Any
    explanation: Optional[str]
    points: int
    order: int

    class Config:
        from_attributes = True


class TestResponse(BaseModel):
    id: UUID
    user_id: UUID
    title: str
    topic: str
    total_questions: int
    difficulty: TestDifficulty
    language: str
    single_choice_percent: int
    multiple_choice_percent: int
    true_false_percent: int
    short_answer_percent: int
    include_explanations: bool
    created_at: datetime
    updated_at: datetime
    questions: List[QuestionResponse] = []

    class Config:
        from_attributes = True


class TestListResponse(BaseModel):
    id: UUID
    title: str
    topic: str
    total_questions: int
    difficulty: TestDifficulty
    language: str
    created_at: datetime

    class Config:
        from_attributes = True


class TestAttemptCreate(BaseModel):
    answers: Dict[str, Any]  # {question_id: user_answer}


class TestAttemptResponse(BaseModel):
    id: UUID
    test_id: UUID
    user_id: UUID
    answers: Dict[str, Any]
    score: Optional[float]
    total_points: Optional[float]
    earned_points: Optional[float]
    started_at: datetime
    completed_at: Optional[datetime]

    class Config:
        from_attributes = True


class TestResultDetail(BaseModel):
    question_id: UUID
    question_text: str
    user_answer: Any
    correct_answer: Any
    is_correct: bool
    explanation: Optional[str]
    points_earned: float
    points_possible: float
