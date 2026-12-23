(() => {
  'use strict';

  // Sticky header elevation
  const header = document.querySelector('.band-nav');
  const onScroll = () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu toggle
  const menuToggle = document.getElementById('mobileMenuToggle');
  const mobileNav = document.getElementById('mobileNav');
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      mobileNav.hidden = expanded;
    });
    mobileNav.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileNav.hidden = true;
      });
    });
  }

  // Care organiser interactive family filter
  const filterButtons = document.querySelectorAll('.filter-chip');
  const scheduleItems = document.querySelectorAll('.schedule-item');
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const member = btn.dataset.member;
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      scheduleItems.forEach((item) => {
        const show = member === 'all' || item.dataset.member === member;
        item.hidden = !show;
      });
    });
  });

  // Records guide playback preview toggle
  const playbackBtn = document.getElementById('recordsPlayback');
  const playbackIcon = document.getElementById('playbackIcon');
  const playbackFill = document.getElementById('playbackFill');
  const playbackTime = document.getElementById('playbackTime');
  let playing = false;
  let seconds = 24;
  const totalSeconds = 60;
  let timerId = null;

  const updatePlaybackUI = () => {
    const pct = Math.min(100, (seconds / totalSeconds) * 100);
    if (playbackFill) playbackFill.style.width = `${pct}%`;
    if (playbackTime) {
      const s = String(seconds).padStart(2, '0');
      playbackTime.textContent = `0:${s}`;
    }
  };

  playbackBtn?.addEventListener('click', () => {
    playing = !playing;
    playbackBtn.setAttribute('aria-pressed', String(playing));
    playbackBtn.setAttribute('aria-label', playing ? 'Pause sample video preview' : 'Play sample video preview');
    if (playbackIcon) playbackIcon.textContent = playing ? '❚❚' : '▶';

    if (playing) {
      timerId = window.setInterval(() => {
        seconds = seconds >= totalSeconds ? 0 : seconds + 1;
        updatePlaybackUI();
      }, 1000);
    } else if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  });

  // Modal helpers
  const modals = document.querySelectorAll('.modal-backdrop');
  let lastTrigger = null;

  const openModal = (id, trigger) => {
    const modal = document.getElementById(id);
    if (!modal) return;
    lastTrigger = trigger || null;

    // Context-aware booking modal copy
    if (id === 'bookingModal') {
      const ctx = trigger?.dataset.context;
      const eyebrow = document.getElementById('bookingEyebrow');
      const title = document.getElementById('bookingTitle');
      const desc = document.getElementById('bookingDesc');
      if (ctx === 'doctor') {
        eyebrow.textContent = 'FOR DOCTORS';
        title.textContent = 'Bring your practice to Ojas';
        desc.textContent = 'Reserve an onboarding call to set up your profile and availability.';
      } else if (ctx === 'trial') {
        eyebrow.textContent = 'FREE TRIAL';
        title.textContent = 'Start your 7-day free trial';
        desc.textContent = 'Book a quick setup session or schedule your first family visit.';
      } else if (ctx === 'organiser') {
        eyebrow.textContent = 'CARE ORGANISER';
        title.textContent = 'Plan care for your family';
        desc.textContent = 'Pick a family member and date to add your first visit.';
      } else {
        eyebrow.textContent = 'APPOINTMENT';
        title.textContent = 'Book an appointment';
        desc.textContent = 'Choose who the visit is for and share your preferred time.';
      }
      const status = document.getElementById('bookingStatus');
      if (status) status.textContent = '';
    }

    if (id === 'chatModal') {
      const prompt = trigger?.dataset.prompt;
      const input = document.getElementById('chatInput');
      if (prompt && input) input.value = prompt;
    }

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    const firstInput = modal.querySelector('input, select, button.modal-close');
    firstInput?.focus();
  };

  const closeModal = (modal) => {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    lastTrigger?.focus();
  };

  document.querySelectorAll('[data-open-modal]').forEach((el) => {
    el.addEventListener('click', () => openModal(el.dataset.openModal, el));
  });

  modals.forEach((modal) => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal(modal);
    });
    modal.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(modal));
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      modals.forEach((m) => {
        if (!m.hidden) closeModal(m);
      });
    }
  });

  // Form submissions (client-side preview feedback with validation)
  const bookingForm = document.getElementById('bookingForm');
  bookingForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(bookingForm);
    const status = document.getElementById('bookingStatus');
    const visitType = String(data.get('visitType') || '').trim();
    const member = String(data.get('member') || '').trim();
    const date = String(data.get('date') || '').trim();

    if (!visitType || !member || !date) {
      if (status) {
        status.textContent = 'Please select a visit type, family member, and preferred date.';
        status.setAttribute('role', 'alert');
        status.style.color = '#b42318';
      }
      bookingForm.querySelector('[required]:invalid, input[type="date"]')?.focus();
      return;
    }

    if (status) {
      status.setAttribute('role', 'status');
      status.style.color = '';
      status.textContent = `Preview saved: ${visitType} for ${member} on ${date}.`;
    }
  });

  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  const chatLog = document.getElementById('chatLog');
  chatForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = chatInput?.value.trim();
    if (!text) {
      chatInput?.focus();
      return;
    }
    if (!chatLog) return;

    const userBubble = document.createElement('div');
    userBubble.className = 'chat-bubble-user modal-bubble-user';
    userBubble.textContent = text;
    chatLog.appendChild(userBubble);

    const replyBubble = document.createElement('div');
    replyBubble.className = 'chat-bubble-ojas';
    replyBubble.textContent =
      'Here is a helpful starting checklist: bring a list of current medications, any recent lab reports, and your top 2–3 questions for the doctor.';
    chatLog.appendChild(replyBubble);

    chatLog.scrollTop = chatLog.scrollHeight;
    chatInput.value = '';
  });

  // Smooth scroll-reveal for below-the-fold sections (graceful fallback if unsupported)
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const targets = document.querySelectorAll('main > section:not(#patient) .container');
    targets.forEach((el) => el.classList.add('reveal-item'));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    targets.forEach((el) => io.observe(el));
  }
})();
