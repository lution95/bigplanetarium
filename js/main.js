/* ============================================================
   Big Planetarium - Main JavaScript
   Author: Student Project
   Description: Handles navigation, accessibility controls,
                accordion, tabs, and interactive elements
   ============================================================ */

/* === Wait for DOM to be ready === */
document.addEventListener('DOMContentLoaded', () => {

  /* ----------------------------------------------------------
     1. MOBILE NAVIGATION TOGGLE
     Toggles the mobile menu open/closed when the hamburger
     button is clicked. Also closes menu when a link is clicked.
  ---------------------------------------------------------- */
  const navToggle = document.getElementById('nav-toggle');
  const navLinks  = document.getElementById('nav-links');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      // Update aria-expanded for screen readers
      navToggle.setAttribute('aria-expanded', isOpen);
    });

    // Close menu when any nav link is clicked (mobile UX)
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    // Close menu when pressing Escape key (keyboard accessibility)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.focus();
      }
    });
  }


  /* ----------------------------------------------------------
     2. HIGHLIGHT ACTIVE NAV LINK
     Adds "active" class to the nav link matching the current page.
  ---------------------------------------------------------- */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const linkPage = link.getAttribute('href').split('/').pop();
    if (linkPage === currentPage) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });


  /* ----------------------------------------------------------
     3. ACCORDION COMPONENT
     Clicking an accordion button expands/collapses its panel.
     Only one panel can be open at a time.
     Keyboard accessible via button elements.
  ---------------------------------------------------------- */
  const accordionBtns = document.querySelectorAll('.accordion-btn');

  accordionBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const panel     = document.getElementById(btn.getAttribute('aria-controls'));
      const isExpanded = btn.getAttribute('aria-expanded') === 'true';

      // Close all other panels first
      accordionBtns.forEach(otherBtn => {
        const otherPanel = document.getElementById(otherBtn.getAttribute('aria-controls'));
        otherBtn.setAttribute('aria-expanded', 'false');
        if (otherPanel) otherPanel.classList.remove('open');
      });

      // Toggle current panel
      if (!isExpanded) {
        btn.setAttribute('aria-expanded', 'true');
        if (panel) panel.classList.add('open');
      }
    });
  });


  /* ----------------------------------------------------------
     4. TAB COMPONENT
     Switches between content tabs. Supports keyboard navigation
     (arrow keys) for full accessibility.
  ---------------------------------------------------------- */
  const tabLists = document.querySelectorAll('[role="tablist"]');

  tabLists.forEach(tabList => {
    const tabs   = Array.from(tabList.querySelectorAll('[role="tab"]'));
    const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));

    function switchTab(newTab) {
      tabs.forEach((tab, i) => {
        const isSelected = tab === newTab;
        tab.setAttribute('aria-selected', isSelected);
        tab.setAttribute('tabindex', isSelected ? '0' : '-1');
        if (panels[i]) {
          panels[i].classList.toggle('active', isSelected);
        }
      });
      newTab.focus();
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => switchTab(tab));

      // Arrow key navigation (ARIA pattern)
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          switchTab(tabs[(i + 1) % tabs.length]);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          switchTab(tabs[(i - 1 + tabs.length) % tabs.length]);
        } else if (e.key === 'Home') {
          e.preventDefault();
          switchTab(tabs[0]);
        } else if (e.key === 'End') {
          e.preventDefault();
          switchTab(tabs[tabs.length - 1]);
        }
      });
    });
  });


  /* ----------------------------------------------------------
     5. FONT SIZE ACCESSIBILITY CONTROLS
     Three buttons to increase, decrease, or reset base font size.
     Saves preference to sessionStorage so it persists across pages.
  ---------------------------------------------------------- */
  const FONT_KEY  = 'bp-font-size';
  const FONT_STEP = 2;   // px per click
  const FONT_MIN  = 12;  // minimum px
  const FONT_MAX  = 26;  // maximum px
  let currentFontSize = parseInt(sessionStorage.getItem(FONT_KEY)) || 16;

  function applyFontSize(size) {
    currentFontSize = Math.min(Math.max(size, FONT_MIN), FONT_MAX);
    document.documentElement.style.fontSize = currentFontSize + 'px';
    sessionStorage.setItem(FONT_KEY, currentFontSize);
    // Update live region so screen readers announce change
    const liveRegion = document.getElementById('a11y-live');
    if (liveRegion) liveRegion.textContent = `Font size: ${currentFontSize}px`;
  }

  // Apply saved size on page load
  applyFontSize(currentFontSize);

  const btnIncrease = document.getElementById('btn-font-increase');
  const btnDecrease = document.getElementById('btn-font-decrease');
  const btnReset    = document.getElementById('btn-font-reset');

  if (btnIncrease) btnIncrease.addEventListener('click', () => applyFontSize(currentFontSize + FONT_STEP));
  if (btnDecrease) btnDecrease.addEventListener('click', () => applyFontSize(currentFontSize - FONT_STEP));
  if (btnReset)    btnReset.addEventListener('click',    () => applyFontSize(16));


  /* ----------------------------------------------------------
     6. HIGH CONTRAST TOGGLE
     Adds/removes a class on <body> for high contrast mode.
     Saves preference to sessionStorage.
  ---------------------------------------------------------- */
  const contrastBtn = document.getElementById('btn-contrast');
  const CONTRAST_KEY = 'bp-high-contrast';

  // Restore contrast setting
  if (sessionStorage.getItem(CONTRAST_KEY) === 'true') {
    document.body.classList.add('high-contrast');
  }

  if (contrastBtn) {
    contrastBtn.addEventListener('click', () => {
      const isHC = document.body.classList.toggle('high-contrast');
      sessionStorage.setItem(CONTRAST_KEY, isHC);
      contrastBtn.setAttribute('aria-pressed', isHC);
      const liveRegion = document.getElementById('a11y-live');
      if (liveRegion) liveRegion.textContent = isHC ? 'High contrast enabled' : 'High contrast disabled';
    });

    // Restore aria-pressed state
    contrastBtn.setAttribute('aria-pressed', document.body.classList.contains('high-contrast'));
  }


  /* ----------------------------------------------------------
     7. SCROLL-TRIGGERED FADE-IN ANIMATION
     Uses IntersectionObserver to fade in elements with class
     "reveal" as they enter the viewport.
     Falls back gracefully if IntersectionObserver is unavailable.
  ---------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target); // animate once only
        }
      });
    }, { threshold: 0.1 });

    revealEls.forEach(el => observer.observe(el));
  } else {
    // Fallback: just show all elements
    revealEls.forEach(el => el.classList.add('revealed'));
  }


  /* ----------------------------------------------------------
     8. PLANET QUIZ (on the galaxy page)
     A simple interactive quiz to test knowledge about space.
     Uses live region to announce results accessibly.
  ---------------------------------------------------------- */
  const quizForm = document.getElementById('planet-quiz');

  if (quizForm) {
    const questions = [
      {
        q: 'Which is the largest planet in our Solar System?',
        options: ['Saturn', 'Jupiter', 'Neptune', 'Uranus'],
        answer: 'Jupiter'
      },
      {
        q: 'How many planets are in our Solar System?',
        options: ['7', '8', '9', '10'],
        answer: '8'
      },
      {
        q: 'Which planet is known as the Red Planet?',
        options: ['Venus', 'Mercury', 'Mars', 'Jupiter'],
        answer: 'Mars'
      }
    ];

    let currentQ   = 0;
    let score      = 0;
    let answered   = false;

    const questionEl    = document.getElementById('quiz-question');
    const optionsEl     = document.getElementById('quiz-options');
    const feedbackEl    = document.getElementById('quiz-feedback');
    const nextBtn       = document.getElementById('quiz-next');
    const progressEl    = document.getElementById('quiz-progress');
    const quizResultEl  = document.getElementById('quiz-result');

    function loadQuestion() {
      if (currentQ >= questions.length) {
        showResult();
        return;
      }

      answered = false;
      const q = questions[currentQ];
      questionEl.textContent = q.q;
      progressEl.textContent = `Question ${currentQ + 1} of ${questions.length}`;
      feedbackEl.textContent = '';
      nextBtn.hidden = true;
      optionsEl.innerHTML = '';

      q.options.forEach(option => {
        const btn = document.createElement('button');
        btn.textContent = option;
        btn.className   = 'quiz-option-btn';
        btn.type        = 'button';
        btn.addEventListener('click', () => selectOption(btn, option, q.answer));
        optionsEl.appendChild(btn);
      });

      // Announce new question to screen readers
      questionEl.setAttribute('aria-live', 'polite');
    }

    function selectOption(btn, selected, correct) {
      if (answered) return;
      answered = true;

      const allBtns = optionsEl.querySelectorAll('.quiz-option-btn');
      allBtns.forEach(b => {
        b.disabled = true;
        if (b.textContent === correct) {
          b.classList.add('correct');
          b.setAttribute('aria-label', b.textContent + ' – correct answer');
        }
      });

      if (selected === correct) {
        score++;
        btn.classList.add('correct');
        feedbackEl.textContent = '✓ Correct! Well done!';
        feedbackEl.className   = 'quiz-feedback correct-msg';
      } else {
        btn.classList.add('incorrect');
        btn.setAttribute('aria-label', btn.textContent + ' – your answer, incorrect');
        feedbackEl.textContent = `✗ Not quite! The answer is: ${correct}`;
        feedbackEl.className   = 'quiz-feedback incorrect-msg';
      }

      nextBtn.hidden = false;
    }

    function showResult() {
      quizForm.hidden  = true;
      quizResultEl.hidden = false;
      const pct = Math.round((score / questions.length) * 100);
      quizResultEl.innerHTML = `
        <p class="quiz-score-label">Your Score</p>
        <p class="quiz-score">${score} / ${questions.length}</p>
        <p class="quiz-pct">${pct}%</p>
        <p>${pct === 100 ? '🌟 Perfect! You\'re a space expert!' : pct >= 60 ? '🚀 Great job, space explorer!' : '🔭 Keep exploring — the universe awaits!'}</p>
        <button class="btn btn-outline" id="quiz-restart" style="margin-top:1.5rem">Try Again</button>
      `;
      quizResultEl.removeAttribute('hidden');

      document.getElementById('quiz-restart').addEventListener('click', restartQuiz);
    }

    function restartQuiz() {
      currentQ = 0;
      score    = 0;
      quizResultEl.hidden = true;
      quizForm.hidden     = false;
      loadQuestion();
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        currentQ++;
        loadQuestion();
      });
    }

    loadQuestion();
  }

}); // end DOMContentLoaded


