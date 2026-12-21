/**
 * Quiz Factory client-side helpers:
 * 1. Mobile drawer toggle
 * 2. Dynamic Question Builder + AI Quiz Generator Studio (/quizzes/new)
 * 3. Live Progress & Anti-Cheating Proctoring Shield (/quizzes/<id>/take)
 */
(() => {
  'use strict';

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // 1. Mobile navigation drawer
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (burgerBtn && mobileDrawer) {
    burgerBtn.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('is-open');
      burgerBtn.setAttribute('aria-expanded', String(open));
    });
  }

  // 2. Dynamic Question Builder + AI Studio on /quizzes/new
  const questionsContainer = document.getElementById('questionsContainer');
  const addQuestionBtn = document.getElementById('addQuestionBtn');

  function buildQuestionCardHtml(qData) {
    const labelWord = (questionsContainer && questionsContainer.dataset.questionLabel) || 'QUESTION';
    const qPh = (questionsContainer && questionsContainer.dataset.questionPh) || 'Question text...';
    const optPh = (questionsContainer && questionsContainer.dataset.optionPh) || 'Option';
    const corrLabel = (questionsContainer && questionsContainer.dataset.correctLabel) || 'Correct Option';
    const removeLabel = (questionsContainer && questionsContainer.dataset.removeLabel) || 'Remove';

    const data = qData || { text: '', A: '', B: '', C: '', D: '', correct: 'A' };
    const corr = (data.correct || 'A').toUpperCase();

    return `
      <div class="q-builder-card__head">
        <span class="q-builder-card__num">/ 01 — ${escapeHtml(labelWord)}</span>
        <button type="button" class="btn-outline js-remove-question" style="padding:6px 12px;font-size:0.78rem;">
          ✕ ${escapeHtml(removeLabel)}
        </button>
      </div>
      <div class="field">
        <input type="text" name="question_text" value="${escapeHtml(data.text)}" class="field__input" placeholder="${escapeHtml(qPh)}" required />
      </div>
      <div class="options-grid-2">
        <div class="opt-input-wrap">
          <span class="opt-badge">A</span>
          <input type="text" name="option_a" value="${escapeHtml(data.A)}" class="field__input" placeholder="${escapeHtml(optPh)} A" required />
        </div>
        <div class="opt-input-wrap">
          <span class="opt-badge">B</span>
          <input type="text" name="option_b" value="${escapeHtml(data.B)}" class="field__input" placeholder="${escapeHtml(optPh)} B" required />
        </div>
        <div class="opt-input-wrap">
          <span class="opt-badge">C</span>
          <input type="text" name="option_c" value="${escapeHtml(data.C)}" class="field__input" placeholder="${escapeHtml(optPh)} C" required />
        </div>
        <div class="opt-input-wrap">
          <span class="opt-badge">D</span>
          <input type="text" name="option_d" value="${escapeHtml(data.D)}" class="field__input" placeholder="${escapeHtml(optPh)} D" required />
        </div>
      </div>
      <div class="q-builder-card__footer">
        <label class="field__label">${escapeHtml(corrLabel)}:</label>
        <select name="correct_option" class="field__select" style="max-width:140px;padding:8px 12px;">
          <option value="A" ${corr === 'A' ? 'selected' : ''}>A</option>
          <option value="B" ${corr === 'B' ? 'selected' : ''}>B</option>
          <option value="C" ${corr === 'C' ? 'selected' : ''}>C</option>
          <option value="D" ${corr === 'D' ? 'selected' : ''}>D</option>
        </select>
      </div>
    `;
  }

  function renumberQuestions() {
    if (!questionsContainer) return;
    const cards = questionsContainer.querySelectorAll('.q-builder-card');
    const labelWord = questionsContainer.dataset.questionLabel || 'QUESTION';

    cards.forEach((card, index) => {
      const numStr = String(index + 1).padStart(2, '0');
      const numEl = card.querySelector('.q-builder-card__num');
      if (numEl) {
        numEl.textContent = `/ ${numStr} — ${labelWord}`;
      }
      const removeBtn = card.querySelector('.js-remove-question');
      if (removeBtn) {
        removeBtn.hidden = cards.length <= 1;
      }
    });
  }

  if (questionsContainer && addQuestionBtn) {
    addQuestionBtn.addEventListener('click', () => {
      const card = document.createElement('div');
      card.className = 'q-builder-card';
      card.innerHTML = buildQuestionCardHtml();
      questionsContainer.appendChild(card);
      renumberQuestions();
    });

    questionsContainer.addEventListener('click', (e) => {
      const removeBtn = e.target.closest('.js-remove-question');
      if (!removeBtn) return;
      const cards = questionsContainer.querySelectorAll('.q-builder-card');
      if (cards.length <= 1) return;
      removeBtn.closest('.q-builder-card').remove();
      renumberQuestions();
    });

    renumberQuestions();
  }

  // AI Quiz Generator Interaction
  const aiGenerateBtn = document.getElementById('aiGenerateBtn');
  const aiTopicInput = document.getElementById('aiTopicInput');
  const aiNotesInput = document.getElementById('aiNotesInput');
  const aiCountSelect = document.getElementById('aiCountSelect');
  const aiDiffSelect = document.getElementById('aiDiffSelect');
  const aiStatusBox = document.getElementById('aiStatusBox');

  document.querySelectorAll('[data-ai-topic]').forEach((chip) => {
    chip.addEventListener('click', () => {
      if (aiTopicInput) {
        aiTopicInput.value = chip.getAttribute('data-ai-topic') || '';
        aiTopicInput.focus();
      }
    });
  });

  if (aiGenerateBtn && questionsContainer) {
    const defaultLabel = aiGenerateBtn.textContent;
    const loadingLabel = aiGenerateBtn.dataset.loadingText || 'Generating...';
    const readyLabel = aiGenerateBtn.dataset.readyText || 'AI questions generated!';

    aiGenerateBtn.addEventListener('click', async () => {
      const topic = aiTopicInput ? aiTopicInput.value.trim() : '';
      const sourceText = aiNotesInput ? aiNotesInput.value.trim() : '';
      const count = aiCountSelect ? Number(aiCountSelect.value) : 4;
      const difficulty = aiDiffSelect ? aiDiffSelect.value : 'middle';

      aiGenerateBtn.disabled = true;
      aiGenerateBtn.textContent = loadingLabel;
      if (aiStatusBox) aiStatusBox.hidden = true;

      try {
        const res = await fetch('/api/ai/generate-quiz', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ topic, source_text: sourceText, count, difficulty }),
        });
        const payload = await res.json();

        if (!res.ok || !payload.ok) {
          throw new Error(payload.error || 'AI generation failed');
        }

        const quiz = payload.quiz;
        const titleInput = document.getElementById('quizTitle');
        const catSelect = document.getElementById('quizCategory');
        const authorInput = document.getElementById('quizAuthor');
        const descInput = document.getElementById('quizDesc');

        if (titleInput) titleInput.value = quiz.title || '';
        if (descInput) descInput.value = quiz.description || '';
        if (authorInput && !authorInput.value.trim()) {
          authorInput.value = 'AI Studio + Teacher';
        }
        if (catSelect && quiz.category) {
          Array.from(catSelect.options).forEach((opt) => {
            if (opt.value === quiz.category) catSelect.value = quiz.category;
          });
        }

        questionsContainer.innerHTML = '';
        (quiz.questions || []).forEach((qItem) => {
          const card = document.createElement('div');
          card.className = 'q-builder-card';
          card.innerHTML = buildQuestionCardHtml(qItem);
          questionsContainer.appendChild(card);
        });
        renumberQuestions();

        if (aiStatusBox) {
          aiStatusBox.className = 'ai-status-msg ai-status-msg--ok';
          aiStatusBox.textContent = `${readyLabel} [${quiz.engine || 'AI'}]`;
          aiStatusBox.hidden = false;
        }
      } catch (err) {
        if (aiStatusBox) {
          aiStatusBox.className = 'ai-status-msg ai-status-msg--err';
          aiStatusBox.textContent = err.message;
          aiStatusBox.hidden = false;
        }
      } finally {
        aiGenerateBtn.disabled = false;
        aiGenerateBtn.textContent = defaultLabel;
      }
    });
  }

  // 3. Live Progress & Anti-Cheating Proctoring Shield on /quizzes/<id>/take
  const takeForm = document.getElementById('takeQuizForm');
  const answeredCounter = document.getElementById('answeredCounter');

  if (takeForm) {
    const total = Number(takeForm.dataset.totalQuestions || 0);
    const durationField = document.getElementById('acDurationInput');
    const tabsField = document.getElementById('acTabsInput');
    const copiesField = document.getElementById('acCopiesInput');

    const hudEl = document.getElementById('proctorHud');
    const timerDisplay = document.getElementById('acTimerDisplay');
    const tabsDisplay = document.getElementById('acTabsDisplay');
    const copiesDisplay = document.getElementById('acCopiesDisplay');
    const warnBanner = document.getElementById('proctorAlert');

    let elapsedSeconds = Number((durationField && durationField.value) || 0);
    let tabSwitches = Number((tabsField && tabsField.value) || 0);
    let copyAttempts = Number((copiesField && copiesField.value) || 0);
    let lastTabEventTs = 0;
    let isSubmitting = false;

    const formatTime = (sec) => {
      const m = String(Math.floor(sec / 60)).padStart(2, '0');
      const s = String(sec % 60).padStart(2, '0');
      return `${m}:${s}`;
    };

    const syncProctorUI = (warningText) => {
      if (durationField) durationField.value = String(elapsedSeconds);
      if (tabsField) tabsField.value = String(tabSwitches);
      if (copiesField) copiesField.value = String(copyAttempts);

      if (timerDisplay) timerDisplay.textContent = formatTime(elapsedSeconds);
      if (tabsDisplay) tabsDisplay.textContent = String(tabSwitches);
      if (copiesDisplay) copiesDisplay.textContent = String(copyAttempts);

      const risk = tabSwitches * 25 + copyAttempts * 20;
      if (hudEl) {
        hudEl.classList.toggle('is-cheating', risk >= 50);
        hudEl.classList.toggle('is-suspicious', risk >= 20 && risk < 50);
      }

      if (warningText && warnBanner) {
        warnBanner.textContent = warningText;
        warnBanner.hidden = false;
      }
    };

    // 1-second active timer
    setInterval(() => {
      if (!isSubmitting) {
        elapsedSeconds += 1;
        syncProctorUI();
      }
    }, 1000);

    // Detect switching tabs or minimizing browser window
    const recordTabSwitch = () => {
      if (isSubmitting) return;
      const now = Date.now();
      if (now - lastTabEventTs < 800) return;
      lastTabEventTs = now;
      tabSwitches += 1;
      const msg = (hudEl && hudEl.dataset.warnTab) || 'Warning: Tab switch detected!';
      syncProctorUI(msg);
    };

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) recordTabSwitch();
    });
    window.addEventListener('blur', recordTabSwitch);

    // Detect copying question text or pasting answers
    const recordCopyAttempt = (e) => {
      if (e.target && e.target.id === 'studentNameInput') return;
      copyAttempts += 1;
      const msg = (hudEl && hudEl.dataset.warnCopy) || 'Warning: Copy/Paste detected!';
      syncProctorUI(msg);
    };

    takeForm.addEventListener('copy', recordCopyAttempt);
    takeForm.addEventListener('cut', recordCopyAttempt);
    takeForm.addEventListener('paste', recordCopyAttempt);

    takeForm.addEventListener('submit', () => {
      isSubmitting = true;
      syncProctorUI();
    });

    if (answeredCounter) {
      const updateProgress = () => {
        const checked = takeForm.querySelectorAll('input[type="radio"]:checked').length;
        answeredCounter.textContent = `${String(checked).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
      };
      takeForm.addEventListener('change', updateProgress);
      updateProgress();
    }

    syncProctorUI();
  }
})();
