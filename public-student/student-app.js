/**
 * Quiz Factory — Student Portal (Separate Domain: alym-quiz-students-2026.web.app)
 * Connects to the same Cloud Firestore database as the Teacher Studio (alym-quiz-factory-2026.web.app).
 * Students can:
 *   1. Browse available quizzes or join directly by Quiz ID / Teacher link
 *   2. Take quizzes under the live Anti-Cheat Shield
 *   3. View their score, Anti-Cheat status, and full correct-answer breakdown
 *   4. Sync results in real time to the Teacher Studio
 */
(function () {
  "use strict";

  var CATEGORIES = [
    "Python & Backend",
    "Databases & SQL",
    "Web & Networks",
    "Algorithms & CS",
    "Cybersecurity & AI",
    "General"
  ];
  var OPTION_KEYS = ["A", "B", "C", "D"];

  var I18N = {
    ru: {
      nav_catalog: "Доступные тесты",
      nav_join: "Войти по коду",
      nav_cta: "Выбрать тест",
      hero_eyebrow: "ОТДЕЛЬНЫЙ ПОРТАЛ ДЛЯ УЧЕНИКОВ",
      hero_scroll: "ЛИСТАЙТЕ К ТЕСТАМ",
      hero_h1_line1: "ПОРТАЛ",
      hero_h1_line2: "ПРОВЕРКИ",
      hero_h1_line3: "ЗНАНИЙ",
      hero_desc: "Выберите тест от преподавателя или введите код квиза, чтобы пройти проверку и сразу увидеть свои баллы и правильные ответы.",
      join_label: "Код квиза от преподавателя (ID)",
      join_ph: "Например: quiz_python_oop",
      join_btn: "Начать тест →",
      join_not_found: "Квиз с таким кодом не найден. Проверьте код или выберите тест из списка ниже.",
      hero_trusted: "СИНХРОНИЗАЦИЯ С ПРЕПОДАВАТЕЛЕМ • ANTI-CHEAT ACTIVE",
      hero_corner_note: "ТОЛЬКО ДЛЯ УЧЕНИКОВ",
      sec3_kicker: "СПИСОК ТЕСТОВ ПРЕПОДАВАТЕЛЕЙ",
      sec3_h2_1: "ДОСТУПНЫЕ",
      sec3_h2_2: "КВИЗЫ ДЛЯ",
      sec3_h2_3: "ПРОХОЖДЕНИЯ",
      sec3_desc: "Все тесты создаются преподавателями на основном домене и мгновенно появляются здесь.",
      filter_all: "Все категории",
      search_placeholder: "Поиск по названию или преподавателю...",
      search_btn: "Найти",
      refresh_btn: "↻ Обновить список",
      card_questions: "вопр.",
      card_author: "Преподаватель",
      card_take: "Пройти тест",
      empty_quizzes: "Пока нет доступных квизов по вашему фильтру.",
      take_kicker: "РЕЖИМ ТЕСТИРОВАНИЯ • ANTI-CHEAT ACTIVE",
      take_student_label: "Ваше имя или студенческий никнейм (вымышленный)",
      take_student_ph: "Например: student_aidar",
      take_submit: "Завершить тест и узнать баллы →",
      btn_back: "← К списку тестов",
      question_label: "ВОПРОС",
      ac_shield_title: "ANTI-CHEAT SHIELD: АКТИВЕН",
      ac_shield_hint: "Система фиксирует уход со вкладки, копирование текста вопросов и аномально быструю сдачу. Отчёт отправляется преподавателю.",
      ac_timer: "Время",
      ac_tabs: "Уходы со вкладки",
      ac_copies: "Копирования",
      ac_warn_tab: "⚠ Внимание: зафиксировано переключение вкладки! Это отразится в отчёте преподавателя.",
      ac_warn_copy: "⚠ Внимание: попытка копирования/вставки зафиксирована системой Anti-Cheat!",
      cheat_clean: "✓ ЧЕСТНО",
      cheat_suspicious: "⚠ ПОДОЗРИТЕЛЬНО",
      cheat_cheating: "🚨 CHEATING (СПИСЫВАНИЕ)",
      ac_report_title: "Ваш статус честности (отправлен преподавателю)",
      ac_risk_score: "Риск списывания",
      ac_duration: "Время прохождения",
      ac_sec: "сек.",
      ac_verdict: "Телеметрия",
      res_kicker: "РЕЗУЛЬТАТ ПРОВЕРКИ",
      res_student: "Ученик",
      res_score_label: "Набрано баллов",
      res_accuracy_label: "Точность",
      res_time_label: "Отправлено в БД",
      res_breakdown_title: "Разбор ваших ответов и правильные варианты",
      badge_correct: "ВЕРНО",
      badge_wrong: "ОШИБКА",
      your_answer: "Ваш ответ",
      correct_answer: "Правильный ответ",
      btn_retry: "Пройти ещё раз",
      msg_attempt_saved: "Тест завершён! Ваши баллы и отчёт переданы преподавателю.",
      err_student_short: "Введите ваше имя или никнейм (минимум 2 символа).",
      err_unanswered: "Пожалуйста, выберите ответ для вопроса №",
      footer_rights: "© 2026 Quiz Factory — Student Portal (alym-quiz-students-2026.web.app)"
    },
    en: {
      nav_catalog: "Available Quizzes",
      nav_join: "Join by Code",
      nav_cta: "Pick a Quiz",
      hero_eyebrow: "DEDICATED STUDENT EXAM PORTAL",
      hero_scroll: "SCROLL TO QUIZZES",
      hero_h1_line1: "STUDENT",
      hero_h1_line2: "ASSESSMENT",
      hero_h1_line3: "PORTAL",
      hero_desc: "Choose a teacher's quiz below or enter a Quiz Code to take the assessment and immediately see your score and correct answers.",
      join_label: "Teacher's Quiz Code (ID)",
      join_ph: "e.g. quiz_python_oop",
      join_btn: "Start Quiz →",
      join_not_found: "No quiz found with that code. Check the ID or select a quiz from the catalog below.",
      hero_trusted: "REAL-TIME TEACHER SYNC • ANTI-CHEAT ACTIVE",
      hero_corner_note: "STUDENT DOMAIN ONLY",
      sec3_kicker: "TEACHER-PUBLISHED QUIZZES",
      sec3_h2_1: "AVAILABLE",
      sec3_h2_2: "QUIZZES TO",
      sec3_h2_3: "COMPLETE",
      sec3_desc: "All quizzes published by teachers on the main studio domain appear here automatically in real time.",
      filter_all: "All categories",
      search_placeholder: "Search by title or teacher...",
      search_btn: "Filter",
      refresh_btn: "↻ Refresh",
      card_questions: "qns",
      card_author: "Teacher",
      card_take: "Start quiz",
      empty_quizzes: "No quizzes match your current filter.",
      take_kicker: "EXAM TERMINAL • ANTI-CHEAT ACTIVE",
      take_student_label: "Your Name or Student Nickname (invented)",
      take_student_ph: "e.g. student_aidar",
      take_submit: "Submit Answers & View Score →",
      btn_back: "← Back to Quizzes",
      question_label: "QUESTION",
      ac_shield_title: "ANTI-CHEAT SHIELD: ACTIVE",
      ac_shield_hint: "Proctoring monitors tab switching, copying question text, and abnormal speed. Telemetry is sent to your teacher.",
      ac_timer: "Elapsed",
      ac_tabs: "Tab Switches",
      ac_copies: "Copy Events",
      ac_warn_tab: "⚠ Warning: Tab switch detected and logged for your teacher!",
      ac_warn_copy: "⚠ Warning: Copy/paste event detected and logged by Anti-Cheat!",
      cheat_clean: "✓ CLEAN",
      cheat_suspicious: "⚠ SUSPICIOUS",
      cheat_cheating: "🚨 CHEATING DETECTED",
      ac_report_title: "Integrity Status (Sent to Teacher)",
      ac_risk_score: "Cheating Risk",
      ac_duration: "Completion Time",
      ac_sec: "sec",
      ac_verdict: "Telemetry",
      res_kicker: "ASSESSMENT REPORT",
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
      msg_attempt_saved: "Quiz submitted! Your score and integrity report have been sent to the teacher.",
      err_student_short: "Please enter your name or nickname (at least 2 characters).",
      err_unanswered: "Please select an answer for question #",
      footer_rights: "© 2026 Quiz Factory — Student Portal (alym-quiz-students-2026.web.app)"
    }
  };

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
    lang: localStorage.getItem("qf_student_lang") === "en" ? "en" : "ru",
    quizzes: [],
    lastAttempt: null,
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
      '<span class="mono" style="font-size:0.75rem;">' + (type === "error" ? "[INPUT CHECK]" : "[SYNCED TO TEACHER]") + "</span>" +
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

  async function loadQuizzes() {
    if (!db) return;
    var qSnap = await db.collection("quizzes").orderBy("created_at", "desc").get();
    state.quizzes = qSnap.docs.map(function (d) {
      var data = d.data();
      data.id = d.id;
      return data;
    });
  }

  function stopProctorIfAny() {
    if (typeof state.activeProctorCleanup === "function") {
      state.activeProctorCleanup();
      state.activeProctorCleanup = null;
    }
  }

  function renderCheatBadge(att, t) {
    if (att.cheat_status === "cheating") {
      return '<span class="cheat-badge cheat-badge--cheating">' + esc(t.cheat_cheating) + "</span>";
    }
    if (att.cheat_status === "suspicious") {
      return '<span class="cheat-badge cheat-badge--suspicious">' + esc(t.cheat_suspicious) + "</span>";
    }
    return '<span class="cheat-badge cheat-badge--clean">' + esc(t.cheat_clean) + "</span>";
  }

  function renderChrome() {
    var t = I18N[state.lang];
    document.documentElement.lang = state.lang;
    document.getElementById("langBtnRu").classList.toggle("is-active", state.lang === "ru");
    document.getElementById("langBtnEn").classList.toggle("is-active", state.lang === "en");

    var navHtml =
      '<a href="#/" class="nav-link">' + esc(t.nav_catalog) + "</a>" +
      '<a href="#/join" class="nav-link">' + esc(t.nav_join) + "</a>";

    document.getElementById("desktopNav").innerHTML = navHtml;
    document.getElementById("mobileDrawer").innerHTML = navHtml;
    document.getElementById("navCtaBtn").innerHTML = "<span>" + esc(t.nav_cta) + '</span><span aria-hidden="true">→</span>';

    document.getElementById("siteFooter").innerHTML =
      '<div class="container footer__grid">' +
        '<div><a href="#/" class="brand"><span class="brand__stencil">Q<span class="brand__stencil-slash">/</span>F</span><span class="brand__sub"><span>STUDENT</span><span>PORTAL</span></span></a></div>' +
        '<ul class="footer__links"><li><a href="#/">' + esc(t.nav_catalog) + '</a></li><li><a href="#/join">' + esc(t.nav_join) + "</a></li></ul>" +
        '<div><div class="footer__badges"><span class="tech-tag">Student Portal</span><span class="tech-tag">Cloud Firestore</span><span class="tech-tag">Anti-Cheat</span></div><p class="footer__copy">' + esc(t.footer_rights) + "</p></div>" +
      "</div>";
  }

  function renderHome(focusJoin) {
    var t = I18N[state.lang];
    var filtered = state.quizzes.filter(function (q) {
      if (state.filterCategory !== "all" && q.category !== state.filterCategory) return false;
      if (state.searchQuery) {
        var needle = state.searchQuery.toLowerCase();
        var hay = (q.title + " " + q.description + " " + q.author + " " + q.id).toLowerCase();
        if (hay.indexOf(needle) === -1) return false;
      }
      return true;
    });

    var cardsHtml = filtered.length ? '<div class="quiz-cards-grid">' + filtered.map(function (q, idx) {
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
              '<span class="meta-pill">' + esc(t.card_author) + ": " + esc(q.author) + "</span>" +
              '<span class="meta-pill">ID: ' + esc(q.id) + "</span>" +
            "</div>" +
          "</div>" +
          '<div class="quiz-card__actions">' +
            '<a href="#/take/' + encodeURIComponent(q.id) + '" class="quiz-card__take"><span class="quiz-card__circle">→</span><span>' + esc(t.card_take) + "</span></a>" +
          "</div>" +
        "</article>"
      );
    }).join("") + "</div>" : (
      '<div class="panel-card" style="text-align:center;padding:44px;"><p style="color:var(--ink-secondary);">' + esc(t.empty_quizzes) + "</p></div>"
    );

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
            '<form id="joinCodeForm" class="panel-card" style="padding:18px;margin-bottom:24px;max-width:460px;">' +
              '<label class="field__label" for="joinCodeInput" style="display:block;margin-bottom:8px;">' + esc(t.join_label) + "</label>" +
              '<div style="display:flex;gap:8px;">' +
                '<input id="joinCodeInput" type="text" class="field__input" placeholder="' + esc(t.join_ph) + '"/>' +
                '<button type="submit" class="btn-orange" style="padding:12px 18px;white-space:nowrap;">' + esc(t.join_btn) + "</button>" +
              "</div>" +
            "</form>" +
            '<div class="hero__trust"><div class="hero__avatars"><span class="hero__avatar">ST</span><span class="hero__avatar hero__avatar--orange">QF</span></div><span class="hero__trust-label">' + esc(t.hero_trusted) + "</span></div>" +
          "</div>" +
          '<div class="hero__visual">' +
            '<div class="hero__scroll-indicator"><span class="hero__scroll-text">' + esc(t.hero_scroll) + '</span><span class="hero__scroll-line"></span><span class="hero__scroll-dot"></span></div>' +
            '<div class="hero__cube-frame"><img src="/static/img/hero-cube.jpg" alt="Concrete monolith" class="hero__cube-img"/><span class="hero__stamp-tag">{ STUDENT }</span></div>' +
            '<div class="hero__corner-note">' + esc(t.hero_corner_note) + "</div>" +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="catalog-section arch-grid" id="catalogSection">' +
        '<div class="container catalog__layout">' +
          '<div class="catalog__intro">' +
            '<div class="kicker"><span class="kicker__num">/ 02</span><span>' + esc(t.sec3_kicker) + "</span></div>" +
            '<h2 class="display-title catalog__title">' + esc(t.sec3_h2_1) + "<br/>" + esc(t.sec3_h2_2) + "<br/>" + esc(t.sec3_h2_3) + "</h2>" +
            '<p class="catalog__desc">' + esc(t.sec3_desc) + "</p>" +
            '<form id="catalogFilterForm" class="filter-box">' +
              '<select id="filterCatSelect" class="filter-box__select">' + catOptions + "</select>" +
              '<div class="filter-box__row"><input type="text" id="filterSearchInput" value="' + esc(state.searchQuery) + '" placeholder="' + esc(t.search_placeholder) + '" class="filter-box__input"/><button type="submit" class="btn-solid-dark" style="padding:10px 16px;">' + esc(t.search_btn) + "</button></div>" +
            "</form>" +
            '<button type="button" id="refreshQuizzesBtn" class="btn-outline">' + esc(t.refresh_btn) + "</button>" +
          "</div>" +
          "<div>" + cardsHtml + "</div>" +
        "</div>" +
      "</section>";

    var joinForm = document.getElementById("joinCodeForm");
    if (joinForm) {
      if (focusJoin) document.getElementById("joinCodeInput").focus();
      joinForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var code = document.getElementById("joinCodeInput").value.trim();
        var found = state.quizzes.find(function (q) { return q.id === code; });
        if (!found) {
          showFlash(t.join_not_found, "error");
          return;
        }
        window.location.hash = "#/take/" + encodeURIComponent(found.id);
      });
    }

    var catSel = document.getElementById("filterCatSelect");
    if (catSel) {
      catSel.addEventListener("change", function () {
        state.filterCategory = catSel.value;
        renderHome();
      });
    }
    var filterForm = document.getElementById("catalogFilterForm");
    if (filterForm) {
      filterForm.addEventListener("submit", function (e) {
        e.preventDefault();
        state.filterCategory = catSel.value;
        state.searchQuery = document.getElementById("filterSearchInput").value.trim();
        renderHome();
      });
    }
    var refreshBtn = document.getElementById("refreshQuizzesBtn");
    if (refreshBtn) {
      refreshBtn.addEventListener("click", async function () {
        await loadQuizzes();
        renderHome();
      });
    }
  }

  async function renderTakeQuiz(quizId) {
    var t = I18N[state.lang];
    var quiz = state.quizzes.find(function (q) { return q.id === quizId; });
    if (!quiz && db) {
      var snap = await db.collection("quizzes").doc(quizId).get();
      if (snap.exists) {
        quiz = snap.data();
        quiz.id = snap.id;
      }
    }
    if (!quiz) {
      showFlash(t.join_not_found, "error");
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
          '<div><div class="kicker"><span class="kicker__num">/ EXAM</span><span>' + esc(t.take_kicker) + " • " + esc(quiz.category) + '</span></div><h1 class="display-title page-header__title">' + esc(quiz.title) + '</h1><p class="page-header__sub">' + esc(quiz.description) + '<span class="mono" style="display:block;margin-top:8px;font-size:0.78rem;color:var(--ink-muted);">' + esc(t.card_author) + ": " + esc(quiz.author) + " • " + questions.length + " " + esc(t.card_questions) + "</span></p></div>" +
          '<a href="#/" class="btn-outline">' + esc(t.btn_back) + "</a>" +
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
      attemptDoc.id = ref.id;
      state.lastAttempt = attemptDoc;
      stopProctorIfAny();
      showFlash(t.msg_attempt_saved, "success");
      window.location.hash = "#/attempt/" + encodeURIComponent(ref.id);
    });
  }

  async function renderAttemptResult(attemptId) {
    var t = I18N[state.lang];
    var att = state.lastAttempt && state.lastAttempt.id === attemptId ? state.lastAttempt : null;
    if (!att && db) {
      var snap = await db.collection("attempts").doc(attemptId).get();
      if (snap.exists) {
        att = snap.data();
        att.id = snap.id;
      }
    }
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
          '<div style="display:flex;gap:10px;flex-wrap:wrap;"><a href="#/take/' + encodeURIComponent(att.quiz_id) + '" class="btn-outline">' + esc(t.btn_retry) + '</a><a href="#/" class="btn-solid-dark">' + esc(t.btn_back) + "</a></div>" +
        "</div>" +

        '<div class="kpi-grid">' +
          '<div class="kpi-box"><div class="kpi-box__label">' + esc(t.res_student) + '</div><div class="kpi-box__val" style="font-size:1.35rem;">' + esc(att.student_name) + "</div></div>" +
          '<div class="kpi-box"><div class="kpi-box__label">' + esc(t.res_score_label) + '</div><div class="kpi-box__val">' + att.score + " / " + att.total_questions + "</div></div>" +
          '<div class="kpi-box"><div class="kpi-box__label">' + esc(t.res_accuracy_label) + '</div><div class="kpi-box__val" style="color:var(--orange);">' + att.percentage + "%</div></div>" +
          '<div class="kpi-box"><div class="kpi-box__label">' + esc(t.res_time_label) + '</div><div class="kpi-box__val mono" style="font-size:1.05rem;">' + esc(att.submitted_at_str) + "</div></div>" +
        "</div>" +

        '<div class="panel-card" style="border-left:4px solid ' + borderCol + ';">' +
          '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;margin-bottom:12px;"><h2 style="font-size:1.15rem;font-weight:700;">' + esc(t.ac_report_title) + "</h2>" + renderCheatBadge(att, t) + "</div>" +
          '<div style="font-size:0.86rem;color:var(--ink-secondary);"><strong>' + esc(t.ac_verdict) + ":</strong> " + esc(att.cheat_reasons) + "</div>" +
        "</div>" +

        '<h2 style="font-size:1.35rem;font-weight:700;margin-bottom:18px;">' + esc(t.res_breakdown_title) + "</h2>" +
        breakdownHtml +
      "</div></section>";
  }

  function route() {
    stopProctorIfAny();
    renderChrome();

    var hash = window.location.hash || "#/";
    if (hash.indexOf("#/take/") === 0) {
      clearFlash();
      renderTakeQuiz(decodeURIComponent(hash.slice(7)));
      window.scrollTo(0, 0);
    } else if (hash.indexOf("#/attempt/") === 0) {
      renderAttemptResult(decodeURIComponent(hash.slice(10)));
      window.scrollTo(0, 0);
    } else if (hash === "#/join") {
      clearFlash();
      renderHome(true);
      window.scrollTo(0, 0);
    } else {
      clearFlash();
      renderHome(false);
    }
  }

  function setLanguage(langCode) {
    state.lang = langCode;
    localStorage.setItem("qf_student_lang", langCode);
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

  renderChrome();
  loadQuizzes()
    .then(route)
    .catch(function (err) {
      console.error("Student cloud load error:", err);
      route();
    });
})();
