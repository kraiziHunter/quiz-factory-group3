"""
Automated test suite verifying all Group 3 Quiz Factory requirements + AI & Anti-Cheat:
  - Custom classes (Question, Quiz, CheatingDetector, QuizAnalytics, AIQuizGenerator)
  - SQLite persistence across restarts & 4 connected tables
  - Creating quizzes manually and with AI (/api/ai/generate-quiz)
  - Taking quizzes with Anti-Cheating detection (tab switches, copy events, speed anomalies)
  - Error handling (empty/invalid input returns 400/404 without crashing)
  - RU / EN language toggle
"""

import os
import tempfile
import unittest

from app import create_app
from database import QuizDatabase


class QuizFactoryTestCase(unittest.TestCase):
    def setUp(self):
        fd, self.temp_db_path = tempfile.mkstemp(suffix=".db")
        os.close(fd)
        os.remove(self.temp_db_path)
        self.app = create_app(db_path=self.temp_db_path)
        self.client = self.app.test_client()

    def tearDown(self):
        if os.path.exists(self.temp_db_path):
            try:
                os.remove(self.temp_db_path)
            except OSError:
                pass

    def test_home_and_language_switcher(self):
        res_ru = self.client.get("/")
        self.assertEqual(res_ru.status_code, 200)
        self.assertIn("КВИЗЫ,".encode("utf-8"), res_ru.data)

        res_en = self.client.get("/?lang=en")
        self.assertEqual(res_en.status_code, 200)
        self.assertIn(b"STRUCTURES", res_en.data)
        self.assertIn(b"Anti-Cheat Status", res_en.data)

    def test_ai_quiz_generation_by_topic_and_lecture_notes(self):
        # 1. Generate by topic + lecture definition
        res = self.client.post(
            "/api/ai/generate-quiz?lang=ru",
            json={
                "topic": "Python и ООП",
                "count": 4,
                "difficulty": "middle",
                "source_text": "Инкапсуляция — это сокрытие внутреннего состояния объекта и защита данных от прямого доступа извне.",
            },
        )
        self.assertEqual(res.status_code, 200)
        payload = res.get_json()
        self.assertTrue(payload["ok"])
        self.assertEqual(len(payload["quiz"]["questions"]), 4)

        # 2. Empty AI request returns clean 400 error JSON without crashing
        bad_res = self.client.post(
            "/api/ai/generate-quiz?lang=en",
            json={"topic": "", "source_text": ""},
        )
        self.assertEqual(bad_res.status_code, 400)
        self.assertFalse(bad_res.get_json()["ok"])

    def test_create_quiz_and_persistence_across_restart(self):
        payload = {
            "title": "Algorithms Sprint Test",
            "category": "Algorithms & CS",
            "author": "Prof. Testov",
            "description": "Binary search and sorting complexity.",
            "question_text": [
                "What is the time complexity of binary search?",
                "Which data structure uses FIFO order?",
            ],
            "option_a": ["O(1)", "Stack"],
            "option_b": ["O(log n)", "Queue"],
            "option_c": ["O(n)", "Tree"],
            "option_d": ["O(n^2)", "Graph"],
            "correct_option": ["B", "B"],
        }
        res = self.client.post("/quizzes/new", data=payload, follow_redirects=True)
        self.assertEqual(res.status_code, 200)
        self.assertIn(b"Algorithms Sprint Test", res.data)

        restarted_db = QuizDatabase(self.temp_db_path)
        quizzes = restarted_db.list_quizzes(search="Algorithms Sprint Test")
        self.assertEqual(len(quizzes), 1)
        self.assertEqual(quizzes[0]["question_count"], 2)

    def test_anti_cheating_detection_and_attempt_saving(self):
        db: QuizDatabase = self.app.config["QUIZ_DB"]
        quiz = db.get_quiz(1)
        self.assertIsNotNone(quiz)

        # Submit an attempt with 3 tab switches, 1 copy event, and 4 seconds total -> CHEATING
        cheat_form = {
            "student_name": "cheater_bot_99",
            "duration_seconds": "4",
            "tab_switches": "3",
            "copy_attempts": "1",
        }
        for q in quiz.questions:
            cheat_form[f"q_{q.id}"] = q.correct_option

        res = self.client.post(
            f"/quizzes/{quiz.id}/take?lang=en", data=cheat_form, follow_redirects=True
        )
        self.assertEqual(res.status_code, 200)
        self.assertIn(b"CHEATING DETECTED", res.data)

        # Submit an honest attempt (48s, 0 tab switches, 0 copies) -> CLEAN
        clean_form = {
            "student_name": "honest_aidar",
            "duration_seconds": "48",
            "tab_switches": "0",
            "copy_attempts": "0",
        }
        for q in quiz.questions:
            clean_form[f"q_{q.id}"] = q.correct_option

        res_clean = self.client.post(
            f"/quizzes/{quiz.id}/take?lang=en", data=clean_form, follow_redirects=True
        )
        self.assertEqual(res_clean.status_code, 200)
        self.assertIn(b"CLEAN", res_clean.data)

    def test_error_handling_does_not_crash(self):
        bad_quiz = self.client.post("/quizzes/new?lang=en", data={"title": "", "author": ""})
        self.assertEqual(bad_quiz.status_code, 400)
        self.assertIn(b"Quiz title must be at least 3 characters", bad_quiz.data)

        bad_attempt = self.client.post("/quizzes/1/take?lang=en", data={"student_name": ""})
        self.assertEqual(bad_attempt.status_code, 400)
        self.assertIn(b"Please enter your name or nickname", bad_attempt.data)

        missing = self.client.get("/quizzes/99999/take")
        self.assertEqual(missing.status_code, 404)


if __name__ == "__main__":
    unittest.main()
