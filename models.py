"""
Custom domain classes for Quiz Factory (Group 3).
Contains Question, Quiz, CheatingDetector, and QuizAnalytics classes.
"""

from dataclasses import dataclass, field
from typing import Dict, List, Optional, Tuple


VALID_OPTIONS = ("A", "B", "C", "D")
VALID_CATEGORIES = (
    "Python & Backend",
    "Databases & SQL",
    "Web & Networks",
    "Algorithms & CS",
    "Cybersecurity & AI",
    "General",
)


class ValidationError(ValueError):
    """Raised when user input fails validation rules."""

    def __init__(self, message_ru: str, message_en: str):
        super().__init__(message_en)
        self.message_ru = message_ru
        self.message_en = message_en

    def get_message(self, lang: str = "ru") -> str:
        return self.message_en if lang == "en" else self.message_ru


@dataclass
class Question:
    """Represents a single multiple-choice question belonging to a Quiz."""

    question_text: str
    options: Dict[str, str]
    correct_option: str
    id: Optional[int] = None
    quiz_id: Optional[int] = None
    position: int = 1

    def validate(self, index: int = 1) -> None:
        """Validate question text, 4 answer options, and correct option key."""
        clean_text = (self.question_text or "").strip()
        if len(clean_text) < 5:
            raise ValidationError(
                f"Вопрос №{index}: текст вопроса должен содержать минимум 5 символов.",
                f"Question #{index}: question text must be at least 5 characters long.",
            )
        self.question_text = clean_text

        cleaned_options: Dict[str, str] = {}
        for key in VALID_OPTIONS:
            val = (self.options.get(key) or "").strip()
            if not val:
                raise ValidationError(
                    f"Вопрос №{index}: вариант ответа {key} не может быть пустым.",
                    f"Question #{index}: answer option {key} cannot be empty.",
                )
            cleaned_options[key] = val

        unique_values = {v.lower() for v in cleaned_options.values()}
        if len(unique_values) < 2:
            raise ValidationError(
                f"Вопрос №{index}: варианты ответов должны отличаться друг от друга.",
                f"Question #{index}: answer options must be distinct.",
            )

        self.options = cleaned_options
        normalized_correct = (self.correct_option or "").strip().upper()
        if normalized_correct not in VALID_OPTIONS:
            raise ValidationError(
                f"Вопрос №{index}: выберите правильный вариант ответа (A, B, C или D).",
                f"Question #{index}: select a valid correct option (A, B, C, or D).",
            )
        self.correct_option = normalized_correct

    def check_answer(self, selected_option: str) -> bool:
        """Return True if selected_option matches the correct option."""
        if not selected_option:
            return False
        return selected_option.strip().upper() == self.correct_option


@dataclass
class Quiz:
    """Represents a complete multiple-choice quiz created by a teacher."""

    title: str
    category: str
    description: str
    author: str
    questions: List[Question] = field(default_factory=list)
    id: Optional[int] = None
    created_at: Optional[str] = None

    def validate(self) -> None:
        """Validate quiz metadata and all nested Question objects."""
        self.title = (self.title or "").strip()
        self.category = (self.category or "").strip() or "General"
        self.description = (self.description or "").strip()
        self.author = (self.author or "").strip()

        if len(self.title) < 3:
            raise ValidationError(
                "Название квиза должно содержать минимум 3 символа.",
                "Quiz title must be at least 3 characters long.",
            )
        if len(self.title) > 120:
            raise ValidationError(
                "Название квиза слишком длинное (максимум 120 символов).",
                "Quiz title is too long (maximum 120 characters).",
            )
        if len(self.author) < 2:
            raise ValidationError(
                "Укажите имя преподавателя / автора (минимум 2 символа).",
                "Please enter the teacher / author name (at least 2 characters).",
            )
        if not self.description:
            self.description = (
                "Проверочный тест с автоматическим подсчётом баллов и контролем честности."
            )
        if not self.questions:
            raise ValidationError(
                "Добавьте хотя бы один вопрос в квиз.",
                "Please add at least one question to the quiz.",
            )

        for idx, question in enumerate(self.questions, start=1):
            question.position = idx
            question.validate(index=idx)

    def evaluate_attempt(
        self, student_name: str, submitted_answers: Dict[int, str]
    ) -> Tuple[str, int, int, float, List[Dict]]:
        """
        Validate student attempt, grade every question, and return:
        (clean_student_name, score, total, percentage, detailed_results)
        """
        clean_student = (student_name or "").strip()
        if len(clean_student) < 2:
            raise ValidationError(
                "Введите ваше имя или никнейм (минимум 2 символа).",
                "Please enter your name or nickname (at least 2 characters).",
            )
        if len(clean_student) > 60:
            raise ValidationError(
                "Имя слишком длинное (максимум 60 символов).",
                "Student name is too long (maximum 60 characters).",
            )

        if not self.questions:
            raise ValidationError(
                "В этом квизе нет вопросов для прохождения.",
                "This quiz has no questions to grade.",
            )

        score = 0
        total = len(self.questions)
        detailed_results: List[Dict] = []

        for idx, question in enumerate(self.questions, start=1):
            q_id = question.id
            raw_choice = (submitted_answers.get(q_id) or "").strip().upper()
            if raw_choice not in VALID_OPTIONS:
                raise ValidationError(
                    f"Пожалуйста, выберите ответ для вопроса №{idx}.",
                    f"Please select an answer for question #{idx}.",
                )

            is_correct = question.check_answer(raw_choice)
            if is_correct:
                score += 1

            detailed_results.append(
                {
                    "question_id": q_id,
                    "position": idx,
                    "question_text": question.question_text,
                    "options": question.options,
                    "selected_option": raw_choice,
                    "selected_text": question.options.get(raw_choice, ""),
                    "correct_option": question.correct_option,
                    "correct_text": question.options.get(question.correct_option, ""),
                    "is_correct": is_correct,
                }
            )

        percentage = round((score / total) * 100.0, 1) if total > 0 else 0.0
        return clean_student, score, total, percentage, detailed_results


