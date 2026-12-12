(() => {
  'use strict';

  const STORAGE_KEYS = {
    theme: 'fd2027_theme',
    todos: 'fd2027_todos',
    wishes: 'fd2027_wishes',
    sessions: 'fd2027_sessions',
    congrats: 'fd2027_congrats',
  };

  /* ------------------------------------------------------------------------
     Theme Toggle (Ivory Gold <-> Midnight Care)
     ------------------------------------------------------------------------ */
  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
  if (savedTheme === 'ivory' || savedTheme === 'midnight') {
    root.setAttribute('data-theme', savedTheme);
  }

  themeToggle?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'midnight' ? 'ivory' : 'midnight';
    root.setAttribute('data-theme', next);
    localStorage.setItem(STORAGE_KEYS.theme, next);
  });

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById('nav-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  navToggle?.addEventListener('click', () => {
    const isOpen = mobileNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
    mobileNav.setAttribute('aria-hidden', String(!isOpen));
  });

  mobileNav?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileNav.classList.remove('open');
      navToggle?.setAttribute('aria-expanded', 'false');
      mobileNav.setAttribute('aria-hidden', 'true');
    });
  });

  /* ------------------------------------------------------------------------
     Gold & Emerald Confetti Engine
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas?.getContext('2d');
  let particles = [];
  let animFrameId = null;

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function launchConfetti(count = 95) {
    if (!canvas || !ctx) return;
    const colors = ['#c6933e', '#0f5c4d', '#e5b762', '#38b89a', '#b86b77', '#ffffff'];
    for (let i = 0; i < count; i += 1) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * 140,
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 8,
        vx: (Math.random() - 0.5) * 4.2,
        vy: 2.6 + Math.random() * 4.4,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.16,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 160 + Math.random() * 70,
      });
    }
    if (!animFrameId) {
      renderConfetti();
    }
  }

  function renderConfetti() {
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles = particles.filter((p) => p.life > 0 && p.y < canvas.height + 40);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vRot;
      p.vy += 0.045;
      p.life -= 1;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.min(1, p.life / 40);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }

    if (particles.length > 0) {
      animFrameId = requestAnimationFrame(renderConfetti);
    } else {
      animFrameId = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  document.getElementById('celebrate-btn')?.addEventListener('click', () => {
    launchConfetti(120);
  });

  /* ------------------------------------------------------------------------
     Live Countdown to 2027
     ------------------------------------------------------------------------ */
  const milestoneSelect = document.getElementById('milestone-select');
  const cdDays = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMins = document.getElementById('cd-mins');
  const cdSecs = document.getElementById('cd-secs');

  function pad2(n) {
    return String(Math.max(0, n)).padStart(2, '0');
  }

  function updateCountdown() {
    if (!milestoneSelect) return;
    const target = new Date(milestoneSelect.value).getTime();
    const now = Date.now();
    const diff = Math.max(0, target - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    if (cdDays) cdDays.textContent = pad2(days);
    if (cdHours) cdHours.textContent = pad2(hours);
    if (cdMins) cdMins.textContent = pad2(mins);
    if (cdSecs) cdSecs.textContent = pad2(secs);
  }

  milestoneSelect?.addEventListener('change', updateCountdown);
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ------------------------------------------------------------------------
     Pomodoro Study Focus Timer
     ------------------------------------------------------------------------ */
  const timerDisplay = document.getElementById('timer-display');
  const timerStatus = document.getElementById('timer-status');
  const sessionCountEl = document.getElementById('session-count');
  const modeButtons = document.querySelectorAll('.mode-btn');

  let baseMinutes = 25;
  let currentLabel = 'Deep Study';
  let secondsLeft = 25 * 60;
  let timerInterval = null;
  let completedSessions = Number(localStorage.getItem(STORAGE_KEYS.sessions) || 0);

  function renderSessionCount() {
    if (sessionCountEl) {
      sessionCountEl.textContent = `${completedSessions} Session${completedSessions === 1 ? '' : 's'} Today`;
    }
  }

  function renderTimer() {
    const m = Math.floor(secondsLeft / 60);
    const s = secondsLeft % 60;
    if (timerDisplay) timerDisplay.textContent = `${pad2(m)}:${pad2(s)}`;
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      stopTimer();
      modeButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      baseMinutes = Number(btn.dataset.minutes || 25);
      currentLabel = btn.dataset.label || 'Deep Study';
      secondsLeft = baseMinutes * 60;
      renderTimer();
      if (timerStatus) timerStatus.textContent = `Ready for ${currentLabel}`;
    });
  });

  document.getElementById('timer-start')?.addEventListener('click', () => {
    if (timerInterval) return;
    if (timerStatus) timerStatus.textContent = `${currentLabel} in progress...`;
    timerInterval = setInterval(() => {
      if (secondsLeft > 0) {
        secondsLeft -= 1;
        renderTimer();
      } else {
        stopTimer();
        completedSessions += 1;
        localStorage.setItem(STORAGE_KEYS.sessions, String(completedSessions));
        renderSessionCount();
        if (timerStatus) timerStatus.textContent = `${currentLabel} complete! Great job, Dr. Nisha!`;
        launchConfetti(80);
      }
    }, 1000);
  });

  document.getElementById('timer-pause')?.addEventListener('click', () => {
    stopTimer();
    if (timerStatus) timerStatus.textContent = `${currentLabel} paused`;
  });

  document.getElementById('timer-reset')?.addEventListener('click', () => {
    stopTimer();
    secondsLeft = baseMinutes * 60;
    renderTimer();
    if (timerStatus) timerStatus.textContent = `Ready for ${currentLabel}`;
  });

  renderSessionCount();
  renderTimer();

  /* ------------------------------------------------------------------------
     Daily Inspiration Quote Generator
     ------------------------------------------------------------------------ */
  const quotes = [
    {
      text: '"The future belongs to those who study quietly today so they can heal boldly tomorrow."',
      author: '— Future Doctor 2027 Affirmation',
    },
    {
      text: '"Wear your dedication before you wear the white coat; 2027 is already proud of you, Nisha."',
      author: '— Tribute to Miss Dr. Nisha Joshi',
    },
    {
      text: '"Medicine is not only a science; it is an art of compounding knowledge with human kindness."',
      author: '— Inspired by Paracelsus',
    },
    {
      text: '"Every difficult chapter mastered today becomes a life comforted tomorrow."',
      author: '— White Coat Vision 2027',
    },
    {
      text: '"Stay patient, stay curious, and trust the rhythm of your hard work — Dr. Nisha Joshi."',
      author: '— Class of 2027 Creed',
    },
  ];

  let quoteIndex = 0;
  const quoteEl = document.getElementById('daily-quote');
  const quoteAuthorEl = document.getElementById('daily-quote-author');

  document.getElementById('new-quote-btn')?.addEventListener('click', () => {
    quoteIndex = (quoteIndex + 1) % quotes.length;
    if (quoteEl) quoteEl.textContent = quotes[quoteIndex].text;
    if (quoteAuthorEl) quoteAuthorEl.textContent = quotes[quoteIndex].author;
  });

  /* ------------------------------------------------------------------------
     2027 Prep Checklist
     ------------------------------------------------------------------------ */
  const defaultTodos = [
    { id: 1, text: 'Human Anatomy — Neurovascular Revision', done: true },
    { id: 2, text: 'Physiology — Cardiac Cycle & ECG Waveforms', done: false },
    { id: 3, text: 'Clinical Ethics & Patient Empathy Notes', done: false },
  ];

  function loadStoredArray(key, fallback) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || 'null');
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  let todos = loadStoredArray(STORAGE_KEYS.todos, defaultTodos);
  const todoList = document.getElementById('todo-list');
  const todoForm = document.getElementById('todo-form');
  const todoInput = document.getElementById('todo-input');
  const todoProgress = document.getElementById('todo-progress');

  function saveTodos() {
    localStorage.setItem(STORAGE_KEYS.todos, JSON.stringify(todos));
  }

  function renderTodos() {
    if (!todoList) return;
    todoList.innerHTML = '';

    for (const item of todos) {
      const li = document.createElement('li');
      li.className = `todo-item${item.done ? ' done' : ''}`;

      const label = document.createElement('label');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = Boolean(item.done);
      checkbox.addEventListener('change', () => {
        item.done = checkbox.checked;
        saveTodos();
        renderTodos();
        if (todos.length > 0 && todos.every((t) => t.done)) {
          launchConfetti(70);
        }
      });

      const span = document.createElement('span');
      span.textContent = item.text;
      label.append(checkbox, span);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'todo-delete';
      delBtn.setAttribute('aria-label', `Remove ${item.text}`);
      delBtn.textContent = '×';
      delBtn.addEventListener('click', () => {
        todos = todos.filter((t) => t.id !== item.id);
        saveTodos();
        renderTodos();
      });

      li.append(label, delBtn);
      todoList.appendChild(li);
    }

    const doneCount = todos.filter((t) => t.done).length;
    if (todoProgress) {
      todoProgress.textContent = `${doneCount} / ${todos.length} Done`;
    }
  }

  todoForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = todoInput?.value.trim();
    if (!val) return;
    todos.unshift({ id: Date.now(), text: val, done: false });
    saveTodos();
    renderTodos();
    if (todoInput) todoInput.value = '';
  });

  renderTodos();

  /* ------------------------------------------------------------------------
     Wall of Blessings & Wishes
     ------------------------------------------------------------------------ */
  const defaultWishes = [
    {
      id: 1,
      name: 'Family & Loved Ones',
      role: 'Biggest Cheerleaders',
      message:
        'Dear Miss Dr. Nisha Joshi, watching your dedication every day fills us with pride. 2027 is your year to shine in the white coat!',
      hearts: 27,
    },
    {
      id: 2,
      name: 'Mentors & Seniors',
      role: 'Medical Inspiration',
      message:
        'May your hands always heal with precision and your heart lead with empathy. Wishing you unmatched success as Future Doctor 2027.',
      hearts: 19,
    },
    {
      id: 3,
      name: 'Close Friends',
      role: 'Batchmates & Well-Wishers',
      message:
        'From late-night revisions to future hospital rounds — we already know Dr. Nisha Joshi will be everyone’s favorite doctor!',
      hearts: 24,
    },
    {
      id: 4,
      name: 'Class of 2027',
      role: 'Honor Roll Tribute',
      message:
        'Stay unstoppable, keep smiling, and wear that stethoscope with pride. Here is to Future Doctor 2027!',
      hearts: 15,
    },
  ];

  let wishes = loadStoredArray(STORAGE_KEYS.wishes, defaultWishes);
  const wishesGrid = document.getElementById('wishes-grid');
  const wishForm = document.getElementById('wish-form');

  function saveWishes() {
    localStorage.setItem(STORAGE_KEYS.wishes, JSON.stringify(wishes));
  }

  function renderWishes() {
    if (!wishesGrid) return;
    wishesGrid.innerHTML = '';

    for (const wish of wishes) {
      const card = document.createElement('article');
      card.className = 'wish-card';

      const msg = document.createElement('p');
      msg.className = 'wish-message';
      msg.textContent = wish.message;

      const footer = document.createElement('div');
      footer.className = 'wish-footer';

      const authorWrap = document.createElement('div');
      authorWrap.className = 'wish-author';
      const strong = document.createElement('strong');
      strong.textContent = wish.name;
      const roleSpan = document.createElement('span');
      roleSpan.textContent = wish.role || 'Well-Wisher';
      authorWrap.append(strong, roleSpan);

      const heartBtn = document.createElement('button');
      heartBtn.type = 'button';
      heartBtn.className = 'wish-heart';
      heartBtn.textContent = `♥ ${wish.hearts}`;
      heartBtn.addEventListener('click', () => {
        wish.hearts += 1;
        saveWishes();
        heartBtn.textContent = `♥ ${wish.hearts}`;
      });

      footer.append(authorWrap, heartBtn);
      card.append(msg, footer);
      wishesGrid.appendChild(card);
    }
  }

  wishForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameEl = document.getElementById('wish-name');
    const roleEl = document.getElementById('wish-role');
    const msgEl = document.getElementById('wish-message');

    const name = nameEl?.value.trim();
    const role = roleEl?.value.trim() || 'Well-Wisher';
    const message = msgEl?.value.trim();

    if (!name || !message) return;

    wishes.unshift({
      id: Date.now(),
      name,
      role,
      message,
      hearts: 1,
    });
    saveWishes();
    renderWishes();
    wishForm.reset();
    launchConfetti(65);
  });

  renderWishes();

  /* ------------------------------------------------------------------------
     Proud Moment Congratulations Counter
     ------------------------------------------------------------------------ */
  const congratsBtn = document.getElementById('congrats-btn');
  const congratsCountEl = document.getElementById('congrats-count');
  let congratsCount = Number(localStorage.getItem(STORAGE_KEYS.congrats) || 101);

  if (congratsCountEl) {
    congratsCountEl.textContent = String(congratsCount);
  }

  congratsBtn?.addEventListener('click', () => {
    congratsCount += 1;
    localStorage.setItem(STORAGE_KEYS.congrats, String(congratsCount));
    if (congratsCountEl) {
      congratsCountEl.textContent = String(congratsCount);
    }
    launchConfetti(110);
  });
})();
