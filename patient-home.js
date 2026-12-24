(() => {
  'use strict';

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const ALLOWED_EXT_RE = /\.(pdf|png|jpe?g|docx?)$/i;
  const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

  const SESSION_KEY = 'ojas_patient_session';
  const loadSession = () => {
    try {
      const parsed = JSON.parse(sessionStorage.getItem(SESSION_KEY) || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  };

  // Accessible toast notification helper
  let toastTimer = null;
  const showToast = (msg, isError = false) => {
    let el = document.getElementById('portalToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'portalToast';
      el.className = 'portal-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.toggle('is-error', isError);
    el.setAttribute('role', isError ? 'alert' : 'status');
    el.setAttribute('aria-live', isError ? 'assertive' : 'polite');
    el.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      el.hidden = true;
    }, 3600);
  };

  const validateUploadFile = (file) => {
    if (!file) return 'Select a file to continue.';
    if (!ALLOWED_EXT_RE.test(file.name)) {
      return `"${file.name}" isn't supported. Upload a PDF, JPG, PNG, DOC, or DOCX file.`;
    }
    if (file.size > MAX_FILE_BYTES) {
      return `"${file.name}" exceeds the 10 MB size limit. Choose a smaller file.`;
    }
    return '';
  };

  const safeObjectUrl = (file) => {
    try {
      return URL.createObjectURL(file);
    } catch {
      return null;
    }
  };

  const setInputError = (input, message) => {
    if (!input) return;
    const id = `${input.id || 'field'}-err`;
    let errEl = document.getElementById(id);
    if (!errEl && message) {
      errEl = document.createElement('span');
      errEl.id = id;
      errEl.className = 'field-error';
      errEl.setAttribute('role', 'alert');
      input.insertAdjacentElement('afterend', errEl);
    }
    if (message) {
      input.classList.add('is-invalid');
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', id);
      errEl.textContent = message;
      errEl.hidden = false;
    } else {
      input.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
      if (input.getAttribute('aria-describedby') === id) input.removeAttribute('aria-describedby');
      if (errEl) {
        errEl.textContent = '';
        errEl.hidden = true;
      }
    }
  };

  const clearContainerErrors = (container) => {
    container?.querySelectorAll('.is-invalid').forEach((el) => {
      el.classList.remove('is-invalid');
      el.removeAttribute('aria-invalid');
    });
    container?.querySelectorAll('.field-error').forEach((el) => {
      el.textContent = '';
      el.hidden = true;
    });
  };

  // Personalize from session (defaulting to screenshot data)
  const session = loadSession();
  const displayName = session.name || 'Test Asha Sharma';
  const firstName = session.firstName || 'Asha';
  const email = session.email || 'asha.sharma@example.com';
  const initials = session.initials || 'AS';

  const welcomeHeading = document.getElementById('welcomeHeading');
  const userAvatar = document.getElementById('userAvatar');
  const userDisplayName = document.getElementById('userDisplayName');
  const userPopoverName = document.getElementById('userPopoverName');
  const userPopoverEmail = document.getElementById('userPopoverEmail');
  const profileHeading = document.getElementById('profileHeading');
  const profileEmailText = document.getElementById('profileEmailText');

  if (welcomeHeading) welcomeHeading.textContent = `Hi ${firstName}, how can I help today?`;
  if (userAvatar) userAvatar.textContent = initials;
  if (userDisplayName) userDisplayName.textContent = displayName;
  if (userPopoverName) userPopoverName.textContent = displayName;
  if (userPopoverEmail) userPopoverEmail.textContent = email;
  if (profileHeading) profileHeading.textContent = displayName;
  if (profileEmailText) profileEmailText.textContent = email;

  // Sign out
  const signOut = () => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
    window.location.href = 'patient-login.html';
  };
  document.getElementById('popoverSignOutBtn')?.addEventListener('click', signOut);
  document.getElementById('railSignOutBtn')?.addEventListener('click', signOut);
  document.getElementById('settingsSignOutBtn')?.addEventListener('click', signOut);

  // Mobile sidebar rail
  const dashRail = document.getElementById('dashRail');
  const sidebarBackdrop = document.getElementById('sidebarBackdrop');
  const openRail = () => {
    dashRail?.classList.add('is-open');
    if (sidebarBackdrop) sidebarBackdrop.hidden = false;
  };
  const closeRail = () => {
    dashRail?.classList.remove('is-open');
    if (sidebarBackdrop) sidebarBackdrop.hidden = true;
  };
  document.getElementById('mobileMenuBtn')?.addEventListener('click', openRail);
  document.getElementById('sidebarCloseBtn')?.addEventListener('click', closeRail);
  sidebarBackdrop?.addEventListener('click', closeRail);

  // Popovers
  const notifBtn = document.getElementById('notifBtn');
  const notifPopover = document.getElementById('notifPopover');
  const userChipBtn = document.getElementById('userChipBtn');
  const userPopover = document.getElementById('userPopover');

  const closePopovers = () => {
    if (notifPopover) notifPopover.hidden = true;
    notifBtn?.setAttribute('aria-expanded', 'false');
    if (userPopover) userPopover.hidden = true;
    userChipBtn?.setAttribute('aria-expanded', 'false');
  };

  notifBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const opening = notifPopover?.hidden;
    closePopovers();
    if (opening && notifPopover) {
      notifPopover.hidden = false;
      notifBtn.setAttribute('aria-expanded', 'true');
    }
  });

  userChipBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const opening = userPopover?.hidden;
    closePopovers();
    if (opening && userPopover) {
      userPopover.hidden = false;
      userChipBtn.setAttribute('aria-expanded', 'true');
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.notif-wrap') && !e.target.closest('.user-menu-wrap')) {
      closePopovers();
    }
  });

  document.getElementById('markReadBtn')?.addEventListener('click', () => {
    if (typeof markAllNotificationsRead === 'function') markAllNotificationsRead();
  });

  // View navigation
  const views = document.querySelectorAll('.view-panel');
  const railLinks = document.querySelectorAll('.rail-link[data-nav]');

  const VIEW_LABELS = {
    home: '',
    records: 'Records',
    appointments: 'Appointments',
    medications: 'Medications',
    profile: 'Profile',
    notifications: 'Notifications',
    search: 'Medical Search',
    urgent: 'Urgent Care',
    settings: 'Settings',
  };
  const topbarViewLabel = document.getElementById('topbarViewLabel');

  const switchView = (target) => {
    document.body.dataset.activeView = target;
    views.forEach((v) => {
      const active = v.id === `view-${target}`;
      v.hidden = !active;
      v.classList.toggle('is-active', active);
    });
    railLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.nav === target);
    });
    if (topbarViewLabel) {
      const label = VIEW_LABELS[target] || '';
      topbarViewLabel.textContent = label;
      topbarViewLabel.hidden = !label;
    }
    document.getElementById('searchBtn')?.classList.toggle('is-active', target === 'search');
    closeRail();
    closePopovers();
    if (target === 'search') {
      setTimeout(() => document.getElementById('medSearchInput')?.focus(), 40);
    }
  };

  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', () => {
      if (el.dataset.nav) switchView(el.dataset.nav);
    });
  });

  // Family member sync (Top dropdown <-> Right widget member rows <-> Dashboard subtitle)
  let activeMember = 'Me';
  const familySelect = document.getElementById('familySelect');
  const chatContextText = document.getElementById('chatContextText');

  const setActiveMember = (member) => {
    activeMember = member;
    if (familySelect) familySelect.value = member;
    if (chatContextText) chatContextText.textContent = `Ojas AI Assistant · For ${member}`;
  };

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  familySelect?.addEventListener('change', (e) => setActiveMember(e.target.value));

  // Modal & Drawer helpers
  const modal = document.getElementById('portalModal');
  const modalEyebrow = document.getElementById('modalEyebrow');
  const modalTitle = document.getElementById('modalTitle');
  const modalContent = document.getElementById('modalContent');
  const historyDrawer = document.getElementById('historyDrawer');

  const modalCardEl = modal?.querySelector('.modal-card');
  const closeModal = () => {
    if (modal) modal.hidden = true;
    modalCardEl?.classList.remove('is-wide');
  };
  const openModal = ({ eyebrow, title, html, wide = false }) => {
    if (!modal) return;
    if (modalEyebrow) modalEyebrow.textContent = eyebrow;
    if (modalTitle) modalTitle.textContent = title;
    if (modalContent) modalContent.innerHTML = html;
    modalCardEl?.classList.toggle('is-wide', wide);
    modal.hidden = false;
  };

  document.getElementById('modalCloseBtn')?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  const openHistory = () => { if (historyDrawer) historyDrawer.hidden = false; };
  document.getElementById('historyBtn')?.addEventListener('click', openHistory);
  document.querySelectorAll('[data-close-drawer]').forEach((btn) => {
    btn.addEventListener('click', () => { if (historyDrawer) historyDrawer.hidden = true; });
  });
  historyDrawer?.addEventListener('click', (e) => {
    if (e.target === historyDrawer) historyDrawer.hidden = true;
  });

  const openTalkModal = () => {
    openModal({
      eyebrow: 'CARE TEAM SUPPORT',
      title: 'Talk to a person',
      html: `
        <p>Need help from a care coordinator or nurse? In a medical emergency, call <strong>112</strong> immediately.</p>
        <div class="modal-actions" style="justify-content:flex-start;flex-wrap:wrap;">
          <button type="button" class="btn-primary" id="requestCallbackBtn">Request callback</button>
          <a href="tel:112" class="btn-urgent">Call 112</a>
        </div>
      `,
    });
    document.getElementById('requestCallbackBtn')?.addEventListener('click', () => {
      if (modalContent) {
        modalContent.innerHTML = `<p style="color:#21664f;font-weight:600;">Callback request preview sent for ${escapeHtml(activeMember === 'Me' ? displayName : activeMember)}.</p><p>Connect your support API to route live care-team callbacks.</p><div class="modal-actions"><button type="button" class="btn-primary" id="talkDoneBtn">Done</button></div>`;
        document.getElementById('talkDoneBtn')?.addEventListener('click', closeModal);
      }
    });
  };
  document.getElementById('talkPersonHeadBtn')?.addEventListener('click', openTalkModal);
  document.getElementById('talkPersonBtn')?.addEventListener('click', openTalkModal);
  document.getElementById('urgentTalkBtn')?.addEventListener('click', openTalkModal);

  // Rename chat
  const chatTitle = document.getElementById('chatTitle');
  document.getElementById('renameChatBtn')?.addEventListener('click', () => {
    const current = chatTitle?.textContent || 'New chat';
    openModal({
      eyebrow: 'CHAT TITLE',
      title: 'Rename this chat',
      html: `
        <form id="renameForm" style="display:flex;flex-direction:column;gap:14px;">
          <input type="text" id="renameInput" class="modal-input" value="${escapeHtml(current)}" maxlength="60" required />
          <div class="modal-actions">
            <button type="button" class="btn-outline" id="cancelRenameBtn">Cancel</button>
            <button type="submit" class="btn-primary">Save name</button>
          </div>
        </form>
      `,
    });
    const input = document.getElementById('renameInput');
    input?.focus();
    input?.select();
    document.getElementById('cancelRenameBtn')?.addEventListener('click', closeModal);
    document.getElementById('renameForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = input?.value.trim() || '';
      if (!val) {
        setInputError(input, 'Enter a chat title to save.');
        input?.focus();
        return;
      }
      setInputError(input, '');
      if (chatTitle) chatTitle.textContent = val;
      showToast('Chat renamed.');
      closeModal();
    });
  });

  // Dedicated Medical Search Page Logic
  let msHasSearched = false;
  let msLastQuery = '';
  let msActiveCat = null;

  const medSearchForm = document.getElementById('medSearchForm');
  const medSearchInput = document.getElementById('medSearchInput');
  const medSearchClearBtn = document.getElementById('medSearchClearBtn');
  const msResultsBody = document.getElementById('msResultsBody');
  const msMatchCount = document.getElementById('msMatchCount');
  const msShowAllBtn = document.getElementById('msShowAllBtn');

  const getMedicalSearchIndex = () => {
    const items = [];
    // Profile (live + synthetic details)
    (typeof profilesData !== 'undefined' ? profilesData : []).forEach((p) => {
      const extra = [p.isPrimary ? 'Primary profile' : (p.relation || 'Family member'), p.email, p.phone, p.bloodGroup].filter(Boolean).join(' · ');
      items.push({
        category: 'Profile',
        title: p.isPrimary ? `Me (${p.name})` : p.name,
        meta: extra || 'Family member profile',
        view: 'profile',
      });
    });
    // Reports (Lab reports + Medications + synthetic lab results)
    (typeof recordsData !== 'undefined' ? recordsData : []).forEach((r) => {
      items.push({
        category: r.type === 'Lab report' ? 'Reports' : 'Documents',
        title: r.name,
        meta: `${r.type} · Added by ${r.addedBy} · ${r.date}`,
        view: 'records',
      });
    });
    items.push(
      { category: 'Reports', title: 'HbA1c & Lipid Profile', meta: 'Lab report · HbA1c 6.4% · Dec 18, 2026 (Sample)', view: 'records', prompt: 'What was my last HbA1c?' },
      { category: 'Reports', title: 'Complete Blood Count (CBC)', meta: 'Lab report · Normal range · Nov 22, 2026 (Sample)', view: 'records' }
    );
    (typeof medicationsData !== 'undefined' ? medicationsData : []).forEach((m) => {
      const strength = [m.strength, m.unit].filter(Boolean).join(' ');
      items.push({
        category: 'Reports',
        title: `${m.name}${strength ? ` ${strength}` : ''}`,
        meta: `Medication · ${m.form || 'Prescription'}${m.frequency ? ` · ${m.frequency}` : ''}${m.prescribedBy ? ` · ${m.prescribedBy}` : ''}`,
        view: 'medications',
      });
    });
    // Documents (synthetic visit summaries & imaging)
    items.push(
      { category: 'Documents', title: 'Dr. Nair Visit Summary.pdf', meta: 'Visit note · General Medicine · Dec 10, 2026 (Sample)', view: 'records' },
      { category: 'Documents', title: 'Chest X-Ray Clearance.pdf', meta: 'Imaging · Radiology · Nov 28, 2026 (Sample)', view: 'records' }
    );
    // Chats (Appointments + consultation history)
    (typeof appointmentsData !== 'undefined' ? appointmentsData : []).forEach((a) => {
      items.push({
        category: 'Chats',
        title: `${a.title} — ${a.doctor}`,
        meta: `Consultation · ${a.specialty} · ${a.dateTime} · ${a.patient}`,
        view: 'appointments',
      });
    });
    items.push(
      { category: 'Chats', title: 'HbA1c report review', meta: 'Consultation chat · Yesterday · For Me', prompt: 'What was my last HbA1c?' },
      { category: 'Chats', title: 'Aarav skin checkup booking', meta: 'Consultation chat · 3 days ago · For Aarav', prompt: 'Book a skin doctor' },
      { category: 'Chats', title: 'Vitamin D3 dosage follow-up', meta: 'Consultation chat · 1 week ago · For Me', prompt: 'Summarize my Vitamin D3 schedule' }
    );
    return items;
  };

  const renderMedicalSearch = () => {
    const q = msLastQuery.trim().toLowerCase();
    const setCount = (id, n) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(n);
    };

    if (medSearchClearBtn) medSearchClearBtn.hidden = !q;

    const allItems = getMedicalSearchIndex();
    const matched = q
      ? allItems.filter((item) => `${item.title} ${item.meta} ${item.category}`.toLowerCase().includes(q))
      : allItems;

    const counts = {
      Profile: matched.filter((x) => x.category === 'Profile').length,
      Reports: matched.filter((x) => x.category === 'Reports').length,
      Documents: matched.filter((x) => x.category === 'Documents').length,
      Chats: matched.filter((x) => x.category === 'Chats').length,
    };

    setCount('msCountProfile', counts.Profile);
    setCount('msCountReports', counts.Reports);
    setCount('msCountDocuments', counts.Documents);
    setCount('msCountChats', counts.Chats);

    const visible = msActiveCat ? matched.filter((x) => x.category === msActiveCat) : matched;
    if (msMatchCount) {
      const label = visible.length === 1 ? 'match' : 'matches';
      msMatchCount.textContent = `${visible.length} ${label}${msActiveCat ? ` in ${msActiveCat}` : ''}${!q ? ' · Sample data' : ''}`;
    }
    if (msShowAllBtn) msShowAllBtn.hidden = !msActiveCat;

    document.querySelectorAll('[data-ms-cat]').forEach((b) => {
      const active = b.dataset.msCat === msActiveCat;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });

    if (!msResultsBody) return;
    if (visible.length === 0) {
      msResultsBody.innerHTML = `
        <div class="ms-empty">
          <span class="ms-empty-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </span>
          <h3>No matching results</h3>
          <p>No ${msActiveCat ? `${escapeHtml(msActiveCat.toLowerCase())} ` : ''}records matched “${escapeHtml(msLastQuery.trim())}”. Try another keyword.</p>
        </div>
      `;
      return;
    }

    msResultsBody.innerHTML = visible.map((item, idx) => `
      <button type="button" class="ms-result-row" data-ms-idx="${idx}">
        <span class="ms-result-left">
          <span class="ms-results-icon" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          </span>
          <span>
            <span class="ms-result-title">${escapeHtml(item.title)}</span>
            <span class="ms-result-meta" style="display:block;">${escapeHtml(item.meta)}</span>
          </span>
        </span>
        <span class="search-result-tag">${escapeHtml(item.category)}</span>
      </button>
    `).join('');

    msResultsBody.querySelectorAll('[data-ms-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hit = visible[Number(btn.dataset.msIdx)];
        if (!hit) return;
        if (hit.prompt) {
          switchView('home');
          sendMessage(hit.prompt);
        } else if (hit.view) {
          switchView(hit.view);
        }
      });
    });
  };

  medSearchForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const raw = medSearchInput?.value || '';
    if (!raw.trim()) {
      medSearchForm.classList.add('is-invalid');
      if (msResultsBody) {
        msResultsBody.innerHTML = `
          <div class="inline-error-banner" role="alert">
            Enter a condition, file name, report, medication, or chat keyword to search.
          </div>
        `;
      }
      medSearchInput?.focus();
      return;
    }
    medSearchForm.classList.remove('is-invalid');
    msLastQuery = raw;
    msHasSearched = true;
    msActiveCat = null;
    renderMedicalSearch();
  });

  medSearchInput?.addEventListener('input', () => {
    medSearchForm?.classList.remove('is-invalid');
  });

  medSearchClearBtn?.addEventListener('click', () => {
    msLastQuery = '';
    msHasSearched = false;
    msActiveCat = null;
    if (medSearchInput) {
      medSearchInput.value = '';
      medSearchInput.focus();
    }
    renderMedicalSearch();
  });

  document.querySelectorAll('[data-med-query]').forEach((chip) => {
    chip.addEventListener('click', () => {
      msLastQuery = chip.dataset.medQuery;
      msHasSearched = true;
      msActiveCat = null;
      if (medSearchInput) medSearchInput.value = msLastQuery;
      renderMedicalSearch();
    });
  });

  document.querySelectorAll('[data-ms-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.msCat;
      msActiveCat = msActiveCat === cat ? null : cat;
      renderMedicalSearch();
    });
  });

  msShowAllBtn?.addEventListener('click', () => {
    msActiveCat = null;
    renderMedicalSearch();
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      switchView('search');
      return;
    }
    if (e.key === 'Escape') {
      closeModal();
      closePopovers();
      closeRail();
      if (historyDrawer) historyDrawer.hidden = true;
    }
  });

  // Chat logic
  const welcomeStage = document.getElementById('welcomeStage');
  const dynamicMessages = document.getElementById('dynamicMessages');
  const chatThread = document.getElementById('chatThread');
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  const fileInput = document.getElementById('fileInput');
  const attachmentChip = document.getElementById('attachmentChip');
  const attachmentName = document.getElementById('attachmentName');
  let attachedFile = null;

  const newChatTopBtn = document.getElementById('newChatTopBtn');

  const resetChat = (title = 'New chat') => {
    switchView('home');
    if (dynamicMessages) dynamicMessages.innerHTML = '';
    if (welcomeStage) welcomeStage.hidden = false;
    if (newChatTopBtn) newChatTopBtn.hidden = true;
    chatThread?.classList.add('is-empty');
    if (chatTitle) chatTitle.textContent = title;
    if (chatInput) chatInput.value = '';
    attachedFile = null;
    if (attachmentChip) attachmentChip.hidden = true;
    chatInput?.focus();
  };

  document.getElementById('newChatHeadBtn')?.addEventListener('click', () => resetChat('New chat'));
  newChatTopBtn?.addEventListener('click', () => resetChat('New chat'));

  // File attach & voice (with type + size validation)
  document.getElementById('attachBtn')?.addEventListener('click', () => fileInput?.click());
  fileInput?.addEventListener('change', () => {
    const f = fileInput.files?.[0];
    if (!f) return;
    const err = validateUploadFile(f);
    if (err) {
      showToast(err, true);
      fileInput.value = '';
      return;
    }
    attachedFile = f.name;
    if (attachmentName) attachmentName.textContent = f.name;
    if (attachmentChip) attachmentChip.hidden = false;
  });
  document.getElementById('removeAttachmentBtn')?.addEventListener('click', () => {
    attachedFile = null;
    if (fileInput) fileInput.value = '';
    if (attachmentChip) attachmentChip.hidden = true;
  });

  const voiceBtn = document.getElementById('voiceBtn');
  voiceBtn?.addEventListener('click', () => {
    const active = voiceBtn.classList.toggle('is-listening');
    voiceBtn.setAttribute('aria-pressed', String(active));
  });

  const buildReply = (text) => {
    const lower = text.toLowerCase();
    const who = activeMember === 'Me' ? 'your' : `${activeMember}'s`;

    if (
      lower.includes('chest pain') ||
      lower.includes('crushing') ||
      lower.includes('sweating') ||
      lower.includes("can't breathe") ||
      lower.includes('cannot breathe') ||
      lower.includes('stroke') ||
      lower.includes('severe bleeding')
    ) {
      return {
        urgent: true,
        html: `
          <p class="urgent-head">Emergency warning — seek immediate help</p>
          <p>Symptoms like crushing chest pain and sweating require urgent medical attention right away. Please call <strong>112</strong> or go to the nearest emergency room immediately.</p>
          <div class="bubble-actions">
            <a href="tel:112" class="btn-urgent-sm">Call 112 now</a>
            <button type="button" class="btn-soft-xs" data-inline-talk>Talk to a person</button>
          </div>
          <span class="bubble-meta">Red-flag safety check · No diagnosis provided</span>
        `,
      };
    }

    if (lower.includes('hba1c') || lower.includes('report')) {
      return {
        urgent: false,
        html: `
          <p>I checked ${escapeHtml(who)} recent lab reports preview. Your latest <strong>HbA1c &amp; Lipid Profile</strong> is ready in <strong>Records</strong>.</p>
          <p style="margin-top:5px;">Connect your records API to display verified lab values here. Ojas cannot diagnose or prescribe.</p>
          <div class="bubble-actions">
            <button type="button" class="btn-soft-xs" data-inline-nav="records">Open Records →</button>
          </div>
          <span class="bubble-meta">For ${escapeHtml(activeMember)} · Records assistant</span>
        `,
      };
    }

    if (lower.includes('book') || lower.includes('appointment') || lower.includes('skin doctor')) {
      return {
        urgent: false,
        html: `
          <p>I can help schedule a consultation for <strong>${escapeHtml(activeMember)}</strong>. Would you prefer a Dermatology (skin doctor) slot tomorrow morning or later this week?</p>
          <div class="bubble-actions">
            <button type="button" class="btn-soft-xs" data-inline-nav="appointments">View Appointments →</button>
            <button type="button" class="btn-soft-xs" data-inline-talk>Talk to a person</button>
          </div>
          <span class="bubble-meta">For ${escapeHtml(activeMember)} · Scheduling assistant</span>
        `,
      };
    }

    return {
      urgent: false,
      html: `
        <p>Thanks for sharing this for <strong>${escapeHtml(activeMember)}</strong>. To help prepare a clear summary for your doctor, when did this start and does anything make it better or worse?</p>
        <span class="bubble-meta">Ojas AI assistant · Cannot diagnose or prescribe</span>
      `,
    };
  };

  const sendMessage = (rawText) => {
    const text = rawText.trim();
    if (!text && !attachedFile) return;

    const displayText = attachedFile
      ? `${text || 'Shared an attachment'} (Attached: ${attachedFile})`
      : text;

    if (chatTitle && chatTitle.textContent === 'New chat' && text) {
      chatTitle.textContent = text.length > 30 ? `${text.slice(0, 30)}…` : text;
    }

    if (welcomeStage) welcomeStage.hidden = true;
    if (newChatTopBtn) newChatTopBtn.hidden = false;
    chatThread?.classList.remove('is-empty');

    const userRow = document.createElement('div');
    userRow.className = 'msg-row is-user';
    userRow.innerHTML = `<div class="bubble-user">${escapeHtml(displayText)}</div>`;
    dynamicMessages?.appendChild(userRow);

    attachedFile = null;
    if (fileInput) fileInput.value = '';
    if (attachmentChip) attachmentChip.hidden = true;

    const reply = buildReply(text);
    const botRow = document.createElement('div');
    botRow.className = 'msg-row';
    botRow.innerHTML = `
      <span class="bot-dot" aria-hidden="true">
        <img src="assets/icon-spark.svg" alt="" width="14" height="14" />
      </span>
      <div class="bubble-bot ${reply.urgent ? 'is-urgent' : ''}">${reply.html}</div>
    `;
    dynamicMessages?.appendChild(botRow);

    botRow.querySelectorAll('[data-inline-nav]').forEach((b) => {
      b.addEventListener('click', () => switchView(b.dataset.inlineNav));
    });
    botRow.querySelectorAll('[data-inline-talk]').forEach((b) => {
      b.addEventListener('click', openTalkModal);
    });

    if (chatThread) chatThread.scrollTop = chatThread.scrollHeight;
  };

  // ===========================
  // Interactive Stomach Pain Journey (Steps 1–8 + Step 7 Form)
  // Matches Figma node 162:3 & 162:298
  // ===========================
  const SJ_DOCTORS = [
    {
      id: 'rahul',
      name: 'Dr. Rahul Sharma',
      specialization: 'Gastroenterologist',
      experience: '14 yrs exp',
      clinic: 'City Gastro Care Hospital',
      slotLabel: '4 slots (Today & Tomorrow)',
      slots: ['Today – 11:30 AM', 'Today – 2:00 PM', 'Tomorrow – 10:00 AM', 'Tomorrow – 4:00 PM'],
    },
    {
      id: 'priya',
      name: 'Dr. Priya Nair',
      specialization: 'Gastroenterologist',
      experience: '11 yrs exp',
      clinic: 'Apollo Specialty Clinic',
      slotLabel: '3 slots (Tomorrow & Wed)',
      slots: ['Tomorrow – 11:00 AM', 'Tomorrow – 3:30 PM', 'Wed – 10:15 AM'],
    },
  ];

  const isStomachPainQuery = (text) => {
    const l = text.toLowerCase();
    return (
      l.includes('stomach pain') ||
      l.includes('stomach ache') ||
      l.includes('abdominal pain') ||
      l.includes('belly pain') ||
      l.includes('tummy pain') ||
      l.includes('stomach hurt')
    );
  };

  const appendSjUser = (text) => {
    const row = document.createElement('div');
    row.className = 'msg-row is-user';
    row.innerHTML = `<div class="bubble-user">${escapeHtml(text)}</div>`;
    dynamicMessages?.appendChild(row);
    if (chatThread) chatThread.scrollTop = chatThread.scrollHeight;
    return row;
  };

  const appendSjBot = (html) => {
    const row = document.createElement('div');
    row.className = 'msg-row';
    row.innerHTML = `
      <span class="bot-dot" aria-hidden="true">
        <img src="assets/icon-spark.svg" alt="" width="14" height="14" />
      </span>
      <div class="bubble-bot sj-bubble">${html}</div>
    `;
    dynamicMessages?.appendChild(row);
    if (chatThread) chatThread.scrollTop = chatThread.scrollHeight;
    return row;
  };

  const openPreConsultModal = (state, onSubmit) => {
    let backdrop = document.getElementById('sjPreConsultBackdrop');
    if (backdrop) backdrop.remove();

    backdrop = document.createElement('div');
    backdrop.id = 'sjPreConsultBackdrop';
    backdrop.className = 'sj-modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'sjPreConsultTitle');

    const defaultSymptoms = `${state.location} pain (${state.severity.toLowerCase()}) with ${state.extras.join(', ').toLowerCase()} for ${state.duration.toLowerCase()}`;
    const savedDraft = (() => {
      try {
        return JSON.parse(sessionStorage.getItem('ojas_preconsult_draft') || '{}');
      } catch {
        return {};
      }
    })();

    const patientName = sessionStorage.getItem('ojas_patient_session')
      ? (JSON.parse(sessionStorage.getItem('ojas_patient_session') || '{}').name || 'Asha Sharma')
      : 'Asha Sharma';

    backdrop.innerHTML = `
      <div class="sj-modal">
        <div class="sj-modal-head">
          <div>
            <span class="sj-step-badge">STEP 7 · PRE-CONSULTATION FORM</span>
            <h2 class="sj-modal-title" id="sjPreConsultTitle">Help ${escapeHtml(state.doctor.name)} prepare for your visit</h2>
            <p class="sj-modal-sub">${escapeHtml(state.doctor.specialization)} · ${escapeHtml(state.slot)} · Reason: Stomach pain</p>
          </div>
          <button type="button" class="sj-modal-close" data-sj-close aria-label="Close form">×</button>
        </div>

        <form id="sjPreConsultForm">
          <div class="sj-form-grid">
            <div class="sj-field is-full">
              <label for="sjPersonal">1. Personal Information</label>
              <input id="sjPersonal" name="personal" type="text" required value="${escapeHtml(savedDraft.personal || `${patientName} · 32 yrs · Female · +91 98765 43210`)}" />
            </div>
            <div class="sj-field">
              <label for="sjHistory">2. Medical History</label>
              <input id="sjHistory" name="history" type="text" value="${escapeHtml(savedDraft.history || 'Mild acidity episodes over the past year')}" />
            </div>
            <div class="sj-field">
              <label for="sjConditions">3. Existing Health Conditions</label>
              <input id="sjConditions" name="conditions" type="text" value="${escapeHtml(savedDraft.conditions || 'None reported')}" />
            </div>
            <div class="sj-field">
              <label for="sjMeds">4. Current Medications</label>
              <input id="sjMeds" name="meds" type="text" value="${escapeHtml(savedDraft.meds || 'Occasional antacid tablet after heavy meals')}" />
            </div>
            <div class="sj-field">
              <label for="sjAllergies">5. Known Allergies</label>
              <input id="sjAllergies" name="allergies" type="text" value="${escapeHtml(savedDraft.allergies || 'No known drug or food allergies')}" />
            </div>
            <div class="sj-field">
              <label for="sjSurgeries">6. Previous Surgeries or Treatments</label>
              <input id="sjSurgeries" name="surgeries" type="text" value="${escapeHtml(savedDraft.surgeries || 'None')}" />
            </div>
            <div class="sj-field is-full">
              <label for="sjAdditional">7. Additional Symptoms or Concerns</label>
              <textarea id="sjAdditional" name="additional" rows="2">${escapeHtml(savedDraft.additional || defaultSymptoms)}</textarea>
            </div>
          </div>

          <div class="sj-modal-foot">
            <span class="sj-hint">Shared only with ${escapeHtml(state.doctor.name)}'s care team before your visit.</span>
            <div class="sj-modal-btns">
              <button type="button" class="sj-btn-secondary" data-sj-draft>Save draft</button>
              <button type="submit" class="sj-btn-primary">Submit pre-consultation form →</button>
            </div>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(backdrop);
    const closeModal = () => backdrop.remove();
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
    backdrop.querySelector('[data-sj-close]')?.addEventListener('click', closeModal);

    backdrop.querySelector('[data-sj-draft]')?.addEventListener('click', () => {
      const form = backdrop.querySelector('#sjPreConsultForm');
      const data = Object.fromEntries(new FormData(form).entries());
      try {
        sessionStorage.setItem('ojas_preconsult_draft', JSON.stringify(data));
      } catch {
        // ignore storage errors
      }
      showToast('Pre-consultation draft saved.');
    });

    backdrop.querySelector('#sjPreConsultForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const formEl = e.currentTarget;
      const submittedData = Object.fromEntries(new FormData(formEl).entries());
      try {
        sessionStorage.removeItem('ojas_preconsult_draft');
      } catch {
        // ignore storage errors
      }
      closeModal();
      onSubmit(submittedData);
    });
  };

  const openSubmittedFormViewer = (appt, onMarkReviewed) => {
    let backdrop = document.getElementById('sjPreConsultBackdrop');
    if (backdrop) backdrop.remove();

    const isReviewed = appt.formStatus === 'Reviewed';
    const data = appt.formData || {
      personal: `${appt.patient} · +91 98765 43210`,
      history: 'Routine medical history on file',
      conditions: 'None reported',
      meds: 'No regular medications reported',
      allergies: 'No known drug or food allergies',
      surgeries: 'None',
      additional: `${appt.title} follow-up review`,
    };

    backdrop = document.createElement('div');
    backdrop.id = 'sjPreConsultBackdrop';
    backdrop.className = 'sj-modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'sjViewFormTitle');

    backdrop.innerHTML = `
      <div class="sj-modal">
        <div class="sj-modal-head">
          <div>
            <span class="sj-step-badge" style="${isReviewed ? 'background:#e6f0fd;color:#2158b4;' : 'background:#ecfdf5;color:#047857;'}">${isReviewed ? '✓ FORM REVIEWED BY DOCTOR' : '● FORM SUBMITTED · READY FOR REVIEW'}</span>
            <h2 class="sj-modal-title" id="sjViewFormTitle">Pre-Consultation Form — ${escapeHtml(appt.title)}</h2>
            <p class="sj-modal-sub">${escapeHtml(appt.doctor)} · ${escapeHtml(appt.specialty)} · ${escapeHtml(appt.dateTime)} · Patient: ${escapeHtml(appt.patient)}${appt.reviewedAt ? ` · Reviewed ${escapeHtml(appt.reviewedAt)}` : ''}</p>
          </div>
          <button type="button" class="sj-modal-close" data-sj-close aria-label="Close form">×</button>
        </div>

        <div class="sj-form-grid">
          <div class="sj-field is-full">
            <label>1. Personal Details</label>
            <p class="sj-readonly-val">${escapeHtml(data.personal || '—')}</p>
          </div>
          <div class="sj-field">
            <label>2. Medical History</label>
            <p class="sj-readonly-val">${escapeHtml(data.history || '—')}</p>
          </div>
          <div class="sj-field">
            <label>3. Existing Conditions</label>
            <p class="sj-readonly-val">${escapeHtml(data.conditions || '—')}</p>
          </div>
          <div class="sj-field">
            <label>4. Current Medications</label>
            <p class="sj-readonly-val">${escapeHtml(data.meds || '—')}</p>
          </div>
          <div class="sj-field">
            <label>5. Known Allergies</label>
            <p class="sj-readonly-val">${escapeHtml(data.allergies || '—')}</p>
          </div>
          <div class="sj-field">
            <label>6. Previous Surgeries or Treatments</label>
            <p class="sj-readonly-val">${escapeHtml(data.surgeries || '—')}</p>
          </div>
          <div class="sj-field is-full">
            <label>7. Additional Symptoms or Concerns</label>
            <p class="sj-readonly-val">${escapeHtml(data.additional || '—')}</p>
          </div>
        </div>

        <div class="sj-modal-foot">
          <span class="sj-hint">${isReviewed ? `Reviewed by ${escapeHtml(appt.doctor)} before consultation.` : `Mark as reviewed once ${escapeHtml(appt.doctor)} has checked this information.`}</span>
          <div class="sj-modal-btns">
            <button type="button" class="sj-btn-secondary" data-sj-print>Print</button>
            ${isReviewed
              ? `<button type="button" class="sj-btn-primary" data-sj-close>Close</button>`
              : `<button type="button" class="sj-btn-secondary" data-sj-close>Close</button>
                 <button type="button" class="sj-btn-primary" data-sj-mark-reviewed>✓ Mark as Reviewed</button>`}
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);
    const closeModal = () => backdrop.remove();
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
    backdrop.querySelectorAll('[data-sj-close]').forEach((b) => b.addEventListener('click', closeModal));
    backdrop.querySelector('[data-sj-print]')?.addEventListener('click', () => window.print());
    backdrop.querySelector('[data-sj-mark-reviewed]')?.addEventListener('click', () => {
      if (typeof onMarkReviewed === 'function') onMarkReviewed();
      closeModal();
    });
  };

  const startStomachPainJourney = (userText) => {
    const state = {
      location: 'Upper abdomen',
      duration: '1–2 days',
      severity: 'Moderate (4–6)',
      extras: ['Nausea', 'Bloating'],
      doctor: null,
      slot: null,
      formSubmitted: false,
    };

    // Hide welcome stage & update header state
    if (welcomeStage) welcomeStage.hidden = true;
    if (newChatTopBtn) newChatTopBtn.hidden = false;
    if (chatTitle) chatTitle.textContent = 'Stomach pain consultation';
    chatThread?.classList.remove('is-empty');

    // Step 1: Patient Initiates + Ojas Greeting
    appendSjUser(userText);
    appendSjBot(`
      <span class="sj-step-badge">STEP 1 · GREETING</span>
      <p>I'm sorry to hear that. I'll ask you a few questions to understand your symptoms better and help you find the right healthcare professional.</p>
    `);

    // Step 2: Interactive 4-question Symptom Assessment
    const qRow = appendSjBot(`
      <span class="sj-step-badge">STEP 2 · SYMPTOM ASSESSMENT</span>
      <div class="sj-q-block" data-q="location">
        <p class="sj-q-title">1. Where exactly are you experiencing the pain?</p>
        <div class="sj-chip-row">
          ${['Upper abdomen', 'Lower abdomen', 'Left side', 'Right side', 'Entire stomach']
            .map((o) => `<button type="button" class="sj-chip ${state.location === o ? 'is-selected' : ''}" data-opt="${o}">${o}</button>`)
            .join('')}
        </div>
      </div>
      <div class="sj-q-block" data-q="duration">
        <p class="sj-q-title">2. How long have you been experiencing this pain?</p>
        <div class="sj-chip-row">
          ${['Started today', '1–2 days', '3–7 days', 'More than a week']
            .map((o) => `<button type="button" class="sj-chip ${state.duration === o ? 'is-selected' : ''}" data-opt="${o}">${o}</button>`)
            .join('')}
        </div>
      </div>
      <div class="sj-q-block" data-q="severity">
        <p class="sj-q-title">3. How would you rate your pain?</p>
        <div class="sj-chip-row">
          ${['Mild (1–3)', 'Moderate (4–6)', 'Severe (7–10)']
            .map((o) => `<button type="button" class="sj-chip ${state.severity === o ? 'is-selected' : ''}" data-opt="${o}">${o}</button>`)
            .join('')}
        </div>
      </div>
      <div class="sj-q-block" data-q="extras">
        <p class="sj-q-title">4. Are you experiencing any other symptoms?</p>
        <div class="sj-chip-row">
          ${['Nausea', 'Vomiting', 'Bloating', 'Fever', 'Diarrhoea', 'None of these']
            .map((o) => `<button type="button" class="sj-chip ${state.extras.includes(o) ? 'is-selected' : ''}" data-opt="${o}">${o}</button>`)
            .join('')}
        </div>
      </div>
      <div class="sj-actions-row">
        <span class="sj-hint">Select your answers above, then continue to review your symptom summary.</span>
        <button type="button" class="sj-btn-primary" data-sj-submit-q>Continue to summary →</button>
      </div>
    `);

    // Single-select handlers (Q1–Q3)
    ['location', 'duration', 'severity'].forEach((key) => {
      const block = qRow.querySelector(`[data-q="${key}"]`);
      block?.querySelectorAll('.sj-chip').forEach((btn) => {
        btn.addEventListener('click', () => {
          block.querySelectorAll('.sj-chip').forEach((b) => b.classList.remove('is-selected'));
          btn.classList.add('is-selected');
          state[key] = btn.dataset.opt;
        });
      });
    });

    // Multi-select handler (Q4) with exclusive "None of these"
    const extrasBlock = qRow.querySelector('[data-q="extras"]');
    extrasBlock?.querySelectorAll('.sj-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.opt;
        if (val === 'None of these') {
          extrasBlock.querySelectorAll('.sj-chip').forEach((b) => b.classList.remove('is-selected'));
          btn.classList.add('is-selected');
          state.extras = ['None of these'];
        } else {
          const noneBtn = extrasBlock.querySelector('[data-opt="None of these"]');
          noneBtn?.classList.remove('is-selected');
          state.extras = state.extras.filter((x) => x !== 'None of these');
          if (btn.classList.toggle('is-selected')) {
            state.extras.push(val);
          } else {
            state.extras = state.extras.filter((x) => x !== val);
          }
          if (!state.extras.length) {
            noneBtn?.classList.add('is-selected');
            state.extras = ['None of these'];
          }
        }
      });
    });

    const continueBtn = qRow.querySelector('[data-sj-submit-q]');
    continueBtn?.addEventListener('click', () => {
      continueBtn.disabled = true;
      continueBtn.textContent = '✓ Summary generated';
      qRow.querySelectorAll('.sj-chip').forEach((b) => { b.disabled = true; });

      const isUrgent =
        state.severity === 'Severe (7–10)' ||
        (state.extras.includes('Fever') && state.extras.includes('Vomiting'));

      // Step 3: Symptom Summary & Safety Check
      appendSjBot(`
        <span class="sj-step-badge">STEP 3 · SYMPTOM SUMMARY &amp; SAFETY CHECK</span>
        <p>Thank you for sharing this information. Let me summarize your symptoms before helping you find the right specialist.</p>
        <div class="sj-summary-box">
          <div class="sj-kv-row"><span>Type of concern</span><strong>Stomach pain</strong></div>
          <div class="sj-kv-row"><span>Pain location</span><strong>${escapeHtml(state.location)}</strong></div>
          <div class="sj-kv-row"><span>Duration of pain</span><strong>${escapeHtml(state.duration)}</strong></div>
          <div class="sj-kv-row"><span>Pain intensity</span><strong>${escapeHtml(state.severity)}</strong></div>
          <div class="sj-kv-row"><span>Additional symptoms</span><strong>${escapeHtml(state.extras.join(', '))}</strong></div>
        </div>
        <div class="sj-safety-strip" ${isUrgent ? 'style="background:#fef2f2;border-color:#fecaca;color:#991b1b;"' : ''}>
          <span>${isUrgent
            ? '⚠ Warning signs noted (severe pain or fever with vomiting). Please consider urgent medical care immediately.'
            : '✓ Emergency warning check clear — if pain becomes severe, or you have high fever or persistent vomiting, seek urgent care.'}</span>
          <a href="tel:112">Call 112</a>
        </div>
      `);

      // Step 4: Finding the Right Doctor
      const docMsg = appendSjBot(`
        <span class="sj-step-badge">STEP 4 · RECOMMENDED SPECIALIST &amp; DOCTORS</span>
        <p>Based on the symptoms you've shared, consulting a <strong>Gastroenterologist</strong> may be appropriate for further evaluation. Please select the doctor you would like to consult.</p>
        <div class="sj-doc-grid">
          ${SJ_DOCTORS.map((d) => `
            <div class="sj-doc-card" data-doc-card="${d.id}">
              <div class="sj-doc-head">
                <p class="sj-doc-name">${escapeHtml(d.name)}</p>
              </div>
              <p class="sj-doc-spec">${escapeHtml(d.specialization)} · ${escapeHtml(d.experience)}</p>
              <p class="sj-doc-meta">${escapeHtml(d.clinic)}</p>
              <p class="sj-doc-slots">Available: ${escapeHtml(d.slotLabel)}</p>
              <div>
                <button type="button" class="sj-btn-secondary" data-select-doc="${d.id}">Select doctor</button>
              </div>
            </div>
          `).join('')}
        </div>
      `);

      let slotRendered = false;
      docMsg.querySelectorAll('[data-select-doc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (slotRendered) return;
          slotRendered = true;
          const doc = SJ_DOCTORS.find((d) => d.id === btn.dataset.selectDoc);
          if (!doc) return;
          state.doctor = doc;

          docMsg.querySelectorAll('.sj-doc-card').forEach((card) => {
            const isSel = card.dataset.docCard === doc.id;
            card.classList.toggle('is-selected', isSel);
            const b = card.querySelector('button');
            if (b) {
              b.disabled = true;
              b.textContent = isSel ? '✓ Selected' : 'Not selected';
              if (isSel) {
                b.className = 'sj-btn-primary';
              }
            }
          });

          // Step 5: Selecting Appointment Availability
          const slotMsg = appendSjBot(`
            <span class="sj-step-badge">STEP 5 · APPOINTMENT AVAILABILITY</span>
            <p>Here are the available appointment slots for <strong>${escapeHtml(doc.name)}</strong>. Please select a convenient time.</p>
            <div class="sj-chip-row" style="margin-top:10px;">
              ${doc.slots.map((s) => `<button type="button" class="sj-chip" data-select-slot="${escapeHtml(s)}">${escapeHtml(s)}</button>`).join('')}
            </div>
          `);

          let booked = false;
          slotMsg.querySelectorAll('[data-select-slot]').forEach((sBtn) => {
            sBtn.addEventListener('click', () => {
              if (booked) return;
              booked = true;
              state.slot = sBtn.dataset.selectSlot;
              slotMsg.querySelectorAll('.sj-chip').forEach((b) => {
                b.disabled = true;
                if (b === sBtn) b.classList.add('is-selected');
              });

              const [datePart, timePart] = state.slot.split(' – ');
              appendSjUser(`${datePart} at ${timePart} works for me.`);

              // Add booked appointment to Appointments table (Form status starts as Pending)
              const bookedApptId = `appt-sj-${Date.now()}`;
              if (typeof appointmentsData !== 'undefined') {
                appointmentsData.unshift({
                  id: bookedApptId,
                  title: 'Stomach Pain Consultation',
                  doctor: doc.name,
                  specialty: doc.specialization,
                  patient: activeMember === 'Me' ? 'Me (Asha)' : activeMember,
                  dateTime: `${datePart || state.slot}, ${timePart || ''}`.replace(/,\s*$/, ''),
                  status: 'Confirmed',
                  statusClass: 'is-confirmed',
                  formStatus: 'Pending',
                  formStatusClass: 'is-pending',
                  category: 'Upcoming',
                });
                if (typeof renderAppointments === 'function') renderAppointments();
              }

              // Step 6: Appointment Confirmation
              appendSjBot(`
                <span class="sj-step-badge">STEP 6 · APPOINTMENT CONFIRMED</span>
                <p class="sj-confirm-head">✓ Your appointment has been successfully booked!</p>
                <div class="sj-confirm-box">
                  <div class="sj-kv-row"><span>Doctor</span><strong>${escapeHtml(doc.name)}</strong></div>
                  <div class="sj-kv-row"><span>Specialization</span><strong>${escapeHtml(doc.specialization)}</strong></div>
                  <div class="sj-kv-row"><span>Date</span><strong>${escapeHtml(datePart || state.slot)}</strong></div>
                  <div class="sj-kv-row"><span>Time</span><strong>${escapeHtml(timePart || '—')}</strong></div>
                  <div class="sj-kv-row"><span>Reason for visit</span><strong>Stomach pain</strong></div>
                </div>
              `);

              // Step 7: Pre-Consultation Form Prompt
              const formMsg = appendSjBot(`
                <span class="sj-step-badge">STEP 7 · PRE-CONSULTATION FORM</span>
                <p>Before your doctor visit, please complete a short pre-consultation form. This will help your doctor understand your medical background and prepare for your consultation.</p>
                <div class="sj-form-prompt">
                  <div>
                    <p class="sj-form-prompt-title">Pre-Consultation Form (7 short sections)</p>
                    <p class="sj-form-prompt-sub">Personal Info · Medical History · Conditions · Medications · Allergies · Surgeries · Additional Concerns</p>
                  </div>
                  <button type="button" class="sj-btn-primary" data-sj-open-form>Open form →</button>
                </div>
              `);

              const openFormBtn = formMsg.querySelector('[data-sj-open-form]');
              openFormBtn?.addEventListener('click', () => {
                if (state.formSubmitted) return;
                openPreConsultModal(state, (submittedData) => {
                  state.formSubmitted = true;
                  openFormBtn.disabled = true;
                  openFormBtn.textContent = '✓ Form submitted';
                  appendSjUser('Pre-consultation form submitted.');

                  // Flip Form status pill to Submitted in Appointments table and attach data
                  if (typeof appointmentsData !== 'undefined') {
                    const bookedRow = appointmentsData.find((x) => x.id === bookedApptId);
                    if (bookedRow) {
                      bookedRow.formStatus = 'Submitted';
                      bookedRow.formStatusClass = 'is-submitted';
                      bookedRow.formData = submittedData;
                    }
                    if (typeof renderAppointments === 'function') renderAppointments();
                  }

                  // Step 8: Final Appointment Reminder
                  const finalMsg = appendSjBot(`
                    <span class="sj-step-badge">STEP 8 · FINAL APPOINTMENT REMINDER</span>
                    <p style="font-size:14.5px;font-weight:700;color:#132740;margin-bottom:6px;">Thank you! Your pre-consultation form has been submitted successfully.</p>
                    <p>Your doctor will be able to review the information before your appointment.</p>
                    <p style="margin-top:6px;">We look forward to supporting you throughout your healthcare journey.</p>
                    <div class="bubble-actions" style="margin-top:12px;">
                      <button type="button" class="sj-btn-secondary" data-sj-view-appts>View appointment details</button>
                      <button type="button" class="sj-btn-secondary" data-sj-add-cal>Add to calendar</button>
                    </div>
                  `);

                  finalMsg.querySelector('[data-sj-view-appts]')?.addEventListener('click', () => switchView('appointments'));
                  finalMsg.querySelector('[data-sj-add-cal]')?.addEventListener('click', () => {
                    showToast(`Added ${doc.name} (${state.slot}) to your calendar.`);
                  });
                });
              });
            });
          });
        });
      });
    });
  };

  // Intercept stomach pain messages to run the guided 8-step journey
  const _origSendMessage = sendMessage;
  const dispatchChatMessage = (rawText) => {
    const trimmed = rawText.trim();
    if (trimmed && !attachedFile && isStomachPainQuery(trimmed)) {
      startStomachPainJourney(trimmed);
      return;
    }
    _origSendMessage(rawText);
  };

  chatForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = chatInput?.value || '';
    if (chatInput) chatInput.value = '';
    dispatchChatMessage(val);
  });

  document.querySelectorAll('[data-prompt]').forEach((btn) => {
    btn.addEventListener('click', () => dispatchChatMessage(btn.dataset.prompt));
  });

  document.querySelectorAll('[data-ask-chat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      switchView('home');
      dispatchChatMessage(btn.dataset.askChat);
    });
  });

  // Chat history items
  document.querySelectorAll('[data-load-chat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-load-chat]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      if (historyDrawer) historyDrawer.hidden = true;
      const key = btn.dataset.loadChat;
      if (key === 'current') {
        resetChat('New chat');
      } else if (key === 'hba1c') {
        resetChat('HbA1c report review');
        setActiveMember('Me');
        sendMessage('What was my last HbA1c?');
      } else if (key === 'aarav') {
        resetChat('Aarav skin checkup booking');
        setActiveMember('Aarav');
        sendMessage('Book a skin doctor');
      }
    });
  });

  // Medical Records view (Ojas.ai design, screenshot data)
  const PAGE_SIZE = 5;
  let recordsFilter = 'All';
  let recordsPage = 1;
  let recordsData = [
    {
      id: 'rec-1',
      name: 'shared image (1).jpg',
      type: 'Prescription',
      addedBy: 'You',
      date: 'Dec 21, 2026',
      status: 'Ready',
      url: null,
      files: [{ id: 'rec-1-f1', name: 'shared image (1).jpg', size: 'Sample file', url: null }],
    },
    {
      id: 'rec-2',
      name: 'dummy_lab_report (1) (2).jpg',
      type: 'Lab report',
      addedBy: 'You',
      date: 'Dec 21, 2026',
      status: 'Ready',
      url: null,
      files: [{ id: 'rec-2-f1', name: 'dummy_lab_report (1) (2).jpg', size: 'Sample file', url: null }],
    },
  ];

  const formatFileSize = (bytes) => {
    if (!bytes) return 'Sample file';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getAllFilesFlat = () =>
    recordsData.flatMap((rec) =>
      (rec.files || [{ id: `${rec.id}-f1`, name: rec.name, size: 'Sample file', url: rec.url }]).map((f) => ({
        ...f,
        recordId: rec.id,
        type: rec.type,
        date: rec.date,
      }))
    );

  const triggerDownload = (fileObj) => {
    if (!fileObj.url) return false;
    const a = document.createElement('a');
    a.href = fileObj.url;
    a.download = fileObj.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    return true;
  };

  const openDownloadModal = (targetRec) => {
    const recFiles = targetRec.files || [{ id: `${targetRec.id}-f1`, name: targetRec.name, size: 'Sample file', url: targetRec.url }];
    const allFiles = getAllFilesFlat();

    // If only 1 file exists in the entire records list, download directly (or show notice)
    if (allFiles.length <= 1) {
      if (!triggerDownload(recFiles[0])) {
        openModal({
          eyebrow: 'DOWNLOAD',
          title: recFiles[0].name,
          html: `<p>Connect your file storage API to download <strong>${escapeHtml(recFiles[0].name)}</strong>.</p><div class="modal-actions"><button type="button" class="btn-primary" id="closeDlBtn">OK</button></div>`,
        });
        document.getElementById('closeDlBtn')?.addEventListener('click', closeModal);
      }
      return;
    }

    // If this record itself has multiple files, show those; otherwise show all uploaded files with this one pre-selected
    const listToShow = recFiles.length > 1
      ? recFiles.map((f) => ({ ...f, recordId: targetRec.id, type: targetRec.type, date: targetRec.date }))
      : allFiles;

    const initialIds = new Set(
      recFiles.length > 1 ? listToShow.map((f) => f.id) : [recFiles[0].id]
    );

    const rowsHtml = listToShow.map((f) => {
      const checked = initialIds.has(f.id);
      return `
        <div class="dl-file-row ${checked ? 'is-checked' : ''}" data-dl-row="${escapeHtml(f.id)}">
          <input type="checkbox" class="dl-checkbox" data-dl-check="${escapeHtml(f.id)}" ${checked ? 'checked' : ''} aria-label="Select ${escapeHtml(f.name)}" />
          <div class="dl-file-info">
            <span class="dl-file-name" title="${escapeHtml(f.name)}">${escapeHtml(f.name)}</span>
            <span class="dl-file-meta">${escapeHtml(f.type)} · ${escapeHtml(f.date)} · ${escapeHtml(f.size || 'Sample file')}</span>
          </div>
          <button type="button" class="dl-one-btn" data-dl-single="${escapeHtml(f.id)}" title="Download this file" aria-label="Download ${escapeHtml(f.name)}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          </button>
        </div>
      `;
    }).join('');

    openModal({
      eyebrow: 'DOWNLOAD RECORDS',
      title: 'Which file do you want to download?',
      html: `
        <label class="dl-select-all">
          <span class="dl-select-all-left">
            <input type="checkbox" class="dl-checkbox" id="dlSelectAll" ${initialIds.size === listToShow.length ? 'checked' : ''} />
            <span>All files</span>
          </span>
          <span class="dl-count-badge">${listToShow.length} files</span>
        </label>
        <div class="dl-file-list" id="dlFileList">${rowsHtml}</div>
        <div class="modal-actions">
          <button type="button" class="btn-outline" id="dlCancelBtn">Cancel</button>
          <button type="button" class="btn-primary" id="dlConfirmBtn">Download selected</button>
        </div>
      `,
    });

    const selectAllEl = document.getElementById('dlSelectAll');
    const confirmBtn = document.getElementById('dlConfirmBtn');
    const getCheckedFiles = () => {
      const checkedIds = Array.from(document.querySelectorAll('[data-dl-check]:checked')).map((el) => el.dataset.dlCheck);
      return listToShow.filter((f) => checkedIds.includes(f.id));
    };

    const syncDlState = () => {
      const checkboxes = Array.from(document.querySelectorAll('[data-dl-check]'));
      const count = checkboxes.filter((c) => c.checked).length;
      checkboxes.forEach((c) => {
        c.closest('.dl-file-row')?.classList.toggle('is-checked', c.checked);
      });
      if (selectAllEl) {
        selectAllEl.checked = count === listToShow.length;
        selectAllEl.indeterminate = count > 0 && count < listToShow.length;
      }
      if (confirmBtn) {
        confirmBtn.disabled = count === 0;
        if (count === 0) confirmBtn.textContent = 'Select a file';
        else if (count === listToShow.length) confirmBtn.textContent = `Download all (${count})`;
        else confirmBtn.textContent = `Download selected (${count})`;
      }
    };

    selectAllEl?.addEventListener('change', () => {
      document.querySelectorAll('[data-dl-check]').forEach((c) => {
        c.checked = selectAllEl.checked;
      });
      syncDlState();
    });

    document.querySelectorAll('.dl-file-row').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('[data-dl-single]') || e.target.matches('[data-dl-check]')) return;
        const cb = row.querySelector('[data-dl-check]');
        if (cb) {
          cb.checked = !cb.checked;
          syncDlState();
        }
      });
    });

    document.querySelectorAll('[data-dl-check]').forEach((c) => {
      c.addEventListener('change', syncDlState);
    });

    document.querySelectorAll('[data-dl-single]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const fileObj = listToShow.find((f) => f.id === btn.dataset.dlSingle);
        if (!fileObj) return;
        if (!triggerDownload(fileObj)) {
          modalContent.innerHTML = `<p>Connect your file storage API to download <strong>${escapeHtml(fileObj.name)}</strong>.</p><div class="modal-actions"><button type="button" class="btn-primary" id="dlDoneBtn">OK</button></div>`;
          document.getElementById('dlDoneBtn')?.addEventListener('click', closeModal);
        }
      });
    });

    document.getElementById('dlCancelBtn')?.addEventListener('click', closeModal);
    confirmBtn?.addEventListener('click', () => {
      const selected = getCheckedFiles();
      if (!selected.length) return;
      let downloaded = 0;
      const sampleNames = [];
      selected.forEach((f, idx) => {
        if (f.url) {
          setTimeout(() => triggerDownload(f), idx * 120);
          downloaded += 1;
        } else {
          sampleNames.push(f.name);
        }
      });
      if (sampleNames.length > 0) {
        modalContent.innerHTML = `
          <p>${downloaded > 0 ? `Downloaded <strong>${downloaded}</strong> uploaded file(s). ` : ''}The following sample file(s) need a connected file storage API to download:</p>
          <ul style="list-style:disc;padding-left:20px;font-size:13px;color:#425a75;display:flex;flex-direction:column;gap:4px;">
            ${sampleNames.map((n) => `<li>${escapeHtml(n)}</li>`).join('')}
          </ul>
          <div class="modal-actions"><button type="button" class="btn-primary" id="dlDoneBtn">OK</button></div>
        `;
        document.getElementById('dlDoneBtn')?.addEventListener('click', closeModal);
      } else {
        closeModal();
      }
    });

    syncDlState();
  };

  const recordsListEl = document.getElementById('recordsList');
  const recordsShowingEl = document.getElementById('recordsShowing');
  const recPrevBtn = document.getElementById('recPrevBtn');
  const recNextBtn = document.getElementById('recNextBtn');
  const recPageNumsEl = document.getElementById('recPageNums');

  const getRecordIcon = (type) => {
    if (type === 'Prescription') {
      return {
        cls: 'is-rx',
        svg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>',
      };
    }
    if (type === 'Imaging') {
      return {
        cls: 'is-img',
        svg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
      };
    }
    return {
      cls: '',
      svg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    };
  };

  const updateRecordCounts = () => {
    const set = (id, n) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(n);
    };
    set('countAll', recordsData.length);
    set('countLab', recordsData.filter((r) => r.type === 'Lab report').length);
    set('countRx', recordsData.filter((r) => r.type === 'Prescription').length);
    set('countImg', recordsData.filter((r) => r.type === 'Imaging').length);
    set('countOther', recordsData.filter((r) => r.type === 'Other').length);
  };

  const openUploadRecordModal = () => {
    openModal({
      eyebrow: 'MEDICAL RECORDS',
      title: 'Upload record',
      html: `
        <form id="uploadRecordForm" novalidate style="display:flex;flex-direction:column;gap:14px;">
          <label style="display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;color:#132740;">
            File(s) — select one or multiple
            <input type="file" id="uploadRecFile" class="modal-input" accept=".pdf,.png,.jpg,.jpeg,.doc,.docx" multiple required />
            <span class="upload-files-preview" id="uploadFilesPreview">PDF, JPG, PNG, DOC, or DOCX · max 10 MB each.</span>
          </label>
          <label style="display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;color:#132740;">
            Type
            <select id="uploadRecType" class="modal-input">
              <option value="Lab report">Lab report</option>
              <option value="Prescription">Prescription</option>
              <option value="Imaging">Imaging</option>
              <option value="Other">Other</option>
            </select>
          </label>
          <div id="uploadRecError" class="inline-error-banner" role="alert" hidden></div>
          <div class="modal-actions">
            <button type="button" class="btn-outline" id="cancelUploadRec">Cancel</button>
            <button type="submit" class="btn-primary">Upload record</button>
          </div>
        </form>
      `,
    });
    const fileEl = document.getElementById('uploadRecFile');
    const previewEl = document.getElementById('uploadFilesPreview');
    const errBanner = document.getElementById('uploadRecError');
    const showUploadErr = (msg) => {
      if (!errBanner) return;
      errBanner.textContent = msg;
      errBanner.hidden = !msg;
      fileEl?.classList.toggle('is-invalid', Boolean(msg));
    };

    fileEl?.addEventListener('change', () => {
      showUploadErr('');
      const files = Array.from(fileEl.files || []);
      for (const f of files) {
        const err = validateUploadFile(f);
        if (err) {
          showUploadErr(err);
          fileEl.value = '';
          if (previewEl) previewEl.textContent = 'PDF, JPG, PNG, DOC, or DOCX · max 10 MB each.';
          return;
        }
      }
      if (previewEl) {
        previewEl.textContent = files.length === 0
          ? 'PDF, JPG, PNG, DOC, or DOCX · max 10 MB each.'
          : files.length === 1
            ? `1 file selected: ${files[0].name}`
            : `${files.length} files selected`;
      }
    });
    document.getElementById('cancelUploadRec')?.addEventListener('click', closeModal);
    document.getElementById('uploadRecordForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      showUploadErr('');
      const type = document.getElementById('uploadRecType')?.value || 'Other';
      const selectedFiles = Array.from(fileEl?.files || []);
      if (!selectedFiles.length) {
        showUploadErr('Select at least one file to upload.');
        fileEl?.focus();
        return;
      }
      for (const f of selectedFiles) {
        const err = validateUploadFile(f);
        if (err) {
          showUploadErr(err);
          return;
        }
      }
      const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      const id = `rec-${Date.now()}`;
      const filesArr = selectedFiles.map((f, i) => ({
        id: `${id}-f${i}`,
        name: f.name,
        size: formatFileSize(f.size),
        url: safeObjectUrl(f),
      }));
      recordsData.unshift({
        id,
        name: filesArr.length === 1 ? filesArr[0].name : `${filesArr[0].name} + ${filesArr.length - 1} more`,
        type,
        addedBy: 'You',
        date: dateStr,
        status: 'Ready',
        url: filesArr[0].url,
        files: filesArr,
      });
      recordsFilter = 'All';
      recordsPage = 1;
      document.querySelectorAll('[data-record-filter]').forEach((c) => {
        const active = c.dataset.recordFilter === 'All';
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-selected', String(active));
      });
      renderRecords();
      showToast(filesArr.length === 1 ? `Uploaded ${filesArr[0].name}.` : `Uploaded ${filesArr.length} files.`);
      closeModal();
    });
  };

  const renderRecords = () => {
    if (!recordsListEl) return;
    updateRecordCounts();

    const filtered = recordsFilter === 'All'
      ? recordsData
      : recordsData.filter((r) => r.type === recordsFilter);

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (recordsPage > totalPages) recordsPage = totalPages;

    const startIdx = (recordsPage - 1) * PAGE_SIZE;
    const slice = filtered.slice(startIdx, startIdx + PAGE_SIZE);

    if (total === 0) {
      recordsListEl.innerHTML = `
        <div class="records-empty">
          <h3>No ${escapeHtml(recordsFilter.toLowerCase())} records yet</h3>
          <p>Upload a report, prescription, or scan to keep it organized in one place.</p>
          <button type="button" class="btn-primary" id="emptyUploadBtn">Upload record</button>
        </div>
      `;
      document.getElementById('emptyUploadBtn')?.addEventListener('click', openUploadRecordModal);
      if (recordsShowingEl) recordsShowingEl.textContent = 'Showing 0 of 0';
      if (recPrevBtn) recPrevBtn.disabled = true;
      if (recNextBtn) recNextBtn.disabled = true;
      if (recPageNumsEl) recPageNumsEl.innerHTML = '<button type="button" class="page-num is-active">1</button>';
      return;
    }

    recordsListEl.innerHTML = slice.map((rec) => {
      const icon = getRecordIcon(rec.type);
      const fileCount = rec.files?.length || 1;
      const multiBadge = fileCount > 1
        ? `<span class="record-files-badge">${fileCount} files</span>`
        : '';
      return `
        <article class="record-card" data-record-id="${escapeHtml(rec.id)}">
          <span class="record-icon ${icon.cls}" aria-hidden="true">${icon.svg}</span>
          <div class="record-main">
            <h3 class="record-name" title="${escapeHtml(rec.name)}">${escapeHtml(rec.name)}</h3>
            <div class="record-meta">
              <span class="record-type-pill">${escapeHtml(rec.type)}</span>
              ${multiBadge}
              <span class="record-meta-dot" aria-hidden="true">•</span>
              <span>Added by ${escapeHtml(rec.addedBy)}</span>
              <span class="record-meta-dot" aria-hidden="true">•</span>
              <span>${escapeHtml(rec.date)}</span>
            </div>
          </div>
          <span class="record-status">
            <span class="record-status-dot" aria-hidden="true"></span>
            ${escapeHtml(rec.status)}
          </span>
          <div class="record-actions">
            <button type="button" class="rec-btn rec-btn-ask" data-rec-action="ask" data-rec-id="${escapeHtml(rec.id)}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              <span>Ask</span>
            </button>
            <button type="button" class="rec-btn" data-rec-action="view" data-rec-id="${escapeHtml(rec.id)}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              <span>View</span>
            </button>
            <button type="button" class="rec-btn" data-rec-action="download" data-rec-id="${escapeHtml(rec.id)}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              <span>Download</span>
            </button>
            <button type="button" class="rec-btn rec-btn-danger" data-rec-action="delete" data-rec-id="${escapeHtml(rec.id)}" aria-label="Delete ${escapeHtml(rec.name)}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
              <span>Delete</span>
            </button>
          </div>
        </article>
      `;
    }).join('');

    if (recordsShowingEl) {
      recordsShowingEl.textContent = `Showing ${startIdx + 1}–${startIdx + slice.length} of ${total}`;
    }
    if (recPrevBtn) recPrevBtn.disabled = recordsPage <= 1;
    if (recNextBtn) recNextBtn.disabled = recordsPage >= totalPages;
    if (recPageNumsEl) {
      recPageNumsEl.innerHTML = Array.from({ length: totalPages }, (_, i) => {
        const p = i + 1;
        return `<button type="button" class="page-num ${p === recordsPage ? 'is-active' : ''}" data-rec-page="${p}">${p}</button>`;
      }).join('');
      recPageNumsEl.querySelectorAll('[data-rec-page]').forEach((btn) => {
        btn.addEventListener('click', () => {
          recordsPage = Number(btn.dataset.recPage);
          renderRecords();
        });
      });
    }

    recordsListEl.querySelectorAll('[data-rec-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rec = recordsData.find((r) => r.id === btn.dataset.recId);
        if (!rec) return;
        const action = btn.dataset.recAction;

        if (action === 'ask') {
          switchView('home');
          sendMessage(`Can you help me review my ${rec.type.toLowerCase()} "${rec.name}"?`);
        } else if (action === 'view') {
          openModal({
            eyebrow: rec.type.toUpperCase(),
            title: rec.name,
            html: rec.url
              ? `<img src="${rec.url}" alt="${escapeHtml(rec.name)}" style="max-width:100%;max-height:360px;border-radius:10px;object-fit:contain;background:#f7faff;" /><p style="font-size:12.5px;color:#566e88;">Added by ${escapeHtml(rec.addedBy)} · ${escapeHtml(rec.date)} · ${escapeHtml(rec.status)}</p>`
              : `<p>Preview placeholder for <strong>${escapeHtml(rec.name)}</strong> (${escapeHtml(rec.type)}).</p><p style="font-size:13px;color:#566e88;">Added by ${escapeHtml(rec.addedBy)} · ${escapeHtml(rec.date)} · Status: <strong>${escapeHtml(rec.status)}</strong></p><div class="modal-actions"><button type="button" class="btn-primary" id="viewAskRecBtn">Ask Ojas about it</button></div>`,
          });
          document.getElementById('viewAskRecBtn')?.addEventListener('click', () => {
            closeModal();
            switchView('home');
            sendMessage(`Can you help me review my ${rec.type.toLowerCase()} "${rec.name}"?`);
          });
        } else if (action === 'download') {
          openDownloadModal(rec);
        } else if (action === 'delete') {
          openModal({
            eyebrow: 'DELETE RECORD',
            title: 'Remove this record?',
            html: `<p>Are you sure you want to delete <strong>${escapeHtml(rec.name)}</strong> from your Medical Records?</p><div class="modal-actions"><button type="button" class="btn-outline" id="cancelDelRec">Cancel</button><button type="button" class="btn-urgent" id="confirmDelRec">Delete</button></div>`,
          });
          document.getElementById('cancelDelRec')?.addEventListener('click', closeModal);
          document.getElementById('confirmDelRec')?.addEventListener('click', () => {
            recordsData = recordsData.filter((r) => r.id !== rec.id);
            renderRecords();
            closeModal();
          });
        }
      });
    });
  };

  document.getElementById('uploadRecordBtn')?.addEventListener('click', openUploadRecordModal);
  document.querySelectorAll('[data-record-filter]').forEach((chip) => {
    chip.addEventListener('click', () => {
      recordsFilter = chip.dataset.recordFilter;
      recordsPage = 1;
      document.querySelectorAll('[data-record-filter]').forEach((c) => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-selected', String(active));
      });
      renderRecords();
    });
  });
  recPrevBtn?.addEventListener('click', () => {
    if (recordsPage > 1) {
      recordsPage -= 1;
      renderRecords();
    }
  });
  recNextBtn?.addEventListener('click', () => {
    recordsPage += 1;
    renderRecords();
  });

  renderRecords();

  // Appointments Listing
  let apptFilter = 'All';
  const appointmentsData = [
    {
      id: 'appt-1',
      title: 'Follow-up Consultation',
      doctor: 'Dr. Nair',
      specialty: 'General Medicine',
      patient: 'Me (Asha)',
      dateTime: 'Tomorrow, 11:00 AM',
      status: 'Confirmed',
      statusClass: 'is-confirmed',
      formStatus: 'Submitted',
      formStatusClass: 'is-submitted',
      formData: {
        personal: 'Asha Sharma · 32 yrs · Female · +91 98765 43210',
        history: 'Seasonal allergic rhinitis; routine annual labs completed',
        conditions: 'Borderline HbA1c (5.8% in Nov 2026)',
        meds: 'Vitamin D3 60,000 IU weekly',
        allergies: 'No known drug or food allergies',
        surgeries: 'None',
        additional: 'Follow-up on latest blood work and energy levels',
      },
      category: 'Upcoming',
    },
    {
      id: 'appt-2',
      title: 'Pediatric Checkup',
      doctor: 'Dr. Mehta',
      specialty: 'Pediatrics',
      patient: 'Aarav',
      dateTime: 'Next Monday, 4:30 PM',
      status: 'Reminder set',
      statusClass: 'is-reminder',
      formStatus: 'Pending',
      formStatusClass: 'is-pending',
      formData: null,
      category: 'Upcoming',
    },
    {
      id: 'appt-3',
      title: 'Dermatology Review',
      doctor: 'Dr. Rao',
      specialty: 'Dermatology',
      patient: 'Me (Asha)',
      dateTime: 'Last Friday, 3:00 PM',
      status: 'Completed',
      statusClass: 'is-confirmed',
      formStatus: 'Reviewed',
      formStatusClass: 'is-reviewed',
      reviewedAt: '20 Dec, 2:15 PM',
      formData: {
        personal: 'Asha Sharma · 32 yrs · Female · +91 98765 43210',
        history: 'Occasional dry skin flare-ups in winter',
        conditions: 'None reported',
        meds: 'Topical moisturizer twice daily',
        allergies: 'No known drug allergies',
        surgeries: 'None',
        additional: 'Mild redness around forearms improved after ointment',
      },
      category: 'Past',
    },
  ];

  const apptBody = document.getElementById('apptListingBody');
  const apptShowing = document.getElementById('apptShowing');

  const renderAppointments = () => {
    if (!apptBody) return;
    const set = (id, n) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(n);
    };
    set('apptCountAll', appointmentsData.length);
    set('apptCountUpcoming', appointmentsData.filter((a) => a.category === 'Upcoming').length);
    set('apptCountPast', appointmentsData.filter((a) => a.category === 'Past').length);
    set('apptCountCancelled', appointmentsData.filter((a) => a.category === 'Cancelled').length);

    const list = apptFilter === 'All'
      ? appointmentsData
      : appointmentsData.filter((a) => a.category === apptFilter);

    if (list.length === 0) {
      apptBody.innerHTML = `
        <div class="appt-empty">
          <h3>No ${escapeHtml(apptFilter.toLowerCase())} appointments</h3>
          <p>Your ${escapeHtml(apptFilter.toLowerCase())} consultations will appear here.</p>
        </div>
      `;
      if (apptShowing) apptShowing.textContent = 'Showing 0 of 0';
      return;
    }

    apptBody.innerHTML = list.map((a) => {
      const isSubmitted = a.formStatus === 'Submitted';
      const isReviewed = a.formStatus === 'Reviewed';
      const isPending = !isSubmitted && !isReviewed;
      const canClick = isPending || isReviewed;
      const badgeLabel = isReviewed
        ? 'Form Reviewed'
        : isSubmitted
          ? 'Form Submitted'
          : 'Form Pending';
      const rowHighlight = isSubmitted
        ? 'is-form-submitted'
        : isReviewed
          ? 'is-form-reviewed'
          : '';
      return `
      <div class="appt-listing-row ${rowHighlight}">
        <div class="appt-primary">
          <span class="appt-icon-tile" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          </span>
          <div>
            <p class="appt-row-title">${escapeHtml(a.title)}</p>
            <p class="appt-row-sub">${escapeHtml(a.doctor)}</p>
          </div>
        </div>
        <span class="appt-cell">${escapeHtml(a.specialty)}</span>
        <span class="appt-cell">${escapeHtml(a.patient)}</span>
        <span class="appt-cell appt-cell-strong">${escapeHtml(a.dateTime)}</span>
        <span class="appt-status ${escapeHtml(a.statusClass)}">
          <span class="appt-status-dot" aria-hidden="true"></span>
          ${escapeHtml(a.status)}
        </span>
        <div class="appt-form-cell">
          <span class="appt-status ${escapeHtml(a.formStatusClass || 'is-pending')}">
            <span class="appt-status-dot" aria-hidden="true"></span>
            ${badgeLabel}
          </span>
          <span class="appt-form-hint">${isReviewed ? (a.reviewedAt ? `Reviewed ${escapeHtml(a.reviewedAt)}` : 'Doctor reviewed') : isSubmitted ? 'Submitted by patient' : 'Awaiting patient'}</span>
        </div>
        <div class="appt-row-actions">
          <button
            type="button"
            class="rec-btn rec-btn-view-form"
            data-appt-view-form="${escapeHtml(a.id)}"
            ${canClick ? '' : 'disabled title="Form already submitted"'}
          >View Form</button>
          <button type="button" class="rec-btn rec-btn-ask" data-appt-ask="${escapeHtml(a.id)}">Ask</button>
        </div>
      </div>
    `;
    }).join('');

    if (apptShowing) {
      apptShowing.textContent = `Showing 1–${list.length} of ${list.length}`;
    }

    apptBody.querySelectorAll('[data-appt-ask]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const appt = appointmentsData.find((x) => x.id === btn.dataset.apptAsk);
        if (!appt) return;
        switchView('home');
        sendMessage(`Help me prepare for my ${appt.title} with ${appt.doctor} (${appt.dateTime}).`);
      });
    });

    apptBody.querySelectorAll('[data-appt-view-form]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const appt = appointmentsData.find((x) => x.id === btn.dataset.apptViewForm);
        if (!appt || appt.formStatus === 'Submitted') return;
        if (appt.formStatus === 'Reviewed') {
          openSubmittedFormViewer(appt);
        } else {
          openPreConsultModal(
            {
              doctor: { name: appt.doctor, specialization: appt.specialty },
              slot: appt.dateTime,
              location: 'General',
              severity: 'Mild',
              duration: '—',
              extras: ['None reported'],
            },
            (submittedData) => {
              appt.formStatus = 'Submitted';
              appt.formStatusClass = 'is-submitted';
              appt.formData = submittedData;
              renderAppointments();
              showToast('Pre-consultation form submitted.');
            }
          );
        }
      });
    });
  };

  document.querySelectorAll('[data-appt-filter]').forEach((chip) => {
    chip.addEventListener('click', () => {
      apptFilter = chip.dataset.apptFilter;
      document.querySelectorAll('[data-appt-filter]').forEach((c) => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-selected', String(active));
      });
      renderAppointments();
    });
  });

  renderAppointments();

  // Medications Listing + Add/Edit Form
  let medFilter = 'All';
  let medicationsData = [
    {
      id: 'med-1',
      name: 'Metformin',
      strength: '500',
      unit: 'mg',
      form: 'Tablet',
      frequency: 'Twice daily',
      startDate: '2026-12-01',
      endDate: '',
      prescribedBy: 'Dr. Nair',
      notes: 'Take after breakfast and dinner.',
    },
    {
      id: 'med-2',
      name: 'Vitamin D3',
      strength: '60000',
      unit: 'IU',
      form: 'Capsule',
      frequency: 'Weekly',
      startDate: '2026-11-15',
      endDate: '2027-01-15',
      prescribedBy: 'Dr. Nair',
      notes: 'Take once every Sunday with milk.',
    },
  ];

  const medBody = document.getElementById('medListingBody');
  const medShowing = document.getElementById('medShowing');

  const formatMedDate = (iso) => {
    if (!iso) return '';
    const d = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const getMedStatus = (med) => {
    if (!med.endDate) return 'Active';
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const end = new Date(`${med.endDate}T00:00:00`);
    return end < today ? 'Completed' : 'Active';
  };

  const openMedFormModal = (existing = null) => {
    const isEdit = Boolean(existing);
    const units = ['mg', 'mcg', 'g', 'mL', 'IU', '%', 'drops'];
    const forms = ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Inhaler', 'Drops', 'Cream / Ointment', 'Other'];
    const freqs = ['Once daily', 'Twice daily', 'Three times daily', 'Every 8 hours', 'Weekly', 'As needed'];

    const optHtml = (list, selected, placeholder) =>
      `<option value="">${placeholder}</option>` +
      list.map((v) => `<option value="${v}" ${v === selected ? 'selected' : ''}>${v}</option>`).join('');

    openModal({
      eyebrow: 'MEDICATIONS',
      title: isEdit ? 'Edit medication' : 'Add medication',
      wide: true,
      html: `
        <form id="medForm" class="med-form">
          <label class="med-field">
            <span>Medicine name <span class="med-req">*</span></span>
            <input type="text" id="medName" class="modal-input" placeholder="e.g. Metformin" value="${escapeHtml(existing?.name || '')}" required />
          </label>
          <div class="med-form-row">
            <label class="med-field">
              <span>Strength</span>
              <input type="text" id="medStrength" class="modal-input" placeholder="e.g. 500" value="${escapeHtml(existing?.strength || '')}" />
            </label>
            <label class="med-field">
              <span>Unit</span>
              <select id="medUnit" class="modal-input">${optHtml(units, existing?.unit || '', 'Select unit')}</select>
            </label>
          </div>
          <label class="med-field">
            <span>Form</span>
            <select id="medFormType" class="modal-input">${optHtml(forms, existing?.form || '', 'Select form')}</select>
          </label>
          <label class="med-field">
            <span>Frequency</span>
            <select id="medFreq" class="modal-input">${optHtml(freqs, existing?.frequency || '', 'Select frequency')}</select>
          </label>
          <div class="med-form-row">
            <label class="med-field">
              <span>Start date</span>
              <input type="date" id="medStart" class="modal-input" value="${escapeHtml(existing?.startDate || '')}" />
            </label>
            <label class="med-field">
              <span>End date</span>
              <input type="date" id="medEnd" class="modal-input" value="${escapeHtml(existing?.endDate || '')}" />
            </label>
          </div>
          <label class="med-field">
            <span>Prescribed by</span>
            <input type="text" id="medDoctor" class="modal-input" placeholder="Optional clinician name" value="${escapeHtml(existing?.prescribedBy || '')}" />
          </label>
          <label class="med-field">
            <span>Notes</span>
            <textarea id="medNotes" class="modal-input med-textarea" placeholder="Optional notes">${escapeHtml(existing?.notes || '')}</textarea>
          </label>
          <div class="modal-actions">
            <button type="button" class="btn-outline" id="cancelMedBtn">Cancel</button>
            <button type="submit" class="btn-primary">${isEdit ? 'Save changes' : 'Add medication'}</button>
          </div>
        </form>
      `,
    });

    document.getElementById('cancelMedBtn')?.addEventListener('click', closeModal);
    document.getElementById('medName')?.focus();
    document.getElementById('medForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const formEl = e.currentTarget;
      clearContainerErrors(formEl);

      const nameEl = document.getElementById('medName');
      const strengthEl = document.getElementById('medStrength');
      const startEl = document.getElementById('medStart');
      const endEl = document.getElementById('medEnd');

      const name = nameEl?.value.trim() || '';
      const strength = strengthEl?.value.trim() || '';
      const startDate = startEl?.value || '';
      const endDate = endEl?.value || '';

      let firstInvalid = null;
      if (!name) {
        setInputError(nameEl, 'Enter the medicine name.');
        firstInvalid = firstInvalid || nameEl;
      }
      if (strength && (Number.isNaN(Number(strength)) || Number(strength) <= 0)) {
        setInputError(strengthEl, 'Enter a positive numeric strength (e.g. 500).');
        firstInvalid = firstInvalid || strengthEl;
      }
      if (startDate && endDate && endDate < startDate) {
        setInputError(endEl, 'End date cannot be earlier than start date.');
        firstInvalid = firstInvalid || endEl;
      }
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const entry = {
        id: existing?.id || `med-${Date.now()}`,
        name,
        strength,
        unit: document.getElementById('medUnit')?.value || '',
        form: document.getElementById('medFormType')?.value || '',
        frequency: document.getElementById('medFreq')?.value || '',
        startDate,
        endDate,
        prescribedBy: document.getElementById('medDoctor')?.value.trim() || '',
        notes: document.getElementById('medNotes')?.value.trim() || '',
      };
      if (isEdit) {
        medicationsData = medicationsData.map((m) => (m.id === existing.id ? entry : m));
        showToast(`Updated ${entry.name}.`);
      } else {
        medicationsData.unshift(entry);
        showToast(`Added ${entry.name}.`);
      }
      renderMedications();
      closeModal();
    });
  };

  const renderMedications = () => {
    if (!medBody) return;
    const withStatus = medicationsData.map((m) => ({ ...m, status: getMedStatus(m) }));
    const set = (id, n) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(n);
    };
    set('medCountAll', withStatus.length);
    set('medCountActive', withStatus.filter((m) => m.status === 'Active').length);
    set('medCountCompleted', withStatus.filter((m) => m.status === 'Completed').length);

    const list = medFilter === 'All'
      ? withStatus
      : withStatus.filter((m) => m.status === medFilter);

    if (list.length === 0) {
      medBody.innerHTML = `
        <div class="appt-empty">
          <h3>No ${medFilter === 'All' ? '' : `${escapeHtml(medFilter.toLowerCase())} `}medications yet</h3>
          <p>Add a prescription to track dosage, frequency, and dates.</p>
          <button type="button" class="btn-primary" id="emptyAddMedBtn">Add medication</button>
        </div>
      `;
      document.getElementById('emptyAddMedBtn')?.addEventListener('click', () => openMedFormModal());
      if (medShowing) medShowing.textContent = 'Showing 0 of 0';
      return;
    }

    medBody.innerHTML = list.map((m) => {
      const strengthText = [m.strength, m.unit].filter(Boolean).join(' ') || '—';
      const schedule = m.startDate
        ? `${formatMedDate(m.startDate)} → ${m.endDate ? formatMedDate(m.endDate) : 'Ongoing'}`
        : (m.endDate ? `Until ${formatMedDate(m.endDate)}` : '—');
      const statusCls = m.status === 'Active' ? 'is-confirmed' : 'is-completed';
      return `
        <div class="med-listing-row">
          <div class="appt-primary">
            <span class="med-icon-tile" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>
            </span>
            <div>
              <p class="appt-row-title">${escapeHtml(m.name)}</p>
              <p class="appt-row-sub">${escapeHtml(m.form || 'Medication')}</p>
            </div>
          </div>
          <span class="appt-cell appt-cell-strong">${escapeHtml(strengthText)}</span>
          <span class="appt-cell">${escapeHtml(m.frequency || '—')}</span>
          <span class="appt-cell">${escapeHtml(schedule)}</span>
          <span class="appt-cell">${escapeHtml(m.prescribedBy || '—')}</span>
          <span class="appt-status ${statusCls}">
            <span class="appt-status-dot" aria-hidden="true"></span>
            ${escapeHtml(m.status)}
          </span>
          <div class="med-row-actions">
            <button type="button" class="rec-btn" data-med-view="${escapeHtml(m.id)}">View</button>
            <button type="button" class="rec-btn" data-med-edit="${escapeHtml(m.id)}">Edit</button>
            <button type="button" class="rec-btn rec-btn-danger" data-med-del="${escapeHtml(m.id)}">Delete</button>
          </div>
        </div>
      `;
    }).join('');

    if (medShowing) medShowing.textContent = `Showing 1–${list.length} of ${list.length}`;

    medBody.querySelectorAll('[data-med-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = medicationsData.find((x) => x.id === btn.dataset.medView);
        if (!m) return;
        const strengthText = [m.strength, m.unit].filter(Boolean).join(' ') || '—';
        openModal({
          eyebrow: 'MEDICATION DETAILS',
          title: m.name,
          html: `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:13.5px;">
              <div><strong style="color:#132740;">Strength:</strong> ${escapeHtml(strengthText)}</div>
              <div><strong style="color:#132740;">Form:</strong> ${escapeHtml(m.form || '—')}</div>
              <div><strong style="color:#132740;">Frequency:</strong> ${escapeHtml(m.frequency || '—')}</div>
              <div><strong style="color:#132740;">Prescribed by:</strong> ${escapeHtml(m.prescribedBy || '—')}</div>
              <div><strong style="color:#132740;">Start date:</strong> ${escapeHtml(formatMedDate(m.startDate) || '—')}</div>
              <div><strong style="color:#132740;">End date:</strong> ${escapeHtml(formatMedDate(m.endDate) || 'Ongoing')}</div>
            </div>
            <div style="padding:10px 12px;border-radius:10px;background:#f7faff;border:1px solid #e5edf8;font-size:13px;">
              <strong style="color:#132740;">Notes:</strong> ${escapeHtml(m.notes || 'No notes added.')}
            </div>
            <div class="modal-actions">
              <button type="button" class="btn-outline" id="viewMedEditBtn">Edit</button>
              <button type="button" class="btn-primary" id="viewMedCloseBtn">Done</button>
            </div>
          `,
        });
        document.getElementById('viewMedCloseBtn')?.addEventListener('click', closeModal);
        document.getElementById('viewMedEditBtn')?.addEventListener('click', () => openMedFormModal(m));
      });
    });

    medBody.querySelectorAll('[data-med-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = medicationsData.find((x) => x.id === btn.dataset.medEdit);
        if (m) openMedFormModal(m);
      });
    });

    medBody.querySelectorAll('[data-med-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = medicationsData.find((x) => x.id === btn.dataset.medDel);
        if (!m) return;
        openModal({
          eyebrow: 'DELETE MEDICATION',
          title: 'Remove this medication?',
          html: `<p>Are you sure you want to remove <strong>${escapeHtml(m.name)}</strong> from your medication list?</p><div class="modal-actions"><button type="button" class="btn-outline" id="cancelDelMed">Cancel</button><button type="button" class="btn-urgent" id="confirmDelMed">Delete</button></div>`,
        });
        document.getElementById('cancelDelMed')?.addEventListener('click', closeModal);
        document.getElementById('confirmDelMed')?.addEventListener('click', () => {
          medicationsData = medicationsData.filter((x) => x.id !== m.id);
          renderMedications();
          closeModal();
        });
      });
    });
  };

  document.getElementById('addMedBtn')?.addEventListener('click', () => openMedFormModal());
  document.querySelectorAll('[data-med-filter]').forEach((chip) => {
    chip.addEventListener('click', () => {
      medFilter = chip.dataset.medFilter;
      document.querySelectorAll('[data-med-filter]').forEach((c) => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-selected', String(active));
      });
      renderMedications();
    });
  });

  renderMedications();

  // Family Profiles: View, Add, Edit, Delete (syncs primary profile everywhere)
  const getInitials = (fullName) => {
    const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'U';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  let profilesData = [
    {
      id: 'prof-me',
      isPrimary: true,
      name: displayName,
      relation: 'Self',
      email,
      phone: '',
      dob: '',
      gender: '',
      bloodGroup: '',
      notes: '',
    },
    {
      id: 'prof-aarav',
      isPrimary: false,
      name: 'Aarav',
      relation: 'Family member',
      email: '',
      phone: '',
      dob: '',
      gender: '',
      bloodGroup: '',
      notes: 'Linked under your family care workspace.',
    },
    {
      id: 'prof-sunita',
      isPrimary: false,
      name: 'Sunita',
      relation: 'Family member',
      email: '',
      phone: '',
      dob: '',
      gender: '',
      bloodGroup: '',
      notes: 'Linked under your family care workspace.',
    },
  ];

  const profileGrid = document.getElementById('profileGrid');

  const syncPrimaryProfileUI = (primary) => {
    const cleanName = primary.name.trim() || 'Patient';
    const parts = cleanName.split(/\s+/).filter(Boolean);
    const fName = parts[0] === 'Test' && parts[1] ? parts[1] : (parts[0] || cleanName);
    const init = getInitials(parts[0] === 'Test' && parts.length > 1 ? parts.slice(1).join(' ') : cleanName);

    if (welcomeHeading) welcomeHeading.textContent = `Hi ${fName}, how can I help today?`;
    if (userAvatar) userAvatar.textContent = init;
    if (userDisplayName) userDisplayName.textContent = cleanName;
    if (userPopoverName) userPopoverName.textContent = cleanName;
    if (userPopoverEmail) userPopoverEmail.textContent = primary.email || '—';
    if (profileHeading) profileHeading.textContent = cleanName;

    try {
      sessionStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
          name: cleanName,
          firstName: fName,
          email: primary.email || '',
          initials: init,
        })
      );
    } catch {
      // ignore storage errors
    }
  };

  const openProfileFormModal = (existing = null) => {
    const isEdit = Boolean(existing);
    const isPrimary = Boolean(existing?.isPrimary);
    const relations = ['Spouse', 'Child', 'Parent', 'Sibling', 'Family member', 'Other'];
    const genders = ['Female', 'Male', 'Other', 'Prefer not to say'];
    const bloods = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

    const optHtml = (list, selected, placeholder) =>
      `<option value="">${placeholder}</option>` +
      list.map((v) => `<option value="${v}" ${v === selected ? 'selected' : ''}>${v}</option>`).join('');

    openModal({
      eyebrow: 'FAMILY PROFILE',
      title: isEdit ? `Edit profile` : 'Add family profile',
      wide: true,
      html: `
        <form id="profileForm" class="med-form">
          <label class="med-field">
            <span>Full name <span class="med-req">*</span></span>
            <input type="text" id="profName" class="modal-input" placeholder="e.g. Priya Sharma" value="${escapeHtml(existing?.name || '')}" required />
          </label>
          <div class="med-form-row">
            <label class="med-field">
              <span>Relationship</span>
              ${isPrimary
                ? `<input type="text" id="profRelation" class="modal-input" value="Self (Primary)" disabled />`
                : `<select id="profRelation" class="modal-input">${optHtml(relations, existing?.relation || 'Family member', 'Select relationship')}</select>`}
            </label>
            <label class="med-field">
              <span>Blood group</span>
              <select id="profBlood" class="modal-input">${optHtml(bloods, existing?.bloodGroup || '', 'Select blood group')}</select>
            </label>
          </div>
          <div class="med-form-row">
            <label class="med-field">
              <span>Email address</span>
              <input type="email" id="profEmail" class="modal-input" placeholder="name@example.com" value="${escapeHtml(existing?.email || '')}" />
            </label>
            <label class="med-field">
              <span>Phone number</span>
              <input type="tel" id="profPhone" class="modal-input" placeholder="+91 98765 43210" value="${escapeHtml(existing?.phone || '')}" />
            </label>
          </div>
          <div class="med-form-row">
            <label class="med-field">
              <span>Date of birth</span>
              <input type="date" id="profDob" class="modal-input" value="${escapeHtml(existing?.dob || '')}" />
            </label>
            <label class="med-field">
              <span>Gender</span>
              <select id="profGender" class="modal-input">${optHtml(genders, existing?.gender || '', 'Select gender')}</select>
            </label>
          </div>
          <label class="med-field">
            <span>Notes / Allergies</span>
            <textarea id="profNotes" class="modal-input med-textarea" placeholder="Optional health notes or allergies">${escapeHtml(existing?.notes || '')}</textarea>
          </label>
          <div class="modal-actions">
            <button type="button" class="btn-outline" id="cancelProfBtn">Cancel</button>
            <button type="submit" class="btn-primary">${isEdit ? 'Save changes' : 'Add profile'}</button>
          </div>
        </form>
      `,
    });

    document.getElementById('cancelProfBtn')?.addEventListener('click', closeModal);
    document.getElementById('profName')?.focus();
    document.getElementById('profileForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const formEl = e.currentTarget;
      clearContainerErrors(formEl);

      const nameEl = document.getElementById('profName');
      const emailEl = document.getElementById('profEmail');
      const phoneEl = document.getElementById('profPhone');
      const dobEl = document.getElementById('profDob');

      const name = nameEl?.value.trim() || '';
      const emailVal = emailEl?.value.trim() || '';
      const phoneVal = phoneEl?.value.trim() || '';
      const dobVal = dobEl?.value || '';

      let firstInvalid = null;
      if (!name || name.length < 2) {
        setInputError(nameEl, 'Enter a full name (at least 2 characters).');
        firstInvalid = firstInvalid || nameEl;
      }
      if (emailVal && !EMAIL_RE.test(emailVal)) {
        setInputError(emailEl, 'Enter a valid email address (for example, name@example.com).');
        firstInvalid = firstInvalid || emailEl;
      }
      if (phoneVal) {
        const digits = phoneVal.replace(/\D/g, '');
        if (digits.length < 7 || digits.length > 15) {
          setInputError(phoneEl, 'Enter a valid phone number (7–15 digits).');
          firstInvalid = firstInvalid || phoneEl;
        }
      }
      if (dobVal) {
        const todayIso = new Date().toISOString().slice(0, 10);
        if (dobVal > todayIso) {
          setInputError(dobEl, 'Date of birth cannot be in the future.');
          firstInvalid = firstInvalid || dobEl;
        }
      }
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const entry = {
        id: existing?.id || `prof-${Date.now()}`,
        isPrimary,
        name,
        relation: isPrimary ? 'Self' : (document.getElementById('profRelation')?.value || 'Family member'),
        email: emailVal,
        phone: phoneVal,
        dob: dobVal,
        gender: document.getElementById('profGender')?.value || '',
        bloodGroup: document.getElementById('profBlood')?.value || '',
        notes: document.getElementById('profNotes')?.value.trim() || '',
      };
      if (isEdit) {
        profilesData = profilesData.map((p) => (p.id === existing.id ? entry : p));
        showToast(`Saved profile for ${entry.name}.`);
      } else {
        profilesData.push(entry);
        showToast(`Added family profile: ${entry.name}.`);
      }
      if (entry.isPrimary) syncPrimaryProfileUI(entry);
      renderProfiles();
      closeModal();
    });
  };

  const renderProfiles = () => {
    if (!profileGrid) return;
    profileGrid.innerHTML = profilesData.map((p) => {
      const init = getInitials(p.isPrimary && p.name.startsWith('Test ') ? p.name.slice(5) : p.name);
      const displayLabel = p.isPrimary ? `Me (${p.name})` : p.name;
      const details = [];
      if (p.email) details.push(['Email', p.email]);
      if (p.phone) details.push(['Phone', p.phone]);
      if (p.dob) details.push(['DOB', formatMedDate(p.dob)]);
      if (p.gender) details.push(['Gender', p.gender]);
      if (p.bloodGroup) details.push(['Blood group', p.bloodGroup]);
      const detailsHtml = details.length
        ? details.map(([k, v]) => `
            <div class="profile-detail-row">
              <span class="profile-detail-label">${escapeHtml(k)}</span>
              <span class="profile-detail-value">${escapeHtml(v)}</span>
            </div>
          `).join('')
        : `<p style="font-size:12.5px;color:#566e88;">${escapeHtml(p.notes || 'Linked under your family care workspace.')}</p>`;

      return `
        <article class="profile-card">
          <div class="profile-card-head">
            <span class="profile-avatar ${p.isPrimary ? '' : 'is-member'}" aria-hidden="true">${escapeHtml(init)}</span>
            <div class="profile-head-info">
              <h3 class="profile-name" title="${escapeHtml(displayLabel)}">${escapeHtml(displayLabel)}</h3>
              <div class="profile-role-row">
                <span class="tag-pill">${p.isPrimary ? 'Primary' : 'Family member'}</span>
                ${!p.isPrimary && p.relation && p.relation !== 'Family member' ? `<span class="profile-relation">${escapeHtml(p.relation)}</span>` : ''}
              </div>
            </div>
          </div>
          <div class="profile-details">${detailsHtml}</div>
          <div class="profile-card-actions">
            <button type="button" class="rec-btn rec-btn-ask btn-edit-profile" data-prof-edit="${escapeHtml(p.id)}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
              <span>Edit profile</span>
            </button>
            ${p.isPrimary ? '' : `<button type="button" class="rec-btn rec-btn-danger" data-prof-del="${escapeHtml(p.id)}">Remove</button>`}
          </div>
        </article>
      `;
    }).join('');

    profileGrid.querySelectorAll('[data-prof-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = profilesData.find((x) => x.id === btn.dataset.profEdit);
        if (p) openProfileFormModal(p);
      });
    });

    profileGrid.querySelectorAll('[data-prof-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = profilesData.find((x) => x.id === btn.dataset.profDel);
        if (!p) return;
        openModal({
          eyebrow: 'REMOVE PROFILE',
          title: 'Remove family member?',
          html: `<p>Are you sure you want to remove <strong>${escapeHtml(p.name)}</strong> from your family profiles?</p><div class="modal-actions"><button type="button" class="btn-outline" id="cancelDelProf">Cancel</button><button type="button" class="btn-urgent" id="confirmDelProf">Remove</button></div>`,
        });
        document.getElementById('cancelDelProf')?.addEventListener('click', closeModal);
        document.getElementById('confirmDelProf')?.addEventListener('click', () => {
          profilesData = profilesData.filter((x) => x.id !== p.id);
          renderProfiles();
          closeModal();
        });
      });
    });
  };

  document.getElementById('addProfileBtn')?.addEventListener('click', () => openProfileFormModal());
  renderProfiles();
  renderMedicalSearch();

  // Notification Feed (synced with topbar bell badge, popover & sidebar badge)
  let notifFilter = 'All';
  let notificationsData = [
    {
      id: 'nf-1',
      type: 'appointment',
      title: 'Appointment confirmed',
      body: 'Your in-person visit with Dr. Arun Doctor is confirmed for Tue, 22 Dec 2026 1:30 PM.',
      timestamp: '2026-12-22T06:48:20.094227+00:00',
      unread: true,
    },
    {
      id: 'nf-2',
      type: 'report',
      title: 'Report ready',
      body: 'Your report has been processed and is ready to view.',
      timestamp: '2026-12-21T09:51:23.784372+00:00',
      unread: true,
    },
    {
      id: 'nf-3',
      type: 'report',
      title: 'Report ready',
      body: 'Your report has been processed and is ready to view.',
      timestamp: '2026-12-21T09:27:46.073904+00:00',
      unread: true,
    },
    {
      id: 'nf-4',
      type: 'report',
      title: 'Report ready',
      body: 'Your report has been processed and is ready to view.',
      timestamp: '2026-12-21T07:33:59.707767+00:00',
      unread: true,
    },
  ];

  const notifFeedListEl = document.getElementById('notifFeedList');
  const notifFeedSubEl = document.getElementById('notifFeedSub');
  const notifShowingEl = document.getElementById('notifShowing');
  const notifPopoverListEl = document.getElementById('notifList');
  const notifMarkAllBtn = document.getElementById('notifMarkAllBtn');
  const notifBadgeEl = document.getElementById('notifBadge');
  const railNotifBadgeEl = document.getElementById('railNotifBadge');

  const formatNotifTime = (iso) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  function markAllNotificationsRead() {
    const hadUnread = notificationsData.some((n) => n.unread);
    notificationsData = notificationsData.map((n) => ({ ...n, unread: false }));
    renderNotifications();
    if (hadUnread) showToast('All notifications marked as read.');
  }

  const renderNotifications = () => {
    const total = notificationsData.length;
    const unreadCount = notificationsData.filter((n) => n.unread).length;
    const readCount = total - unreadCount;

    const setTxt = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(v);
    };
    setTxt('nfCountAll', total);
    setTxt('nfCountUnread', unreadCount);
    setTxt('nfCountRead', readCount);

    if (notifFeedSubEl) {
      notifFeedSubEl.textContent = unreadCount === 0 ? 'All caught up' : `${unreadCount} unread`;
    }
    if (notifMarkAllBtn) notifMarkAllBtn.disabled = unreadCount === 0;

    if (notifBadgeEl) {
      notifBadgeEl.textContent = String(unreadCount);
      notifBadgeEl.hidden = unreadCount === 0;
    }
    if (railNotifBadgeEl) {
      railNotifBadgeEl.textContent = String(unreadCount);
      railNotifBadgeEl.hidden = unreadCount === 0;
    }
    notifBtn?.setAttribute(
      'aria-label',
      unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'
    );

    // Sync topbar popover list
    if (notifPopoverListEl) {
      notifPopoverListEl.innerHTML = notificationsData.slice(0, 4).map((n) => `
        <li class="notif-item ${n.unread ? 'is-unread' : ''}">
          <span class="notif-dot"></span>
          <div>
            <p class="notif-text"><strong>${escapeHtml(n.title)}:</strong> ${escapeHtml(n.body)}</p>
            <p class="notif-time">${escapeHtml(formatNotifTime(n.timestamp))}</p>
          </div>
        </li>
      `).join('');
    }

    if (!notifFeedListEl) return;
    const list = notifFilter === 'All'
      ? notificationsData
      : notifFilter === 'Unread'
        ? notificationsData.filter((n) => n.unread)
        : notificationsData.filter((n) => !n.unread);

    if (list.length === 0) {
      notifFeedListEl.innerHTML = `
        <div class="records-empty">
          <h3>No ${notifFilter === 'All' ? '' : `${escapeHtml(notifFilter.toLowerCase())} `}notifications</h3>
          <p>${notifFilter === 'Unread' ? 'You are all caught up with your updates.' : 'New appointment and report updates will appear here.'}</p>
        </div>
      `;
      if (notifShowingEl) notifShowingEl.textContent = 'Showing 0 of 0';
      return;
    }

    notifFeedListEl.innerHTML = list.map((n) => {
      const iconSvg = n.type === 'appointment'
        ? '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>'
        : '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>';
      return `
        <article class="nf-row ${n.unread ? 'is-unread' : ''}">
          <span class="nf-icon ${n.type === 'appointment' ? 'is-appt' : ''}" aria-hidden="true">${iconSvg}</span>
          <div class="nf-main">
            <div class="nf-title-row">
              <h3 class="nf-title">${escapeHtml(n.title)}</h3>
              <span class="${n.unread ? 'nf-badge-unread' : 'nf-badge-read'}">${n.unread ? 'Unread' : 'Read'}</span>
            </div>
            <p class="nf-body">${escapeHtml(n.body)}</p>
            <p class="nf-time" title="${escapeHtml(n.timestamp)}">${escapeHtml(formatNotifTime(n.timestamp))}</p>
          </div>
          <button type="button" class="nf-read-btn ${n.unread ? '' : 'is-done'}" data-nf-toggle="${escapeHtml(n.id)}">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="9 12 11 14 15 10"/></svg>
            <span>${n.unread ? 'Read' : 'Mark unread'}</span>
          </button>
        </article>
      `;
    }).join('');

    if (notifShowingEl) {
      notifShowingEl.textContent = `Showing 1–${list.length} of ${list.length}`;
    }

    notifFeedListEl.querySelectorAll('[data-nf-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.nfToggle;
        notificationsData = notificationsData.map((n) =>
          n.id === id ? { ...n, unread: !n.unread } : n
        );
        renderNotifications();
      });
    });
  };

  notifMarkAllBtn?.addEventListener('click', markAllNotificationsRead);
  document.querySelectorAll('[data-notif-filter]').forEach((chip) => {
    chip.addEventListener('click', () => {
      notifFilter = chip.dataset.notifFilter;
      document.querySelectorAll('[data-notif-filter]').forEach((c) => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-selected', String(active));
      });
      renderNotifications();
    });
  });

  renderNotifications();
})();
