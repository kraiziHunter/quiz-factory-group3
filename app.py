"""
Quiz Factory — Group 3 Python Web Application (Flask + SQLite).
Features:
  1. Teacher creates a quiz manually OR automatically using AIQuizGenerator
  2. Student takes a quiz under live Anti-Cheating proctoring (CheatingDetector)
  3. Every attempt + anti-cheat telemetry is saved in SQLite and shown in results tables
  4. Analytics rank which questions students get wrong most often
  5. Full RU / EN language switcher + strict error handling without crashes
"""

import os
from typing import Dict, List

from flask import (
    Flask,
    abort,
    flash,
    g,
    jsonify,
    redirect,
    render_template,
    request,
    session,
    url_for,
)

from ai_generator import AIQuizGenerator
from database import QuizDatabase
from i18n import get_translations
from models import (
    VALID_CATEGORIES,
    VALID_OPTIONS,
    Question,
    Quiz,
    QuizAnalytics,
    ValidationError,
)


def _safe_int(val, default: int = 0) -> int:
    try:
        return max(0, int(float(val)))
    except (TypeError, ValueError):
        return default


def create_app(db_path: str = None) -> Flask:
    app = Flask(__name__)
    app.secret_key = os.environ.get("FLASK_SECRET_KEY", "quiz-factory-dev-session-key")

    db = QuizDatabase(db_path) if db_path else QuizDatabase()
    db.init_db()
    app.config["QUIZ_DB"] = db

    @app.before_request
    def detect_language() -> None:
        req_lang = request.args.get("lang", "").lower()
        if req_lang in ("ru", "en"):
            session["lang"] = req_lang
        g.lang = session.get("lang", "ru")
        g.t = get_translations(g.lang)

    @app.context_processor
    def inject_globals() -> Dict:
        return {
            "lang": g.get("lang", "ru"),
            "t": g.get("t", get_translations("ru")),
            "categories": VALID_CATEGORIES,
            "option_keys": VALID_OPTIONS,
        }

    @app.route("/lang/<lang_code>")
    def switch_language(lang_code: str):
        if lang_code.lower() in ("ru", "en"):
            session["lang"] = lang_code.lower()
        referrer = request.referrer
        if referrer:
            return redirect(referrer)
        return redirect(url_for("index"))

    @app.route("/")
    def index():
        selected_category = request.args.get("category", "all").strip()
        search_query = request.args.get("q", "").strip()

        quizzes = db.list_quizzes(
            category=selected_category if selected_category != "all" else None,
            search=search_query or None,
        )
        metrics = db.get_factory_metrics()
        hardest_questions = db.get_hardest_questions(limit=8)
        recent_attempts = db.get_recent_attempts(limit=10)

        return render_template(
            "index.html",
            quizzes=quizzes,
            metrics=metrics,
            hardest_questions=hardest_questions,
            recent_attempts=recent_attempts,
            selected_category=selected_category,
            search_query=search_query,
        )

    @app.route("/api/ai/generate-quiz", methods=["POST"])
    def api_generate_quiz():
        """Generate structured quiz questions via AIQuizGenerator."""
        data = request.get_json(silent=True) or {}
        topic = str(data.get("topic") or "")
        source_text = str(data.get("source_text") or "")
        difficulty = str(data.get("difficulty") or "middle")
        count = _safe_int(data.get("count"), default=4) or 4

        try:
            generated = AIQuizGenerator.generate(
                topic=topic,
                count=count,
                difficulty=difficulty,
                source_text=source_text,
                lang=g.lang,
            )
            return jsonify({"ok": True, "quiz": generated})
        except ValueError as exc:
            return jsonify({"ok": False, "error": str(exc)}), 400
        except Exception:
            return jsonify({"ok": False, "error": g.t["err_500_desc"]}), 400

    @app.route("/quizzes/new", methods=["GET", "POST"])
    def create_quiz():
        if request.method == "GET":
            default_draft = {
                "title": "",
                "category": VALID_CATEGORIES[0],
                "author": "",
                "description": "",
                "questions": [
                    {"text": "", "A": "", "B": "", "C": "", "D": "", "correct": "A"},
                    {"text": "", "A": "", "B": "", "C": "", "D": "", "correct": "B"},
                ],
            }
            return render_template("create_quiz.html", draft=default_draft)

        title = request.form.get("title", "")
        category = request.form.get("category", VALID_CATEGORIES[0])
        author = request.form.get("author", "")
        description = request.form.get("description", "")

        q_texts = request.form.getlist("question_text")
        opt_a_list = request.form.getlist("option_a")
        opt_b_list = request.form.getlist("option_b")
        opt_c_list = request.form.getlist("option_c")
        opt_d_list = request.form.getlist("option_d")
        correct_list = request.form.getlist("correct_option")

        count = len(q_texts)
        draft_questions: List[Dict] = []
        parsed_questions: List[Question] = []

        for idx in range(count):
            q_text = q_texts[idx] if idx < len(q_texts) else ""
            a_val = opt_a_list[idx] if idx < len(opt_a_list) else ""
            b_val = opt_b_list[idx] if idx < len(opt_b_list) else ""
            c_val = opt_c_list[idx] if idx < len(opt_c_list) else ""
            d_val = opt_d_list[idx] if idx < len(opt_d_list) else ""
            corr_val = correct_list[idx] if idx < len(correct_list) else "A"

            draft_questions.append(
                {
                    "text": q_text,
                    "A": a_val,
                    "B": b_val,
                    "C": c_val,
                    "D": d_val,
                    "correct": corr_val,
                }
            )
            parsed_questions.append(
                Question(
                    question_text=q_text,
                    options={"A": a_val, "B": b_val, "C": c_val, "D": d_val},
                    correct_option=corr_val,
                    position=idx + 1,
                )
            )

        if not draft_questions:
            draft_questions.append(
                {"text": "", "A": "", "B": "", "C": "", "D": "", "correct": "A"}
            )

        draft = {
            "title": title,
            "category": category,
            "author": author,
            "description": description,
            "questions": draft_questions,
        }

        try:
            new_quiz = Quiz(
                title=title,
                category=category,
                description=description,
                author=author,
                questions=parsed_questions,
            )
            quiz_id = db.create_quiz(new_quiz)
            flash(g.t["msg_quiz_created"], "success")
            return redirect(url_for("quiz_results", quiz_id=quiz_id))
        except ValidationError as exc:
            flash(exc.get_message(g.lang), "error")
            return render_template("create_quiz.html", draft=draft), 400
        except Exception:
            flash(g.t["err_500_desc"], "error")
            return render_template("create_quiz.html", draft=draft), 400

    @app.route("/quizzes/<int:quiz_id>/take", methods=["GET", "POST"])
    def take_quiz(quiz_id: int):
        quiz = db.get_quiz(quiz_id)
        if not quiz:
            abort(404)

        if request.method == "GET":
            return render_template(
                "take_quiz.html",
                quiz=quiz,
                student_name="",
                saved_choices={},
                prev_duration=0,
                prev_tabs=0,
                prev_copies=0,
            )

        student_name = request.form.get("student_name", "")
        duration_seconds = _safe_int(request.form.get("duration_seconds"), 0)
        tab_switches = _safe_int(request.form.get("tab_switches"), 0)
        copy_attempts = _safe_int(request.form.get("copy_attempts"), 0)

        submitted_answers: Dict[int, str] = {}
        for question in quiz.questions:
            choice = request.form.get(f"q_{question.id}", "").strip().upper()
            if choice:
                submitted_answers[question.id] = choice

        try:
            attempt_id = db.save_attempt(
                quiz,
                student_name,
                submitted_answers,
                duration_seconds=duration_seconds,
                tab_switches=tab_switches,
                copy_attempts=copy_attempts,
            )
            flash(g.t["msg_attempt_saved"], "success")
            return redirect(url_for("attempt_detail", attempt_id=attempt_id))
        except ValidationError as exc:
            flash(exc.get_message(g.lang), "error")
            return (
                render_template(
                    "take_quiz.html",
                    quiz=quiz,
                    student_name=student_name,
                    saved_choices=submitted_answers,
                    prev_duration=duration_seconds,
                    prev_tabs=tab_switches,
                    prev_copies=copy_attempts,
                ),
                400,
            )
        except Exception:
            flash(g.t["err_500_desc"], "error")
            return (
                render_template(
                    "take_quiz.html",
                    quiz=quiz,
                    student_name=student_name,
                    saved_choices=submitted_answers,
                    prev_duration=duration_seconds,
                    prev_tabs=tab_switches,
                    prev_copies=copy_attempts,
                ),
                400,
            )

    @app.route("/attempts/<int:attempt_id>")
    def attempt_detail(attempt_id: int):
        attempt = db.get_attempt_detail(attempt_id)
        if not attempt:
            abort(404)
        return render_template("attempt_result.html", attempt=attempt)

    @app.route("/quizzes/<int:quiz_id>/results")
    def quiz_results(quiz_id: int):
        quiz = db.get_quiz(quiz_id)
        if not quiz:
            abort(404)

        attempts = db.get_quiz_attempts(quiz_id)
        summary = QuizAnalytics.summarize_attempts(attempts)
        hardest = db.get_hardest_questions(quiz_id=quiz_id, limit=50)

        return render_template(
            "quiz_results.html",
            quiz=quiz,
            attempts=attempts,
            summary=summary,
            hardest_questions=hardest,
        )

    @app.errorhandler(404)
    def handle_not_found(_err):
        return (
            render_template(
                "error.html",
                code=404,
                title=g.t["err_404_title"],
                description=g.t["err_404_desc"],
            ),
            404,
        )

    @app.errorhandler(500)
    def handle_server_error(_err):
        return (
            render_template(
                "error.html",
                code=500,
                title=g.t["err_500_title"],
                description=g.t["err_500_desc"],
            ),
            500,
        )

    return app


app = create_app()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