class CheatingDetector:
    """
    Analyzes student proctoring telemetry during a quiz attempt:
      - tab_switches: leaving the quiz tab/window (e.g., switching to search or AI)
      - copy_attempts: copying question text, pasting, or opening context menu
      - duration_seconds: total time spent compared to number of questions
    Produces a risk score (0..100), status ('clean', 'suspicious', 'cheating'),
    and clear explanations.
    """

    @staticmethod
    def analyze(
        question_count: int,
        duration_seconds: int = 0,
        tab_switches: int = 0,
        copy_attempts: int = 0,
    ) -> Dict:
        safe_q_count = max(1, int(question_count or 1))
        safe_duration = max(0, int(duration_seconds or 0))
        safe_tabs = max(0, int(tab_switches or 0))
        safe_copies = max(0, int(copy_attempts or 0))

        risk_score = 0
        reasons: List[str] = []

        if safe_tabs > 0:
            risk_score += min(60, safe_tabs * 25)
            reasons.append(f"Tab switches: {safe_tabs} | Уход со вкладки: {safe_tabs}")

        if safe_copies > 0:
            risk_score += min(50, safe_copies * 20)
            reasons.append(f"Copy/Paste: {safe_copies} | Копирование/вставка: {safe_copies}")

        avg_sec_per_q = safe_duration / safe_q_count
        if 0 < safe_duration and avg_sec_per_q < 2.8:
            risk_score += 35
            reasons.append(
                f"Abnormal speed ({round(avg_sec_per_q, 1)}s/q) | Аномально быстро ({round(avg_sec_per_q, 1)} сек/вопр.)"
            )

        risk_score = min(100, risk_score)

        if risk_score >= 50:
            status = "cheating"
        elif risk_score >= 20:
            status = "suspicious"
        else:
            status = "clean"

        if not reasons:
            reasons_str = "No violations detected | Нарушений не зафиксировано"
        else:
            reasons_str = "; ".join(reasons)

        return {
            "duration_seconds": safe_duration,
            "tab_switches": safe_tabs,
            "copy_attempts": safe_copies,
            "cheat_score": risk_score,
            "cheat_status": status,
            "cheat_reasons": reasons_str,
        }


class QuizAnalytics:
    """Computes quiz performance summaries and identifies hardest questions."""

    @staticmethod
    def compute_hardest_questions(raw_rows: List[Dict]) -> List[Dict]:
        enriched: List[Dict] = []
        for row in raw_rows:
            total = int(row.get("total_answers") or 0)
            wrong = int(row.get("wrong_answers") or 0)
            correct = total - wrong
            wrong_rate = round((wrong / total) * 100.0, 1) if total > 0 else 0.0
            accuracy_rate = round((correct / total) * 100.0, 1) if total > 0 else 0.0

            if wrong_rate >= 60.0:
                difficulty = "critical"
            elif wrong_rate >= 35.0:
                difficulty = "moderate"
            else:
                difficulty = "low"

            enriched.append(
                {
                    **row,
                    "total_answers": total,
                    "wrong_answers": wrong,
                    "correct_answers": correct,
                    "wrong_rate": wrong_rate,
                    "accuracy_rate": accuracy_rate,
                    "difficulty": difficulty,
                }
            )

        enriched.sort(
            key=lambda item: (item["wrong_rate"], item["wrong_answers"]),
            reverse=True,
        )
        return enriched

    @staticmethod
    def summarize_attempts(attempts: List[Dict]) -> Dict:
        count = len(attempts)
        if count == 0:
            return {
                "attempt_count": 0,
                "avg_percentage": 0.0,
                "best_percentage": 0.0,
                "pass_rate": 0.0,
                "flagged_count": 0,
            }

        percentages = [float(a["percentage"]) for a in attempts]
        passed = sum(1 for p in percentages if p >= 60.0)
        flagged = sum(
            1 for a in attempts if a.get("cheat_status") in ("suspicious", "cheating")
        )
        return {
            "attempt_count": count,
            "avg_percentage": round(sum(percentages) / count, 1),
            "best_percentage": round(max(percentages), 1),
            "pass_rate": round((passed / count) * 100.0, 1),
            "flagged_count": flagged,
        }
