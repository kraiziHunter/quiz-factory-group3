"""
SQLite persistence layer for Quiz Factory.
Manages 4 connected relational tables:
  1. quizzes
  2. questions (FK -> quizzes.id)
  3. attempts (FK -> quizzes.id, includes Anti-Cheating proctoring telemetry)
  4. attempt_answers (FK -> attempts.id, questions.id)
"""

import os
import sqlite3
from contextlib import contextmanager
from datetime import datetime
from typing import Dict, Iterator, List, Optional

from models import CheatingDetector, Question, Quiz, QuizAnalytics


BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_DB_PATH = os.path.join(BASE_DIR, "quiz_factory.db")


class QuizDatabase:
    """Repository class encapsulating all SQLite operations for Quiz Factory."""

    def __init__(self, db_path: str = DEFAULT_DB_PATH):
        self.db_path = db_path

    @contextmanager
    def get_connection(self) -> Iterator[sqlite3.Connection]:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON;")
        try:
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()

    def init_db(self) -> None:
        """Create tables, migrate anti-cheat columns if needed, and seed sample data if empty."""
        with self.get_connection() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS quizzes (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    title TEXT NOT NULL,
                    category TEXT NOT NULL,
                    description TEXT NOT NULL,
                    author TEXT NOT NULL,
                    created_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS questions (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    quiz_id INTEGER NOT NULL,
                    position INTEGER NOT NULL,
                    question_text TEXT NOT NULL,
                    option_a TEXT NOT NULL,
                    option_b TEXT NOT NULL,
                    option_c TEXT NOT NULL,
                    option_d TEXT NOT NULL,
                    correct_option TEXT NOT NULL CHECK(correct_option IN ('A', 'B', 'C', 'D')),
                    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS attempts (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    quiz_id INTEGER NOT NULL,
                    student_name TEXT NOT NULL,
                    score INTEGER NOT NULL,
                    total_questions INTEGER NOT NULL,
                    percentage REAL NOT NULL,
                    submitted_at TEXT NOT NULL,
                    duration_seconds INTEGER NOT NULL DEFAULT 0,
                    tab_switches INTEGER NOT NULL DEFAULT 0,
                    copy_attempts INTEGER NOT NULL DEFAULT 0,
                    cheat_score INTEGER NOT NULL DEFAULT 0,
                    cheat_status TEXT NOT NULL DEFAULT 'clean',
                    cheat_reasons TEXT NOT NULL DEFAULT '',
                    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS attempt_answers (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    attempt_id INTEGER NOT NULL,
                    question_id INTEGER NOT NULL,
                    selected_option TEXT NOT NULL CHECK(selected_option IN ('A', 'B', 'C', 'D')),
                    is_correct INTEGER NOT NULL CHECK(is_correct IN (0, 1)),
                    FOREIGN KEY (attempt_id) REFERENCES attempts(id) ON DELETE CASCADE,
                    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
                );
                """
            )

            # Safe schema migration for existing database files
            existing_cols = {
                row["name"]
                for row in conn.execute("PRAGMA table_info(attempts)").fetchall()
            }
            migrations = [
                ("duration_seconds", "INTEGER NOT NULL DEFAULT 0"),
                ("tab_switches", "INTEGER NOT NULL DEFAULT 0"),
                ("copy_attempts", "INTEGER NOT NULL DEFAULT 0"),
                ("cheat_score", "INTEGER NOT NULL DEFAULT 0"),
                ("cheat_status", "TEXT NOT NULL DEFAULT 'clean'"),
                ("cheat_reasons", "TEXT NOT NULL DEFAULT ''"),
            ]
            migrated_now = False
            for col_name, col_def in migrations:
                if col_name not in existing_cols:
                    conn.execute(f"ALTER TABLE attempts ADD COLUMN {col_name} {col_def}")
                    migrated_now = True

            if migrated_now:
                self._backfill_demo_telemetry(conn)

            count = conn.execute("SELECT COUNT(*) FROM quizzes").fetchone()[0]

        if count == 0:
            self._seed_demo_data()

    def _backfill_demo_telemetry(self, conn: sqlite3.Connection) -> None:
        """Populate realistic anti-cheat telemetry on pre-existing seeded rows."""
        conn.execute(
            """
            UPDATE attempts
            SET duration_seconds = 54,
                cheat_reasons = 'No violations detected | Нарушений не зафиксировано'
            WHERE duration_seconds = 0
            """
        )
        conn.execute(
            """
            UPDATE attempts
            SET duration_seconds = 19,
                tab_switches = 3,
                copy_attempts = 1,
                cheat_score = 95,
                cheat_status = 'cheating',
                cheat_reasons = 'Tab switches: 3 | Уход со вкладки: 3; Copy/Paste: 1 | Копирование/вставка: 1'
            WHERE student_name IN ('Sofia_M', 'Kamila_JS')
            """
        )
        conn.execute(
            """
            UPDATE attempts
            SET duration_seconds = 38,
                tab_switches = 1,
                copy_attempts = 0,
                cheat_score = 25,
                cheat_status = 'suspicious',
                cheat_reasons = 'Tab switches: 1 | Уход со вкладки: 1'
            WHERE student_name = 'Daniyar_04'
            """
        )

    def create_quiz(self, quiz: Quiz) -> int:
        """Validate and persist a Quiz and all its Questions in a single transaction."""
        quiz.validate()
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M")

        with self.get_connection() as conn:
            cursor = conn.execute(
                """
                INSERT INTO quizzes (title, category, description, author, created_at)
                VALUES (?, ?, ?, ?, ?)
                """,
                (quiz.title, quiz.category, quiz.description, quiz.author, now_str),
            )
            quiz_id = int(cursor.lastrowid)

            for question in quiz.questions:
                conn.execute(
                    """
                    INSERT INTO questions (
                        quiz_id, position, question_text,
                        option_a, option_b, option_c, option_d, correct_option
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        quiz_id,
                        question.position,
                        question.question_text,
                        question.options["A"],
                        question.options["B"],
                        question.options["C"],
                        question.options["D"],
                        question.correct_option,
                    ),
                )
        return quiz_id

    def list_quizzes(self, category: Optional[str] = None, search: Optional[str] = None) -> List[Dict]:
        """Return all quizzes with question counts, attempt counts, and average score."""
        query = """
            SELECT
                q.id,
                q.title,
                q.category,
                q.description,
                q.author,
                q.created_at,
                COUNT(DISTINCT qs.id) AS question_count,
                COUNT(DISTINCT a.id) AS attempt_count,
                COALESCE(ROUND(AVG(a.percentage), 1), 0.0) AS avg_score
            FROM quizzes q
            LEFT JOIN questions qs ON qs.quiz_id = q.id
            LEFT JOIN attempts a ON a.quiz_id = q.id
            WHERE 1=1
        """
        params: List = []
        if category and category != "all":
            query += " AND q.category = ?"
            params.append(category)
        if search:
            like_term = f"%{search.strip()}%"
            query += " AND (q.title LIKE ? OR q.description LIKE ? OR q.author LIKE ?)"
            params.extend([like_term, like_term, like_term])

        query += " GROUP BY q.id ORDER BY q.id DESC"

        with self.get_connection() as conn:
            rows = conn.execute(query, params).fetchall()
            return [dict(r) for r in rows]

    def get_quiz(self, quiz_id: int) -> Optional[Quiz]:
        """Fetch a Quiz object with all ordered Question objects."""
        with self.get_connection() as conn:
            quiz_row = conn.execute(
                "SELECT * FROM quizzes WHERE id = ?", (quiz_id,)
            ).fetchone()
            if not quiz_row:
                return None

            q_rows = conn.execute(
                "SELECT * FROM questions WHERE quiz_id = ? ORDER BY position ASC, id ASC",
                (quiz_id,),
            ).fetchall()

            questions = [
                Question(
                    id=int(row["id"]),
                    quiz_id=int(row["quiz_id"]),
                    position=int(row["position"]),
                    question_text=row["question_text"],
                    options={
                        "A": row["option_a"],
                        "B": row["option_b"],
                        "C": row["option_c"],
                        "D": row["option_d"],
                    },
                    correct_option=row["correct_option"],
                )
                for row in q_rows
            ]

            return Quiz(
                id=int(quiz_row["id"]),
                title=quiz_row["title"],
                category=quiz_row["category"],
                description=quiz_row["description"],
                author=quiz_row["author"],
                created_at=quiz_row["created_at"],
                questions=questions,
            )

    def save_attempt(
        self,
        quiz: Quiz,
        student_name: str,
        submitted_answers: Dict[int, str],
        timestamp: Optional[str] = None,
        duration_seconds: int = 0,
        tab_switches: int = 0,
        copy_attempts: int = 0,
    ) -> int:
        """
        Evaluate an attempt via Quiz.evaluate_attempt, analyze anti-cheating
        telemetry via CheatingDetector, and save attempt + individual answers.
        """
        clean_student, score, total, percentage, details = quiz.evaluate_attempt(
            student_name, submitted_answers
        )
        cheat_report = CheatingDetector.analyze(
            question_count=total,
            duration_seconds=duration_seconds,
            tab_switches=tab_switches,
            copy_attempts=copy_attempts,
        )
        submitted_at = timestamp or datetime.now().strftime("%Y-%m-%d %H:%M")

        with self.get_connection() as conn:
            cursor = conn.execute(
                """
                INSERT INTO attempts (
                    quiz_id, student_name, score, total_questions, percentage, submitted_at,
                    duration_seconds, tab_switches, copy_attempts,
                    cheat_score, cheat_status, cheat_reasons
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    quiz.id,
                    clean_student,
                    score,
                    total,
                    percentage,
                    submitted_at,
                    cheat_report["duration_seconds"],
                    cheat_report["tab_switches"],
                    cheat_report["copy_attempts"],
                    cheat_report["cheat_score"],
                    cheat_report["cheat_status"],
                    cheat_report["cheat_reasons"],
                ),
            )
            attempt_id = int(cursor.lastrowid)

            for item in details:
                conn.execute(
                    """
                    INSERT INTO attempt_answers (attempt_id, question_id, selected_option, is_correct)
                    VALUES (?, ?, ?, ?)
                    """,
                    (
                        attempt_id,
                        item["question_id"],
                        item["selected_option"],
                        1 if item["is_correct"] else 0,
                    ),
                )
        return attempt_id

    def get_attempt_detail(self, attempt_id: int) -> Optional[Dict]:
        """Load a single saved attempt along with anti-cheat report and answer comparison."""
        with self.get_connection() as conn:
            att = conn.execute(
                """
                SELECT a.*, q.title AS quiz_title, q.category AS quiz_category, q.author AS quiz_author
                FROM attempts a
                JOIN quizzes q ON q.id = a.quiz_id
                WHERE a.id = ?
                """,
                (attempt_id,),
            ).fetchone()
            if not att:
                return None

            ans_rows = conn.execute(
                """
                SELECT
                    aa.selected_option,
                    aa.is_correct,
                    qs.id AS question_id,
                    qs.position,
                    qs.question_text,
                    qs.option_a,
                    qs.option_b,
                    qs.option_c,
                    qs.option_d,
                    qs.correct_option
                FROM attempt_answers aa
                JOIN questions qs ON qs.id = aa.question_id
                WHERE aa.attempt_id = ?
                ORDER BY qs.position ASC, qs.id ASC
                """,
                (attempt_id,),
            ).fetchall()

            breakdown = []
            for r in ans_rows:
                opts = {
                    "A": r["option_a"],
                    "B": r["option_b"],
                    "C": r["option_c"],
                    "D": r["option_d"],
                }
                breakdown.append(
                    {
                        "question_id": r["question_id"],
                        "position": r["position"],
                        "question_text": r["question_text"],
                        "options": opts,
                        "selected_option": r["selected_option"],
                        "selected_text": opts.get(r["selected_option"], ""),
                        "correct_option": r["correct_option"],
                        "correct_text": opts.get(r["correct_option"], ""),
                        "is_correct": bool(r["is_correct"]),
                    }
                )

            result = dict(att)
            result["breakdown"] = breakdown
            return result

    def get_quiz_attempts(self, quiz_id: int) -> List[Dict]:
        """Return all saved attempts for a given quiz, including anti-cheat status."""
        with self.get_connection() as conn:
            rows = conn.execute(
                """
                SELECT
                    id, quiz_id, student_name, score, total_questions, percentage, submitted_at,
                    duration_seconds, tab_switches, copy_attempts,
                    cheat_score, cheat_status, cheat_reasons
                FROM attempts
                WHERE quiz_id = ?
                ORDER BY id DESC
                """,
                (quiz_id,),
            ).fetchall()
            return [dict(r) for r in rows]

    def get_recent_attempts(self, limit: int = 15) -> List[Dict]:
        """Return global recent attempts across all quizzes with anti-cheat status."""
        with self.get_connection() as conn:
            rows = conn.execute(
                """
                SELECT
                    a.id,
                    a.quiz_id,
                    a.student_name,
                    a.score,
                    a.total_questions,
                    a.percentage,
                    a.submitted_at,
                    a.duration_seconds,
                    a.tab_switches,
                    a.copy_attempts,
                    a.cheat_score,
                    a.cheat_status,
                    a.cheat_reasons,
                    q.title AS quiz_title,
                    q.category AS quiz_category
                FROM attempts a
                JOIN quizzes q ON q.id = a.quiz_id
                ORDER BY a.id DESC
                LIMIT ?
                """,
                (limit,),
            ).fetchall()
            return [dict(r) for r in rows]

    def get_hardest_questions(self, quiz_id: Optional[int] = None, limit: int = 10) -> List[Dict]:
        sql = """
            SELECT
                qs.id AS question_id,
                qs.quiz_id,
                qs.position,
                qs.question_text,
                qs.correct_option,
                qs.option_a,
                qs.option_b,
                qs.option_c,
                qs.option_d,
                q.title AS quiz_title,
                COUNT(aa.id) AS total_answers,
                SUM(CASE WHEN aa.is_correct = 0 THEN 1 ELSE 0 END) AS wrong_answers
            FROM questions qs
            JOIN quizzes q ON q.id = qs.quiz_id
            LEFT JOIN attempt_answers aa ON aa.question_id = qs.id
        """
        params: List = []
        if quiz_id is not None:
            sql += " WHERE qs.quiz_id = ?"
            params.append(quiz_id)

        sql += " GROUP BY qs.id"

        with self.get_connection() as conn:
            raw_rows = [dict(r) for r in conn.execute(sql, params).fetchall()]

        for r in raw_rows:
            opts = {
                "A": r["option_a"],
                "B": r["option_b"],
                "C": r["option_c"],
                "D": r["option_d"],
            }
            r["correct_text"] = opts.get(r["correct_option"], "")

        ranked = QuizAnalytics.compute_hardest_questions(raw_rows)
        return ranked[:limit]

    def get_factory_metrics(self) -> Dict:
        """Return live platform-wide KPI numbers for the Precision section."""
        with self.get_connection() as conn:
            quizzes_count = conn.execute("SELECT COUNT(*) FROM quizzes").fetchone()[0]
            questions_count = conn.execute("SELECT COUNT(*) FROM questions").fetchone()[0]
            attempts_count = conn.execute("SELECT COUNT(*) FROM attempts").fetchone()[0]
            avg_accuracy = conn.execute(
                "SELECT COALESCE(ROUND(AVG(percentage), 1), 0.0) FROM attempts"
            ).fetchone()[0]
            flagged_count = conn.execute(
                "SELECT COUNT(*) FROM attempts WHERE cheat_status IN ('suspicious', 'cheating')"
            ).fetchone()[0]

        return {
            "quizzes_count": quizzes_count,
            "questions_count": questions_count,
            "attempts_count": attempts_count,
            "avg_accuracy": avg_accuracy,
            "flagged_count": flagged_count,
        }

    def _seed_demo_data(self) -> None:
        """Populate invented sample quizzes and student attempts (including anti-cheat samples)."""
        q1 = Quiz(
            title="Python OOP & Architecture",
            category="Python & Backend",
            description="Проверка понимания классов, наследования, структур данных и обработки исключений в Python.",
            author="Prof. Timuroka (Invented)",
            questions=[
                Question(
                    question_text="Какой метод вызывается автоматически при создании нового экземпляра класса в Python?",
                    options={
                        "A": "__start__(self)",
                        "B": "__init__(self)",
                        "C": "__create__(self)",
                        "D": "__main__(self)",
                    },
                    correct_option="B",
                ),
                Question(
                    question_text="Что произойдёт при изменении изменяемого аргумента по умолчанию `def add(x, items=[])`?",
                    options={
                        "A": "Список создаётся заново при каждом вызове функции",
                        "B": "Python выбросит SyntaxError при запуске файла",
                        "C": "Один и тот же список сохраняется и накапливает элементы между вызовами",
                        "D": "Список автоматически преобразуется в кортеж tuple",
                    },
                    correct_option="C",
                ),
                Question(
                    question_text="Какая сложность поиска ключа `key in my_dict` в словаре Python в среднем случае?",
                    options={
                        "A": "O(1)",
                        "B": "O(log n)",
                        "C": "O(n)",
                        "D": "O(n log n)",
                    },
                    correct_option="A",
                ),
                Question(
                    question_text="Какой блок в конструкции `try ... except ... finally` выполняется всегда, даже если возникло исключение?",
                    options={
                        "A": "Только except",
                        "B": "Только else",
                        "C": "Блок finally",
                        "D": "Ни один блок не выполняется",
                    },
                    correct_option="C",
                ),
            ],
        )

        q2 = Quiz(
            title="Relational Databases & SQLite",
            category="Databases & SQL",
            description="Ключи таблиц, внешние связи FOREIGN KEY, агрегатные функции и защита от SQL-инъекций.",
            author="Dr. A. Kerimov (Invented)",
            questions=[
                Question(
                    question_text="Что связывает строку дочерней таблицы со строкой родительской таблицы в реляционной БД?",
                    options={
                        "A": "FOREIGN KEY (внешний ключ)",
                        "B": "UNIQUE TEXT индекс",
                        "C": "Оператор ORDER BY",
                        "D": "Временная переменная курсора",
                    },
                    correct_option="A",
                ),
                Question(
                    question_text="Как безопасно передавать пользовательский ввод в SQL-запрос в модуле sqlite3?",
                    options={
                        "A": "Через f-строки: f'SELECT * FROM users WHERE name = {name}'",
                        "B": "Через конкатенацию строк оператором +",
                        "C": "Через параметризованные запросы с плейсхолдерами (?, ?)",
                        "D": "Через функцию eval()",
                    },
                    correct_option="C",
                ),
                Question(
                    question_text="В чём ключевое отличие `LEFT JOIN` от `INNER JOIN` при подсчёте статистики по вопросам?",
                    options={
                        "A": "LEFT JOIN сохраняет все записи левой таблицы, даже если совпадений справа ещё нет",
                        "B": "LEFT JOIN удаляет дубликаты из правой таблицы",
                        "C": "INNER JOIN работает только с текстовыми полями",
                        "D": "Между ними нет никакой разницы в SQLite",
                    },
                    correct_option="A",
                ),
                Question(
                    question_text="Какая команда SQLite включает строгую проверку внешних ключей для текущего соединения?",
                    options={
                        "A": "ENABLE RELATIONS = TRUE;",
                        "B": "PRAGMA foreign_keys = ON;",
                        "C": "SET STRICT_FK = 1;",
                        "D": "ALTER DATABASE CHECK KEYS;",
                    },
                    correct_option="B",
                ),
            ],
        )

        q3 = Quiz(
            title="Web Engineering & HTTP Systems",
            category="Web & Networks",
            description="HTTP-методы, коды ответов сервера, клиент-серверная архитектура и маршрутизация Flask.",
            author="Eng. Dana_S (Invented)",
            questions=[
                Question(
                    question_text="Какой HTTP-метод стандарта REST следует использовать для отправки формы и создания новой записи в БД?",
                    options={
                        "A": "GET",
                        "B": "POST",
                        "C": "HEAD",
                        "D": "OPTIONS",
                    },
                    correct_option="B",
                ),
                Question(
                    question_text="Что означает HTTP-код состояния 404 Not Found?",
                    options={
                        "A": "Критическая ошибка синтаксиса Python на сервере",
                        "B": "Успешное создание ресурса в базе данных",
                        "C": "Запрошенный URL или ресурс не найден на сервере",
                        "D": "Превышено время ожидания ответа шлюза",
                    },
                    correct_option="C",
                ),
                Question(
                    question_text="Зачем после успешного POST-запроса веб-приложение делает редирект (паттерн Post/Redirect/Get)?",
                    options={
                        "A": "Чтобы предотвратить повторную отправку формы при обновлении страницы (F5)",
                        "B": "Чтобы очистить все таблицы SQLite",
                        "C": "Потому что Flask не умеет рендерить HTML из POST",
                        "D": "Чтобы ускорить загрузку CSS-шрифтов",
                    },
                    correct_option="A",
                ),
            ],
        )

        id1 = self.create_quiz(q1)
        id2 = self.create_quiz(q2)
        id3 = self.create_quiz(q3)

        saved_q1 = self.get_quiz(id1)
        saved_q2 = self.get_quiz(id2)
        saved_q3 = self.get_quiz(id3)

        if saved_q1:
            ids = [q.id for q in saved_q1.questions]
            self.save_attempt(saved_q1, "alina_dev", {ids[0]: "B", ids[1]: "C", ids[2]: "A", ids[3]: "C"}, "2026-12-17 10:15", duration_seconds=58, tab_switches=0, copy_attempts=0)
            self.save_attempt(saved_q1, "Aidar_K", {ids[0]: "B", ids[1]: "A", ids[2]: "A", ids[3]: "C"}, "2026-12-17 11:40", duration_seconds=49, tab_switches=0, copy_attempts=0)
            self.save_attempt(saved_q1, "Daniyar_04", {ids[0]: "B", ids[1]: "A", ids[2]: "C", ids[3]: "C"}, "2026-12-17 14:22", duration_seconds=41, tab_switches=1, copy_attempts=0)
            self.save_attempt(saved_q1, "Sofia_M", {ids[0]: "B", ids[1]: "D", ids[2]: "B", ids[3]: "A"}, "2026-12-18 09:05", duration_seconds=17, tab_switches=3, copy_attempts=1)

        if saved_q2:
            ids = [q.id for q in saved_q2.questions]
            self.save_attempt(saved_q2, "Timur_B", {ids[0]: "A", ids[1]: "C", ids[2]: "A", ids[3]: "B"}, "2026-12-17 12:10", duration_seconds=64, tab_switches=0, copy_attempts=0)
            self.save_attempt(saved_q2, "Nurlan_99", {ids[0]: "A", ids[1]: "C", ids[2]: "D", ids[3]: "A"}, "2026-12-17 16:45", duration_seconds=52, tab_switches=0, copy_attempts=0)
            self.save_attempt(saved_q2, "Kamila_JS", {ids[0]: "A", ids[1]: "A", ids[2]: "B", ids[3]: "C"}, "2026-12-18 10:30", duration_seconds=8, tab_switches=2, copy_attempts=2)

        if saved_q3:
            ids = [q.id for q in saved_q3.questions]
            self.save_attempt(saved_q3, "bekzat_student", {ids[0]: "B", ids[1]: "C", ids[2]: "A"}, "2026-12-18 11:12", duration_seconds=44, tab_switches=0, copy_attempts=0)
            self.save_attempt(saved_q3, "elena_qa", {ids[0]: "B", ids[1]: "C", ids[2]: "C"}, "2026-12-18 11:50", duration_seconds=39, tab_switches=0, copy_attempts=0)
