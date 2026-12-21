/**
 * Quiz Factory — Cloud Edition (Firebase Hosting + Cloud Firestore)
 * Mirrors the Python Flask + SQLite architecture in real-time cloud storage:
 *   - Collections: `quizzes` and `attempts` (connected via quiz_id)
 *   - Bilingual RU | EN UI with ASC Swiss-Industrial Design
 *   - Built-in AI Quiz Generator (by topic & pasted lecture notes)
 *   - Live Anti-Cheating Proctoring Shield (tab switches, copy/paste, speed anomaly)
 *   - Per-quiz Results Tables & "Questions Students Get Wrong Most Often" Analytics
 */
(function () {
  "use strict";

  var STUDENT_PORTAL_URL = "https://alym-quiz-students-2026.web.app";
  var CATEGORIES = [
    "Python & Backend",
    "Databases & SQL",
    "Web & Networks",
    "Algorithms & CS",
    "Cybersecurity & AI",
    "General"
  ];
  var OPTION_KEYS = ["A", "B", "C", "D"];

  // =========================================================================
  // 1. BILINGUAL RU / EN DICTIONARY
  // =========================================================================
  var I18N = {
    ru: {
      nav_catalog: "Каталог квизов",
      nav_create: "AI-Конструктор",
      nav_analytics: "Аналитика ошибок",
      nav_results: "Античит-журнал",
      nav_cta: "Создать с ИИ",
      hero_eyebrow: "AI-ГЕНЕРАЦИЯ И АНТИЧИТ-КОНТРОЛЬ",
      hero_scroll: "ЛИСТАЙТЕ ВНИЗ ДЛЯ ОБЗОРА",
      hero_h1_line1: "КВИЗЫ,",
      hero_h1_line2: "ДВИГАЮЩИЕ",
      hero_h1_line3: "ЗНАНИЯ ВПЕРЁД",
      hero_desc: "Создавайте тесты вручную или за секунды с помощью ИИ, проверяйте знания студентов с системой Anti-Cheating (детектор вкладок, копирования и скорости) и анализируйте сложные вопросы.",
      hero_btn_explore: "Открыть каталог",
      hero_btn_create: "Сгенерировать тест с ИИ",
      hero_trusted: "PYTHON • FIREBASE CLOUD • ANTI-CHEAT SHIELD",
      hero_corner_note: "ЗАЩИТА ОТ СПИСЫВАНИЯ",
      sec2_kicker: "НАШ ФОКУС",
      sec2_h2_1: "ТОЧНОСТЬ",
      sec2_h2_2: "И КОНТРОЛЬ",
      sec2_h2_3: "ЧЕСТНОСТИ",
      sec2_p1: "ИИ-генерация тестов по теме или конспекту.",
      sec2_p2: "Античит-мониторинг вкладок, копирования и времени.",
      sec2_p3: "Рейтинг вопросов с наибольшим числом ошибок.",
      sec2_link: "Перейти к сложным вопросам",
      stat_quizzes: "Активных квизов в БД",
      stat_questions: "Спроектировано вопросов",
      stat_accuracy: "Средняя точность ответов",
      stat_attempts: "Проверенных попыток (Anti-Cheat)",
      sec3_kicker: "ПРОИЗВОДСТВЕННЫЙ ЦЕХ",
      sec3_h2_1: "ТЕСТЫ",
      sec3_h2_2: "ДЛЯ СЛОЖНЫХ",
      sec3_h2_3: "ЗАДАЧ",
      sec3_desc: "Выберите готовый квиз для прохождения с активным Anti-Cheat щитом или создайте новый тест через ИИ-генератор.",
      sec3_btn_all: "Создать квиз с ИИ",
      filter_all: "Все категории",
      search_placeholder: "Поиск по названию или автору...",
      search_btn: "Найти",
      card_questions: "вопр.",
      card_attempts: "попыток",
      card_avg: "средний балл",
      card_author: "Автор",
      card_take: "Пройти квиз",
      card_results: "Результаты",
      copy_student_link: "Ссылка ученикам",
      copied_student_link: "✓ Скопировано!",
      student_share_title: "Ссылка для учеников (отдельный домен)",
      student_code_label: "Код квиза",
      empty_quizzes: "Квизы по вашему запросу не найдены. Сгенерируйте первый тест через ИИ!",
      hard_kicker: "ТЕЛЕМЕТРИЯ ОШИБОК",
      hard_title: "Вопросы, в которых ошибаются чаще всего",
      hard_desc: "Автоматический рейтинг самых трудных вопросов на основе всех сохранённых попыток студентов.",
      col_rank: "#",
      col_question: "Вопрос и квиз",
      col_correct: "Верный ответ",
      col_wrong_count: "Ошибок / Ответов",
      col_wrong_rate: "Доля ошибок",
      recent_kicker: "АНТИЧИТ-ЖУРНАЛ БАЗЫ ДАННЫХ",
      recent_title: "Последние попытки студентов и проверка Cheating",
      col_student: "Студент",
      col_quiz: "Квиз",
      col_score: "Баллы",
      col_percent: "Результат",
      col_integrity: "Anti-Cheat статус",
      col_date: "Дата и время",
      col_action: "Разбор",
      view_detail: "Открыть",
      no_attempts: "Пока нет сохранённых попыток. Пройдите любой квиз первым!",
      sec4_left: "СОЗДАНО ДЛЯ ЧЕСТНОЙ ПРОВЕРКИ ЗНАНИЙ",
      sec4_kicker: "РЕАЛЬНЫЙ РЕЗУЛЬТАТ",
      sec4_h2_1: "ИНТЕЛЛЕКТ",
      sec4_h2_2: "ЧЕСТНОСТЬ",
      sec4_h2_3: "ПРОГРЕСС",
      sec4_desc: "Генерируйте тесты с помощью ИИ за секунды и выявляйте попытки списывания автоматически на любом смартфоне и ПК.",
      sec4_btn: "Смотреть аналитику",
      sec4_orange_1: "СОЗДАЙТЕ",
      sec4_orange_2: "КВИЗ ЧЕРЕЗ ИИ",
      sec4_orange_3: "ЗА 5 СЕКУНД",
      footer_follow: "Стек проекта",
      footer_rights: "© 2026 Quiz Factory — Group 3 Project (Python + Firebase Cloud).",
      create_kicker: "КОНСТРУКТОР ПРЕПОДАВАТЕЛЯ + ИИ",
      create_title_1: "СОЗДАНИЕ",
      create_title_2: "НОВОГО КВИЗА",
      create_subtitle: "Сгенерируйте вопросы автоматически с помощью ИИ по теме или тексту конспекта — либо заполните конструктор вручную.",
      ai_badge: "AI QUIZ GENERATOR",
      ai_title: "Сгенерировать квиз с помощью ИИ",
      ai_desc: "Укажите тему (например: Python ООП, SQL базы данных, Кибербезопасность, Алгоритмы, Веб-сети) или вставьте текст лекции — ИИ сам соберёт вопросы и варианты ответов.",
      ai_topic_label: "Тема для ИИ-генерации",
      ai_topic_ph: "Например: Основы Python и структуры данных",
      ai_count_label: "Кол-во вопросов",
      ai_diff_label: "Уровень сложности",
      ai_notes_label: "Текст лекции / конспект (необязательно — ИИ извлечёт вопросы из текста)",
      ai_notes_ph: "Вставьте сюда абзац лекции или определения (например: Инкапсуляция — это сокрытие внутренней реализации объекта...)",
      ai_btn_generate: "⚡ Сгенерировать вопросы через ИИ",
      ai_chip_python: "Python и ООП",
      ai_chip_sql: "SQL и Базы данных",
      ai_chip_sec: "Кибербезопасность",
      ai_chip_algo: "Алгоритмы и CS",
      ai_status_ready: "✓ ИИ сгенерировал вопросы! Проверьте их ниже и нажмите «Сохранить и опубликовать».",
      ai_err_empty: "Укажите тему квиза или вставьте текст конспекта для ИИ-генерации.",
      field_title: "Название квиза",
      field_title_ph: "Например: Основы алгоритмов и структур данных",
      field_category: "Категория",
      field_author: "Имя преподавателя (вымышленное)",
      field_author_ph: "Например: Prof. N. Asanov",
      field_desc: "Краткое описание",
      field_desc_ph: "О чём этот тест и какие темы он проверяет...",
      questions_heading: "Вопросы теста",
      question_label: "ВОПРОС",
      question_ph: "Введите формулировку вопроса...",
      option_ph: "Вариант ответа",
      correct_label: "Правильный ответ",
      btn_add_q: "+ Добавить вопрос",
      btn_remove_q: "Удалить",
      btn_publish: "Сохранить и опубликовать квиз",
      btn_back: "← На главную",
      take_kicker: "РЕЖИМ ТЕСТИРОВАНИЯ • ANTI-CHEAT ACTIVE",
      take_student_label: "Ваше имя или студенческий никнейм (вымышленный)",
      take_student_ph: "Например: student_aidar",
      take_submit: "Завершить тест и узнать баллы →",
      take_view_table: "Таблица результатов квиза",
      ac_shield_title: "ANTI-CHEAT SHIELD: АКТИВЕН",
      ac_shield_hint: "Система фиксирует уход со вкладки (ChatGPT/поиск), копирование текста вопросов и аномальную скорость ответов.",
      ac_timer: "Время",
      ac_tabs: "Уходы со вкладки",
      ac_copies: "Копирования",
      ac_warn_tab: "⚠ Внимание: зафиксировано переключение вкладки! Это отразится в Anti-Cheat отчёте преподавателя.",
      ac_warn_copy: "⚠ Внимание: попытка копирования/вставки текста вопроса зафиксирована системой Anti-Cheat!",
      cheat_clean: "✓ ЧЕСТНО",
      cheat_suspicious: "⚠ ПОДОЗРИТЕЛЬНО",
      cheat_cheating: "🚨 CHEATING (СПИСЫВАНИЕ)",
      ac_report_title: "Протокол проверки честности (Anti-Cheating Detector)",
      ac_risk_score: "Риск списывания",
      ac_duration: "Время прохождения",
      ac_sec: "сек.",
      ac_verdict: "Детали телеметрии",
      res_kicker: "ПРОТОКОЛ ПРОВЕРКИ + ANTI-CHEAT",
      res_student: "Участник",
      res_score_label: "Набрано баллов",
      res_accuracy_label: "Точность",
      res_time_label: "Сохранено в БД",
      res_breakdown_title: "Подробный разбор правильных ответов",
      badge_correct: "ВЕРНО",
      badge_wrong: "ОШИБКА",
      your_answer: "Ваш ответ",
      correct_answer: "Правильный ответ",
      btn_retry: "Пройти ещё раз",
      btn_all_results: "Все результаты этого квиза",
      qres_kicker: "СТАТИСТИКА, РЕЗУЛЬТАТЫ И ANTI-CHEAT",
      qres_attempts_title: "Таблица всех попыток по квизу (с детектором списывания)",
      qres_hardest_title: "Самые сложные вопросы этого квиза",
      kpi_attempts: "Всего попыток",
      kpi_avg: "Средний результат",
      kpi_best: "Лучший результат",
      kpi_flagged: "Подозрения на Cheating",
      msg_quiz_created: "Квиз успешно создан и сохранён в облачной базе данных Firestore!",
      msg_attempt_saved: "Попытка и Anti-Cheat отчёт сохранены в БД! Ниже показаны ваш счёт и правильные ответы.",
      err_title_short: "Название квиза должно содержать минимум 3 символа.",
      err_author_short: "Укажите имя преподавателя / автора (минимум 2 символа).",
      err_q_short: "Текст каждого вопроса должен содержать минимум 5 символов.",
      err_opt_empty: "Все варианты ответов A, B, C, D должны быть заполнены.",
      err_student_short: "Введите ваше имя или никнейм (минимум 2 символа).",
      err_unanswered: "Пожалуйста, выберите ответ для вопроса №"
    },
    en: {
      nav_catalog: "Quiz Catalog",
      nav_create: "AI Quiz Studio",
      nav_analytics: "Error Analytics",
      nav_results: "Anti-Cheat Log",
      nav_cta: "Create with AI",
      hero_eyebrow: "AI QUIZ GENERATION & ANTI-CHEATING",
      hero_scroll: "SCROLL FOR A CLOSER LOOK",
      hero_h1_line1: "STRUCTURES",
      hero_h1_line2: "THAT TEST",
      hero_h1_line3: "THE MIND",
      hero_desc: "Generate multiple-choice quizzes in seconds with AI, grade students with live Anti-Cheating detection (tab switches, copy attempts & speed anomalies), and track the most missed questions.",
      hero_btn_explore: "Explore quizzes",
      hero_btn_create: "Generate quiz with AI",
      hero_trusted: "PYTHON • FIREBASE CLOUD • ANTI-CHEAT SHIELD",
      hero_corner_note: "ANTI-CHEAT PROCTORING",
      sec2_kicker: "OUR FOCUS",
      sec2_h2_1: "PRECISION",
      sec2_h2_2: "AND EXAM",
      sec2_h2_3: "INTEGRITY",
      sec2_p1: "AI-powered quiz synthesis from topics or lecture notes.",
      sec2_p2: "Live anti-cheating tab, copy, and speed telemetry.",
      sec2_p3: "Real-time most-missed question analytics.",
      sec2_link: "Inspect hardest questions",
      stat_quizzes: "Quizzes in database",
      stat_questions: "Engineered questions",
      stat_accuracy: "Average student accuracy",
      stat_attempts: "Proctored attempts (Anti-Cheat)",
      sec3_kicker: "QUIZ CATALOG",
      sec3_h2_1: "QUIZZES",
      sec3_h2_2: "FOR A COMPLEX",
      sec3_h2_3: "TOMORROW",
      sec3_desc: "Take an assessment under the Anti-Cheat Shield or build a new quiz automatically with our AI Studio.",
      sec3_btn_all: "Generate quiz with AI",
      filter_all: "All categories",
      search_placeholder: "Search by title or teacher...",
      search_btn: "Filter",
      card_questions: "qns",
      card_attempts: "attempts",
      card_avg: "avg score",
      card_author: "Author",
      card_take: "Take quiz",
      card_results: "Results",
      copy_student_link: "Student Link",
      copied_student_link: "✓ Copied!",
      student_share_title: "Share with Students (Separate Domain)",
      student_code_label: "Quiz Code",
      empty_quizzes: "No quizzes matched your filter. Generate one with AI!",
      hard_kicker: "ERROR TELEMETRY",
      hard_title: "Questions Students Get Wrong Most Often",
      hard_desc: "Automated ranking of the hardest questions calculated across all saved student attempts.",
      col_rank: "#",
      col_question: "Question & Quiz",
      col_correct: "Correct Answer",
      col_wrong_count: "Wrong / Total",
      col_wrong_rate: "Error Rate",
      recent_kicker: "ANTI-CHEAT DATABASE LEDGER",
      recent_title: "Recent Student Attempts & Cheating Detection",
      col_student: "Student",
      col_quiz: "Quiz",
      col_score: "Score",
      col_percent: "Accuracy",
      col_integrity: "Anti-Cheat Status",
      col_date: "Submitted At",
      col_action: "Review",
      view_detail: "Inspect",
      no_attempts: "No attempts recorded yet. Be the first to take a quiz!",
      sec4_left: "BUILT FOR VERIFIED ACADEMIC INTEGRITY",
      sec4_kicker: "REAL-WORLD IMPACT",
      sec4_h2_1: "AI STUDIO",
      sec4_h2_2: "INTEGRITY",
      sec4_h2_3: "PROGRESS",
      sec4_desc: "Generate quizzes with AI in seconds, share the public link on any smartphone, and automatically flag cheating behavior.",
      sec4_btn: "See error analytics",
      sec4_orange_1: "GENERATE",
      sec4_orange_2: "AN AI QUIZ",
      sec4_orange_3: "RIGHT NOW",
      footer_follow: "Tech Stack",
      footer_rights: "© 2026 Quiz Factory — Group 3 Project (Python + Firebase Cloud).",
      create_kicker: "TEACHER STUDIO + AI GENERATOR",
      create_title_1: "ENGINEER",
      create_title_2: "A NEW QUIZ",
      create_subtitle: "Generate multiple-choice questions automatically with AI from any topic or pasted lecture notes — or edit manually below.",
      ai_badge: "AI QUIZ GENERATOR",
      ai_title: "Generate Quiz with AI",
      ai_desc: "Enter a topic (e.g. Python OOP, SQL Databases, Cybersecurity, Algorithms, Web & HTTP) or paste lecture notes — AI will draft questions and 4 options automatically.",
      ai_topic_label: "AI Quiz Topic",
      ai_topic_ph: "e.g. Python OOP & Data Structures",
      ai_count_label: "Question Count",
      ai_diff_label: "Difficulty",
      ai_notes_label: "Lecture Notes / Study Text (optional — AI extracts questions from your text)",
      ai_notes_ph: "Paste study material or definitions here (e.g. Encapsulation is bundling data and methods inside a class...)",
      ai_btn_generate: "⚡ Generate Questions with AI",
      ai_chip_python: "Python & OOP",
      ai_chip_sql: "SQL & Databases",
      ai_chip_sec: "Cybersecurity",
      ai_chip_algo: "Algorithms & CS",
      ai_status_ready: "✓ AI generated your quiz draft! Review below and click 'Save & Publish Quiz'.",
      ai_err_empty: "Enter a quiz topic or paste study text for AI generation.",
      field_title: "Quiz Title",
      field_title_ph: "e.g. Data Structures & Algorithms Fundamentals",
      field_category: "Category",
      field_author: "Teacher Name (invented)",
      field_author_ph: "e.g. Prof. N. Asanov",
      field_desc: "Short Description",
      field_desc_ph: "Describe what skills or topics this quiz evaluates...",
      questions_heading: "Multiple-Choice Questions",
      question_label: "QUESTION",
      question_ph: "Enter question prompt...",
      option_ph: "Answer option",
      correct_label: "Correct Option",
      btn_add_q: "+ Add Question",
      btn_remove_q: "Remove",
      btn_publish: "Save & Publish Quiz",
      btn_back: "← Back to Catalog",
      take_kicker: "ASSESSMENT TERMINAL • ANTI-CHEAT ACTIVE",
      take_student_label: "Your Name or Student Nickname (invented)",
      take_student_ph: "e.g. student_aidar",
      take_submit: "Submit Answers & View Score →",
      take_view_table: "View Quiz Results Table",
      ac_shield_title: "ANTI-CHEAT SHIELD: ACTIVE",
      ac_shield_hint: "Proctoring monitors tab switching (AI/search lookup), copying question prompts, and abnormal answering speed.",
      ac_timer: "Elapsed",
      ac_tabs: "Tab Switches",
      ac_copies: "Copy Events",
      ac_warn_tab: "⚠ Warning: Tab switch detected! This event is logged in the teacher's Anti-Cheat report.",
      ac_warn_copy: "⚠ Warning: Copying/pasting quiz content detected and logged by Anti-Cheat!",
      cheat_clean: "✓ CLEAN",
      cheat_suspicious: "⚠ SUSPICIOUS",
      cheat_cheating: "🚨 CHEATING DETECTED",
      ac_report_title: "Academic Integrity Report (Anti-Cheating Detector)",
      ac_risk_score: "Cheating Risk",
      ac_duration: "Completion Time",
      ac_sec: "sec",
      ac_verdict: "Telemetry Signals",
      res_kicker: "GRADING & ANTI-CHEAT REPORT",
      res_student: "Student",
      res_score_label: "Final Score",
      res_accuracy_label: "Accuracy",
      res_time_label: "Saved to DB",
      res_breakdown_title: "Detailed Review & Correct Answers",
      badge_correct: "CORRECT",
      badge_wrong: "INCORRECT",
      your_answer: "Your answer",
      correct_answer: "Correct answer",
      btn_retry: "Retake Quiz",
      btn_all_results: "View Results Table for This Quiz",
      qres_kicker: "QUIZ RESULTS & ANTI-CHEAT TELEMETRY",
      qres_attempts_title: "Saved Attempts Table (with Cheating Detection)",
      qres_hardest_title: "Questions Missed Most Often in This Quiz",
      kpi_attempts: "Total Attempts",
      kpi_avg: "Average Score",
      kpi_best: "Top Score",
      kpi_flagged: "Cheating Alerts",
      msg_quiz_created: "Quiz created and saved permanently in Cloud Firestore!",
      msg_attempt_saved: "Attempt & Anti-Cheat report saved! Review your score and answers below.",
      err_title_short: "Quiz title must be at least 3 characters long.",
      err_author_short: "Please enter the teacher / author name (at least 2 characters).",
      err_q_short: "Every question prompt must be at least 5 characters long.",
      err_opt_empty: "All answer options A, B, C, D must be filled in.",
      err_student_short: "Please enter your name or nickname (at least 2 characters).",
      err_unanswered: "Please select an answer for question #"
    }
  };

  // =========================================================================
  // 2. BUILT-IN AI QUIZ GENERATOR BANKS & NLP SYNTHESIZER
  // =========================================================================
  var AI_BANKS = {
    python: {
      category: "Python & Backend",
      ru: [
        { text: "Какой тип данных в Python является неизменяемым (immutable)?", A: "list (список)", B: "dict (словарь)", C: "tuple (кортеж)", D: "set (множество)", correct: "C" },
        { text: "Что делает ключевое слово `yield` внутри функции Python?", A: "Немедленно завершает всю программу", B: "Превращает функцию в генератор значений", C: "Создаёт приватный класс", D: "Удаляет локальные переменные", correct: "B" },
        { text: "Какой декоратор объявляет метод без параметров `self` и `cls`?", A: "@staticmethod", B: "@property", C: "@classmethod", D: "@abstractmethod", correct: "A" },
        { text: "Что вернёт выражение `len({1, 2, 2, 3, 3, 3})` в Python?", A: "6", B: "3", C: "1", D: "TypeError", correct: "B" },
        { text: "Какая конструкция гарантирует автоматическое закрытие файла после работы?", A: "open('data.txt').auto()", B: "with open('data.txt') as f:", C: "try open('data.txt'):", D: "close('data.txt')", correct: "B" },
        { text: "Для чего используется виртуальное окружение `venv` в Python?", A: "Изоляция зависимостей конкретного проекта", B: "Шифрование базы данных SQLite", C: "Ускорение CSS в браузере", D: "Замена Git-репозитория", correct: "A" }
      ],
      en: [
        { text: "Which built-in Python data type is immutable?", A: "list", B: "dict", C: "tuple", D: "set", correct: "C" },
        { text: "What does the `yield` keyword turn a Python function into?", A: "A lazy generator function", B: "A static constructor", C: "A thread lock", D: "A C extension", correct: "A" },
        { text: "What is the result of `len({1, 2, 2, 3, 3, 3})` in Python?", A: "6", B: "3", C: "2", D: "TypeError", correct: "B" },
        { text: "Which statement guarantees a file is closed automatically?", A: "using open('f.txt')", B: "with open('f.txt') as f:", C: "auto open('f.txt')", D: "defer open('f.txt')", correct: "B" },
        { text: "Which decorator defines a method receiving neither `self` nor `cls`?", A: "@staticmethod", B: "@classmethod", C: "@property", D: "@dataclass", correct: "A" }
      ]
    },
    sql: {
      category: "Databases & SQL",
      ru: [
        { text: "Какой SQL-оператор фильтрует сгруппированные строки после `GROUP BY`?", A: "WHERE", B: "HAVING", C: "ORDER BY", D: "LIMIT", correct: "B" },
        { text: "Что гарантирует первичный ключ `PRIMARY KEY` в таблице БД?", A: "Уникальность и отсутствие NULL для каждой записи", B: "Удаление таблицы после рестарта", C: "Хранение только текста", D: "Отключение индексов", correct: "A" },
        { text: "Какая функция SQL возвращает количество строк выборки?", A: "SUM()", B: "TOTAL()", C: "COUNT()", D: "LEN()", correct: "C" },
        { text: "Как параметризованные запросы (`?`) защищают базу данных?", A: "Предотвращают SQL-инъекции", B: "Сжимают изображения", C: "Ускоряют загрузку шрифтов", D: "Отключают внешние ключи", correct: "A" },
        { text: "Что делает правило `ON DELETE CASCADE` во внешнем ключе?", A: "Автоматически удаляет связанные дочерние строки при удалении родителя", B: "Блокирует все SELECT-запросы", C: "Объединяет две базы", D: "Меняет тип столбца", correct: "A" }
      ],
      en: [
        { text: "Which SQL clause filters groups created by `GROUP BY`?", A: "WHERE", B: "HAVING", C: "DISTINCT", D: "OFFSET", correct: "B" },
        { text: "What does a `PRIMARY KEY` constraint guarantee?", A: "Unique and NOT NULL row identifiers", B: "Automatic table reset on restart", C: "Text-only columns", D: "No foreign keys", correct: "A" },
        { text: "How do parameterized SQL queries (`?` placeholders) protect an app?", A: "They prevent SQL injection attacks", B: "They compress CSS", C: "They replace HTML", D: "They drop indexes", correct: "A" },
        { text: "What happens under `ON DELETE CASCADE` when a parent row is deleted?", A: "Referencing child rows are deleted automatically", B: "The table becomes read-only", C: "Child keys become primary", D: "Nothing happens", correct: "A" }
      ]
    },
    security: {
      category: "Cybersecurity & AI",
      ru: [
        { text: "Как называется атака с поддельными письмами/сайтами для кражи паролей и кодов?", A: "Фишинг (Phishing)", B: "Рефакторинг", C: "Шардирование", D: "Кэширование", correct: "A" },
        { text: "Как безопасно хранить пароли пользователей в базе данных?", A: "В открытом тексте", B: "В виде криптографического хеша с солью (bcrypt / Argon2)", C: "В README.md на GitHub", D: "В комментариях HTML", correct: "B" },
        { text: "Почему секретные API-ключи нельзя выкладывать в публичный GitHub?", A: "Боты находят их за секунды и похищают доступ", B: "Git не принимает строки длиннее 30 символов", C: "Из-за этого ломается вёрстка CSS", D: "Python перестаёт компилироваться", correct: "A" },
        { text: "Какой сигнал телеметрии указывает на списывание (Cheating) в онлайн-тесте?", A: "Многократный уход со вкладки, копирование вопроса и ответ за 1 сек.", B: "Чтение вопроса в течение 25 секунд", C: "Открытие теста с телефона", D: "Смена языка RU/EN", correct: "A" }
      ],
      en: [
        { text: "What is an attack using deceptive links or messages to steal credentials?", A: "Phishing", B: "Normalization", C: "Memoization", D: "Caching", correct: "A" },
        { text: "How must user passwords be stored in a database?", A: "Plaintext string", B: "Salted cryptographic hash (bcrypt / Argon2)", C: "Inside README.md", D: "Browser localStorage", correct: "B" },
        { text: "Why must secret API keys never be pushed to public GitHub repos?", A: "Automated bots scrape exposed keys within seconds", B: "Git blocks uppercase characters", C: "CSS stops rendering", D: "SQLite fails to start", correct: "A" },
        { text: "Which proctoring signal strongly indicates online quiz cheating?", A: "Frequent tab switches, copying prompts, and sub-2-second answers", B: "Reading questions carefully for 30 seconds", C: "Testing on a smartphone", D: "Switching UI language", correct: "A" }
      ]
    },
    algorithms: {
      category: "Algorithms & CS",
      ru: [
        { text: "Какова временная сложность бинарного поиска в отсортированном массиве?", A: "O(log N)", B: "O(N^2)", C: "O(2^N)", D: "O(N!)", correct: "A" },
        { text: "По какому принципу работает структура данных Стек (Stack)?", A: "LIFO — последним пришёл, первым ушёл", B: "FIFO — первым пришёл, первым ушёл", C: "Случайный доступ", D: "Двоичное дерево", correct: "A" },
        { text: "Что предотвращает бесконечный вызов в рекурсивной функции?", A: "Базовый случай (условие выхода)", B: "Глобальный список", C: "Цикл while True", D: "Сетевой запрос", correct: "A" },
        { text: "Какой алгоритм обходит граф по слоям с использованием очереди (Queue)?", A: "Поиск в ширину (BFS)", B: "Пузырьковая сортировка", C: "Быстрое возведение в степень", D: "Линейный поиск", correct: "A" }
      ],
      en: [
        { text: "What is the time complexity of binary search on a sorted array?", A: "O(log N)", B: "O(N^2)", C: "O(N!)", D: "O(2^N)", correct: "A" },
        { text: "Which ordering rule defines a Stack data structure?", A: "LIFO (Last-In, First-Out)", B: "FIFO (First-In, First-Out)", C: "Random heap", D: "Hash bucket", correct: "A" },
        { text: "What prevents infinite recursion in a recursive function?", A: "A proper base case", B: "Global mutable state", C: "Nested while loops", D: "CSS media queries", correct: "A" },
        { text: "Which graph algorithm explores nodes level by level with a Queue?", A: "Breadth-First Search (BFS)", B: "Bubble Sort", C: "Selection Sort", D: "Linear Scan", correct: "A" }
      ]
    }
  };

  function shuffleOptions(item) {
    var correctVal = item[item.correct];
    var arr = [item.A, item.B, item.C, item.D];
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    var out = { text: item.text };
    var newCorr = "A";
    OPTION_KEYS.forEach(function (k, idx) {
      out[k] = arr[idx];
      if (arr[idx] === correctVal) newCorr = k;
    });
    out.correct = newCorr;
    return out;
  }

  function generateQuizWithAI(topic, count, difficulty, sourceText, lang) {
    var cleanTopic = (topic || "").trim();
    var cleanSource = (sourceText || "").trim();
    if (!cleanTopic && !cleanSource) {
      throw new Error(I18N[lang].ai_err_empty);
    }
    if (!cleanTopic) {
      cleanTopic = cleanSource.split(/\s+/).slice(0, 5).join(" ") + "...";
    }

    var questions = [];
    // A. Extract from pasted lecture notes
    if (cleanSource.length >= 35) {
      var sents = cleanSource.split(/(?<=[.!?])\s+|\n+/).filter(function (s) { return s.trim().length >= 25; });
      var words = (cleanSource.match(/[A-Za-zА-Яа-яЁё0-9_-]{5,}/g) || []).filter(function (w, idx, self) {
        return self.indexOf(w) === idx;
      });

      sents.slice(0, 5).forEach(function (sent) {
        var m = sent.trim().match(/^([A-Za-zА-Яа-яЁё0-9_ /()-]{3,45})\s+(?:—|-|–|это|is|means)\s+(.{12,160})$/i);
        if (m) {
          var term = m[1].trim();
          var defText = m[2].replace(/[.]+$/, "").trim();
          var dist = words.filter(function (w) { return w.toLowerCase() !== term.toLowerCase(); }).slice(0, 3);
          while (dist.length < 3) {
            dist.push(lang === "en" ? "Static Proxy" : "Системный буфер", lang === "en" ? "Runtime Node" : "Внешний модуль", lang === "en" ? "Index Layer" : "Статический индекс");
          }
          questions.push(shuffleOptions({
            text: lang === "en" ? 'Which concept matches: "' + defText + '"?' : "Какое понятие соответствует определению: «" + defText + "»?",
            A: term, B: dist[0], C: dist[1], D: dist[2], correct: "A"
          }));
        }
      });
    }

    // B. Match domain knowledge bank
    var combined = (cleanTopic + " " + cleanSource).toLowerCase();
    var domainKey = "";
    if (/python|питон|flask|django|ооп|oop|класс|class/.test(combined)) domainKey = "python";
    else if (/sql|баз|database|таблиц|table|firestore/.test(combined)) domainKey = "sql";
    else if (/безопасн|security|cyber|кибер|скам|фишинг|cheat|ии|ai/.test(combined)) domainKey = "security";
    else if (/алгоритм|algorithm|структур|бинарн|рекурс|граф|стек/.test(combined)) domainKey = "algorithms";

    var category = domainKey ? AI_BANKS[domainKey].category : "General";
    if (domainKey) {
      var pool = AI_BANKS[domainKey][lang].slice();
      pool.sort(function () { return Math.random() - 0.5; });
      pool.forEach(function (q) {
        if (questions.length < count) questions.push(shuffleOptions(q));
      });
    }

    // C. Fill remaining slots with topic-specific analytical questions
    var templates = lang === "en" ? [
      { text: "What is the core engineering principle when working with '" + cleanTopic + "'?", A: "Structured design, input validation, and clear error handling", B: "Skipping edge-case verification entirely", C: "Using random unverified constants", D: "Deleting historical telemetry", correct: "A" },
      { text: "Which method best verifies real understanding of '" + cleanTopic + "'?", A: "Solving practical test scenarios and reviewing mistakes", B: "Memorizing titles without practice", C: "Answering randomly in under 1 second", D: "Disabling feedback reports", correct: "A" },
      { text: "What should be the first step when debugging an error in '" + cleanTopic + "'?", A: "Reproduce the issue, isolate inputs, and inspect data", B: "Erase the database immediately", C: "Hide all error alerts", D: "Deploy broken code without testing", correct: "A" },
      { text: "Why is modular structure valuable in '" + cleanTopic + "' (" + difficulty + " level)?", A: "Each component becomes easier to test, explain, and maintain", B: "It prevents code reuse", C: "It disables persistence", D: "It blocks mobile devices", correct: "A" }
    ] : [
      { text: "Что является главным принципом надёжной работы в теме «" + cleanTopic + "»?", A: "Чёткая архитектура, проверка данных и обработка ошибок", B: "Полный отказ от тестирования крайних случаев", C: "Использование случайных значений без проверки", D: "Удаление всей статистики", correct: "A" },
      { text: "Какой подход лучше всего проверяет реальное понимание темы «" + cleanTopic + "»?", A: "Решение практических задач с разбором допущенных ошибок", B: "Заучивание заголовков без практики", C: "Случайный выбор ответа за 1 секунду", D: "Отключение проверки результатов", correct: "A" },
      { text: "С чего правильнее начинать устранение ошибки в теме «" + cleanTopic + "»?", A: "Воспроизвести сбой, проверить входные данные и локализовать причину", B: "Сразу удалить базу данных", C: "Скрыть все сообщения об ошибках", D: "Игнорировать некорректный ввод", correct: "A" },
      { text: "Зачем в задачах уровня " + difficulty + " по теме «" + cleanTopic + "» разделяют логику на модули и классы?", A: "Чтобы каждый модуль было легко тестировать, объяснять и развивать", B: "Чтобы запретить повторное использование кода", C: "Чтобы отключить сохранение данных", D: "Чтобы усложнить интерфейс", correct: "A" }
    ];

    templates.forEach(function (tpl) {
      if (questions.length < count) questions.push(shuffleOptions(tpl));
    });

    var diffBadge = { junior: "Junior", middle: "Middle", senior: "Senior" }[difficulty] || "Middle";
    return {
      title: lang === "en" ? cleanTopic.slice(0, 80) + " (" + diffBadge + " AI Quiz)" : cleanTopic.slice(0, 80) + " (AI-тест • " + diffBadge + ")",
      category: category,
      description: lang === "en"
        ? "AI-generated " + diffBadge + " assessment on '" + cleanTopic + "' (" + count + " questions)."
        : "Сгенерированный ИИ проверочный тест уровня " + diffBadge + " по теме «" + cleanTopic + "» (" + count + " вопр.).",
      questions: questions.slice(0, count)
    };
  }

  // =========================================================================
  // 3. ANTI-CHEATING DETECTOR (Mirrors models.py CheatingDetector)
  // =========================================================================
  function analyzeCheating(questionCount, durationSec, tabSwitches, copyAttempts) {
    var qCount = Math.max(1, Math.trunc(questionCount || 1));
    var dur = Math.max(0, Math.trunc(durationSec || 0));
    var tabs = Math.max(0, Math.trunc(tabSwitches || 0));
    var copies = Math.max(0, Math.trunc(copyAttempts || 0));

    var risk = 0;
    var reasons = [];

    if (tabs > 0) {
      risk += Math.min(60, tabs * 25);
      reasons.push("Tab switches: " + tabs + " | Уход со вкладки: " + tabs);
    }
    if (copies > 0) {
      risk += Math.min(50, copies * 20);
      reasons.push("Copy/Paste: " + copies + " | Копирование/вставка: " + copies);
    }
    var avgSec = dur / qCount;
    if (dur > 0 && avgSec < 2.8) {
      risk += 35;
      reasons.push("Abnormal speed (" + avgSec.toFixed(1) + "s/q) | Аномально быстро (" + avgSec.toFixed(1) + " сек/вопр.)");
    }
    risk = Math.min(100, Math.trunc(risk));

    var status = risk >= 50 ? "cheating" : (risk >= 20 ? "suspicious" : "clean");
    return {
      duration_seconds: dur,
      tab_switches: tabs,
      copy_attempts: copies,
      cheat_score: risk,
      cheat_status: status,
      cheat_reasons: reasons.length ? reasons.join("; ") : "No violations detected | Нарушений не зафиксировано"
    };
  }

  // =========================================================================
  // 4. CLOUD FIRESTORE STATE & SEED DATA
  // =========================================================================
  var db = null;
  try {
    if (window.firebase && window.QUIZ_FACTORY_FIREBASE_CONFIG) {
      firebase.initializeApp(window.QUIZ_FACTORY_FIREBASE_CONFIG);
      db = firebase.firestore();
    }
  } catch (err) {
    console.error("Firebase init error:", err);
  }

  var state = {
    lang: localStorage.getItem("qf_lang") === "en" ? "en" : "ru",
    quizzes: [],
    attempts: [],
    filterCategory: "all",
    searchQuery: "",
    activeProctorCleanup: null
  };

  function nowFormatted() {
    var d = new Date();
    var pad = function (n) { return String(n).padStart(2, "0"); };
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showFlash(msg, type) {
    var box = document.getElementById("flashContainer");
    if (!box) return;
    box.hidden = false;
    box.innerHTML =
      '<div class="alert ' + (type === "error" ? "alert--error" : "alert--success") + '" role="alert">' +
      "<span>" + esc(msg) + "</span>" +
      '<span class="mono" style="font-size:0.75rem;">' + (type === "error" ? "[INPUT CHECK]" : "[FIRESTORE OK]") + "</span>" +
      "</div>";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function clearFlash() {
    var box = document.getElementById("flashContainer");
    if (box) {
      box.hidden = true;
      box.innerHTML = "";
    }
  }

  async function seedIfEmpty() {
    if (!db) return;
    var snap = await db.collection("quizzes").limit(1).get();
    if (!snap.empty) return;

    var ts = firebase.firestore.Timestamp.now();
    var demoQuizzes = [
      {
        id: "quiz_python_oop",
        title: "Python OOP & Architecture",
        category: "Python & Backend",
        description: "Проверка понимания классов, наследования, структур данных и обработки исключений в Python.",
        author: "Prof. Timuroka (Invented)",
        created_at_str: "2026-12-17 09:30",
        questions: [
          { position: 1, question_text: "Какой метод вызывается автоматически при создании нового экземпляра класса в Python?", option_a: "__start__(self)", option_b: "__init__(self)", option_c: "__create__(self)", option_d: "__main__(self)", correct_option: "B" },
          { position: 2, question_text: "Что произойдёт при изменении изменяемого аргумента по умолчанию `def add(x, items=[])`?", option_a: "Список создаётся заново при каждом вызове функции", option_b: "Python выбросит SyntaxError при запуске файла", option_c: "Один и тот же список сохраняется и накапливает элементы между вызовами", option_d: "Список автоматически преобразуется в кортеж tuple", correct_option: "C" },
          { position: 3, question_text: "Какая сложность поиска ключа `key in my_dict` в словаре Python в среднем случае?", option_a: "O(1)", option_b: "O(log n)", option_c: "O(n)", option_d: "O(n log n)", correct_option: "A" },
          { position: 4, question_text: "Какой блок в конструкции `try ... except ... finally` выполняется всегда?", option_a: "Только except", option_b: "Только else", option_c: "Блок finally", option_d: "Ни один блок", correct_option: "C" }
        ]
      },
      {
        id: "quiz_sql_relational",
        title: "Relational Databases & SQLite",
        category: "Databases & SQL",
        description: "Ключи таблиц, внешние связи FOREIGN KEY, агрегатные функции и защита от SQL-инъекций.",
        author: "Dr. A. Kerimov (Invented)",
        created_at_str: "2026-12-17 11:00",
        questions: [
          { position: 1, question_text: "Что связывает строку дочерней таблицы со строкой родительской таблицы в реляционной БД?", option_a: "FOREIGN KEY (внешний ключ)", option_b: "UNIQUE TEXT индекс", option_c: "Оператор ORDER BY", option_d: "Временная переменная курсора", correct_option: "A" },
          { position: 2, question_text: "Как безопасно передавать пользовательский ввод в SQL-запрос в модуле sqlite3?", option_a: "Через f-строки", option_b: "Через конкатенацию строк +", option_c: "Через параметризованные запросы с плейсхолдерами (?, ?)", option_d: "Через eval()", correct_option: "C" },
          { position: 3, question_text: "В чём ключевое отличие `LEFT JOIN` от `INNER JOIN` при подсчёте статистики?", option_a: "LEFT JOIN сохраняет все записи левой таблицы, даже если совпадений справа ещё нет", option_b: "LEFT JOIN удаляет дубликаты", option_c: "INNER JOIN работает только с текстом", option_d: "Между ними нет разницы", correct_option: "A" },
          { position: 4, question_text: "Какая команда SQLite включает строгую проверку внешних ключей?", option_a: "ENABLE RELATIONS = TRUE;", option_b: "PRAGMA foreign_keys = ON;", option_c: "SET STRICT_FK = 1;", option_d: "ALTER DATABASE CHECK KEYS;", correct_option: "B" }
        ]
      },
      {
        id: "quiz_web_security",
        title: "Web Engineering & Anti-Cheating",
        category: "Cybersecurity & AI",
        description: "HTTP-методы, коды ответов сервера, защита API-ключей и детекция списывания в браузере.",
        author: "Eng. Dana_S (Invented)",
        created_at_str: "2026-12-18 10:00",
        questions: [
          { position: 1, question_text: "Какой HTTP-метод стандарта REST используется для отправки формы и создания записи в БД?", option_a: "GET", option_b: "POST", option_c: "HEAD", option_d: "OPTIONS", correct_option: "B" },
          { position: 2, question_text: "Почему секретные API-ключи нельзя выкладывать в публичный репозиторий GitHub?", option_a: "Боты сканируют коммиты за секунды и похищают доступ", option_b: "GitHub блокирует CSS", option_c: "Из-за этого не работает SQLite", option_d: "Браузер отключает шрифты", correct_option: "A" },
          { position: 3, question_text: "Какой сигнал браузера помогает выявить списывание во время онлайн-теста?", option_a: "Событие visibilitychange (переключение вкладки) и копирование текста вопроса", option_b: "Размер экрана смартфона", option_c: "Переключение языка RU/EN", option_d: "Нажатие кнопки Назад после сдачи", correct_option: "A" }
        ]
      }
    ];

    for (var i = 0; i < demoQuizzes.length; i++) {
      var qz = demoQuizzes[i];
      await db.collection("quizzes").doc(qz.id).set({
        title: qz.title,
        category: qz.category,
        description: qz.description,
        author: qz.author,
        questions: qz.questions,
        question_count: qz.questions.length,
        created_at_str: qz.created_at_str,
        created_at: ts
      });
    }

    var sampleAttempts = [
      { quiz: demoQuizzes[0], student: "alina_dev", choices: ["B", "C", "A", "C"], dur: 58, tabs: 0, copies: 0, time: "2026-12-17 10:15" },
      { quiz: demoQuizzes[0], student: "Aidar_K", choices: ["B", "A", "A", "C"], dur: 49, tabs: 0, copies: 0, time: "2026-12-17 11:40" },
      { quiz: demoQuizzes[0], student: "Daniyar_04", choices: ["B", "A", "C", "C"], dur: 39, tabs: 1, copies: 0, time: "2026-12-17 14:22" },
      { quiz: demoQuizzes[0], student: "Sofia_M", choices: ["B", "D", "B", "A"], dur: 14, tabs: 3, copies: 1, time: "2026-12-18 09:05" },
      { quiz: demoQuizzes[1], student: "Timur_B", choices: ["A", "C", "A", "B"], dur: 64, tabs: 0, copies: 0, time: "2026-12-17 12:10" },
      { quiz: demoQuizzes[1], student: "Kamila_JS", choices: ["A", "A", "B", "C"], dur: 7, tabs: 2, copies: 2, time: "2026-12-18 10:30" },
      { quiz: demoQuizzes[2], student: "bekzat_student", choices: ["B", "A", "A"], dur: 44, tabs: 0, copies: 0, time: "2026-12-18 11:12" }
    ];

    for (var s = 0; s < sampleAttempts.length; s++) {
      var sa = sampleAttempts[s];
      var score = 0;
      var ansArr = sa.quiz.questions.map(function (q, idx) {
        var sel = sa.choices[idx];
        var ok = sel === q.correct_option;
        if (ok) score += 1;
        return {
          position: idx + 1,
          question_text: q.question_text,
          selected_option: sel,
          selected_text: q["option_" + sel.toLowerCase()],
          correct_option: q.correct_option,
          correct_text: q["option_" + q.correct_option.toLowerCase()],
          is_correct: ok
        };
      });
      var total = sa.quiz.questions.length;
      var pct = Math.round((score / total) * 1000) / 10;
      var ac = analyzeCheating(total, sa.dur, sa.tabs, sa.copies);

      await db.collection("attempts").add({
        quiz_id: sa.quiz.id,
        quiz_title: sa.quiz.title,
        quiz_category: sa.quiz.category,
        student_name: sa.student,
        score: Math.trunc(score),
        total_questions: Math.trunc(total),
        percentage: pct,
        duration_seconds: ac.duration_seconds,
        tab_switches: ac.tab_switches,
        copy_attempts: ac.copy_attempts,
        cheat_score: ac.cheat_score,
        cheat_status: ac.cheat_status,
        cheat_reasons: ac.cheat_reasons,
        answers: ansArr,
        submitted_at_str: sa.time,
        created_at: firebase.firestore.Timestamp.now()
      });
    }
  }

  async function loadCloudData() {
    if (!db) return;
    await seedIfEmpty();
    var qSnap = await db.collection("quizzes").orderBy("created_at", "desc").get();
    var aSnap = await db.collection("attempts").orderBy("created_at", "desc").get();

    state.quizzes = qSnap.docs.map(function (d) {
      var data = d.data();
      data.id = d.id;
      return data;
    });
    state.attempts = aSnap.docs.map(function (d) {
      var data = d.data();
      data.id = d.id;
      return data;
    });
  }

  // =========================================================================
  // 5. ANALYTICS CALCULATIONS (Hardest Questions & Summaries)
  // =========================================================================
  function computeHardestQuestions(quizIdFilter) {
    var map = {};
    state.quizzes.forEach(function (qz) {
      if (quizIdFilter && qz.id !== quizIdFilter) return;
      (qz.questions || []).forEach(function (q, idx) {
        var key = qz.id + "::" + (idx + 1);
        map[key] = {
          quiz_id: qz.id,
          quiz_title: qz.title,
          position: idx + 1,
          question_text: q.question_text,
          correct_option: q.correct_option,
          correct_text: q["option_" + q.correct_option.toLowerCase()] || "",
          total_answers: 0,
          wrong_answers: 0
        };
      });
    });

    state.attempts.forEach(function (att) {
      if (quizIdFilter && att.quiz_id !== quizIdFilter) return;
      (att.answers || []).forEach(function (ans, idx) {
        var pos = ans.position || (idx + 1);
        var key = att.quiz_id + "::" + pos;
        if (map[key]) {
          map[key].total_answers += 1;
          if (!ans.is_correct) map[key].wrong_answers += 1;
        }
      });
    });

    var rows = Object.keys(map).map(function (k) {
      var item = map[k];
      item.wrong_rate = item.total_answers > 0
        ? Math.round((item.wrong_answers / item.total_answers) * 1000) / 10
        : 0;
      item.difficulty = item.wrong_rate >= 60 ? "critical" : (item.wrong_rate >= 35 ? "moderate" : "low");
      return item;
    });

    rows.sort(function (a, b) {
      if (b.wrong_rate !== a.wrong_rate) return b.wrong_rate - a.wrong_rate;
      return b.wrong_answers - a.wrong_answers;
    });
    return rows;
  }

  function renderCheatBadge(att, t) {
    if (att.cheat_status === "cheating") {
      return '<span class="cheat-badge cheat-badge--cheating" title="' + esc(att.cheat_reasons) + '">' + esc(t.cheat_cheating) + "</span>";
    }
    if (att.cheat_status === "suspicious") {
      return '<span class="cheat-badge cheat-badge--suspicious" title="' + esc(att.cheat_reasons) + '">' + esc(t.cheat_suspicious) + "</span>";
    }
    return '<span class="cheat-badge cheat-badge--clean" title="' + esc(att.cheat_reasons) + '">' + esc(t.cheat_clean) + "</span>";
  }

  // =========================================================================
  // 6. SHELL & VIEW RENDERERS
  // =========================================================================
  function stopProctorIfAny() {
    if (typeof state.activeProctorCleanup === "function") {
      state.activeProctorCleanup();
      state.activeProctorCleanup = null;
    }
  }

  function renderShellChrome() {
    var t = I18N[state.lang];
    document.documentElement.lang = state.lang;

    document.getElementById("langBtnRu").classList.toggle("is-active", state.lang === "ru");
    document.getElementById("langBtnEn").classList.toggle("is-active", state.lang === "en");

    var navHtml =
      '<a href="#/" class="nav-link">' + esc(t.nav_catalog) + "</a>" +
      '<a href="#/create" class="nav-link">' + esc(t.nav_create) + "</a>" +
      '<a href="#/analytics" class="nav-link">' + esc(t.nav_analytics) + "</a>" +
      '<a href="#/ledger" class="nav-link">' + esc(t.nav_results) + "</a>";

    document.getElementById("desktopNav").innerHTML = navHtml;
    document.getElementById("mobileDrawer").innerHTML =
      navHtml + '<a href="#/create" class="btn-solid-dark" style="margin-top:6px;">' + esc(t.nav_cta) + " →</a>";
    document.getElementById("navCtaBtn").innerHTML = "<span>" + esc(t.nav_cta) + '</span><span aria-hidden="true">→</span>';

    document.getElementById("footerImpact").innerHTML =
      '<div class="impact__arch">' +
        '<div class="impact__arch-tag">' + esc(t.sec4_left) + '<span class="impact__arch-slash">/</span></div>' +
        '<div class="mono" style="font-size:0.68rem;color:rgba(255,255,255,0.55);position:relative;z-index:1;">GROUP 03 // QUIZ FACTORY</div>' +
      "</div>" +
      '<div class="impact__center">' +
        '<div class="kicker"><span class="kicker__num">/ 04</span><span>' + esc(t.sec4_kicker) + "</span></div>" +
        '<h2 class="display-title impact__title">' + esc(t.sec4_h2_1) + "<br/>" + esc(t.sec4_h2_2) + '<span class="display-title__muted">' + esc(t.sec4_h2_3) + "</span></h2>" +
        '<p class="impact__desc">' + esc(t.sec4_desc) + "</p>" +
        '<div><a href="#/analytics" class="btn-outline"><span>' + esc(t.sec4_btn) + '</span><span aria-hidden="true">&gt;</span></a></div>' +
      "</div>" +
      '<a href="#/create" class="impact__orange">' +
        '<span class="impact__orange-cross" aria-hidden="true">+</span>' +
        '<div class="impact__orange-title">' + esc(t.sec4_orange_1) + "<br/>" + esc(t.sec4_orange_2) + "<br/>" + esc(t.sec4_orange_3) + "</div>" +
        '<span class="impact__orange-circle" aria-hidden="true">→</span>' +
      "</a>";

    document.getElementById("siteFooter").innerHTML =
      '<div class="container footer__grid">' +
        '<div><a href="#/" class="brand"><span class="brand__stencil">Q<span class="brand__stencil-slash">/</span>F</span><span class="brand__sub"><span>QUIZ</span><span>FACTORY</span></span></a></div>' +
        '<ul class="footer__links">' +
          '<li><a href="#/">' + esc(t.nav_catalog) + "</a></li>" +
          '<li><a href="#/create">' + esc(t.nav_create) + "</a></li>" +
          '<li><a href="#/analytics">' + esc(t.nav_analytics) + "</a></li>" +
          '<li><a href="#/ledger">' + esc(t.nav_results) + "</a></li>" +
        "</ul>" +
        "<div>" +
          '<div class="footer__meta-title">' + esc(t.footer_follow) + "</div>" +
          '<div class="footer__badges"><span class="tech-tag">Python 3</span><span class="tech-tag">Flask</span><span class="tech-tag">Firebase</span><span class="tech-tag">Anti-Cheat</span></div>' +
          '<p class="footer__copy">' + esc(t.footer_rights) + "</p>" +
        "</div>" +
      "</div>";
  }

  function renderHomeView(scrollTargetId) {
    var t = I18N[state.lang];
    var totalQuestions = state.quizzes.reduce(function (acc, q) { return acc + (q.question_count || (q.questions || []).length); }, 0);
    var avgAccuracy = state.attempts.length
      ? Math.round((state.attempts.reduce(function (s, a) { return s + Number(a.percentage || 0); }, 0) / state.attempts.length) * 10) / 10
      : 0;

    var filteredQuizzes = state.quizzes.filter(function (q) {
      if (state.filterCategory !== "all" && q.category !== state.filterCategory) return false;
      if (state.searchQuery) {
        var needle = state.searchQuery.toLowerCase();
        var hay = (q.title + " " + q.description + " " + q.author).toLowerCase();
        if (hay.indexOf(needle) === -1) return false;
      }
      return true;
    });

    var cardsHtml = filteredQuizzes.length ? '<div class="quiz-cards-grid">' + filteredQuizzes.map(function (q, idx) {
      var qAttempts = state.attempts.filter(function (a) { return a.quiz_id === q.id; });
      var qAvg = qAttempts.length
        ? Math.round((qAttempts.reduce(function (s, a) { return s + Number(a.percentage || 0); }, 0) / qAttempts.length) * 10) / 10
        : 0;
      var qCount = q.question_count || (q.questions || []).length;
      return (
        '<article class="quiz-card">' +
          "<div>" +
            '<div class="quiz-card__top"><span class="quiz-card__index">' + String(idx + 1).padStart(2, "0") + '</span><span class="quiz-card__plus">+</span></div>' +
            '<span class="quiz-card__cat">' + esc(q.category) + "</span>" +
            '<h3 class="quiz-card__title">' + esc(q.title) + "</h3>" +
            '<p class="quiz-card__desc">' + esc(q.description) + "</p>" +
            '<div class="quiz-card__meta">' +
              '<span class="meta-pill">' + qCount + " " + esc(t.card_questions) + "</span>" +
              '<span class="meta-pill">' + qAttempts.length + " " + esc(t.card_attempts) + "</span>" +
              '<span class="meta-pill">' + qAvg + "% " + esc(t.card_avg) + "</span>" +
            "</div>" +
          "</div>" +
          '<div class="quiz-card__actions">' +
            '<a href="#/take/' + encodeURIComponent(q.id) + '" class="quiz-card__take"><span class="quiz-card__circle">→</span><span>' + esc(t.card_take) + "</span></a>" +
            '<div style="display:flex;gap:6px;align-items:center;">' +
              '<button type="button" class="quiz-card__results-link js-copy-student" data-quiz-id="' + esc(q.id) + '" style="background:transparent;cursor:pointer;">' + esc(t.copy_student_link) + "</button>" +
              '<a href="#/results/' + encodeURIComponent(q.id) + '" class="quiz-card__results-link">' + esc(t.card_results) + " (" + qAttempts.length + ")</a>" +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }).join("") + "</div>" : (
      '<div class="panel-card" style="text-align:center;padding:44px;">' +
        '<p style="color:var(--ink-secondary);margin-bottom:16px;">' + esc(t.empty_quizzes) + "</p>" +
        '<a href="#/create" class="btn-solid-dark">' + esc(t.nav_create) + " →</a>" +
      "</div>"
    );

    var hardest = computeHardestQuestions(null).slice(0, 8);
    var hardestRows = hardest.length ? hardest.map(function (item, i) {
      return (
        "<tr>" +
          '<td class="mono" style="font-weight:700;color:var(--ink-muted);">' + String(i + 1).padStart(2, "0") + "</td>" +
          "<td><div class=\"q-cell__title\">" + esc(item.question_text) + '</div><div class="q-cell__sub"><a href="#/results/' + encodeURIComponent(item.quiz_id) + '" style="text-decoration:underline;">' + esc(item.quiz_title) + "</a></div></td>" +
          '<td><span class="mono" style="font-weight:700;color:var(--ok);">[' + esc(item.correct_option) + "]</span> " + esc(item.correct_text) + "</td>" +
          '<td class="mono"><strong>' + item.wrong_answers + "</strong> / " + item.total_answers + "</td>" +
          '<td class="rate-cell"><div class="rate-bar"><div class="rate-bar__track"><div class="rate-bar__fill rate-bar__fill--' + item.difficulty + '" style="width:' + item.wrong_rate + '%;"></div></div><span class="rate-bar__num">' + item.wrong_rate + "%</span></div></td>" +
        "</tr>"
      );
    }).join("") : '<tr><td colspan="5" style="text-align:center;color:var(--ink-muted);">' + esc(t.no_attempts) + "</td></tr>";

    var recentRows = state.attempts.slice(0, 12).map(function (att) {
      var pillCls = att.percentage >= 75 ? "score-pill--high" : (att.percentage >= 50 ? "score-pill--mid" : "score-pill--low");
      return (
        "<tr>" +
          '<td style="font-weight:700;">' + esc(att.student_name) + "</td>" +
          '<td><a href="#/results/' + encodeURIComponent(att.quiz_id) + '" style="text-decoration:underline;">' + esc(att.quiz_title) + "</a></td>" +
          '<td class="mono">' + att.score + " / " + att.total_questions + "</td>" +
          '<td><span class="score-pill ' + pillCls + '">' + att.percentage + "%</span></td>" +
          "<td>" + renderCheatBadge(att, t) + "</td>" +
          '<td class="mono" style="font-size:0.78rem;color:var(--ink-secondary);">' + esc(att.submitted_at_str) + "</td>" +
          '<td><a href="#/attempt/' + encodeURIComponent(att.id) + '" class="quiz-card__results-link">' + esc(t.view_detail) + " →</a></td>" +
        "</tr>"
      );
    }).join("") || '<tr><td colspan="7" style="text-align:center;color:var(--ink-muted);">' + esc(t.no_attempts) + "</td></tr>";

    var catOptions = '<option value="all">' + esc(t.filter_all) + "</option>" + CATEGORIES.map(function (c) {
      return '<option value="' + esc(c) + '" ' + (state.filterCategory === c ? "selected" : "") + ">" + esc(c) + "</option>";
    }).join("");

    document.getElementById("appRoot").innerHTML =
      '<section class="hero arch-grid">' +
        '<div class="container hero__grid">' +
          '<div class="hero__left">' +
            '<div class="hero__eyebrow-row"><span class="hero__eyebrow-text">' + esc(t.hero_eyebrow) + '</span><span class="hero__eyebrow-line"></span><span class="hero__eyebrow-num">/ 01</span></div>' +
            '<h1 class="display-title hero__title">' + esc(t.hero_h1_line1) + "<br/>" + esc(t.hero_h1_line2) + '<span class="display-title__muted">' + esc(t.hero_h1_line3) + "</span></h1>" +
            '<p class="hero__desc">' + esc(t.hero_desc) + "</p>" +
            '<div class="hero__actions">' +
              '<a href="#catalogSection" class="btn-solid-dark" id="scrollCatalogBtn"><span>' + esc(t.hero_btn_explore) + "</span><span>↗</span></a>" +
              '<a href="#/create" class="circle-action"><span class="circle-icon">+</span><span>' + esc(t.hero_btn_create) + "</span></a>" +
            "</div>" +
            '<div class="hero__trust"><div class="hero__avatars"><span class="hero__avatar">PY</span><span class="hero__avatar">AI</span><span class="hero__avatar hero__avatar--orange">QF</span></div><span class="hero__trust-label">' + esc(t.hero_trusted) + "</span></div>" +
          "</div>" +
          '<div class="hero__visual">' +
            '<div class="hero__scroll-indicator"><span class="hero__scroll-text">' + esc(t.hero_scroll) + '</span><span class="hero__scroll-line"></span><span class="hero__scroll-dot"></span></div>' +
            '<div class="hero__cube-frame"><img src="/static/img/hero-cube.jpg" alt="Concrete monolith" class="hero__cube-img"/><span class="hero__stamp-tag">{ QF }</span></div>' +
            '<div class="hero__corner-note">' + esc(t.hero_corner_note) + "</div>" +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="precision-band">' +
        '<div class="container precision__grid">' +
          '<div class="precision__left">' +
            '<div class="kicker kicker--dark"><span class="kicker__num">/ 02</span><span>' + esc(t.sec2_kicker) + "</span></div>" +
            '<h2 class="display-title precision__title">' + esc(t.sec2_h2_1) + "<br/>" + esc(t.sec2_h2_2) + "<br/>" + esc(t.sec2_h2_3) + "</h2>" +
            '<div class="precision__bullets"><p>' + esc(t.sec2_p1) + "</p><p>" + esc(t.sec2_p2) + "</p><p>" + esc(t.sec2_p3) + "</p></div>" +
            '<a href="#/analytics" class="precision__link"><span>' + esc(t.sec2_link) + "</span><span>→</span></a>" +
          "</div>" +
          '<div class="precision__center"><img src="/static/img/precision-gear.jpg" alt="Industrial gear" class="precision__gear-img"/><div class="precision__coords">42.874° N<br/>74.569° E _</div></div>' +
          '<div class="precision__stats">' +
            '<div class="stat-row"><div><div class="stat-row__val">' + state.quizzes.length + '</div><div class="stat-row__label">' + esc(t.stat_quizzes) + '</div></div><span class="stat-row__dash">—</span></div>' +
            '<div class="stat-row"><div><div class="stat-row__val">' + totalQuestions + '</div><div class="stat-row__label">' + esc(t.stat_questions) + '</div></div><span class="stat-row__dash">—</span></div>' +
            '<div class="stat-row"><div><div class="stat-row__val">' + avgAccuracy + '%</div><div class="stat-row__label">' + esc(t.stat_accuracy) + '</div></div><span class="stat-row__dash">—</span></div>' +
            '<div class="stat-row"><div><div class="stat-row__val">' + state.attempts.length + '</div><div class="stat-row__label">' + esc(t.stat_attempts) + '</div></div><span class="stat-row__dash">—</span></div>' +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="catalog-section arch-grid" id="catalogSection">' +
        '<div class="container catalog__layout">' +
          '<div class="catalog__intro">' +
            '<div class="kicker"><span class="kicker__num">/ 03</span><span>' + esc(t.sec3_kicker) + "</span></div>" +
            '<h2 class="display-title catalog__title">' + esc(t.sec3_h2_1) + "<br/>" + esc(t.sec3_h2_2) + "<br/>" + esc(t.sec3_h2_3) + "</h2>" +
            '<p class="catalog__desc">' + esc(t.sec3_desc) + "</p>" +
            '<form id="catalogFilterForm" class="filter-box">' +
              '<select id="filterCatSelect" class="filter-box__select">' + catOptions + "</select>" +
              '<div class="filter-box__row"><input type="text" id="filterSearchInput" value="' + esc(state.searchQuery) + '" placeholder="' + esc(t.search_placeholder) + '" class="filter-box__input"/><button type="submit" class="btn-solid-dark" style="padding:10px 16px;">' + esc(t.search_btn) + "</button></div>" +
            "</form>" +
            '<a href="#/create" class="btn-outline"><span>' + esc(t.sec3_btn_all) + "</span><span>↗</span></a>" +
          "</div>" +
          "<div>" + cardsHtml + "</div>" +
        "</div>" +
      "</section>" +

      '<section class="data-section" id="analyticsSection">' +
        '<div class="container">' +
          '<div class="section-head"><div><div class="kicker"><span class="kicker__num">/ 03.A</span><span>' + esc(t.hard_kicker) + '</span></div><h2 class="section-head__title">' + esc(t.hard_title) + '</h2></div><p class="section-head__desc">' + esc(t.hard_desc) + "</p></div>" +
          '<div class="table-wrap"><table class="arch-table"><thead><tr><th>' + esc(t.col_rank) + "</th><th>" + esc(t.col_question) + "</th><th>" + esc(t.col_correct) + "</th><th>" + esc(t.col_wrong_count) + "</th><th>" + esc(t.col_wrong_rate) + "</th></tr></thead><tbody>" + hardestRows + "</tbody></table></div>" +
        "</div>" +
      "</section>" +

      '<section class="data-section data-section--alt" id="ledgerSection">' +
        '<div class="container">' +
          '<div class="section-head"><div><div class="kicker"><span class="kicker__num">/ 03.B</span><span>' + esc(t.recent_kicker) + '</span></div><h2 class="section-head__title">' + esc(t.recent_title) + "</h2></div></div>" +
          '<div class="table-wrap"><table class="arch-table"><thead><tr><th>' + esc(t.col_student) + "</th><th>" + esc(t.col_quiz) + "</th><th>" + esc(t.col_score) + "</th><th>" + esc(t.col_percent) + "</th><th>" + esc(t.col_integrity) + "</th><th>" + esc(t.col_date) + "</th><th>" + esc(t.col_action) + "</th></tr></thead><tbody>" + recentRows + "</tbody></table></div>" +
        "</div>" +
      "</section>";

    var filterForm = document.getElementById("catalogFilterForm");
    var catSel = document.getElementById("filterCatSelect");
    if (catSel) {
      catSel.addEventListener("change", function () {
        state.filterCategory = catSel.value;
        renderHomeView("catalogSection");
      });
    }
    if (filterForm) {
      filterForm.addEventListener("submit", function (e) {
        e.preventDefault();
        state.filterCategory = catSel.value;
        state.searchQuery = document.getElementById("filterSearchInput").value.trim();
        renderHomeView("catalogSection");
      });
    }
    var scrollBtn = document.getElementById("scrollCatalogBtn");
    if (scrollBtn) {
      scrollBtn.addEventListener("click", function (e) {
        e.preventDefault();
        var el = document.getElementById("catalogSection");
        if (el) el.scrollIntoView({ behavior: "smooth" });
      });
    }

    if (scrollTargetId) {
      var targetEl = document.getElementById(scrollTargetId);
      if (targetEl) targetEl.scrollIntoView({ behavior: "smooth" });
    }
  }

  function renderCreateView() {
    var t = I18N[state.lang];
    var catOpts = CATEGORIES.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + "</option>"; }).join("");

    document.getElementById("appRoot").innerHTML =
      '<section class="page-shell arch-grid"><div class="container">' +
        '<div class="page-header">' +
          '<div><div class="kicker"><span class="kicker__num">/ AI STUDIO</span><span>' + esc(t.create_kicker) + '</span></div><h1 class="display-title page-header__title">' + esc(t.create_title_1) + '<span class="display-title__muted">' + esc(t.create_title_2) + '</span></h1><p class="page-header__sub">' + esc(t.create_subtitle) + "</p></div>" +
          '<a href="#/" class="btn-outline">' + esc(t.btn_back) + "</a>" +
        "</div>" +

        '<div class="ai-studio-panel">' +
          '<div class="ai-studio-panel__head"><span class="ai-studio-badge">⚡ ' + esc(t.ai_badge) + '</span><span class="mono" style="font-size:0.72rem;color:rgba(255,255,255,0.5);">NO SECRET KEYS EXPOSED • SAFE AI ENGINE</span></div>' +
          '<h2 style="font-size:1.35rem;font-weight:700;margin-bottom:6px;">' + esc(t.ai_title) + "</h2>" +
          '<p style="font-size:0.88rem;color:rgba(255,255,255,0.72);max-width:740px;">' + esc(t.ai_desc) + "</p>" +
          '<div class="ai-chips">' +
            '<button type="button" class="ai-chip" data-chip="' + esc(t.ai_chip_python) + '">' + esc(t.ai_chip_python) + "</button>" +
            '<button type="button" class="ai-chip" data-chip="' + esc(t.ai_chip_sql) + '">' + esc(t.ai_chip_sql) + "</button>" +
            '<button type="button" class="ai-chip" data-chip="' + esc(t.ai_chip_sec) + '">' + esc(t.ai_chip_sec) + "</button>" +
            '<button type="button" class="ai-chip" data-chip="' + esc(t.ai_chip_algo) + '">' + esc(t.ai_chip_algo) + "</button>" +
          "</div>" +
          '<div class="form-grid-2">' +
            '<div class="field"><label class="field__label">' + esc(t.ai_topic_label) + '</label><input id="aiTopicInput" type="text" class="field__input" placeholder="' + esc(t.ai_topic_ph) + '"/></div>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">' +
              '<div class="field"><label class="field__label">' + esc(t.ai_count_label) + '</label><select id="aiCountSelect" class="field__select"><option value="3">3</option><option value="4" selected>4</option><option value="5">5</option><option value="6">6</option></select></div>' +
              '<div class="field"><label class="field__label">' + esc(t.ai_diff_label) + '</label><select id="aiDiffSelect" class="field__select"><option value="junior">Junior</option><option value="middle" selected>Middle</option><option value="senior">Senior</option></select></div>' +
            "</div>" +
          "</div>" +
          '<div class="field" style="margin-bottom:16px;"><label class="field__label">' + esc(t.ai_notes_label) + '</label><textarea id="aiNotesInput" class="field__textarea" placeholder="' + esc(t.ai_notes_ph) + '"></textarea></div>' +
          '<button type="button" class="btn-orange" id="aiGenerateBtn">' + esc(t.ai_btn_generate) + "</button>" +
          '<div id="aiStatusBox" class="ai-status-msg" hidden></div>' +
        "</div>" +

        '<form id="createQuizForm" novalidate>' +
          '<div class="panel-card">' +
            '<div class="form-grid-2">' +
              '<div class="field"><label class="field__label">' + esc(t.field_title) + ' *</label><input id="quizTitle" type="text" class="field__input" placeholder="' + esc(t.field_title_ph) + '"/></div>' +
              '<div class="field"><label class="field__label">' + esc(t.field_category) + '</label><select id="quizCategory" class="field__select">' + catOpts + "</select></div>" +
            "</div>" +
            '<div class="form-grid-2">' +
              '<div class="field"><label class="field__label">' + esc(t.field_author) + ' *</label><input id="quizAuthor" type="text" class="field__input" placeholder="' + esc(t.field_author_ph) + '"/></div>' +
              '<div class="field"><label class="field__label">' + esc(t.field_desc) + '</label><input id="quizDesc" type="text" class="field__input" placeholder="' + esc(t.field_desc_ph) + '"/></div>' +
            "</div>" +
          "</div>" +

          '<div class="panel-card">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;flex-wrap:wrap;gap:12px;"><h2 style="font-size:1.3rem;font-weight:700;">' + esc(t.questions_heading) + '</h2><button type="button" class="btn-outline" id="addQuestionBtn">' + esc(t.btn_add_q) + "</button></div>" +
            '<div id="questionsContainer"></div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;margin-top:24px;">' +
              '<button type="button" class="btn-outline" id="addQuestionBtnBottom">' + esc(t.btn_add_q) + "</button>" +
              '<button type="submit" class="btn-orange">' + esc(t.btn_publish) + " →</button>" +
            "</div>" +
          "</div>" +
        "</form>" +
      "</div></section>";

    var qContainer = document.getElementById("questionsContainer");

    function addQuestionCard(qData) {
      var d = qData || { text: "", A: "", B: "", C: "", D: "", correct: "A" };
      var card = document.createElement("div");
      card.className = "q-builder-card";
      card.innerHTML =
        '<div class="q-builder-card__head"><span class="q-builder-card__num"></span><button type="button" class="btn-outline js-remove-q" style="padding:6px 12px;font-size:0.78rem;">✕ ' + esc(t.btn_remove_q) + "</button></div>" +
        '<div class="field"><input type="text" class="field__input js-q-text" value="' + esc(d.text) + '" placeholder="' + esc(t.question_ph) + '"/></div>' +
        '<div class="options-grid-2">' +
          OPTION_KEYS.map(function (k) {
            return '<div class="opt-input-wrap"><span class="opt-badge">' + k + '</span><input type="text" class="field__input js-opt-' + k + '" value="' + esc(d[k]) + '" placeholder="' + esc(t.option_ph) + " " + k + '"/></div>';
          }).join("") +
        "</div>" +
        '<div class="q-builder-card__footer"><label class="field__label">' + esc(t.correct_label) + ':</label><select class="field__select js-q-corr" style="max-width:140px;padding:8px 12px;">' +
          OPTION_KEYS.map(function (k) { return '<option value="' + k + '" ' + (d.correct === k ? "selected" : "") + ">" + k + "</option>"; }).join("") +
        "</select></div>";
      qContainer.appendChild(card);
      renumber();
    }

    function renumber() {
      var cards = qContainer.querySelectorAll(".q-builder-card");
      cards.forEach(function (c, i) {
        c.querySelector(".q-builder-card__num").textContent = "/ " + String(i + 1).padStart(2, "0") + " — " + t.question_label;
        c.querySelector(".js-remove-q").hidden = cards.length <= 1;
      });
    }

    addQuestionCard({ text: "", A: "", B: "", C: "", D: "", correct: "A" });
    addQuestionCard({ text: "", A: "", B: "", C: "", D: "", correct: "B" });

    document.getElementById("addQuestionBtn").addEventListener("click", function () { addQuestionCard(); });
    document.getElementById("addQuestionBtnBottom").addEventListener("click", function () { addQuestionCard(); });
    qContainer.addEventListener("click", function (e) {
      var btn = e.target.closest(".js-remove-q");
      if (btn && qContainer.querySelectorAll(".q-builder-card").length > 1) {
        btn.closest(".q-builder-card").remove();
        renumber();
      }
    });

    document.querySelectorAll("[data-chip]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        document.getElementById("aiTopicInput").value = chip.getAttribute("data-chip");
      });
    });

    document.getElementById("aiGenerateBtn").addEventListener("click", function () {
      var statusBox = document.getElementById("aiStatusBox");
      try {
        var gen = generateQuizWithAI(
          document.getElementById("aiTopicInput").value,
          Number(document.getElementById("aiCountSelect").value),
          document.getElementById("aiDiffSelect").value,
          document.getElementById("aiNotesInput").value,
          state.lang
        );
        document.getElementById("quizTitle").value = gen.title;
        document.getElementById("quizCategory").value = gen.category;
        document.getElementById("quizDesc").value = gen.description;
        if (!document.getElementById("quizAuthor").value.trim()) {
          document.getElementById("quizAuthor").value = "AI Studio + Teacher";
        }
        qContainer.innerHTML = "";
        gen.questions.forEach(function (q) { addQuestionCard(q); });
        statusBox.className = "ai-status-msg ai-status-msg--ok";
        statusBox.textContent = t.ai_status_ready;
        statusBox.hidden = false;
      } catch (err) {
        statusBox.className = "ai-status-msg ai-status-msg--err";
        statusBox.textContent = err.message;
        statusBox.hidden = false;
      }
    });

    document.getElementById("createQuizForm").addEventListener("submit", async function (e) {
      e.preventDefault();
      var title = document.getElementById("quizTitle").value.trim();
      var category = document.getElementById("quizCategory").value;
      var author = document.getElementById("quizAuthor").value.trim();
      var description = document.getElementById("quizDesc").value.trim() || "Interactive assessment with automated grading and anti-cheating.";

      if (title.length < 3) return showFlash(t.err_title_short, "error");
      if (author.length < 2) return showFlash(t.err_author_short, "error");

      var cards = qContainer.querySelectorAll(".q-builder-card");
      var parsedQuestions = [];
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        var qText = c.querySelector(".js-q-text").value.trim();
        var optA = c.querySelector(".js-opt-A").value.trim();
        var optB = c.querySelector(".js-opt-B").value.trim();
        var optC = c.querySelector(".js-opt-C").value.trim();
        var optD = c.querySelector(".js-opt-D").value.trim();
        var corr = c.querySelector(".js-q-corr").value;

        if (qText.length < 5) return showFlash(t.err_q_short + " (#" + (i + 1) + ")", "error");
        if (!optA || !optB || !optC || !optD) return showFlash(t.err_opt_empty + " (#" + (i + 1) + ")", "error");

        parsedQuestions.push({
          position: i + 1,
          question_text: qText,
          option_a: optA,
          option_b: optB,
          option_c: optC,
          option_d: optD,
          correct_option: corr
        });
      }

      var docData = {
        title: title.slice(0, 120),
        category: category,
        description: description.slice(0, 400),
        author: author.slice(0, 80),
        questions: parsedQuestions,
        question_count: Math.trunc(parsedQuestions.length),
        created_at_str: nowFormatted(),
        created_at: firebase.firestore.Timestamp.now()
      };

      var ref = await db.collection("quizzes").add(docData);
      await loadCloudData();
      showFlash(t.msg_quiz_created, "success");
      window.location.hash = "#/results/" + encodeURIComponent(ref.id);
    });
  }

  function renderTakeQuizView(quizId) {
    var t = I18N[state.lang];
    var quiz = state.quizzes.find(function (q) { return q.id === quizId; });
    if (!quiz) {
      window.location.hash = "#/";
      return;
    }

    var questions = quiz.questions || [];
    var qHtml = questions.map(function (q, idx) {
      return (
        '<article class="take-q-card">' +
          '<div class="take-q-card__num">/ ' + String(idx + 1).padStart(2, "0") + " — " + esc(t.question_label) + "</div>" +
          '<h2 class="take-q-card__prompt">' + esc(q.question_text) + "</h2>" +
          '<div class="choice-list">' +
            OPTION_KEYS.map(function (k) {
              var id = "choice_" + idx + "_" + k;
              var txt = q["option_" + k.toLowerCase()] || "";
              return (
                '<div class="choice-item">' +
                  '<input type="radio" id="' + id + '" name="q_' + idx + '" value="' + k + '"/>' +
                  '<label class="choice-label" for="' + id + '"><span class="choice-key">' + k + "</span><span>" + esc(txt) + "</span></label>" +
                "</div>"
              );
            }).join("") +
          "</div>" +
        "</article>"
      );
    }).join("");

    document.getElementById("appRoot").innerHTML =
      '<section class="page-shell arch-grid"><div class="container">' +
        '<div class="page-header">' +
          '<div><div class="kicker"><span class="kicker__num">/ QUIZ</span><span>' + esc(t.take_kicker) + " • " + esc(quiz.category) + '</span></div><h1 class="display-title page-header__title">' + esc(quiz.title) + '</h1><p class="page-header__sub">' + esc(quiz.description) + '<span class="mono" style="display:block;margin-top:8px;font-size:0.78rem;color:var(--ink-muted);">' + esc(t.card_author) + ": " + esc(quiz.author) + " • " + questions.length + " " + esc(t.card_questions) + "</span></p></div>" +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;"><a href="#/results/' + encodeURIComponent(quiz.id) + '" class="btn-outline">' + esc(t.take_view_table) + '</a><a href="#/" class="btn-outline">' + esc(t.btn_back) + "</a></div>" +
        "</div>" +

        '<div class="proctor-hud" id="proctorHud">' +
          '<div><div class="mono" style="font-size:0.8rem;font-weight:700;letter-spacing:0.08em;"><span class="proctor-hud__dot"></span>' + esc(t.ac_shield_title) + '</div><div style="font-size:0.78rem;color:rgba(255,255,255,0.65);margin-top:3px;">' + esc(t.ac_shield_hint) + "</div></div>" +
          '<div class="proctor-hud__metrics">' +
            '<span class="proctor-metric">' + esc(t.ac_timer) + ': <strong id="acTimer">00:00</strong></span>' +
            '<span class="proctor-metric">' + esc(t.ac_tabs) + ': <strong id="acTabs" style="color:var(--orange);">0</strong></span>' +
            '<span class="proctor-metric">' + esc(t.ac_copies) + ': <strong id="acCopies" style="color:var(--orange);">0</strong></span>' +
            '<span class="proctor-metric">ANS: <strong id="acAns">00 / ' + String(questions.length).padStart(2, "0") + "</strong></span>" +
          "</div>" +
        "</div>" +
        '<div id="proctorAlert" class="proctor-alert" hidden></div>' +

        '<form id="takeQuizForm" novalidate>' +
          '<div class="panel-card"><div class="field" style="max-width:460px;"><label class="field__label" for="studentNameInput">' + esc(t.take_student_label) + ' *</label><input id="studentNameInput" type="text" class="field__input" placeholder="' + esc(t.take_student_ph) + '"/></div></div>' +
          qHtml +
          '<div style="display:flex;justify-content:flex-end;margin-top:26px;"><button type="submit" class="btn-orange" style="padding:16px 32px;font-size:1rem;">' + esc(t.take_submit) + "</button></div>" +
        "</form>" +
      "</div></section>";

    var elapsed = 0;
    var tabs = 0;
    var copies = 0;
    var lastTabTs = 0;
    var submitting = false;

    var hud = document.getElementById("proctorHud");
    var alertEl = document.getElementById("proctorAlert");
    var formEl = document.getElementById("takeQuizForm");

    function updateHud(warnMsg) {
      var m = String(Math.floor(elapsed / 60)).padStart(2, "0");
      var s = String(elapsed % 60).padStart(2, "0");
      var timerEl = document.getElementById("acTimer");
      if (!timerEl) return;
      timerEl.textContent = m + ":" + s;
      document.getElementById("acTabs").textContent = String(tabs);
      document.getElementById("acCopies").textContent = String(copies);
      var risk = tabs * 25 + copies * 20;
      hud.classList.toggle("is-cheating", risk >= 50);
      hud.classList.toggle("is-suspicious", risk >= 20 && risk < 50);
      if (warnMsg && alertEl) {
        alertEl.textContent = warnMsg;
        alertEl.hidden = false;
      }
    }

    var timerId = setInterval(function () {
      if (!submitting) {
        elapsed += 1;
        updateHud();
      }
    }, 1000);

    function onVis() {
      if (submitting) return;
      if (document.hidden) {
        var now = Date.now();
        if (now - lastTabTs < 800) return;
        lastTabTs = now;
        tabs += 1;
        updateHud(t.ac_warn_tab);
      }
    }

    function onBlur() {
      if (submitting) return;
      var now = Date.now();
      if (now - lastTabTs < 800) return;
      lastTabTs = now;
      tabs += 1;
      updateHud(t.ac_warn_tab);
    }

    function onCopy(e) {
      if (e.target && e.target.id === "studentNameInput") return;
      copies += 1;
      updateHud(t.ac_warn_copy);
    }

    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("blur", onBlur);
    formEl.addEventListener("copy", onCopy);
    formEl.addEventListener("cut", onCopy);
    formEl.addEventListener("paste", onCopy);

    state.activeProctorCleanup = function () {
      clearInterval(timerId);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("blur", onBlur);
    };

    formEl.addEventListener("change", function () {
      var checked = formEl.querySelectorAll('input[type="radio"]:checked').length;
      document.getElementById("acAns").textContent = String(checked).padStart(2, "0") + " / " + String(questions.length).padStart(2, "0");
    });

    formEl.addEventListener("submit", async function (e) {
      e.preventDefault();
      var studentName = document.getElementById("studentNameInput").value.trim();
      if (studentName.length < 2) return showFlash(t.err_student_short, "error");

      var score = 0;
      var answers = [];
      for (var i = 0; i < questions.length; i++) {
        var selNode = formEl.querySelector('input[name="q_' + i + '"]:checked');
        if (!selNode) return showFlash(t.err_unanswered + (i + 1) + ".", "error");
        var sel = selNode.value;
        var q = questions[i];
        var ok = sel === q.correct_option;
        if (ok) score += 1;
        answers.push({
          position: i + 1,
          question_text: q.question_text,
          selected_option: sel,
          selected_text: q["option_" + sel.toLowerCase()] || "",
          correct_option: q.correct_option,
          correct_text: q["option_" + q.correct_option.toLowerCase()] || "",
          is_correct: ok
        });
      }

      submitting = true;
      var total = questions.length;
      var pct = Math.round((score / total) * 1000) / 10;
      var ac = analyzeCheating(total, elapsed, tabs, copies);

      var attemptDoc = {
        quiz_id: quiz.id,
        quiz_title: quiz.title,
        quiz_category: quiz.category,
        student_name: studentName.slice(0, 60),
        score: Math.trunc(score),
        total_questions: Math.trunc(total),
        percentage: pct,
        duration_seconds: ac.duration_seconds,
        tab_switches: ac.tab_switches,
        copy_attempts: ac.copy_attempts,
        cheat_score: ac.cheat_score,
        cheat_status: ac.cheat_status,
        cheat_reasons: ac.cheat_reasons.slice(0, 400),
        answers: answers,
        submitted_at_str: nowFormatted(),
        created_at: firebase.firestore.Timestamp.now()
      };

      var ref = await db.collection("attempts").add(attemptDoc);
      stopProctorIfAny();
      await loadCloudData();
      showFlash(t.msg_attempt_saved, "success");
      window.location.hash = "#/attempt/" + encodeURIComponent(ref.id);
    });
  }

  function renderAttemptReportView(attemptId) {
    var t = I18N[state.lang];
    var att = state.attempts.find(function (a) { return a.id === attemptId; });
    if (!att) {
      window.location.hash = "#/";
      return;
    }

    var borderCol = att.cheat_status === "cheating" ? "var(--orange)" : (att.cheat_status === "suspicious" ? "#D97706" : "var(--ok)");
    var breakdownHtml = (att.answers || []).map(function (item, idx) {
      var pos = item.position || (idx + 1);
      return (
        '<article class="review-card ' + (!item.is_correct ? "review-card--wrong" : "") + '">' +
          '<div class="review-card__top"><span class="mono" style="font-size:0.76rem;color:var(--ink-muted);">/ ' + String(pos).padStart(2, "0") + "</span>" +
          (item.is_correct
            ? '<span class="status-tag status-tag--ok">✓ ' + esc(t.badge_correct) + "</span>"
            : '<span class="status-tag status-tag--wrong">✕ ' + esc(t.badge_wrong) + "</span>") +
          "</div>" +
          '<h3 style="font-size:1.06rem;font-weight:700;">' + esc(item.question_text) + "</h3>" +
          '<div class="review-answers">' +
            '<div class="review-ans-box ' + (item.is_correct ? "review-ans-box--correct" : "review-ans-box--wrong") + '"><div class="mono" style="font-size:0.7rem;color:var(--ink-secondary);margin-bottom:4px;">' + esc(t.your_answer) + "</div><strong>[" + esc(item.selected_option) + "]</strong> " + esc(item.selected_text) + "</div>" +
            '<div class="review-ans-box review-ans-box--correct"><div class="mono" style="font-size:0.7rem;color:var(--ink-secondary);margin-bottom:4px;">' + esc(t.correct_answer) + "</div><strong>[" + esc(item.correct_option) + "]</strong> " + esc(item.correct_text) + "</div>" +
          "</div>" +
        "</article>"
      );
    }).join("");

    document.getElementById("appRoot").innerHTML =
      '<section class="page-shell arch-grid"><div class="container">' +
        '<div class="page-header">' +
          '<div><div class="kicker"><span class="kicker__num">/ REPORT</span><span>' + esc(t.res_kicker) + '</span></div><h1 class="display-title page-header__title">' + esc(att.quiz_title) + "</h1></div>" +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;"><a href="#/take/' + encodeURIComponent(att.quiz_id) + '" class="btn-outline">' + esc(t.btn_retry) + '</a><a href="#/results/' + encodeURIComponent(att.quiz_id) + '" class="btn-solid-dark">' + esc(t.btn_all_results) + " →</a></div>" +
        "</div>" +

        '<div class="kpi-grid">' +
          '<div class="kpi-box"><div class="kpi-box__label">' + esc(t.res_student) + '</div><div class="kpi-box__val" style="font-size:1.35rem;">' + esc(att.student_name) + "</div></div>" +
          '<div class="kpi-box"><div class="kpi-box__label">' + esc(t.res_score_label) + '</div><div class="kpi-box__val">' + att.score + " / " + att.total_questions + "</div></div>" +
          '<div class="kpi-box"><div class="kpi-box__label">' + esc(t.res_accuracy_label) + '</div><div class="kpi-box__val" style="color:var(--orange);">' + att.percentage + "%</div></div>" +
          '<div class="kpi-box"><div class="kpi-box__label">' + esc(t.res_time_label) + '</div><div class="kpi-box__val mono" style="font-size:1.05rem;">' + esc(att.submitted_at_str) + "</div></div>" +
        "</div>" +

        '<div class="panel-card" style="border-left:4px solid ' + borderCol + ';">' +
          '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;margin-bottom:16px;"><h2 style="font-size:1.18rem;font-weight:700;">' + esc(t.ac_report_title) + "</h2>" + renderCheatBadge(att, t) + "</div>" +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:14px;">' +
            '<div class="review-ans-box"><div class="mono" style="font-size:0.7rem;color:var(--ink-secondary);">' + esc(t.ac_duration) + '</div><strong class="mono">' + att.duration_seconds + " " + esc(t.ac_sec) + "</strong></div>" +
            '<div class="review-ans-box"><div class="mono" style="font-size:0.7rem;color:var(--ink-secondary);">' + esc(t.ac_tabs) + '</div><strong class="mono">' + att.tab_switches + "</strong></div>" +
            '<div class="review-ans-box"><div class="mono" style="font-size:0.7rem;color:var(--ink-secondary);">' + esc(t.ac_copies) + '</div><strong class="mono">' + att.copy_attempts + "</strong></div>" +
            '<div class="review-ans-box"><div class="mono" style="font-size:0.7rem;color:var(--ink-secondary);">' + esc(t.ac_risk_score) + '</div><strong class="mono">' + att.cheat_score + " / 100</strong></div>" +
          "</div>" +
          '<div style="font-size:0.86rem;color:var(--ink-secondary);"><strong>' + esc(t.ac_verdict) + ":</strong> " + esc(att.cheat_reasons) + "</div>" +
        "</div>" +

        '<h2 style="font-size:1.35rem;font-weight:700;margin-bottom:18px;">' + esc(t.res_breakdown_title) + "</h2>" +
        breakdownHtml +
      "</div></section>";
  }

  function renderQuizResultsView(quizId) {
    var t = I18N[state.lang];
    var quiz = state.quizzes.find(function (q) { return q.id === quizId; });
    if (!quiz) {
      window.location.hash = "#/";
      return;
    }

    var attempts = state.attempts.filter(function (a) { return a.quiz_id === quiz.id; });
    var count = attempts.length;
    var avg = count ? Math.round((attempts.reduce(function (s, a) { return s + Number(a.percentage || 0); }, 0) / count) * 10) / 10 : 0;
    var best = count ? Math.max.apply(null, attempts.map(function (a) { return Number(a.percentage || 0); })) : 0;
    var flagged = attempts.filter(function (a) { return a.cheat_status === "cheating" || a.cheat_status === "suspicious"; }).length;

    var hardest = computeHardestQuestions(quiz.id);
    var hardestRows = hardest.map(function (item, idx) {
      return (
        "<tr>" +
          '<td class="mono" style="font-weight:700;color:var(--ink-muted);">' + String(idx + 1).padStart(2, "0") + "</td>" +
          '<td style="font-weight:600;">' + esc(item.question_text) + "</td>" +
          '<td><span class="mono" style="font-weight:700;color:var(--ok);">[' + esc(item.correct_option) + "]</span> " + esc(item.correct_text) + "</td>" +
          '<td class="mono"><strong>' + item.wrong_answers + "</strong> / " + item.total_answers + "</td>" +
          '<td class="rate-cell"><div class="rate-bar"><div class="rate-bar__track"><div class="rate-bar__fill rate-bar__fill--' + item.difficulty + '" style="width:' + item.wrong_rate + '%;"></div></div><span class="rate-bar__num">' + item.wrong_rate + "%</span></div></td>" +
        "</tr>"
      );
    }).join("");

    var attRows = attempts.length ? attempts.map(function (att, idx) {
      var pillCls = att.percentage >= 75 ? "score-pill--high" : (att.percentage >= 50 ? "score-pill--mid" : "score-pill--low");
      return (
        "<tr>" +
          '<td class="mono" style="color:var(--ink-muted);">' + (attempts.length - idx) + "</td>" +
          '<td style="font-weight:700;">' + esc(att.student_name) + "</td>" +
          '<td class="mono">' + att.score + " / " + att.total_questions + "</td>" +
          '<td><span class="score-pill ' + pillCls + '">' + att.percentage + "%</span></td>" +
          "<td>" + renderCheatBadge(att, t) + '<div class="mono" style="font-size:0.68rem;color:var(--ink-muted);margin-top:3px;">' + att.duration_seconds + "s • tabs:" + att.tab_switches + " • copy:" + att.copy_attempts + "</div></td>" +
          '<td class="mono" style="font-size:0.78rem;color:var(--ink-secondary);">' + esc(att.submitted_at_str) + "</td>" +
          '<td><a href="#/attempt/' + encodeURIComponent(att.id) + '" class="quiz-card__results-link">' + esc(t.view_detail) + " →</a></td>" +
        "</tr>"
      );
    }).join("") : '<tr><td colspan="7" style="text-align:center;color:var(--ink-muted);padding:28px;">' + esc(t.no_attempts) + "</td></tr>";

    document.getElementById("appRoot").innerHTML =
      '<section class="page-shell arch-grid"><div class="container">' +
        '<div class="page-header">' +
          '<div><div class="kicker"><span class="kicker__num">/ ANALYTICS</span><span>' + esc(t.qres_kicker) + " • " + esc(quiz.category) + '</span></div><h1 class="display-title page-header__title">' + esc(quiz.title) + '</h1><p class="page-header__sub">' + esc(quiz.description) + "</p></div>" +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;"><a href="#/take/' + encodeURIComponent(quiz.id) + '" class="btn-orange">' + esc(t.card_take) + ' →</a><a href="#/" class="btn-outline">' + esc(t.btn_back) + "</a></div>" +
        "</div>" +

        '<div class="panel-card" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;padding:18px 22px;border-left:4px solid var(--orange);">' +
          '<div>' +
            '<div class="mono" style="font-size:0.72rem;font-weight:700;color:var(--orange);margin-bottom:4px;">' + esc(t.student_share_title) + "</div>" +
            '<div class="mono" style="font-size:0.84rem;word-break:break-all;">' + esc(STUDENT_PORTAL_URL + "/#/take/" + encodeURIComponent(quiz.id)) + "</div>" +
            '<div class="mono" style="font-size:0.74rem;color:var(--ink-secondary);margin-top:4px;">' + esc(t.student_code_label) + ": <strong>" + esc(quiz.id) + "</strong></div>" +
          "</div>" +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" class="btn-solid-dark js-copy-student" data-quiz-id="' + esc(quiz.id) + '" style="padding:10px 16px;">' + esc(t.copy_student_link) + "</button>" +
            '<a href="' + esc(STUDENT_PORTAL_URL + "/#/take/" + encodeURIComponent(quiz.id)) + '" target="_blank" rel="noopener" class="btn-outline" style="padding:10px 16px;">↗ Open</a>' +
          "</div>" +
        "</div>" +

        '<div class="kpi-grid">' +
          '<div class="kpi-box"><div class="kpi-box__label">' + esc(t.kpi_attempts) + '</div><div class="kpi-box__val">' + count + "</div></div>" +
          '<div class="kpi-box"><div class="kpi-box__label">' + esc(t.kpi_avg) + '</div><div class="kpi-box__val">' + avg + "%</div></div>" +
          '<div class="kpi-box"><div class="kpi-box__label">' + esc(t.kpi_best) + '</div><div class="kpi-box__val">' + best + "%</div></div>" +
          '<div class="kpi-box"><div class="kpi-box__label">' + esc(t.kpi_flagged) + '</div><div class="kpi-box__val" style="color:var(--orange);">' + flagged + "</div></div>" +
        "</div>" +

        '<div style="margin-bottom:44px;"><h2 style="font-size:1.35rem;font-weight:700;margin-bottom:16px;">' + esc(t.qres_hardest_title) + '</h2><div class="table-wrap"><table class="arch-table"><thead><tr><th>' + esc(t.col_rank) + "</th><th>" + esc(t.col_question) + "</th><th>" + esc(t.col_correct) + "</th><th>" + esc(t.col_wrong_count) + "</th><th>" + esc(t.col_wrong_rate) + "</th></tr></thead><tbody>" + hardestRows + "</tbody></table></div></div>" +
        '<div><h2 style="font-size:1.35rem;font-weight:700;margin-bottom:16px;">' + esc(t.qres_attempts_title) + '</h2><div class="table-wrap"><table class="arch-table"><thead><tr><th>#</th><th>' + esc(t.col_student) + "</th><th>" + esc(t.col_score) + "</th><th>" + esc(t.col_percent) + "</th><th>" + esc(t.col_integrity) + "</th><th>" + esc(t.col_date) + "</th><th>" + esc(t.col_action) + "</th></tr></thead><tbody>" + attRows + "</tbody></table></div></div>" +
      "</div></section>";
  }

  // =========================================================================
  // 7. ROUTER & INITIALIZATION
  // =========================================================================
  function route() {
    stopProctorIfAny();
    renderShellChrome();

    var hash = window.location.hash || "#/";
    if (hash === "#/create") {
      clearFlash();
      renderCreateView();
      window.scrollTo(0, 0);
    } else if (hash.indexOf("#/take/") === 0) {
      clearFlash();
      renderTakeQuizView(decodeURIComponent(hash.slice(7)));
      window.scrollTo(0, 0);
    } else if (hash.indexOf("#/attempt/") === 0) {
      renderAttemptReportView(decodeURIComponent(hash.slice(10)));
      window.scrollTo(0, 0);
    } else if (hash.indexOf("#/results/") === 0) {
      renderQuizResultsView(decodeURIComponent(hash.slice(10)));
      window.scrollTo(0, 0);
    } else if (hash === "#/analytics") {
      clearFlash();
      renderHomeView("analyticsSection");
    } else if (hash === "#/ledger") {
      clearFlash();
      renderHomeView("ledgerSection");
    } else {
      clearFlash();
      renderHomeView();
    }
  }

  function setLanguage(langCode) {
    state.lang = langCode;
    localStorage.setItem("qf_lang", langCode);
    route();
  }

  document.getElementById("langBtnRu").addEventListener("click", function () { setLanguage("ru"); });
  document.getElementById("langBtnEn").addEventListener("click", function () { setLanguage("en"); });

  var burgerBtn = document.getElementById("burgerBtn");
  var mobileDrawer = document.getElementById("mobileDrawer");
  if (burgerBtn && mobileDrawer) {
    burgerBtn.addEventListener("click", function () {
      mobileDrawer.classList.toggle("is-open");
    });
    mobileDrawer.addEventListener("click", function (e) {
      if (e.target.closest("a")) mobileDrawer.classList.remove("is-open");
    });
  }

  window.addEventListener("hashchange", route);

  document.addEventListener("click", function (e) {
    var copyBtn = e.target.closest(".js-copy-student");
    if (!copyBtn) return;
    var qid = copyBtn.getAttribute("data-quiz-id");
    var url = STUDENT_PORTAL_URL + "/#/take/" + encodeURIComponent(qid);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).catch(function () {});
    }
    var t = I18N[state.lang];
    var orig = copyBtn.textContent;
    copyBtn.textContent = t.copied_student_link;
    setTimeout(function () { copyBtn.textContent = orig; }, 1800);
  });

  renderShellChrome();
  loadCloudData()
    .then(route)
    .catch(function (err) {
      console.error("Cloud load error:", err);
      route();
    });
})();
