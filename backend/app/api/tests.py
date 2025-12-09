from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from uuid import UUID
from ..core.database import get_db
from ..models.user import User
from ..schemas.test import (
    TestCreate,
    TestResponse,
    TestListResponse,
    QuestionCreate,
    QuestionResponse,
    TestAttemptCreate,
    TestAttemptResponse,
)
from ..services.test_service import test_service
from .deps import get_current_user

router = APIRouter(prefix="/api/tests", tags=["tests"])


@router.post("/generate", response_model=TestResponse, status_code=status.HTTP_201_CREATED)
async def generate_test(
    test_data: TestCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Generate a new test with questions"""
    try:
        test = await test_service.generate_test(db, current_user.id, test_data)
        return test
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate test: {str(e)}",
        )


@router.get("/list", response_model=List[TestListResponse])
def get_tests(
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get all tests for current user"""
    tests = test_service.get_tests(db, current_user.id, skip, limit)
    return tests


@router.get("/{test_id}", response_model=TestResponse)
def get_test(
    test_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get a specific test with all questions"""
    test = test_service.get_test(db, test_id, current_user.id)
    if not test:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Test not found",
        )
    return test


@router.delete("/{test_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_test(
    test_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a test"""
    success = test_service.delete_test(db, test_id, current_user.id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Test not found",
        )
    return None


@router.post("/{test_id}/questions", response_model=QuestionResponse, status_code=status.HTTP_201_CREATED)
def add_question(
    test_id: UUID,
    question_data: QuestionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Add a new question to a test"""
    question = test_service.add_question(db, test_id, current_user.id, question_data)
    if not question:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Test not found",
        )
    return question


@router.put("/questions/{question_id}", response_model=QuestionResponse)
def update_question(
    question_id: UUID,
    question_data: Dict[str, Any],
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update a question"""
    question = test_service.update_question(db, question_id, current_user.id, question_data)
    if not question:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question not found",
        )
    return question


@router.delete("/questions/{question_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_question(
    question_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a question"""
    success = test_service.delete_question(db, question_id, current_user.id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question not found",
        )
    return None


@router.post("/{test_id}/submit", response_model=TestAttemptResponse)
def submit_test(
    test_id: UUID,
    attempt_data: TestAttemptCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Submit a test attempt and get graded results"""
    try:
        attempt = test_service.submit_test_attempt(db, test_id, current_user.id, attempt_data.answers)
        return attempt
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e),
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to submit test: {str(e)}",
        )


@router.get("/attempts/{attempt_id}/results")
def get_test_results(
    attempt_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get detailed results for a test attempt"""
    results = test_service.get_test_results(db, attempt_id, current_user.id)
    if not results:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Test attempt not found",
        )
    return results
