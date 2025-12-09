from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.prompts import PromptTemplate
from langchain.output_parsers import PydanticOutputParser, StructuredOutputParser, ResponseSchema
from typing import Dict, Any, List
import json
from ..core.config import settings
from ..models.material import DifficultyLevel, ContentLength, PresentationStyle
from ..models.test import TestDifficulty


class LangChainService:
    """Service for LangChain-based LLM operations"""

    def __init__(self):
        self.llm = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash",
            google_api_key=settings.GEMINI_API_KEY,
            temperature=0.7,
            convert_system_message_to_human=True,
        )

    def _get_difficulty_description(self, level: DifficultyLevel) -> str:
        """Convert difficulty level to descriptive text"""
        descriptions = {
            DifficultyLevel.GRADE_5_7: "middle school students (grades 5-7), use simple language and basic concepts",
            DifficultyLevel.GRADE_8_11: "high school students (grades 8-11), use intermediate complexity",
            DifficultyLevel.UNDERGRADUATE: "undergraduate university students, use academic language and advanced concepts",
            DifficultyLevel.PROFESSIONAL: "professionals and experts, use technical terminology and complex concepts",
        }
        return descriptions.get(level, "general audience")

    def _get_length_description(self, length: ContentLength) -> str:
        """Convert content length to word count"""
        descriptions = {
            ContentLength.SHORT: "approximately 500 words",
            ContentLength.MEDIUM: "approximately 1500 words",
            ContentLength.DETAILED: "approximately 3000 words or more",
        }
        return descriptions.get(length, "medium length")

    def _get_style_description(self, style: PresentationStyle) -> str:
        """Convert presentation style to descriptive text"""
        descriptions = {
            PresentationStyle.ACADEMIC: "formal academic style with proper terminology and citations",
            PresentationStyle.POPULAR: "popular science style with real-life examples and accessible language",
            PresentationStyle.INTERACTIVE: "interactive style with questions for students and engaging elements",
        }
        return descriptions.get(style, "clear and informative")

    async def generate_educational_material(
        self,
        topic: str,
        difficulty_level: DifficultyLevel,
        content_length: ContentLength,
        presentation_style: PresentationStyle,
        language: str,
        keywords: List[str] = None,
    ) -> Dict[str, str]:
        """Generate educational material using LangChain"""

        # Build the prompt
        language_name = "English" if language == "en" else "Ukrainian"
        difficulty_desc = self._get_difficulty_description(difficulty_level)
        length_desc = self._get_length_description(content_length)
        style_desc = self._get_style_description(presentation_style)

        keywords_text = ""
        if keywords:
            keywords_text = f"\n- Required keywords to include: {', '.join(keywords)}"

        template = """You are an expert educational content creator. Generate comprehensive educational material on the following topic.

Topic: {topic}

Requirements:
- Target audience: {difficulty_desc}
- Content length: {length_desc}
- Presentation style: {style_desc}
- Language: {language_name}{keywords_text}

Structure the content with the following sections in Markdown format:

# [Title]

## Introduction
Explain why this topic is important and what students will learn.

## Main Content
Break down the topic into logical subsections with clear headings (###).
Include:
- Clear explanations of key concepts
- Real-world examples and applications
- Tables for structured data (use Markdown tables)
- Lists for enumerations (use - for bullet points)
- Code blocks if relevant (use ```language code```)
- Important notes in blockquotes (use >)

## Practical Exercises
Provide 3-5 exercises or questions for self-assessment.

## Conclusion
Summarize the key takeaways.

## Glossary
List and define key terms (use **bold** for terms).

## Recommended Resources
Suggest 3-5 resources for deeper study.

Generate the complete educational material now in {language_name}:"""

        prompt = PromptTemplate(
            input_variables=["topic", "difficulty_desc", "length_desc", "style_desc", "language_name", "keywords_text"],
            template=template,
        )

        chain = prompt | self.llm

        # Generate content
        result = await chain.ainvoke(
            {
                "topic": topic,
                "difficulty_desc": difficulty_desc,
                "length_desc": length_desc,
                "style_desc": style_desc,
                "language_name": language_name,
                "keywords_text": keywords_text,
            }
        )

        content = result.content

        # Extract title from content (first line starting with #)
        lines = content.split("\n")
        title = topic  # default
        for line in lines:
            if line.startswith("# "):
                title = line.replace("# ", "").strip()
                break

        return {"title": title, "content": content}

    async def generate_test(
        self,
        topic: str,
        total_questions: int,
        difficulty: TestDifficulty,
        language: str,
        single_choice_count: int,
        multiple_choice_count: int,
        true_false_count: int,
        short_answer_count: int,
        include_explanations: bool = True,
    ) -> Dict[str, Any]:
        """Generate test questions using LangChain"""

        language_name = "English" if language == "en" else "Ukrainian"

        template = """You are an expert test creator. Generate a comprehensive test on the following topic.

Topic: {topic}

Test Requirements:
- Total questions: {total_questions}
- Difficulty level: {difficulty}
- Language: {language_name}
- Include explanations: {include_explanations}

Question Distribution:
- Single choice questions: {single_choice_count}
- Multiple choice questions: {multiple_choice_count}
- True/False questions: {true_false_count}
- Short answer questions: {short_answer_count}

Generate the questions in the following JSON format:

{{
  "title": "Test title",
  "questions": [
    {{
      "question_text": "Question text here",
      "question_type": "single_choice|multiple_choice|true_false|short_answer",
      "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
      "correct_answer": "index or indices or text",
      "explanation": "Why this is the correct answer",
      "points": 1
    }}
  ]
}}

IMPORTANT FORMAT RULES:
1. For single_choice: provide 4 options, correct_answer is the index (0-3)
2. For multiple_choice: provide 5-6 options, correct_answer is array of indices [0, 2, 4]
3. For true_false: options are ["True", "False"], correct_answer is 0 or 1
4. For short_answer: no options, correct_answer is the sample answer text

Generate valid JSON only, no additional text. Create {total_questions} high-quality questions in {language_name}:"""

        prompt = PromptTemplate(
            input_variables=[
                "topic",
                "total_questions",
                "difficulty",
                "language_name",
                "include_explanations",
                "single_choice_count",
                "multiple_choice_count",
                "true_false_count",
                "short_answer_count",
            ],
            template=template,
        )

        chain = prompt | self.llm

        # Generate test
        result = await chain.ainvoke(
            {
                "topic": topic,
                "total_questions": total_questions,
                "difficulty": difficulty.value,
                "language_name": language_name,
                "include_explanations": str(include_explanations),
                "single_choice_count": single_choice_count,
                "multiple_choice_count": multiple_choice_count,
                "true_false_count": true_false_count,
                "short_answer_count": short_answer_count,
            }
        )

        content = result.content

        # Parse JSON response
        # Clean up potential markdown code blocks
        content = content.strip()
        if content.startswith("```json"):
            content = content[7:]
        if content.startswith("```"):
            content = content[3:]
        if content.endswith("```"):
            content = content[:-3]
        content = content.strip()

        try:
            test_data = json.loads(content)
            return test_data
        except json.JSONDecodeError as e:
            # If JSON parsing fails, raise an error
            raise ValueError(f"Failed to parse LLM response as JSON: {str(e)}")


# Global instance
langchain_service = LangChainService()
