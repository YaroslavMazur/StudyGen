from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from uuid import UUID
from datetime import datetime
from ..models.test import Test, Question, TestAttempt, QuestionType
from ..schemas.test import TestCreate, QuestionCreate
from .langchain_service import langchain_service
import math


class TestService:
    """Service for managing tests and test attempts"""

    async def generate_test(self, db: Session, user_id: UUID, test_data: TestCreate) -> Test:
        """Generate a new test with questions"""

        # Calculate question counts based on percentages
        single_choice_count = math.floor(test_data.total_questions * test_data.single_choice_percent / 100)
        multiple_choice_count = math.floor(test_data.total_questions * test_data.multiple_choice_percent / 100)
        true_false_count = math.floor(test_data.total_questions * test_data.true_false_percent / 100)
        short_answer_count = math.floor(test_data.total_questions * test_data.short_answer_percent / 100)

        # Adjust for rounding errors
        total_calculated = single_choice_count + multiple_choice_count + true_false_count + short_answer_count
        if total_calculated < test_data.total_questions:
            # Add remaining questions to the first non-zero category
            diff = test_data.total_questions - total_calculated
            if single_choice_count > 0:
                single_choice_count += diff
            elif multiple_choice_count > 0:
                multiple_choice_count += diff
            elif true_false_count > 0:
                true_false_count += diff
            else:
                short_answer_count += diff

        # Generate test using LangChain
        generated = await langchain_service.generate_test(
            topic=test_data.topic,
            total_questions=test_data.total_questions,
            difficulty=test_data.difficulty,
            language=test_data.language,
            single_choice_count=single_choice_count,
            multiple_choice_count=multiple_choice_count,
            true_false_count=true_false_count,
            short_answer_count=short_answer_count,
            include_explanations=test_data.include_explanations,
        )

        # Create test record
        test = Test(
            user_id=user_id,
            title=generated.get("title", f"Test: {test_data.topic}"),
            topic=test_data.topic,
            total_questions=test_data.total_questions,
            difficulty=test_data.difficulty,
            language=test_data.language,
            single_choice_percent=test_data.single_choice_percent,
            multiple_choice_percent=test_data.multiple_choice_percent,
            true_false_percent=test_data.true_false_percent,
            short_answer_percent=test_data.short_answer_percent,
            include_explanations=1 if test_data.include_explanations else 0,
        )

        db.add(test)
        db.flush()  # Get test ID

        # Create questions
        for idx, q_data in enumerate(generated["questions"]):
            question = Question(
                test_id=test.id,
                question_text=q_data["question_text"],
                question_type=QuestionType(q_data["question_type"]),
                options=q_data.get("options"),
                correct_answer=q_data["correct_answer"],
                explanation=q_data.get("explanation"),
                points=q_data.get("points", 1),
                order=idx,
            )
            db.add(question)

        db.commit()
        db.refresh(test)

        return test

    def get_test(self, db: Session, test_id: UUID, user_id: UUID = None) -> Optional[Test]:
        """Get a specific test"""
        query = db.query(Test).filter(Test.id == test_id)
        if user_id:
            query = query.filter(Test.user_id == user_id)
        return query.first()

    def get_tests(self, db: Session, user_id: UUID, skip: int = 0, limit: int = 100) -> List[Test]:
        """Get all tests for a user"""
        return (
            db.query(Test)
            .filter(Test.user_id == user_id)
            .order_by(Test.created_at.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )

    def delete_test(self, db: Session, test_id: UUID, user_id: UUID) -> bool:
        """Delete a test"""
        test = self.get_test(db, test_id, user_id)
        if not test:
            return False

        db.delete(test)
        db.commit()
        return True

    def update_question(
        self, db: Session, question_id: UUID, user_id: UUID, question_data: Dict[str, Any]
    ) -> Optional[Question]:
        """Update a question"""
        question = db.query(Question).filter(Question.id == question_id).first()
        if not question:
            return None

        # Verify ownership
        test = self.get_test(db, question.test_id, user_id)
        if not test:
            return None

        for field, value in question_data.items():
            if hasattr(question, field):
                setattr(question, field, value)

        db.commit()
        db.refresh(question)
        return question

    def add_question(self, db: Session, test_id: UUID, user_id: UUID, question_data: QuestionCreate) -> Optional[Question]:
        """Add a new question to a test"""
        test = self.get_test(db, test_id, user_id)
        if not test:
            return None

        # Get max order
        max_order = db.query(Question).filter(Question.test_id == test_id).count()

        question = Question(
            test_id=test_id,
            question_text=question_data.question_text,
            question_type=question_data.question_type,
            options=question_data.options,
            correct_answer=question_data.correct_answer,
            explanation=question_data.explanation,
            points=question_data.points,
            order=max_order,
        )

        db.add(question)
        db.commit()
        db.refresh(question)

        return question

    def delete_question(self, db: Session, question_id: UUID, user_id: UUID) -> bool:
        """Delete a question"""
        question = db.query(Question).filter(Question.id == question_id).first()
        if not question:
            return False

        # Verify ownership
        test = self.get_test(db, question.test_id, user_id)
        if not test:
            return False

        db.delete(question)
        db.commit()
        return True

    def submit_test_attempt(
        self, db: Session, test_id: UUID, user_id: UUID, answers: Dict[str, Any]
    ) -> TestAttempt:
        """Submit and grade a test attempt"""

        test = self.get_test(db, test_id)
        if not test:
            raise ValueError("Test not found")

        # Grade the test
        total_points = 0.0
        earned_points = 0.0

        for question in test.questions:
            total_points += question.points
            user_answer = answers.get(str(question.id))

            if user_answer is not None:
                is_correct = self._check_answer(question, user_answer)
                if is_correct:
                    earned_points += question.points

        score = (earned_points / total_points * 100) if total_points > 0 else 0

        # Create attempt record
        attempt = TestAttempt(
            test_id=test_id,
            user_id=user_id,
            answers=answers,
            score=score,
            total_points=total_points,
            earned_points=earned_points,
            completed_at=datetime.utcnow(),
        )

        db.add(attempt)
        db.commit()
        db.refresh(attempt)

        return attempt

    def _check_answer(self, question: Question, user_answer: Any) -> bool:
        """Check if user's answer is correct"""

        if question.question_type == QuestionType.SINGLE_CHOICE:
            # Correct answer can be index or letter
            correct = question.correct_answer
            if isinstance(correct, int):
                return user_answer == correct
            return user_answer == correct

        elif question.question_type == QuestionType.MULTIPLE_CHOICE:
            # Correct answer is array of indices
            correct = question.correct_answer
            if isinstance(user_answer, list) and isinstance(correct, list):
                return sorted(user_answer) == sorted(correct)
            return False

        elif question.question_type == QuestionType.TRUE_FALSE:
            correct = question.correct_answer
            return user_answer == correct

        elif question.question_type == QuestionType.SHORT_ANSWER:
            # For short answer, we'll just store the answer
            # Manual grading would be needed for production
            # For now, we'll return False (requires manual grading)
            return False

        return False

    def get_test_results(self, db: Session, attempt_id: UUID, user_id: UUID) -> Optional[Dict[str, Any]]:
        """Get detailed results for a test attempt"""

        attempt = db.query(TestAttempt).filter(TestAttempt.id == attempt_id, TestAttempt.user_id == user_id).first()

        if not attempt:
            return None

        test = self.get_test(db, attempt.test_id)
        results = []

        for question in test.questions:
            user_answer = attempt.answers.get(str(question.id))
            is_correct = self._check_answer(question, user_answer)
            points_earned = question.points if is_correct else 0

            results.append(
                {
                    "question_id": str(question.id),
                    "question_text": question.question_text,
                    "user_answer": user_answer,
                    "correct_answer": question.correct_answer,
                    "is_correct": is_correct,
                    "explanation": question.explanation,
                    "points_earned": points_earned,
                    "points_possible": question.points,
                }
            )

        return {
            "attempt": attempt,
            "test": test,
            "details": results,
        }


test_service = TestService()
