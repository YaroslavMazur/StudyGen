from sqlalchemy import Column, String, Text, Integer, DateTime, ForeignKey, Enum, Float
from sqlalchemy.dialects.postgresql import UUID, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
import enum
from ..core.database import Base


class QuestionType(str, enum.Enum):
    SINGLE_CHOICE = "single_choice"
    MULTIPLE_CHOICE = "multiple_choice"
    TRUE_FALSE = "true_false"
    SHORT_ANSWER = "short_answer"
    MATCHING = "matching"


class TestDifficulty(str, enum.Enum):
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"
    MIXED = "mixed"


class Test(Base):
    __tablename__ = "tests"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)

    title = Column(String, nullable=False)
    topic = Column(String, nullable=False)
    total_questions = Column(Integer, nullable=False)
    difficulty = Column(Enum(TestDifficulty), nullable=False)
    language = Column(String, nullable=False)

    # Question distribution (percentages)
    single_choice_percent = Column(Integer, default=0)
    multiple_choice_percent = Column(Integer, default=0)
    true_false_percent = Column(Integer, default=0)
    short_answer_percent = Column(Integer, default=0)

    include_explanations = Column(Integer, default=1)  # Boolean as int

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="tests")
    questions = relationship("Question", back_populates="test", cascade="all, delete-orphan")
    test_attempts = relationship("TestAttempt", back_populates="test", cascade="all, delete-orphan")


class Question(Base):
    __tablename__ = "questions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    test_id = Column(UUID(as_uuid=True), ForeignKey("tests.id"), nullable=False)

    question_text = Column(Text, nullable=False)
    question_type = Column(Enum(QuestionType), nullable=False)

    # JSON structure depends on question_type
    # For single_choice: ["Option A", "Option B", "Option C", "Option D"]
    # For multiple_choice: ["Option 1", "Option 2", "Option 3", "Option 4", "Option 5"]
    # For true_false: ["True", "False"]
    # For matching: [["Item 1", "Item 2"], ["Match A", "Match B"]]
    options = Column(JSON)

    # For single_choice: "A" or 0 (index)
    # For multiple_choice: ["A", "C"] or [0, 2] (indices)
    # For true_false: "True" or "False"
    # For short_answer: "Sample answer"
    # For matching: {"0": "1", "1": "0"} (mapping)
    correct_answer = Column(JSON, nullable=False)

    explanation = Column(Text)
    points = Column(Integer, default=1)
    order = Column(Integer, default=0)  # Order in test

    # Relationships
    test = relationship("Test", back_populates="questions")


class TestAttempt(Base):
    __tablename__ = "test_attempts"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    test_id = Column(UUID(as_uuid=True), ForeignKey("tests.id"), nullable=False)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)

    # User's answers: {question_id: answer}
    answers = Column(JSON, nullable=False)

    # Grading results
    score = Column(Float)  # Percentage or points
    total_points = Column(Float)
    earned_points = Column(Float)

    started_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    completed_at = Column(DateTime)

    # Relationships
    test = relationship("Test", back_populates="test_attempts")
    user = relationship("User", back_populates="test_attempts")