/* ----------------------------------------------------------
   9. REVEAL ANIMATION CSS (injected to keep JS self-contained)
   Elements with class "reveal" start hidden and fade in when
   the IntersectionObserver adds class "revealed".
---------------------------------------------------------- */
(function injectRevealStyles() {
  const style = document.createElement('style');
  style.textContent = `
    .reveal {
      opacity: 0;
      transform: translateY(24px);
      transition: opacity 0.6s ease, transform 0.6s ease;
    }
    .reveal.revealed {
      opacity: 1;
      transform: translateY(0);
    }
    /* Stagger children */
    .reveal-stagger > * {
      opacity: 0;
      transform: translateY(24px);
      transition: opacity 0.5s ease, transform 0.5s ease;
    }
    .reveal-stagger.revealed > *:nth-child(1) { opacity:1; transform:none; transition-delay:0.05s; }
    .reveal-stagger.revealed > *:nth-child(2) { opacity:1; transform:none; transition-delay:0.15s; }
    .reveal-stagger.revealed > *:nth-child(3) { opacity:1; transform:none; transition-delay:0.25s; }
    .reveal-stagger.revealed > *:nth-child(4) { opacity:1; transform:none; transition-delay:0.35s; }
    .reveal-stagger.revealed > *:nth-child(5) { opacity:1; transform:none; transition-delay:0.45s; }
    .reveal-stagger.revealed > *:nth-child(6) { opacity:1; transform:none; transition-delay:0.55s; }
    /* Quiz styles */
    .quiz-option-btn {
      display: block;
      width: 100%;
      text-align: left;
      padding: 0.85rem 1.25rem;
      margin-bottom: 0.6rem;
      background: rgba(167,139,250,0.06);
      border: 1px solid rgba(167,139,250,0.25);
      border-radius: 8px;
      color: #e2e8f0;
      font-size: 0.95rem;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .quiz-option-btn:hover:not(:disabled) {
      background: rgba(167,139,250,0.15);
      border-color: rgba(167,139,250,0.6);
      transform: translateX(4px);
    }
    .quiz-option-btn:focus-visible {
      outline: 3px solid #a78bfa;
      outline-offset: 2px;
    }
    .quiz-option-btn.correct {
      background: rgba(52,211,153,0.15);
      border-color: #34d399;
      color: #34d399;
    }
    .quiz-option-btn.incorrect {
      background: rgba(248,113,113,0.15);
      border-color: #f87171;
      color: #f87171;
    }
    .quiz-feedback {
      font-weight: 600;
      padding: 0.6rem 0;
      min-height: 1.8rem;
      font-size: 0.95rem;
    }
    .correct-msg { color: #34d399; }
    .incorrect-msg { color: #f87171; }
    .quiz-score-label { color: #94a3b8; font-size: 0.85rem; margin-bottom: 0.25rem; }
    .quiz-score { font-size: 3rem; font-family: 'Orbitron', sans-serif; color: #a78bfa; line-height: 1; }
    .quiz-pct { font-size: 1.2rem; color: #38bdf8; margin-bottom: 1rem; }
  `;
  document.head.appendChild(style);
})();