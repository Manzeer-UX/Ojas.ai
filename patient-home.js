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

  const t2Greeting = document.getElementById('t2Greeting');
  const t2HeroName = document.getElementById('t2HeroName');

  if (welcomeHeading) welcomeHeading.textContent = `Hi ${firstName}, how can I help today?`;
  if (t2Greeting) t2Greeting.textContent = `Good morning ${firstName}`;
  if (t2HeroName) t2HeroName.textContent = displayName.replace(/^Test\s+/i, '');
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
  const t2SidebarToggleBtn = document.getElementById('t2SidebarToggleBtn');
  const syncT2SidebarToggleState = () => {
    if (!t2SidebarToggleBtn) return;
    const isMobile = window.matchMedia('(max-width: 960px)').matches;
    const isOpen = isMobile
      ? Boolean(dashRail?.classList.contains('is-open'))
      : !document.body.classList.contains('t2-rail-collapsed');
    t2SidebarToggleBtn.setAttribute('aria-expanded', String(isOpen));
    t2SidebarToggleBtn.classList.toggle('is-closed', !isOpen);
    const label = isOpen ? 'Close side menu' : 'Open side menu';
    t2SidebarToggleBtn.setAttribute('aria-label', label);
    t2SidebarToggleBtn.title = label;
    if (dashRail) {
      dashRail.inert = false;
    }
  };
  const openRail = () => {
    dashRail?.classList.add('is-open');
    if (sidebarBackdrop) sidebarBackdrop.hidden = false;
    syncT2SidebarToggleState();
  };
  const closeRail = () => {
    dashRail?.classList.remove('is-open');
    if (sidebarBackdrop) sidebarBackdrop.hidden = true;
    syncT2SidebarToggleState();
  };
  document.getElementById('mobileMenuBtn')?.addEventListener('click', openRail);
  document.getElementById('sidebarCloseBtn')?.addEventListener('click', closeRail);
  sidebarBackdrop?.addEventListener('click', closeRail);
  t2SidebarToggleBtn?.addEventListener('click', () => {
    const isMobile = window.matchMedia('(max-width: 960px)').matches;
    if (isMobile) {
      if (dashRail?.classList.contains('is-open')) closeRail();
      else openRail();
      return;
    }
    document.body.classList.toggle('t2-rail-collapsed');
    syncT2SidebarToggleState();
  });
  window.addEventListener('resize', syncT2SidebarToggleState);
  syncT2SidebarToggleState();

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
    't2-dashboard': 'Dashboard',
    't3-dashboard': 'EMR-EHRS Dashboard',
    't2-create-profile': 'Create Profile',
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
  const t2TopbarHeading = document.getElementById('t2TopbarHeading');

  const switchView = (target) => {
    const activeTheme = document.body.dataset.theme || 'theme1';
    const resolved = activeTheme === 'theme1' && target === 't2-dashboard' ? 'home' : target;
    document.body.dataset.activeView = resolved;
    views.forEach((v) => {
      const active = v.id === `view-${resolved}`;
      v.hidden = !active;
      v.classList.toggle('is-active', active);
    });
    const railTarget = resolved === 't2-create-profile' ? 'profile' : resolved;
    railLinks.forEach((link) => {
      const isAct = link.dataset.nav === railTarget;
      link.classList.toggle('is-active', isAct);
      if (isAct) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    if (topbarViewLabel) {
      const label = VIEW_LABELS[resolved] || '';
      topbarViewLabel.textContent = label;
      topbarViewLabel.hidden = !label;
    }
    if (t2TopbarHeading) {
      t2TopbarHeading.hidden = !(activeTheme === 'theme2' && resolved === 't2-create-profile');
    }
    document.getElementById('searchBtn')?.classList.toggle('is-active', resolved === 'search');
    closeRail();
    closePopovers();
    if (resolved === 'search') {
      setTimeout(() => document.getElementById('medSearchInput')?.focus(), 40);
    }
  };

  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', () => {
      if (el.dataset.nav) switchView(el.dataset.nav);
    });
  });

  // Theme 1 / Theme 2 switcher
  const THEME_KEY = 'ojas_patient_theme';
  const themeButtons = document.querySelectorAll('[data-set-theme]');

  const applyTheme = (theme, { notify = false } = {}) => {
    const next = theme === 'theme3' ? 'theme3' : theme === 'theme2' ? 'theme2' : 'theme1';
    document.body.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // ignore storage errors
    }
    themeButtons.forEach((btn) => {
      const active = btn.dataset.setTheme === next;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    const currentView = document.body.dataset.activeView || 'home';
    if (next === 'theme3') {
      switchView('t3-dashboard');
    } else if (next === 'theme2' && (currentView === 'home' || currentView === 't3-dashboard')) {
      switchView('t2-dashboard');
    } else if (next === 'theme1' && (currentView === 't2-dashboard' || currentView === 't3-dashboard')) {
      switchView('home');
    } else if (next === 'theme1' && currentView === 't2-create-profile') {
      switchView('profile');
    }
    if (t2TopbarHeading) {
      const cur = document.body.dataset.activeView || 'home';
      t2TopbarHeading.hidden = !(next === 'theme2' && cur === 't2-create-profile');
    }
    syncT2SidebarToggleState();
    if (notify) {
      const label = next === 'theme3'
        ? 'Switched to Theme 3 (EMR-EHRS).'
        : next === 'theme2'
          ? 'Switched to Theme 2 (Modern Bento).'
          : 'Switched to Theme 1 (Classic).';
      showToast(label);
    }
  };

  const t3Shell = document.getElementById('t3Shell');
  const toggleT3Sidebar = () => t3Shell?.classList.toggle('is-collapsed');
  document.getElementById('t3CollapseBtn')?.addEventListener('click', toggleT3Sidebar);
  document.getElementById('t3MenuToggleBtn')?.addEventListener('click', toggleT3Sidebar);

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(btn.dataset.setTheme, { notify: true });
    });
  });

  (() => {
    let initial = 'theme1';
    try {
      const params = new URLSearchParams(window.location.search);
      const qTheme = params.get('theme');
      if (qTheme === '3' || qTheme === 'theme3') initial = 'theme3';
      else if (qTheme === '2' || qTheme === 'theme2') initial = 'theme2';
      else if (qTheme === '1' || qTheme === 'theme1') initial = 'theme1';
      else initial = localStorage.getItem(THEME_KEY) || 'theme1';
    } catch {
      initial = 'theme1';
    }
    applyTheme(initial, { notify: false });
  })();

  // Theme 2 interactive triggers
  document.getElementById('t2SearchForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = document.getElementById('t2SearchInput')?.value.trim() || '';
    switchView('search');
    const mainSearch = document.getElementById('medSearchInput');
    if (mainSearch) {
      mainSearch.value = q;
      document.getElementById('medSearchForm')?.dispatchEvent(new Event('submit', { cancelable: true }));
    }
  });

  document.getElementById('t2AddReportBtn')?.addEventListener('click', () => {
    switchView('records');
    document.getElementById('uploadRecordBtn')?.click();
  });

  document.getElementById('t2AddWidgetBtn')?.addEventListener('click', () => {
    openModal({
      eyebrow: 'QUICK ACTIONS',
      title: 'Add to your health dashboard',
      html: `
        <p style="margin-bottom:14px;color:#4a5560;">Choose an action to log or open in Theme 2:</p>
        <div class="modal-actions" style="justify-content:flex-start;flex-wrap:wrap;">
          <button type="button" class="btn-primary" id="t2QuickChat">Ask Ojas AI</button>
          <button type="button" class="btn-outline" id="t2QuickUpload">Upload Lab Report</button>
          <button type="button" class="btn-outline" id="t2QuickAppt">View Appointments</button>
        </div>
      `,
    });
    document.getElementById('t2QuickChat')?.addEventListener('click', () => {
      closeModal();
      switchView('home');
    });
    document.getElementById('t2QuickUpload')?.addEventListener('click', () => {
      closeModal();
      switchView('records');
      document.getElementById('uploadRecordBtn')?.click();
    });
    document.getElementById('t2QuickAppt')?.addEventListener('click', () => {
      closeModal();
      switchView('appointments');
    });
  });

  document.getElementById('t2JoinCallBtn')?.addEventListener('click', () => {
    openTalkModal();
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
    const labCount = recordsData.filter((r) => r.type === 'Lab report').length;
    const rxCount = recordsData.filter((r) => r.type === 'Prescription').length;
    set('countAll', recordsData.length);
    set('countLab', labCount);
    set('countRx', rxCount);
    set('countImg', recordsData.filter((r) => r.type === 'Imaging').length);
    set('countOther', recordsData.filter((r) => r.type === 'Other').length);
    set('t2RecTotal', recordsData.length);
    set('t2RecLab', labCount);
    set('t2RecRx', rxCount);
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
            <h2 class="record-name" title="${escapeHtml(rec.name)}">${escapeHtml(rec.name)}</h2>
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
      firstName: firstName || 'Asha',
      middleName: '',
      lastName: 'Sharma',
      suffix: '',
      relation: 'Self',
      email,
      phone: '(512) 555-0140',
      dob: '04/18/1992',
      gender: 'Female',
      bloodGroup: '',
      sameAddress: false,
      address1: '742 Evergreen Terrace',
      address2: 'Apt 4B',
      city: 'Austin',
      state: 'TX',
      zip: '78701',
      address: '742 Evergreen Terrace, Apt 4B, Austin, TX 78701',
      language: 'English',
      emergencyContact: false,
      portalAccess: true,
      accessLevel: 'Full access',
      authDocName: '',
      consent: true,
      insProvider: 'Blue Cross Blue Shield',
      insMemberId: 'BCBS-8841209',
      insGroupNum: 'GRP-44820',
      insPlanType: 'PPO',
      insSubscriberRel: 'Self',
      insEffectiveDate: '01/01/2026',
      insCardName: '',
      conditions: ['Diabetes'],
      allergies: ['Penicillin'],
      noKnownAllergies: false,
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&h=160&q=80',
      notes: 'Primary account holder.',
    },
    {
      id: 'prof-aarav',
      isPrimary: false,
      name: 'Aarav Sharma',
      firstName: 'Aarav',
      middleName: '',
      lastName: 'Sharma',
      suffix: '',
      relation: 'Child',
      email: '',
      phone: '',
      dob: '08/12/2016',
      gender: 'Male',
      bloodGroup: '',
      sameAddress: true,
      address1: '742 Evergreen Terrace',
      address2: 'Apt 4B',
      city: 'Austin',
      state: 'TX',
      zip: '78701',
      address: '742 Evergreen Terrace, Apt 4B, Austin, TX 78701',
      language: 'English',
      emergencyContact: false,
      portalAccess: false,
      accessLevel: '',
      authDocName: '',
      consent: false,
      insProvider: 'Blue Cross Blue Shield',
      insMemberId: 'BCBS-8841210',
      insGroupNum: 'GRP-44820',
      insPlanType: 'PPO',
      insSubscriberRel: 'Parent',
      insEffectiveDate: '01/01/2026',
      insCardName: '',
      conditions: [],
      allergies: [],
      noKnownAllergies: true,
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&h=160&q=80',
      notes: 'Linked under your family care workspace.',
    },
    {
      id: 'prof-sunita',
      isPrimary: false,
      name: 'Sunita Sharma',
      firstName: 'Sunita',
      middleName: '',
      lastName: 'Sharma',
      suffix: '',
      relation: 'Parent',
      email: '',
      phone: '(512) 555-0182',
      dob: '11/03/1962',
      gender: 'Female',
      bloodGroup: '',
      sameAddress: true,
      address1: '742 Evergreen Terrace',
      address2: 'Apt 4B',
      city: 'Austin',
      state: 'TX',
      zip: '78701',
      address: '742 Evergreen Terrace, Apt 4B, Austin, TX 78701',
      language: 'English',
      emergencyContact: true,
      portalAccess: false,
      accessLevel: '',
      authDocName: '',
      consent: false,
      insProvider: 'Medicare',
      insMemberId: 'MED-5591032',
      insGroupNum: '',
      insPlanType: 'Medicare',
      insSubscriberRel: 'Self',
      insEffectiveDate: '01/01/2025',
      insCardName: '',
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&h=160&q=80',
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

  const openViewProfileModal = (p) => {
    const init = getInitials(p.isPrimary && p.name.startsWith('Test ') ? p.name.slice(5) : p.name);
    const avatarHtml = p.avatarUrl
      ? `<img src="${escapeHtml(p.avatarUrl)}" alt="${escapeHtml(p.name)}" />`
      : escapeHtml(init);
    const dobFormatted = p.dob
      ? (/^\d{2}\/\d{2}\/\d{4}$/.test(p.dob) ? p.dob : formatMedDate(p.dob))
      : '—';
    const row = (label, val) => `
      <div class="t2-vp-row">
        <dt>${escapeHtml(label)}</dt>
        <dd>${escapeHtml(val || '—')}</dd>
      </div>
    `;
    openModal({
      eyebrow: p.isPrimary ? 'PRIMARY PROFILE' : 'FAMILY / CAREGIVER PROFILE',
      title: p.name,
      wide: true,
      html: `
        <div class="t2-vp-wrap">
          <div class="t2-vp-head">
            <span class="profile-avatar ${p.isPrimary ? '' : 'is-member'} t2-vp-avatar">${avatarHtml}</span>
            <div>
              <h4 class="t2-vp-name">${escapeHtml(p.name)}</h4>
              <div class="t2-vp-badges">
                <span class="tag-pill">${p.isPrimary ? 'Primary' : 'Family member'}</span>
                ${p.relation && p.relation !== 'Family member' ? `<span class="tag-pill">${escapeHtml(p.relation)}</span>` : ''}
                ${p.emergencyContact ? `<span class="t2-status is-done">• Emergency Contact</span>` : ''}
                <span class="t2-status ${p.portalAccess ? 'is-done' : 'is-wait'}">• ${p.portalAccess ? `Portal: ${escapeHtml(p.accessLevel || 'Enabled')}` : 'Portal Access: Off'}</span>
              </div>
            </div>
          </div>

          <div class="t2-vp-grid">
            <div class="t2-vp-sec">
              <h5>Identity &amp; Demographics</h5>
              <dl>
                ${row('Relationship', p.relation)}
                ${row('Date of Birth', dobFormatted)}
                ${row('Sex / Gender', p.gender)}
                ${row('Blood group', p.bloodGroup)}
                ${row('Preferred Language', p.language)}
                ${row('SSN (last 4)', p.ssnLast4 ? `•••-••-${p.ssnLast4}` : '—')}
              </dl>
            </div>
            <div class="t2-vp-sec">
              <h5>Contact &amp; Access</h5>
              <dl>
                ${row('Email', p.email)}
                ${row('Mobile / Phone', p.phone)}
                ${row('Address', p.address)}
                ${row('Emergency Contact', p.emergencyContact ? 'Yes' : 'No')}
                ${row('Authorization Doc', p.authDocName)}
                ${row('Notes', p.notes)}
              </dl>
            </div>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn-outline" id="vpEditBtn">Edit profile</button>
            <button type="button" class="btn-primary" id="vpDoneBtn">Done</button>
          </div>
        </div>
      `,
    });
    document.getElementById('vpDoneBtn')?.addEventListener('click', closeModal);
    document.getElementById('vpEditBtn')?.addEventListener('click', () => openProfileFormModal(p));
  };

  let openT2ProfileScreen = null;

  const renderProfiles = () => {
    if (!profileGrid) return;
    profileGrid.innerHTML = profilesData.map((p) => {
      const init = getInitials(p.isPrimary && p.name.startsWith('Test ') ? p.name.slice(5) : p.name);
      const displayLabel = p.isPrimary ? `Me (${p.name})` : p.name;
      const dobDisplay = p.dob
        ? (/^\d{2}\/\d{2}\/\d{4}$/.test(p.dob) ? p.dob : formatMedDate(p.dob))
        : '—';
      const phoneDisplay = p.phone || 'Not added';
      const sexDisplay = p.gender || '—';
      const langDisplay = p.language || 'English';
      const emailDisplay = p.email || 'No email added';
      const addrDisplay = p.address || 'No address added';
      const insDisplay = p.insProvider
        ? [p.insProvider, p.insPlanType].filter(Boolean).join(' · ')
        : 'No insurance added';

      const avatarInner = p.avatarUrl
        ? `<img src="${escapeHtml(p.avatarUrl)}" alt="${escapeHtml(p.name)}" onerror="this.onerror=null;this.src='assets/default-avatar.svg';" />`
        : escapeHtml(init);

      return `
        <article class="profile-card">
          <div class="profile-card-head">
            <span class="profile-avatar ${p.isPrimary ? '' : 'is-member'}" aria-hidden="${p.avatarUrl ? 'false' : 'true'}">${avatarInner}</span>
            <div class="profile-head-info">
              <h2 class="profile-name" title="${escapeHtml(displayLabel)}">${escapeHtml(displayLabel)}</h2>
              <div class="profile-role-row">
                <span class="tag-pill">${p.isPrimary ? 'Primary' : 'Family member'}</span>
                ${!p.isPrimary && p.relation && p.relation !== 'Family member' ? `<span class="profile-relation">${escapeHtml(p.relation)}</span>` : ''}
              </div>
            </div>
          </div>

          <div class="prof-summary-body">
            <div class="prof-mini-grid">
              <div class="prof-mini-tile">
                <span class="prof-mini-lbl">Date of Birth</span>
                <strong class="prof-mini-val">${escapeHtml(dobDisplay)}</strong>
              </div>
              <div class="prof-mini-tile">
                <span class="prof-mini-lbl">Sex / Gender</span>
                <strong class="prof-mini-val">${escapeHtml(sexDisplay)}</strong>
              </div>
              <div class="prof-mini-tile">
                <span class="prof-mini-lbl">Phone</span>
                <strong class="prof-mini-val">${escapeHtml(phoneDisplay)}</strong>
              </div>
              <div class="prof-mini-tile">
                <span class="prof-mini-lbl">Language</span>
                <strong class="prof-mini-val">${escapeHtml(langDisplay)}</strong>
              </div>
            </div>

            <div class="prof-info-lines">
              <div class="prof-info-line" title="${escapeHtml(emailDisplay)}">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/></svg>
                <span class="${p.email ? '' : 'is-empty'}">${escapeHtml(emailDisplay)}</span>
              </div>
              <div class="prof-info-line" title="${escapeHtml(addrDisplay)}">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                <span class="${p.address ? '' : 'is-empty'}">${escapeHtml(addrDisplay)}</span>
              </div>
              <div class="prof-info-line" title="${escapeHtml(insDisplay)}">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
                <span class="${p.insProvider ? '' : 'is-empty'}">${escapeHtml(insDisplay)}</span>
              </div>
            </div>

            <div class="prof-status-strip">
              <span class="t2-status ${p.portalAccess ? 'is-done' : 'is-wait'}">• ${p.portalAccess ? `Portal: ${escapeHtml(p.accessLevel || 'Enabled')}` : 'Portal: Off'}</span>
              ${p.emergencyContact ? `<span class="t2-status is-done">• Emergency Contact</span>` : ''}
            </div>
          </div>

          <div class="profile-card-actions">
            <button type="button" class="rec-btn btn-view-profile" data-prof-view="${escapeHtml(p.id)}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              <span>View profile</span>
            </button>
            <button type="button" class="rec-btn rec-btn-ask btn-edit-profile" data-prof-edit="${escapeHtml(p.id)}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
              <span>Edit profile</span>
            </button>
            ${p.isPrimary ? '' : `<button type="button" class="rec-btn rec-btn-danger" data-prof-del="${escapeHtml(p.id)}">Remove</button>`}
          </div>
        </article>
      `;
    }).join('');

    profileGrid.querySelectorAll('[data-prof-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = profilesData.find((x) => x.id === btn.dataset.profView);
        if (!p) return;
        if (document.body.dataset.theme === 'theme2' && typeof openT2ProfileScreen === 'function') {
          openT2ProfileScreen(p, 'view');
          return;
        }
        openViewProfileModal(p);
      });
    });

    profileGrid.querySelectorAll('[data-prof-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = profilesData.find((x) => x.id === btn.dataset.profEdit);
        if (!p) return;
        if (document.body.dataset.theme === 'theme2' && typeof openT2ProfileScreen === 'function') {
          openT2ProfileScreen(p, 'edit');
          return;
        }
        openProfileFormModal(p);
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

  document.getElementById('addProfileBtn')?.addEventListener('click', () => {
    if (document.body.dataset.theme === 'theme2' && typeof openT2ProfileScreen === 'function') {
      openT2ProfileScreen(null, 'create');
      return;
    }
    openProfileFormModal();
  });
  document.querySelectorAll('[data-nav="t2-create-profile"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openT2ProfileScreen?.(null, 'create');
    });
  });
  renderProfiles();

  // Theme 2 Create Profile Form (22-field validation + live preview)
  (() => {
    const form = document.getElementById('t2CreateProfileForm');
    if (!form) return;

    const US_STATES_AND_TERRITORIES = [
      ['AL', 'Alabama'], ['AK', 'Alaska'], ['AZ', 'Arizona'], ['AR', 'Arkansas'],
      ['CA', 'California'], ['CO', 'Colorado'], ['CT', 'Connecticut'], ['DE', 'Delaware'],
      ['DC', 'District of Columbia'], ['FL', 'Florida'], ['GA', 'Georgia'], ['HI', 'Hawaii'],
      ['ID', 'Idaho'], ['IL', 'Illinois'], ['IN', 'Indiana'], ['IA', 'Iowa'],
      ['KS', 'Kansas'], ['KY', 'Kentucky'], ['LA', 'Louisiana'], ['ME', 'Maine'],
      ['MD', 'Maryland'], ['MA', 'Massachusetts'], ['MI', 'Michigan'], ['MN', 'Minnesota'],
      ['MS', 'Mississippi'], ['MO', 'Missouri'], ['MT', 'Montana'], ['NE', 'Nebraska'],
      ['NV', 'Nevada'], ['NH', 'New Hampshire'], ['NJ', 'New Jersey'], ['NM', 'New Mexico'],
      ['NY', 'New York'], ['NC', 'North Carolina'], ['ND', 'North Dakota'], ['OH', 'Ohio'],
      ['OK', 'Oklahoma'], ['OR', 'Oregon'], ['PA', 'Pennsylvania'], ['RI', 'Rhode Island'],
      ['SC', 'South Carolina'], ['SD', 'South Dakota'], ['TN', 'Tennessee'], ['TX', 'Texas'],
      ['UT', 'Utah'], ['VT', 'Vermont'], ['VA', 'Virginia'], ['WA', 'Washington'],
      ['WV', 'West Virginia'], ['WI', 'Wisconsin'], ['WY', 'Wyoming'],
      ['AS', 'American Samoa'], ['GU', 'Guam'], ['MP', 'Northern Mariana Islands'],
      ['PR', 'Puerto Rico'], ['VI', 'U.S. Virgin Islands'],
    ];

    const PATIENT_ADDRESS = {
      address1: '742 Evergreen Terrace',
      address2: 'Apt 4B',
      city: 'Austin',
      state: 'TX',
      zip: '78701',
    };

    const NAME_RE = /^[A-Za-z\s'-]+$/;
    const ZIP_RE = /^\d{5}(-\d{4})?$/;
    const AUTH_DOC_EXT_RE = /\.(pdf|png|jpe?g)$/i;

    const firstEl = document.getElementById('cpFirstName');
    const middleEl = document.getElementById('cpMiddleName');
    const lastEl = document.getElementById('cpLastName');
    const suffixEl = document.getElementById('cpSuffix');
    const dobEl = document.getElementById('cpDob');
    const sexEl = document.getElementById('cpSex');
    const relEl = document.getElementById('cpRelationship');
    const ssnEl = document.getElementById('cpSsn');
    const ssnToggleBtn = document.getElementById('cpSsnToggle');
    const langEl = document.getElementById('cpLanguage');
    const mobileEl = document.getElementById('cpMobile');
    const mobileReqTag = document.getElementById('cpMobileReqTag');
    const emailEl = document.getElementById('cpEmail');
    const emailReqTag = document.getElementById('cpEmailReqTag');
    const sameAddrEl = document.getElementById('cpSameAddress');
    const addr1El = document.getElementById('cpAddress1');
    const addr2El = document.getElementById('cpAddress2');
    const cityEl = document.getElementById('cpCity');
    const stateEl = document.getElementById('cpState');
    const zipEl = document.getElementById('cpZip');
    const insProviderEl = document.getElementById('cpInsProvider');
    const insMemberIdEl = document.getElementById('cpInsMemberId');
    const insGroupNumEl = document.getElementById('cpInsGroupNum');
    const insPlanTypeEl = document.getElementById('cpInsPlanType');
    const insSubscriberRelEl = document.getElementById('cpInsSubscriberRel');
    const insEffectiveDateEl = document.getElementById('cpInsEffectiveDate');
    const insProvReqTag = document.getElementById('cpInsProvReqTag');
    const insMemReqTag = document.getElementById('cpInsMemReqTag');
    const insCardFileEl = document.getElementById('cpInsCardFile');
    const insCardBtn = document.getElementById('cpInsCardBtn');
    const insCardLabel = document.getElementById('cpInsCardLabel');
    const insCardClear = document.getElementById('cpInsCardClear');
    const insUploadBoxEl = document.getElementById('cpInsUploadBox');
    const emergencyEl = document.getElementById('cpEmergency');
    const portalAccessEl = document.getElementById('cpPortalAccess');
    const accessPanelEl = document.getElementById('cpAccessPanel');
    const accessLevelEl = document.getElementById('cpAccessLevel');
    const authDocEl = document.getElementById('cpAuthDoc');
    const authDocBtn = document.getElementById('cpAuthDocBtn');
    const cpTabBtns = Array.from(document.querySelectorAll('#cpTabsBar [data-cp-tab]'));
    const cpTabPanels = Array.from(form.querySelectorAll('[data-cp-panel]'));
    let activeCpTab = 'identity';

    const setCpTab = (tabKey) => {
      const target = cpTabBtns.some((b) => b.dataset.cpTab === tabKey) ? tabKey : 'identity';
      activeCpTab = target;
      cpTabBtns.forEach((btn) => {
        const isOn = btn.dataset.cpTab === target;
        btn.classList.toggle('is-active', isOn);
        btn.setAttribute('aria-selected', String(isOn));
        btn.tabIndex = isOn ? 0 : -1;
      });
      cpTabPanels.forEach((panel) => {
        panel.hidden = panel.dataset.cpPanel !== target;
      });
    };

    cpTabBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        setCpTab(btn.dataset.cpTab);
      });
      btn.addEventListener('keydown', (e) => {
        if (!cpTabBtns.length) return;
        let nextIdx = -1;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % cpTabBtns.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + cpTabBtns.length) % cpTabBtns.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = cpTabBtns.length - 1;
        if (nextIdx >= 0) {
          e.preventDefault();
          const nextBtn = cpTabBtns[nextIdx];
          setCpTab(nextBtn.dataset.cpTab);
          nextBtn.focus();
        }
      });
    });

    const checklistTabMap = {
      identity: 'identity',
      address: 'contact',
      contact: 'contact',
      insurance: 'insurance',
      access: 'access',
      medical: 'medical',
    };
    document.querySelectorAll('#cpChecklist li[data-chk]').forEach((item) => {
      item.setAttribute('tabindex', '0');
      item.setAttribute('role', 'button');
      const jump = () => {
        const targetTab = checklistTabMap[item.dataset.chk];
        if (targetTab) setCpTab(targetTab);
      };
      item.addEventListener('click', jump);
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          jump();
        }
      });
    });
    const authDocLabel = document.getElementById('cpAuthDocLabel');
    const authDocClear = document.getElementById('cpAuthDocClear');
    const uploadBoxEl = document.getElementById('cpUploadBox');
    const consentEl = document.getElementById('cpConsent');
    const consentRowEl = document.getElementById('cpConsentRow');
    const formStatusEl = document.getElementById('cpFormStatus');
    const cpBreadcrumbCurrent = document.getElementById('cpBreadcrumbCurrent');
    const cpPageTitle = document.getElementById('cpPageTitle');
    const cpPageSub = document.getElementById('cpPageSub');
    const cpResetBtn = document.getElementById('cpResetBtn');
    const cpCancelBtn = document.getElementById('cpCancelBtn');
    const cpSwitchToEditBtn = document.getElementById('cpSwitchToEditBtn');
    const cpSubmitBtn = document.getElementById('cpSubmitBtn');
    const avatarFileEl = document.getElementById('cpAvatarFile');
    const photoTileBtn = document.getElementById('cpPhotoTileBtn');
    const uploadPhotoBtn = document.getElementById('cpUploadPhotoBtn');
    const condPresetListEl = document.getElementById('cpCondPresetList');
    const condCustomListEl = document.getElementById('cpCondCustomList');
    const condInputEl = document.getElementById('cpCondInput');
    const condAddBtn = document.getElementById('cpCondAddBtn');
    const condErrorEl = document.getElementById('cpCondError');
    const noKnownAllergiesEl = document.getElementById('cpNoKnownAllergies');
    const allergyTagsEl = document.getElementById('cpAllergyTags');
    const allergySelectEl = document.getElementById('cpAllergySelect');
    const allergyAddBtn = document.getElementById('cpAllergyAddBtn');
    const allergyOtherWrap = document.getElementById('cpAllergyOtherWrap');
    const allergyOtherInputEl = document.getElementById('cpAllergyOtherInput');
    const allergyErrorEl = document.getElementById('cpAllergyError');

    const MAX_MED_ITEMS = 30;
    const PRESET_CONDITIONS = Array.from(condPresetListEl?.querySelectorAll('[data-cond]') || []).map(
      (btn) => btn.dataset.cond
    );
    let selectedConditions = [];
    let selectedAllergies = [];

    const setMedError = (errEl, msg) => {
      if (!errEl) return;
      errEl.textContent = msg || '';
      errEl.hidden = !msg;
    };

    const syncAllergyControlsDisabled = () => {
      const readOnly = form.classList.contains('is-readonly');
      const nkda = Boolean(noKnownAllergiesEl?.checked);
      if (allergySelectEl) allergySelectEl.disabled = readOnly || nkda;
      if (allergyOtherInputEl) allergyOtherInputEl.disabled = readOnly || nkda;
      if (allergyAddBtn) allergyAddBtn.disabled = readOnly || nkda;
    };

    const renderMedicalHistoryUI = () => {
      const readOnly = form.classList.contains('is-readonly');
      const presetLower = new Set(PRESET_CONDITIONS.map((c) => c.toLowerCase()));
      const selectedLower = new Set(selectedConditions.map((c) => c.toLowerCase()));

      condPresetListEl?.querySelectorAll('[data-cond]').forEach((btn) => {
        const isSel = selectedLower.has((btn.dataset.cond || '').toLowerCase());
        btn.classList.toggle('is-selected', isSel);
        btn.setAttribute('aria-pressed', String(isSel));
        btn.disabled = readOnly;
      });

      const customConditions = selectedConditions.filter((c) => !presetLower.has(c.toLowerCase()));
      if (condCustomListEl) {
        condCustomListEl.innerHTML = customConditions
          .map(
            (cond) => `
              <span class="t2-med-tag is-condition">
                <span>${escapeHtml(cond)}</span>
                <button type="button" class="t2-med-tag-remove" data-remove-cond="${escapeHtml(cond)}" aria-label="Remove ${escapeHtml(cond)} condition"${readOnly ? ' hidden' : ''}>×</button>
              </span>
            `
          )
          .join('');
        condCustomListEl.hidden = customConditions.length === 0;
        condCustomListEl.querySelectorAll('[data-remove-cond]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const target = (btn.dataset.removeCond || '').toLowerCase();
            selectedConditions = selectedConditions.filter((c) => c.toLowerCase() !== target);
            setMedError(condErrorEl, '');
            renderMedicalHistoryUI();
            updatePreviewAndChecklist();
          });
        });
      }

      if (allergyTagsEl) {
        allergyTagsEl.innerHTML = selectedAllergies
          .map(
            (alg) => `
              <span class="t2-med-tag is-allergy">
                <span>${escapeHtml(alg)}</span>
                <button type="button" class="t2-med-tag-remove" data-remove-allergy="${escapeHtml(alg)}" aria-label="Remove ${escapeHtml(alg)} allergy"${readOnly ? ' hidden' : ''}>×</button>
              </span>
            `
          )
          .join('');
        allergyTagsEl.hidden = selectedAllergies.length === 0;
        allergyTagsEl.querySelectorAll('[data-remove-allergy]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const target = (btn.dataset.removeAllergy || '').toLowerCase();
            selectedAllergies = selectedAllergies.filter((a) => a.toLowerCase() !== target);
            setMedError(allergyErrorEl, '');
            renderMedicalHistoryUI();
            updatePreviewAndChecklist();
          });
        });
      }

      syncAllergyControlsDisabled();
    };

    condPresetListEl?.querySelectorAll('[data-cond]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (form.classList.contains('is-readonly')) return;
        const val = btn.dataset.cond;
        if (!val) return;
        setMedError(condErrorEl, '');
        const exists = selectedConditions.some((c) => c.toLowerCase() === val.toLowerCase());
        if (exists) {
          selectedConditions = selectedConditions.filter((c) => c.toLowerCase() !== val.toLowerCase());
        } else {
          if (selectedConditions.length >= MAX_MED_ITEMS) {
            setMedError(condErrorEl, `Maximum ${MAX_MED_ITEMS} conditions allowed.`);
            return;
          }
          selectedConditions.push(val);
        }
        renderMedicalHistoryUI();
        updatePreviewAndChecklist();
      });
    });

    const addCustomCondition = () => {
      if (form.classList.contains('is-readonly')) return;
      const raw = (condInputEl?.value || '').trim();
      if (!raw) {
        setMedError(condErrorEl, 'Enter a condition name before adding.');
        return;
      }
      if (raw.length < 2 || raw.length > 100) {
        setMedError(condErrorEl, 'Condition must be between 2 and 100 characters.');
        return;
      }
      if (selectedConditions.some((c) => c.toLowerCase() === raw.toLowerCase())) {
        setMedError(condErrorEl, `"${raw}" is already added.`);
        return;
      }
      if (selectedConditions.length >= MAX_MED_ITEMS) {
        setMedError(condErrorEl, `Maximum ${MAX_MED_ITEMS} conditions allowed.`);
        return;
      }
      selectedConditions.push(raw);
      if (condInputEl) condInputEl.value = '';
      setMedError(condErrorEl, '');
      renderMedicalHistoryUI();
      updatePreviewAndChecklist();
    };

    condAddBtn?.addEventListener('click', addCustomCondition);
    condInputEl?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addCustomCondition();
      }
    });

    allergySelectEl?.addEventListener('change', () => {
      const isOther = allergySelectEl.value === 'Other';
      if (allergyOtherWrap) allergyOtherWrap.hidden = !isOther;
      setMedError(allergyErrorEl, '');
      if (isOther) setTimeout(() => allergyOtherInputEl?.focus(), 20);
    });

    const addAllergyItem = () => {
      if (form.classList.contains('is-readonly') || noKnownAllergiesEl?.checked) return;
      const choice = allergySelectEl?.value || '';
      if (!choice) {
        setMedError(allergyErrorEl, 'Select an allergy from the list.');
        return;
      }
      let valueToAdd = choice;
      if (choice === 'Other') {
        valueToAdd = (allergyOtherInputEl?.value || '').trim();
        if (valueToAdd.length < 2 || valueToAdd.length > 100) {
          setMedError(allergyErrorEl, 'Specify the allergy using 2–100 characters.');
          allergyOtherInputEl?.focus();
          return;
        }
      }
      if (selectedAllergies.some((a) => a.toLowerCase() === valueToAdd.toLowerCase())) {
        setMedError(allergyErrorEl, `"${valueToAdd}" is already listed.`);
        return;
      }
      if (selectedAllergies.length >= MAX_MED_ITEMS) {
        setMedError(allergyErrorEl, `Maximum ${MAX_MED_ITEMS} allergies allowed.`);
        return;
      }
      selectedAllergies.push(valueToAdd);
      if (allergySelectEl) allergySelectEl.value = '';
      if (allergyOtherInputEl) allergyOtherInputEl.value = '';
      if (allergyOtherWrap) allergyOtherWrap.hidden = true;
      setMedError(allergyErrorEl, '');
      renderMedicalHistoryUI();
      updatePreviewAndChecklist();
    };

    allergyAddBtn?.addEventListener('click', addAllergyItem);
    allergyOtherInputEl?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addAllergyItem();
      }
    });

    noKnownAllergiesEl?.addEventListener('change', () => {
      setMedError(allergyErrorEl, '');
      if (noKnownAllergiesEl.checked) {
        selectedAllergies = [];
        if (allergySelectEl) allergySelectEl.value = '';
        if (allergyOtherInputEl) allergyOtherInputEl.value = '';
        if (allergyOtherWrap) allergyOtherWrap.hidden = true;
      }
      renderMedicalHistoryUI();
      updatePreviewAndChecklist();
    });
    const uploadPhotoLabel = document.getElementById('cpUploadPhotoLabel');
    const removePhotoBtn = document.getElementById('cpRemovePhotoBtn');
    const photoImgEl = document.getElementById('cpPhotoImg');
    const photoErrorEl = document.getElementById('cpPhotoError');
    const DEFAULT_AVATAR_SRC = 'assets/default-avatar.svg';

    let selectedAuthFile = null;
    let existingAuthDocName = '';
    let selectedInsCardFile = null;
    let existingInsCardName = '';
    let selectedAvatarDataUrl = '';
    let activeCpMode = 'create';
    let activeCpProfileId = null;
    const AVATAR_EXT_RE = /\.(png|jpe?g|webp)$/i;
    const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

    // Populate US states & territories
    if (stateEl) {
      stateEl.innerHTML =
        '<option value="">Select state or territory</option>' +
        US_STATES_AND_TERRITORIES.map(([code, name]) => `<option value="${code}">${name} (${code})</option>`).join('');
    }

    // Helpers for inline field errors inside .t2-cp-field
    const setCpError = (el, msg) => {
      if (!el) return;
      const errId = `${el.id}-cp-err`;
      let errEl = document.getElementById(errId);
      const container = el.closest('.t2-cp-field') || el.parentElement;
      if (!errEl && msg && container) {
        errEl = document.createElement('span');
        errEl.id = errId;
        errEl.className = 'field-error';
        errEl.setAttribute('role', 'alert');
        container.appendChild(errEl);
      }
      if (msg) {
        el.classList.add('is-invalid');
        if (el === authDocEl) uploadBoxEl?.classList.add('is-invalid');
        if (el === insCardFileEl) insUploadBoxEl?.classList.add('is-invalid');
        el.setAttribute('aria-invalid', 'true');
        el.setAttribute('aria-describedby', errId);
        if (errEl) {
          errEl.textContent = msg;
          errEl.hidden = false;
        }
      } else {
        el.classList.remove('is-invalid');
        if (el === authDocEl) uploadBoxEl?.classList.remove('is-invalid');
        if (el === insCardFileEl) insUploadBoxEl?.classList.remove('is-invalid');
        el.removeAttribute('aria-invalid');
        if (el.getAttribute('aria-describedby') === errId) el.removeAttribute('aria-describedby');
        if (errEl) {
          errEl.textContent = '';
          errEl.hidden = true;
        }
      }
    };

    const setConsentError = (msg) => {
      let errEl = document.getElementById('cpConsent-cp-err');
      if (!errEl && msg && accessPanelEl) {
        errEl = document.createElement('span');
        errEl.id = 'cpConsent-cp-err';
        errEl.className = 't2-cp-consent-error';
        errEl.setAttribute('role', 'alert');
        consentRowEl?.insertAdjacentElement('afterend', errEl);
      }
      consentRowEl?.classList.toggle('is-invalid', Boolean(msg));
      if (msg) {
        consentEl?.setAttribute('aria-invalid', 'true');
        if (errEl) {
          errEl.textContent = msg;
          errEl.hidden = false;
        }
      } else {
        consentEl?.removeAttribute('aria-invalid');
        if (errEl) {
          errEl.textContent = '';
          errEl.hidden = true;
        }
      }
    };

    // Individual field validators
    const validateFirstName = () => {
      const v = (firstEl?.value || '').trim();
      if (!v) return 'First Name is required.';
      if (v.length > 50) return 'First Name must be 50 characters or fewer.';
      if (!NAME_RE.test(v)) return 'Use letters, spaces, hyphens, or apostrophes only.';
      return '';
    };
    const validateMiddleName = () => {
      const v = (middleEl?.value || '').trim();
      if (v.length > 50) return 'Middle Name must be 50 characters or fewer.';
      return '';
    };
    const validateLastName = () => {
      const v = (lastEl?.value || '').trim();
      if (!v) return 'Last Name is required.';
      if (v.length > 50) return 'Last Name must be 50 characters or fewer.';
      if (!NAME_RE.test(v)) return 'Use letters, spaces, hyphens, or apostrophes only.';
      return '';
    };
    const validateDob = () => {
      const v = (dobEl?.value || '').trim();
      if (!v) return 'Date of Birth is required.';
      const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v);
      if (!m) return 'Enter Date of Birth in MM/DD/YYYY format.';
      const month = Number(m[1]);
      const day = Number(m[2]);
      const year = Number(m[3]);
      if (month < 1 || month > 12 || year < 1900) return 'Enter a valid calendar date (MM/DD/YYYY).';
      const dt = new Date(year, month - 1, day);
      if (dt.getFullYear() !== year || dt.getMonth() !== month - 1 || dt.getDate() !== day) {
        return 'Enter a valid calendar date (MM/DD/YYYY).';
      }
      const today = new Date();
      today.setHours(23, 59, 59, 999);
      if (dt > today) return 'Date of Birth cannot be in the future.';
      return '';
    };
    const validateSex = () => (!sexEl?.value ? 'Select Sex Assigned at Birth.' : '');
    const validateRel = () => (!relEl?.value ? 'Select Relationship to Patient.' : '');
    const validateMobile = () => {
      const raw = (mobileEl?.value || '').trim();
      const digits = raw.replace(/\D/g, '');
      const needed = Boolean(emergencyEl?.checked || portalAccessEl?.checked);
      if (!raw) return needed ? 'Mobile Number is required for Emergency Contact or Portal Access.' : '';
      if (digits.length !== 10) return 'Enter a valid 10-digit US mobile number.';
      return '';
    };
    const validateEmail = () => {
      const v = (emailEl?.value || '').trim();
      const needed = Boolean(portalAccessEl?.checked);
      if (!v) return needed ? 'Email is required when Portal Access is enabled.' : '';
      if (!EMAIL_RE.test(v)) return 'Enter a valid email address (for example, name@example.com).';
      return '';
    };
    const validateAddr1 = () => {
      const v = (addr1El?.value || '').trim();
      if (!v) return 'Address Line 1 is required.';
      if (v.length > 100) return 'Address Line 1 must be 100 characters or fewer.';
      return '';
    };
    const validateCity = () => {
      const v = (cityEl?.value || '').trim();
      if (!v) return 'City is required.';
      if (v.length > 50) return 'City must be 50 characters or fewer.';
      return '';
    };
    const validateState = () => (!stateEl?.value ? 'Select a US state or territory.' : '');
    const validateZip = () => {
      const v = (zipEl?.value || '').trim();
      if (!v) return 'ZIP Code is required.';
      if (!ZIP_RE.test(v)) return 'Enter a 5-digit ZIP code or ZIP+4 (12345 or 12345-6789).';
      return '';
    };
    const validateSsn = () => {
      const v = (ssnEl?.value || '').trim();
      if (!v) return '';
      if (!/^\d{4}$/.test(v)) return 'SSN (last 4) must be exactly 4 digits.';
      return '';
    };
    const validateAccessLevel = () => {
      if (!portalAccessEl?.checked) return '';
      return !accessLevelEl?.value ? 'Select an Access Level.' : '';
    };
    const validateAuthDoc = () => {
      if (selectedAuthFile) {
        if (!AUTH_DOC_EXT_RE.test(selectedAuthFile.name)) {
          return 'Authorization Document must be a PDF, JPG, or PNG file.';
        }
        if (selectedAuthFile.size > MAX_FILE_BYTES) {
          return 'Authorization Document must be 10 MB or smaller.';
        }
        return '';
      }
      const activeProf = activeCpProfileId ? profilesData.find((x) => x.id === activeCpProfileId) : null;
      if (portalAccessEl?.checked && !existingAuthDocName && !activeProf?.isPrimary) {
        return 'Upload an Authorization Document (PDF, JPG, or PNG, max 10 MB).';
      }
      return '';
    };
    const validateInsProvider = () => {
      const prov = (insProviderEl?.value || '').trim();
      const mem = (insMemberIdEl?.value || '').trim();
      if (prov.length > 80) return 'Insurance Provider must be 80 characters or fewer.';
      if (!prov && mem) return 'Enter Insurance Provider when Member ID is filled.';
      return '';
    };
    const validateInsMemberId = () => {
      const prov = (insProviderEl?.value || '').trim();
      const mem = (insMemberIdEl?.value || '').trim();
      if (mem.length > 30) return 'Member / Policy ID must be 30 characters or fewer.';
      if (prov && !mem) return 'Member / Policy ID is required when Insurance Provider is entered.';
      return '';
    };
    const validateInsEffectiveDate = () => {
      const v = (insEffectiveDateEl?.value || '').trim();
      if (!v) return '';
      const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v);
      if (!m) return 'Enter Effective Date in MM/DD/YYYY format.';
      const month = Number(m[1]);
      const day = Number(m[2]);
      const year = Number(m[3]);
      if (month < 1 || month > 12 || year < 1900) return 'Enter a valid calendar date (MM/DD/YYYY).';
      const dt = new Date(year, month - 1, day);
      if (dt.getFullYear() !== year || dt.getMonth() !== month - 1 || dt.getDate() !== day) {
        return 'Enter a valid calendar date (MM/DD/YYYY).';
      }
      return '';
    };
    const validateInsCardFile = () => {
      if (!selectedInsCardFile) return '';
      if (!AUTH_DOC_EXT_RE.test(selectedInsCardFile.name)) {
        return 'Insurance Card must be a PDF, JPG, or PNG file.';
      }
      if (selectedInsCardFile.size > MAX_FILE_BYTES) {
        return 'Insurance Card must be 10 MB or smaller.';
      }
      return '';
    };
    const validateConsent = () => {
      if (!portalAccessEl?.checked) return '';
      return consentEl?.checked ? '' : 'Consent must be checked when Grant Portal Access is enabled.';
    };

    // Update conditional indicators + readiness checklist + live completion %
    const updatePreviewAndChecklist = () => {
      const portalOn = Boolean(portalAccessEl?.checked);
      // Conditional asterisks
      if (mobileReqTag) mobileReqTag.hidden = !(emergencyEl?.checked || portalOn);
      if (emailReqTag) emailReqTag.hidden = !portalOn;
      portalAccessEl?.setAttribute('aria-checked', String(portalOn));

      // Per-field check counts
      const idChecks = [
        !validateFirstName(),
        !validateLastName(),
        !validateDob(),
        !validateSex(),
        !validateRel(),
      ];
      const idCount = idChecks.filter(Boolean).length;
      const identityOk = idCount === 5 && !validateMiddleName() && !validateSsn();

      const addrChecks = [
        !validateAddr1(),
        !validateCity(),
        !validateState(),
        !validateZip(),
      ];
      const addrCount = addrChecks.filter(Boolean).length;
      const addressOk = addrCount === 4;

      const mobileFilledValid = Boolean((mobileEl?.value || '').trim()) && !validateMobile();
      const emailFilledValid = Boolean((emailEl?.value || '').trim()) && !validateEmail();
      const contactCount = (mobileFilledValid ? 1 : 0) + (emailFilledValid ? 1 : 0);
      const contactRequiredOk = !validateMobile() && !validateEmail();
      const contactOk = contactCount === 2;

      const insProvFilled = Boolean((insProviderEl?.value || '').trim());
      const insMemFilled = Boolean((insMemberIdEl?.value || '').trim());
      const insActive = insProvFilled || insMemFilled;
      if (insProvReqTag) insProvReqTag.hidden = !insMemFilled;
      if (insMemReqTag) insMemReqTag.hidden = !insProvFilled;

      const insValidPair = insProvFilled && insMemFilled && !validateInsProvider() && !validateInsMemberId();
      const insOk = !validateInsProvider() && !validateInsMemberId() && !validateInsEffectiveDate() && !validateInsCardFile();
      const insCount = (insProvFilled && !validateInsProvider() ? 1 : 0) + (insMemFilled && !validateInsMemberId() ? 1 : 0);

      const accessChecks = portalOn
        ? [!validateAccessLevel(), !validateAuthDoc(), !validateConsent()]
        : [];
      const accessCount = accessChecks.filter(Boolean).length;
      const accessOk = !portalOn || accessCount === 3;

      const filledChecks = idCount + addrCount + contactCount + (insActive ? insCount : 0) + accessCount;
      const totalChecks = 5 + 4 + 2 + (insActive ? 2 : 0) + (portalOn ? 3 : 0);
      const pct = Math.round((filledChecks / totalChecks) * 100);

      const pctNumEl = document.getElementById('cpPctNum');
      const pctSubEl = document.getElementById('cpPctSub');
      const progBarEl = document.getElementById('cpProgressBar');
      const progFillEl = document.getElementById('cpProgressFill');
      const readyBadgeEl = document.getElementById('cpReadyBadge');

      if (pctNumEl) pctNumEl.textContent = `${pct}%`;
      if (pctSubEl) pctSubEl.textContent = `${filledChecks} of ${totalChecks} completed`;
      if (progBarEl) progBarEl.setAttribute('aria-valuenow', String(pct));
      if (progFillEl) progFillEl.style.width = `${pct}%`;

      const setTxt = (id, v) => {
        const el = document.getElementById(id);
        if (el) el.textContent = v;
      };
      setTxt('cpChkIdentityCount', `${idCount}/5`);
      setTxt('cpChkAddressCount', `${addrCount}/4`);
      setTxt('cpChkContactCount', `${contactCount}/2`);
      setTxt('cpChkInsuranceCount', insActive ? `${insCount}/2` : 'Optional');
      setTxt('cpChkAccessCount', portalOn ? `${accessCount}/3` : 'Off');

      const nkda = Boolean(noKnownAllergiesEl?.checked);
      const medTotal = selectedConditions.length + selectedAllergies.length;
      const medicalRecorded = medTotal > 0 || nkda;
      setTxt(
        'cpChkMedicalCount',
        medicalRecorded ? (medTotal > 0 ? `${medTotal} added` : 'NKDA') : 'Optional'
      );

      const markChk = (key, ok) => {
        document.querySelector(`#cpChecklist li[data-chk="${key}"]`)?.classList.toggle('is-ok', ok);
      };
      markChk('identity', identityOk);
      markChk('address', addressOk);
      markChk('contact', contactOk);
      markChk('insurance', insActive && insValidPair && insOk);
      markChk('access', portalOn ? accessOk : false);
      markChk('medical', medicalRecorded);

      const markTabDone = (tabKey, ok) => {
        cpTabBtns.find((btn) => btn.dataset.cpTab === tabKey)?.classList.toggle('is-complete', ok);
      };
      markTabDone('identity', identityOk);
      markTabDone('contact', addressOk && contactOk);
      markTabDone('insurance', insActive && insValidPair && insOk);
      markTabDone('access', portalOn && accessOk);
      markTabDone('medical', medicalRecorded);

      const allRequiredOk = identityOk && addressOk && contactRequiredOk && insOk && accessOk;
      if (readyBadgeEl) {
        readyBadgeEl.classList.toggle('is-ready', allRequiredOk);
        readyBadgeEl.textContent = allRequiredOk
          ? '✓ Ready to save profile'
          : `Complete required fields (${pct}% filled)`;
      }

      if (formStatusEl && !formStatusEl.hidden && allRequiredOk) {
        formStatusEl.textContent = '';
        formStatusEl.hidden = true;
      }
    };

    // Input masks & toggles
    const maskMmDdYyyy = (inputEl) => {
      inputEl?.addEventListener('input', () => {
        const digits = inputEl.value.replace(/\D/g, '').slice(0, 8);
        let formatted = digits;
        if (digits.length > 4) formatted = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
        else if (digits.length > 2) formatted = `${digits.slice(0, 2)}/${digits.slice(2)}`;
        inputEl.value = formatted;
      });
    };
    maskMmDdYyyy(dobEl);
    maskMmDdYyyy(insEffectiveDateEl);

    mobileEl?.addEventListener('input', () => {
      const digits = mobileEl.value.replace(/\D/g, '').slice(0, 10);
      if (digits.length > 6) mobileEl.value = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
      else if (digits.length > 3) mobileEl.value = `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
      else mobileEl.value = digits;
    });

    ssnEl?.addEventListener('input', () => {
      ssnEl.value = ssnEl.value.replace(/\D/g, '').slice(0, 4);
    });

    ssnToggleBtn?.addEventListener('click', () => {
      if (!ssnEl) return;
      const showing = ssnEl.type === 'text';
      ssnEl.type = showing ? 'password' : 'text';
      ssnToggleBtn.textContent = showing ? 'Show' : 'Hide';
      ssnToggleBtn.setAttribute('aria-pressed', String(!showing));
    });

    sameAddrEl?.addEventListener('change', () => {
      if (sameAddrEl.checked) {
        if (addr1El) addr1El.value = PATIENT_ADDRESS.address1;
        if (addr2El) addr2El.value = PATIENT_ADDRESS.address2;
        if (cityEl) cityEl.value = PATIENT_ADDRESS.city;
        if (stateEl) stateEl.value = PATIENT_ADDRESS.state;
        if (zipEl) zipEl.value = PATIENT_ADDRESS.zip;
        setCpError(addr1El, '');
        setCpError(cityEl, '');
        setCpError(stateEl, '');
        setCpError(zipEl, '');
      }
      updatePreviewAndChecklist();
    });

    portalAccessEl?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        portalAccessEl.checked = !portalAccessEl.checked;
        portalAccessEl.dispatchEvent(new Event('change'));
      }
    });

    portalAccessEl?.addEventListener('change', () => {
      const on = Boolean(portalAccessEl.checked);
      if (accessPanelEl) accessPanelEl.hidden = !on;
      if (!on) {
        setCpError(accessLevelEl, '');
        setCpError(authDocEl, '');
        setConsentError('');
        if (!emergencyEl?.checked) setCpError(mobileEl, '');
        setCpError(emailEl, '');
      }
      updatePreviewAndChecklist();
    });

    emergencyEl?.addEventListener('change', () => {
      if (!emergencyEl.checked && !portalAccessEl?.checked) setCpError(mobileEl, '');
      updatePreviewAndChecklist();
    });

    authDocBtn?.addEventListener('click', () => authDocEl?.click());
    authDocEl?.addEventListener('change', () => {
      const file = authDocEl.files?.[0] || null;
      selectedAuthFile = file;
      const err = file ? validateAuthDoc() : '';
      if (err) {
        selectedAuthFile = null;
        authDocEl.value = '';
        if (authDocLabel) {
          authDocLabel.textContent = 'No file selected · PDF, JPG, PNG (max 10 MB)';
          authDocLabel.classList.remove('has-file');
        }
        if (authDocClear) authDocClear.hidden = true;
        setCpError(authDocEl, err);
      } else if (file) {
        if (authDocLabel) {
          authDocLabel.textContent = `${file.name} (${formatFileSize(file.size)})`;
          authDocLabel.classList.add('has-file');
        }
        if (authDocClear) authDocClear.hidden = false;
        setCpError(authDocEl, '');
      }
      updatePreviewAndChecklist();
    });

    authDocClear?.addEventListener('click', () => {
      selectedAuthFile = null;
      existingAuthDocName = '';
      if (authDocEl) authDocEl.value = '';
      if (authDocLabel) {
        authDocLabel.textContent = 'No file selected · PDF, JPG, PNG (max 10 MB)';
        authDocLabel.classList.remove('has-file');
      }
      if (authDocClear) authDocClear.hidden = true;
      setCpError(authDocEl, portalAccessEl?.checked ? validateAuthDoc() : '');
      updatePreviewAndChecklist();
    });

    insCardBtn?.addEventListener('click', () => insCardFileEl?.click());
    insCardFileEl?.addEventListener('change', () => {
      const file = insCardFileEl.files?.[0] || null;
      selectedInsCardFile = file;
      const err = file ? validateInsCardFile() : '';
      if (err) {
        selectedInsCardFile = null;
        insCardFileEl.value = '';
        if (insCardLabel) {
          insCardLabel.textContent = 'No file selected · PDF, JPG, PNG (max 10 MB)';
          insCardLabel.classList.remove('has-file');
        }
        if (insCardClear) insCardClear.hidden = true;
        setCpError(insCardFileEl, err);
      } else if (file) {
        existingInsCardName = file.name;
        if (insCardLabel) {
          insCardLabel.textContent = `${file.name} (${formatFileSize(file.size)})`;
          insCardLabel.classList.add('has-file');
        }
        if (insCardClear) insCardClear.hidden = false;
        setCpError(insCardFileEl, '');
      }
      updatePreviewAndChecklist();
    });

    insCardClear?.addEventListener('click', () => {
      selectedInsCardFile = null;
      existingInsCardName = '';
      if (insCardFileEl) insCardFileEl.value = '';
      if (insCardLabel) {
        insCardLabel.textContent = 'No file selected · PDF, JPG, PNG (max 10 MB)';
        insCardLabel.classList.remove('has-file');
      }
      if (insCardClear) insCardClear.hidden = true;
      setCpError(insCardFileEl, '');
      updatePreviewAndChecklist();
    });

    // Live error clearing + preview updates
    const fieldBindings = [
      [firstEl, validateFirstName],
      [middleEl, validateMiddleName],
      [lastEl, validateLastName],
      [dobEl, validateDob],
      [sexEl, validateSex],
      [relEl, validateRel],
      [mobileEl, validateMobile],
      [emailEl, validateEmail],
      [addr1El, validateAddr1],
      [cityEl, validateCity],
      [stateEl, validateState],
      [zipEl, validateZip],
      [ssnEl, validateSsn],
      [insProviderEl, validateInsProvider],
      [insMemberIdEl, validateInsMemberId],
      [insEffectiveDateEl, validateInsEffectiveDate],
      [accessLevelEl, validateAccessLevel],
    ];
    fieldBindings.forEach(([el, fn]) => {
      if (!el) return;
      const evt = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evt, () => {
        if (el.classList.contains('is-invalid')) setCpError(el, fn());
        updatePreviewAndChecklist();
      });
    });
    [suffixEl, langEl, addr2El, insGroupNumEl, insPlanTypeEl, insSubscriberRelEl].forEach((el) => {
      el?.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', updatePreviewAndChecklist);
    });
    consentEl?.addEventListener('change', () => {
      if (consentRowEl?.classList.contains('is-invalid')) setConsentError(validateConsent());
      updatePreviewAndChecklist();
    });

    const syncPhotoControlsUI = () => {
      const hasPhoto = Boolean(selectedAvatarDataUrl);
      if (uploadPhotoLabel) uploadPhotoLabel.textContent = hasPhoto ? 'Change image' : 'Upload image';
      if (removePhotoBtn) removePhotoBtn.hidden = !hasPhoto;
    };

    const persistAvatarInViewMode = (msg) => {
      if (activeCpMode === 'view' && activeCpProfileId) {
        profilesData = profilesData.map((item) =>
          item.id === activeCpProfileId ? { ...item, avatarUrl: selectedAvatarDataUrl } : item
        );
        renderProfiles();
        showToast(msg);
      }
    };

    const clearAvatarPhoto = () => {
      const hadPhoto = Boolean(selectedAvatarDataUrl);
      selectedAvatarDataUrl = '';
      if (avatarFileEl) avatarFileEl.value = '';
      if (photoImgEl) {
        photoImgEl.src = DEFAULT_AVATAR_SRC;
        photoImgEl.alt = 'Default profile avatar';
      }
      syncPhotoControlsUI();
      if (photoErrorEl) {
        photoErrorEl.textContent = '';
        photoErrorEl.hidden = true;
      }
      if (hadPhoto) persistAvatarInViewMode('Removed profile image.');
      updatePreviewAndChecklist();
    };

    const triggerAvatarPicker = () => avatarFileEl?.click();
    photoTileBtn?.addEventListener('click', triggerAvatarPicker);
    uploadPhotoBtn?.addEventListener('click', triggerAvatarPicker);
    removePhotoBtn?.addEventListener('click', clearAvatarPhoto);

    avatarFileEl?.addEventListener('change', () => {
      const file = avatarFileEl.files?.[0];
      if (!file) return;
      if (photoErrorEl) {
        photoErrorEl.textContent = '';
        photoErrorEl.hidden = true;
      }
      if (!AVATAR_EXT_RE.test(file.name)) {
        avatarFileEl.value = '';
        if (photoErrorEl) {
          photoErrorEl.textContent = 'Upload a JPG, PNG, or WEBP image.';
          photoErrorEl.hidden = false;
        }
        return;
      }
      if (file.size > MAX_AVATAR_BYTES) {
        avatarFileEl.value = '';
        if (photoErrorEl) {
          photoErrorEl.textContent = 'Profile image must be 5 MB or smaller.';
          photoErrorEl.hidden = false;
        }
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        selectedAvatarDataUrl = typeof reader.result === 'string' ? reader.result : '';
        if (photoImgEl && selectedAvatarDataUrl) {
          photoImgEl.src = selectedAvatarDataUrl;
          photoImgEl.alt = 'Uploaded profile photo';
        }
        syncPhotoControlsUI();
        persistAvatarInViewMode('Updated profile image.');
        updatePreviewAndChecklist();
      };
      reader.readAsDataURL(file);
    });

    const setCpFormReadOnly = (readOnly) => {
      form.classList.toggle('is-readonly', readOnly);
      form.querySelectorAll('input, select, textarea').forEach((el) => {
        if (el === avatarFileEl) {
          el.disabled = false;
          return;
        }
        el.disabled = readOnly;
      });
      [authDocBtn, authDocClear, insCardBtn, insCardClear, ssnToggleBtn, condAddBtn, allergyAddBtn].forEach((btn) => {
        if (btn) btn.disabled = readOnly;
      });
      [photoTileBtn, uploadPhotoBtn, removePhotoBtn].forEach((btn) => {
        if (btn) btn.disabled = false;
      });
      renderMedicalHistoryUI();
    };

    const resetCreateProfileForm = () => {
      form.reset();
      selectedAuthFile = null;
      existingAuthDocName = '';
      selectedInsCardFile = null;
      existingInsCardName = '';
      activeCpMode = 'create';
      activeCpProfileId = null;
      setCpFormReadOnly(false);
      clearAvatarPhoto();
      if (accessPanelEl) accessPanelEl.hidden = true;
      if (authDocLabel) {
        authDocLabel.textContent = 'No file selected · PDF, JPG, PNG (max 10 MB)';
        authDocLabel.classList.remove('has-file');
      }
      if (authDocClear) authDocClear.hidden = true;
      if (insCardLabel) {
        insCardLabel.textContent = 'No file selected · PDF, JPG, PNG (max 10 MB)';
        insCardLabel.classList.remove('has-file');
      }
      if (insCardClear) insCardClear.hidden = true;
      if (formStatusEl) {
        formStatusEl.textContent = '';
        formStatusEl.hidden = true;
      }
      fieldBindings.forEach(([el]) => setCpError(el, ''));
      setCpError(authDocEl, '');
      setCpError(insCardFileEl, '');
      setConsentError('');
      selectedConditions = [];
      selectedAllergies = [];
      if (noKnownAllergiesEl) noKnownAllergiesEl.checked = false;
      if (allergyOtherWrap) allergyOtherWrap.hidden = true;
      setMedError(condErrorEl, '');
      setMedError(allergyErrorEl, '');
      renderMedicalHistoryUI();
      if (ssnEl) ssnEl.type = 'password';
      if (ssnToggleBtn) {
        ssnToggleBtn.textContent = 'Show';
        ssnToggleBtn.setAttribute('aria-pressed', 'false');
      }
      const cpSecIdentitySub = document.getElementById('cpSecIdentitySub');
      if (cpBreadcrumbCurrent) cpBreadcrumbCurrent.textContent = 'Create Profile';
      if (cpPageTitle) cpPageTitle.textContent = 'Create Profile';
      if (cpPageSub) cpPageSub.textContent = 'Add a family member, caregiver, or emergency contact with verified demographics, US address, and portal access permissions.';
      if (cpSecIdentitySub) cpSecIdentitySub.textContent = 'Upload a profile image (JPG, PNG, or WEBP, max 5 MB) and enter legal name, birth date, and relationship.';
      if (cpResetBtn) cpResetBtn.hidden = false;
      if (cpCancelBtn) cpCancelBtn.textContent = 'Cancel';
      if (cpSwitchToEditBtn) cpSwitchToEditBtn.hidden = true;
      if (cpSubmitBtn) {
        cpSubmitBtn.hidden = false;
        cpSubmitBtn.textContent = 'Save Profile';
      }
      setCpTab('identity');
      updatePreviewAndChecklist();
    };

    const populateCreateProfileFromData = (p) => {
      const rawName = (p.name || '').replace(/^Test\s+/i, '').trim();
      const nameParts = rawName.split(/\s+/).filter(Boolean);
      const inferredFirst = p.firstName || nameParts[0] || '';
      const inferredLast = p.lastName || (nameParts.length > 1 ? nameParts[nameParts.length - 1] : '');
      const inferredMid = p.middleName || (nameParts.length > 2 ? nameParts.slice(1, -1).join(' ') : '');

      if (firstEl) firstEl.value = inferredFirst;
      if (middleEl) middleEl.value = inferredMid;
      if (lastEl) lastEl.value = inferredLast;
      if (suffixEl) suffixEl.value = p.suffix || '';
      if (dobEl) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(p.dob || '')) {
          const [yy, mm, dd] = p.dob.split('-');
          dobEl.value = `${mm}/${dd}/${yy}`;
        } else {
          dobEl.value = p.dob || '';
        }
      }
      if (sexEl) sexEl.value = ['Female', 'Male', 'Unknown'].includes(p.gender) ? p.gender : '';
      if (relEl) relEl.value = p.relation || (p.isPrimary ? 'Self' : 'Other');
      if (ssnEl) ssnEl.value = p.ssnLast4 || '';
      if (langEl) langEl.value = p.language || 'English';
      if (mobileEl) mobileEl.value = p.phone || '';
      if (emailEl) emailEl.value = p.email || '';
      if (sameAddrEl) sameAddrEl.checked = Boolean(p.sameAddress);
      if (addr1El) addr1El.value = p.address1 || '';
      if (addr2El) addr2El.value = p.address2 || '';
      if (cityEl) cityEl.value = p.city || '';
      if (stateEl) stateEl.value = p.state || '';
      if (zipEl) zipEl.value = p.zip || '';
      if (insProviderEl) insProviderEl.value = p.insProvider || '';
      if (insMemberIdEl) insMemberIdEl.value = p.insMemberId || '';
      if (insGroupNumEl) insGroupNumEl.value = p.insGroupNum || '';
      if (insPlanTypeEl) insPlanTypeEl.value = p.insPlanType || '';
      if (insSubscriberRelEl) insSubscriberRelEl.value = p.insSubscriberRel || '';
      if (insEffectiveDateEl) insEffectiveDateEl.value = p.insEffectiveDate || '';

      existingInsCardName = p.insCardName || '';
      selectedInsCardFile = null;
      if (insCardLabel) {
        if (existingInsCardName) {
          insCardLabel.textContent = existingInsCardName;
          insCardLabel.classList.add('has-file');
        } else {
          insCardLabel.textContent = 'No file selected · PDF, JPG, PNG (max 10 MB)';
          insCardLabel.classList.remove('has-file');
        }
      }
      if (insCardClear) insCardClear.hidden = !existingInsCardName;

      if (emergencyEl) emergencyEl.checked = Boolean(p.emergencyContact);
      if (portalAccessEl) portalAccessEl.checked = Boolean(p.portalAccess);
      if (accessPanelEl) accessPanelEl.hidden = !p.portalAccess;
      if (accessLevelEl) accessLevelEl.value = p.accessLevel || '';
      if (consentEl) consentEl.checked = Boolean(p.consent || (p.portalAccess && p.isPrimary));

      existingAuthDocName = p.authDocName || '';
      selectedAuthFile = null;
      if (authDocLabel) {
        if (existingAuthDocName) {
          authDocLabel.textContent = existingAuthDocName;
          authDocLabel.classList.add('has-file');
        } else {
          authDocLabel.textContent = 'No file selected · PDF, JPG, PNG (max 10 MB)';
          authDocLabel.classList.remove('has-file');
        }
      }
      if (authDocClear) authDocClear.hidden = !existingAuthDocName;

      selectedAvatarDataUrl = p.avatarUrl || '';
      if (photoImgEl) {
        photoImgEl.src = selectedAvatarDataUrl || DEFAULT_AVATAR_SRC;
        photoImgEl.alt = selectedAvatarDataUrl ? `${p.name} profile photo` : 'Default profile avatar';
      }
      syncPhotoControlsUI();

      selectedConditions = Array.isArray(p.conditions) ? [...p.conditions] : [];
      selectedAllergies = Array.isArray(p.allergies) ? [...p.allergies] : [];
      if (noKnownAllergiesEl) noKnownAllergiesEl.checked = Boolean(p.noKnownAllergies);
      if (allergyOtherWrap) allergyOtherWrap.hidden = true;
      setMedError(condErrorEl, '');
      setMedError(allergyErrorEl, '');
      renderMedicalHistoryUI();
    };

    openT2ProfileScreen = (profile = null, mode = 'create') => {
      resetCreateProfileForm();
      if (profile && (mode === 'view' || mode === 'edit')) {
        activeCpMode = mode;
        activeCpProfileId = profile.id;
        populateCreateProfileFromData(profile);

        const isView = mode === 'view';
        setCpFormReadOnly(isView);
        if (cpBreadcrumbCurrent) cpBreadcrumbCurrent.textContent = isView ? 'View Profile' : 'Edit Profile';
        if (cpPageTitle) cpPageTitle.textContent = isView ? 'View Profile' : 'Edit Profile';
        if (cpPageSub) {
          cpPageSub.textContent = isView
            ? 'Review saved demographics, residential address, emergency status, and portal access settings.'
            : 'Update demographics, residential address, or portal access settings and save changes.';
        }
        const cpSecIdentitySub = document.getElementById('cpSecIdentitySub');
        if (cpSecIdentitySub) {
          cpSecIdentitySub.textContent = isView
            ? 'Profile photo, legal name, date of birth, relationship, and language preferences.'
            : 'Upload a profile image (JPG, PNG, or WEBP, max 5 MB) and enter legal name, birth date, and relationship.';
        }
        if (cpResetBtn) cpResetBtn.hidden = isView;
        if (cpCancelBtn) cpCancelBtn.textContent = isView ? 'Back to Profiles' : 'Cancel';
        if (cpSwitchToEditBtn) cpSwitchToEditBtn.hidden = !isView;
        if (cpSubmitBtn) {
          cpSubmitBtn.hidden = isView;
          cpSubmitBtn.textContent = 'Save Profile';
        }
        updatePreviewAndChecklist();
      }
      switchView('t2-create-profile');
      document.getElementById('dashMainContent')?.scrollTo({ top: 0, behavior: 'auto' });
    };

    cpSwitchToEditBtn?.addEventListener('click', () => {
      const p = profilesData.find((x) => x.id === activeCpProfileId);
      if (!p) return;
      activeCpMode = 'edit';
      setCpFormReadOnly(false);
      if (cpBreadcrumbCurrent) cpBreadcrumbCurrent.textContent = 'Edit Profile';
      if (cpPageTitle) cpPageTitle.textContent = 'Edit Profile';
      if (cpPageSub) cpPageSub.textContent = 'Update demographics, residential address, or portal access settings and save profile.';
      const cpSecIdentitySub = document.getElementById('cpSecIdentitySub');
      if (cpSecIdentitySub) {
        cpSecIdentitySub.textContent = 'Upload a profile image (JPG, PNG, or WEBP, max 5 MB) and enter legal name, birth date, and relationship.';
      }
      if (cpResetBtn) cpResetBtn.hidden = false;
      if (cpCancelBtn) cpCancelBtn.textContent = 'Cancel';
      if (cpSwitchToEditBtn) cpSwitchToEditBtn.hidden = true;
      if (cpSubmitBtn) {
        cpSubmitBtn.hidden = false;
        cpSubmitBtn.textContent = 'Save Profile';
      }
      setCpTab('identity');
      updatePreviewAndChecklist();
      renderMedicalHistoryUI();
      firstEl?.focus({ preventScroll: true });
      showToast('Editing unlocked — click Save Profile when done.');
    });

    document.getElementById('cpResetBtn')?.addEventListener('click', () => {
      if (activeCpMode === 'edit' && activeCpProfileId) {
        const p = profilesData.find((x) => x.id === activeCpProfileId);
        if (p) {
          openT2ProfileScreen(p, 'edit');
          return;
        }
      }
      resetCreateProfileForm();
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (formStatusEl) {
        formStatusEl.textContent = '';
        formStatusEl.hidden = true;
      }

      let firstInvalid = null;
      fieldBindings.forEach(([el, fn]) => {
        const msg = fn();
        setCpError(el, msg);
        if (msg && !firstInvalid) firstInvalid = el;
      });

      const docMsg = validateAuthDoc();
      setCpError(authDocEl, docMsg);
      if (docMsg && !firstInvalid) firstInvalid = authDocBtn || authDocEl;

      const insCardMsg = validateInsCardFile();
      setCpError(insCardFileEl, insCardMsg);
      if (insCardMsg && !firstInvalid) firstInvalid = insCardBtn || insCardFileEl;

      const consentMsg = validateConsent();
      setConsentError(consentMsg);
      if (consentMsg && !firstInvalid) firstInvalid = consentEl;

      if (firstInvalid) {
        const invalidPanel = firstInvalid.closest('[data-cp-panel]')?.dataset.cpPanel;
        if (invalidPanel && invalidPanel !== activeCpTab) setCpTab(invalidPanel);
        if (formStatusEl) {
          formStatusEl.textContent = 'Please fix the highlighted fields before saving the profile.';
          formStatusEl.hidden = false;
        }
        firstInvalid.focus();
        return;
      }

      const prevName = (firstEl?.value || '').trim();
      const prevMid = (middleEl?.value || '').trim();
      const prevLast = (lastEl?.value || '').trim();
      const prevSuf = suffixEl?.value || '';
      const fullName = [prevName, prevMid, prevLast, prevSuf].filter(Boolean).join(' ');

      const formattedAddr = [
        (addr1El?.value || '').trim(),
        (addr2El?.value || '').trim(),
        `${(cityEl?.value || '').trim()}, ${stateEl?.value || ''} ${(zipEl?.value || '').trim()}`.trim(),
      ].filter(Boolean).join(', ');

      const payload = {
        name: fullName,
        firstName: prevName,
        middleName: prevMid,
        lastName: prevLast,
        suffix: prevSuf,
        relation: relEl?.value || 'Family member',
        email: (emailEl?.value || '').trim(),
        phone: (mobileEl?.value || '').trim(),
        dob: (dobEl?.value || '').trim(),
        gender: sexEl?.value || '',
        sameAddress: Boolean(sameAddrEl?.checked),
        address1: (addr1El?.value || '').trim(),
        address2: (addr2El?.value || '').trim(),
        city: (cityEl?.value || '').trim(),
        state: stateEl?.value || '',
        zip: (zipEl?.value || '').trim(),
        address: formattedAddr,
        language: langEl?.value || '',
        emergencyContact: Boolean(emergencyEl?.checked),
        portalAccess: Boolean(portalAccessEl?.checked),
        accessLevel: portalAccessEl?.checked ? (accessLevelEl?.value || '') : '',
        authDocName: selectedAuthFile?.name || existingAuthDocName || '',
        insProvider: (insProviderEl?.value || '').trim(),
        insMemberId: (insMemberIdEl?.value || '').trim(),
        insGroupNum: (insGroupNumEl?.value || '').trim(),
        insPlanType: insPlanTypeEl?.value || '',
        insSubscriberRel: insSubscriberRelEl?.value || '',
        insEffectiveDate: (insEffectiveDateEl?.value || '').trim(),
        insCardName: selectedInsCardFile?.name || existingInsCardName || '',
        ssnLast4: (ssnEl?.value || '').trim(),
        consent: Boolean(portalAccessEl?.checked && consentEl?.checked),
        conditions: [...selectedConditions],
        allergies: noKnownAllergiesEl?.checked ? [] : [...selectedAllergies],
        noKnownAllergies: Boolean(noKnownAllergiesEl?.checked),
        avatarUrl: selectedAvatarDataUrl,
        notes: emergencyEl?.checked ? 'Designated emergency contact.' : 'Updated in patient portal.',
      };

      if (activeCpMode === 'edit' && activeCpProfileId) {
        const existingItem = profilesData.find((x) => x.id === activeCpProfileId);
        const updated = {
          ...(existingItem || {}),
          ...payload,
          id: activeCpProfileId,
          isPrimary: Boolean(existingItem?.isPrimary),
          bloodGroup: existingItem?.bloodGroup || '',
        };
        profilesData = profilesData.map((x) => (x.id === activeCpProfileId ? updated : x));
        if (updated.isPrimary) syncPrimaryProfileUI(updated);
        renderProfiles();
        resetCreateProfileForm();
        showToast(`Updated profile for ${fullName.replace(/\.+$/, '')}.`);
        switchView('profile');
        return;
      }

      profilesData.push({
        id: `prof-${Date.now()}`,
        isPrimary: false,
        bloodGroup: '',
        ...payload,
        notes: emergencyEl?.checked ? 'Designated emergency contact.' : 'Added via Create Profile.',
      });

      renderProfiles();
      resetCreateProfileForm();
      showToast(`Created profile for ${fullName.replace(/\.+$/, '')}.`);
      switchView('profile');
    });

    updatePreviewAndChecklist();
  })();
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

  // =========================================================
  // Theme 3 (EMR-EHRS) Interactive Tabs & Dummy Data
  // =========================================================
  (() => {
    const viewT3 = document.getElementById('view-t3-dashboard');
    if (!viewT3) return;

    const overviewPanel = viewT3.querySelector('[data-t3-ppanel="overview"]');
    const tabHost = document.getElementById('t3TabPanelHost');
    const pTabs = viewT3.querySelectorAll('[data-t3-ptab]');

    const centerOverview = viewT3.querySelector('[data-t3-cpanel="clinical-overview"]');
    const centerHost = document.getElementById('t3CenterTabHost');
    const cTabs = viewT3.querySelectorAll('[data-t3-ctab]');

    const t3State = {
      balanceDue: 85.0,
      checkedIn: false,
      apptFilter: 'all',
      appointments: [
        { id: 'APT-201', title: 'Follow-up Consultation', provider: 'Dr. Nair', specialty: 'General Medicine', patient: 'Me (Asha)', dateTime: 'Tomorrow, 11:00 AM', category: 'upcoming', status: 'Confirmed', statusCls: 'is-green', formStatus: 'Form Submitted', formCls: 'is-green', formSub: 'Submitted by patient', accent: 'green' },
        { id: 'APT-202', title: 'Pediatric Checkup', provider: 'Dr. Mehta', specialty: 'Pediatrics', patient: 'Aarav', dateTime: 'Next Monday, 4:30 PM', category: 'upcoming', status: 'Reminder set', statusCls: 'is-blue', formStatus: 'Form Pending', formCls: 'is-amber', formSub: 'Awaiting patient', accent: '' },
        { id: 'APT-203', title: 'Dermatology Review', provider: 'Dr. Rao', specialty: 'Dermatology', patient: 'Me (Asha)', dateTime: 'Last Friday, 3:00 PM', category: 'past', status: 'Completed', statusCls: 'is-green', formStatus: 'Form Reviewed', formCls: 'is-blue', formSub: 'Reviewed 20 Dec, 2:15 PM', accent: 'blue' },
      ],
      medications: [
        { name: 'Lisinopril', dose: '10 mg', freq: '1 tablet daily (oral)', rxDate: 'Apr 18, 2024', refills: '3 left', prescriber: 'Dr. James Carter, MD', status: 'Active' },
        { name: 'Atorvastatin', dose: '20 mg', freq: '1 tablet nightly (oral)', rxDate: 'Apr 18, 2024', refills: '3 left', prescriber: 'Dr. James Carter, MD', status: 'Active' },
        { name: 'Aspirin', dose: '81 mg', freq: '1 tablet daily (OTC)', rxDate: 'Jan 15, 2024', refills: 'OTC', prescriber: 'Dr. James Carter, MD', status: 'Active' },
        { name: 'Hydrochlorothiazide', dose: '12.5 mg', freq: '1 tablet daily', rxDate: 'Oct 04, 2023', refills: '0 left', prescriber: 'Dr. James Carter, MD', status: 'Discontinued' },
      ],
      allergies: [
        { substance: 'Penicillin', category: 'Medication', reaction: 'Anaphylaxis / Hives', severity: 'Severe', onset: 'Mar 2014', status: 'Active' },
        { substance: 'Sulfonamides (Sulfa)', category: 'Medication', reaction: 'Generalized skin rash', severity: 'Moderate', onset: 'Aug 2018', status: 'Active' },
        { substance: 'Peanuts', category: 'Food', reaction: 'Mild oral pruritus', severity: 'Mild', onset: 'Childhood', status: 'Active' },
      ],
      documents: [
        { title: 'Comprehensive Metabolic & Lipid Panel.pdf', type: 'Lab Report', date: 'Apr 18, 2024', author: 'Quest Diagnostics', size: '412 KB' },
        { title: 'Encounter Note — Hypertension Follow-up.pdf', type: 'Visit Summary', date: 'Apr 18, 2024', author: 'Dr. James Carter, MD', size: '248 KB' },
        { title: 'Blue Shield PPO Insurance Card (Front/Back).pdf', type: 'Insurance', date: 'Jan 15, 2024', author: 'Patient Upload', size: '1.1 MB' },
        { title: 'HIPAA Privacy & Telehealth Consent.pdf', type: 'Consent Form', date: 'Jan 15, 2024', author: 'Front Desk', size: '186 KB' },
      ],
      claims: [
        { id: 'CLM-9482', date: 'Apr 18, 2024', service: 'Office Visit (99214) + Lipid Panel', billed: '$340.00', insurance: '$255.00', patient: '$85.00', status: 'Balance Due' },
        { id: 'CLM-9104', date: 'Jan 15, 2024', service: 'Annual Preventive Physical (99396)', billed: '$420.00', insurance: '$420.00', patient: '$0.00', status: 'Paid' },
        { id: 'CLM-8810', date: 'Oct 04, 2023', service: 'Telehealth Follow-up (99213)', billed: '$185.00', insurance: '$155.00', patient: '$30.00', status: 'Paid' },
      ],
      carePlans: [
        { id: 'cp1', title: 'Blood Pressure Target < 130/80 mmHg', detail: 'Continue Lisinopril 10 mg daily, log home BP 3x/week, sodium < 2,000 mg/day.', progress: 82, done: true },
        { id: 'cp2', title: 'Lipid Management (LDL < 100 mg/dL)', detail: 'Atorvastatin 20 mg nightly; repeat fasting lipid panel in July 2024.', progress: 75, done: false },
        { id: 'cp3', title: 'Aerobic Activity 150 min/week', detail: 'Brisk walking or cycling 30 min, 5 days/week.', progress: 65, done: false },
        { id: 'cp4', title: 'Preventive Screenings & Immunizations', detail: 'Schedule annual mammogram and Tdap booster before Q3 2024.', progress: 50, done: false },
      ],
      messages: [
        { sender: 'Sarah Thompson', time: 'Apr 16, 2024 · 3:30 PM', text: 'Hi Dr. Carter, my home blood pressure readings have been around 124/76 this week. Should I keep the same Lisinopril dose?', outbound: false },
        { sender: 'Dr. James Carter, MD', time: 'Apr 16, 2024 · 4:05 PM', text: 'Those readings look great, Sarah! Please continue Lisinopril 10 mg daily and we will review your labs together at your Apr 18 visit.', outbound: true },
        { sender: 'Sarah Thompson', time: 'Apr 18, 2024 · 5:12 PM', text: 'Thank you! I picked up the refill at CVS and scheduled my May 30 follow-up.', outbound: false },
      ],
    };

    const renderPatientTab = (key) => {
      if (!overviewPanel || !tabHost) return;
      if (key === 'overview') {
        overviewPanel.hidden = false;
        tabHost.hidden = true;
        return;
      }
      overviewPanel.hidden = true;
      tabHost.hidden = false;

      if (key === 'history') {
        const tlApi = (() => {
          const patientId = '789456';
          // 1. SOURCES (Registration | Appointments | Clinical notes | Labs | Pharmacy)
          const sources = {
            registration: { patientId, name: 'Sarah Thompson', dob: '1979-04-12', insurance: 'Blue Shield PPO (BS987654321)' },
            problems: [
              { code: 'I10', system: 'ICD-10', name: 'Essential hypertension', status: 'Active', onset: '2019-06-10', trend: 'BP improving (134/84 → 126/78)' },
              { code: 'E78.2', system: 'ICD-10', name: 'Mixed hyperlipidemia', status: 'Active', onset: '2021-03-14', trend: 'LDL trending down (142 → 128)' },
              { code: 'J30.9', system: 'ICD-10', name: 'Seasonal allergic rhinitis', status: 'Active', onset: '2015-04-02', trend: 'Controlled' },
              { code: 'K35.80', system: 'ICD-10', name: 'Acute appendicitis (s/p Appendectomy)', status: 'Resolved', onset: '2011-09-18', trend: 'Resolved' },
            ],
            encounters: t3State.tlEncounters || (t3State.tlEncounters = [
              {
                id: 'ENC-2024-0418',
                patientId,
                date: '2024-04-18',
                dateLabel: 'Apr 18, 2024',
                timeLabel: '2:15 PM',
                source: 'Clinical notes',
                title: 'Hypertension & Lipid Follow-up',
                provider: 'Dr. James Carter, MD',
                problemCodes: ['I10', 'E78.2'],
                vitals: ['BP 126/78 mmHg (LOINC 85354-9)', 'HR 68 bpm', 'BMI 26.6'],
                labs: ['Lipid Panel · LDL 128 mg/dL (LOINC 24331-1)', 'HbA1c 5.6% (LOINC 4548-4)', 'eGFR 94 mL/min (LOINC 33914-3)'],
                medicines: ['Lisinopril 10 mg daily', 'Atorvastatin 20 mg nightly'],
                tasks: [
                  { id: 't1', label: 'Repeat fasting lipid panel in 3 months', overdue: false, done: false },
                  { id: 't2', label: 'Continue home BP log 3x/week', overdue: false, done: true },
                ],
                note: 'Patient reports doing well. Home BP readings within goal range. Continue Lisinopril 10 mg and Atorvastatin 20 mg.',
              },
              {
                id: 'ENC-2024-0115',
                patientId,
                date: '2024-01-15',
                dateLabel: 'Jan 15, 2024',
                timeLabel: '9:00 AM',
                source: 'Appointments',
                title: 'Annual Preventive Physical & ECG',
                provider: 'Dr. James Carter, MD',
                problemCodes: ['I10', 'E78.2'],
                vitals: ['BP 130/82 mmHg (LOINC 85354-9)', 'HR 72 bpm', 'Wt 168 lbs'],
                labs: ['CBC Normal (LOINC 58410-2)', 'CMP Normal (LOINC 24323-8)'],
                medicines: ['Lisinopril 10 mg daily', 'Aspirin 81 mg daily'],
                tasks: [
                  { id: 't3', label: 'Annual Screening Mammogram', overdue: true, done: false },
                  { id: 't4', label: 'Tdap Booster Immunization', overdue: true, done: false },
                ],
                note: 'Annual exam unremarkable. 12-lead ECG normal sinus rhythm. Discussed lifestyle modifications and preventive screenings.',
              },
              {
                id: 'ENC-2023-1004',
                patientId,
                date: '2023-10-04',
                dateLabel: 'Oct 04, 2023',
                timeLabel: '11:20 AM',
                source: 'Labs',
                title: 'Baseline Lipid & Metabolic Review',
                provider: 'Dr. Priya Nair, MD',
                problemCodes: ['E78.2', 'I10'],
                vitals: ['BP 134/84 mmHg (LOINC 85354-9)', 'Wt 170 lbs'],
                labs: ['LDL 142 mg/dL (LOINC 2089-1)', 'Total Chol 228 mg/dL (LOINC 2093-3)'],
                medicines: ['Atorvastatin 20 mg initiated (Pharmacy)'],
                tasks: [{ id: 't5', label: 'Follow-up lipid panel in 6 months', overdue: false, done: true }],
                note: 'Initiated Atorvastatin 20 mg nightly for mixed hyperlipidemia. Patient tolerated well.',
              },
              {
                id: 'ENC-2023-0612',
                patientId,
                date: '2023-06-12',
                dateLabel: 'Jun 12, 2023',
                timeLabel: '4:05 PM',
                source: 'Pharmacy',
                title: 'Lisinopril 90-Day Refill & Allergy Check',
                provider: 'CVS Pharmacy #4412',
                problemCodes: ['I10', 'J30.9'],
                vitals: [],
                labs: [],
                medicines: ['Lisinopril 10 mg · 90-day dispense', 'Cetirizine 10 mg PRN'],
                tasks: [],
                note: 'Pharmacy dispense verified. Penicillin allergy (Anaphylaxis) confirmed on profile.',
              },
              {
                id: 'ENC-2011-0918',
                patientId,
                date: '2011-09-18',
                dateLabel: 'Sep 18, 2011',
                timeLabel: '8:30 AM',
                source: 'Registration',
                title: 'Laparoscopic Appendectomy (Historical)',
                provider: 'Austin Surgical Center',
                problemCodes: ['K35.80'],
                vitals: [],
                labs: ['Pre-op CBC (LOINC 58410-2)'],
                medicines: [],
                tasks: [],
                note: 'Uncomplicated laparoscopic appendectomy. Fully resolved.',
              },
            ]),
          };

          // 2. NORMALIZE & LINK + 3. DERIVE + 4. TIMELINE API
          const getTimeline = ({ problems: selectedProbs = [], from = '', to = '' } = {}) => {
            const normalized = sources.encounters
              .filter((e) => e.patientId === patientId)
              .slice()
              .sort((a, b) => b.date.localeCompare(a.date));

            const filtered = normalized.filter((e) => {
              if (selectedProbs.length && !e.problemCodes.some((c) => selectedProbs.includes(c))) return false;
              if (from && e.date < from) return false;
              if (to && e.date > to) return false;
              return true;
            });

            const activeCount = sources.problems.filter((p) => p.status === 'Active').length;
            const resolvedCount = sources.problems.filter((p) => p.status === 'Resolved').length;
            const overdueCount = normalized.reduce((acc, e) => acc + e.tasks.filter((t) => t.overdue && !t.done).length, 0);
            const lastVisit = normalized[0]?.dateLabel || '—';
            const selectedProb = selectedProbs.length === 1 ? sources.problems.find((p) => p.code === selectedProbs[0]) : null;
            const trendText = selectedProb ? selectedProb.trend : 'BP ↓ 134/84 → 126/78';

            return {
              endpoint: `GET /patients/${patientId}/timeline?problem=${encodeURIComponent(selectedProbs.join(','))}&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
              derived: { activeCount, resolvedCount, lastVisit, overdueCount, trendText },
              problems: sources.problems,
              items: filtered,
            };
          };

          return { sources, getTimeline };
        })();

        const tlFilter = t3State.tlFilter || (t3State.tlFilter = { problems: [], filterOpen: false, from: '', to: '', selectedId: 'ENC-2024-0418', actionMode: null });
        const res = tlApi.getTimeline(tlFilter);
        if (!res.items.some((i) => i.id === tlFilter.selectedId)) {
          tlFilter.selectedId = res.items[0]?.id || null;
        }
        const activeNode = res.items.find((i) => i.id === tlFilter.selectedId) || null;

        tabHost.innerHTML = `
          <!-- Summary Bar (Derived) -->
          <div class="t3-tl-summary-bar">
            <div class="t3-tl-stat"><span>Active Problems</span><strong class="is-blue">${res.derived.activeCount} Active</strong></div>
            <div class="t3-tl-stat"><span>Resolved History</span><strong>${res.derived.resolvedCount} Resolved</strong></div>
            <div class="t3-tl-stat"><span>Last Visit</span><strong>${escapeHtml(res.derived.lastVisit)}</strong></div>
            <div class="t3-tl-stat"><span>Overdue Tasks</span><strong class="${res.derived.overdueCount > 0 ? 'is-amber' : 'is-green'}">${res.derived.overdueCount} Overdue</strong></div>
            <div class="t3-tl-stat"><span>Clinical Trend</span><strong class="is-green" style="font-size:13px;">${escapeHtml(res.derived.trendText)}</strong></div>
          </div>

          ${tlFilter.actionMode ? `
            <form class="t3-tl-note-form" id="t3TlActionForm">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="font-size:13px;">${tlFilter.actionMode === 'book' ? 'Book Follow-up Encounter (Saved to Appointments)' : tlFilter.actionMode === 'order' ? 'Order LOINC Lab (Saved to Labs)' : 'Add Clinical Note (Saved to Clinical Notes)'}</strong>
                <button type="button" class="t3-link" id="t3TlCancelAction">Cancel</button>
              </div>
              <div class="t3-panel-grid-2">
                <select id="t3TlActProb">
                  <option value="I10">I10 · Essential hypertension</option>
                  <option value="E78.2">E78.2 · Mixed hyperlipidemia</option>
                  <option value="J30.9">J30.9 · Seasonal allergic rhinitis</option>
                </select>
                <input type="text" id="t3TlActTitle" value="${tlFilter.actionMode === 'book' ? 'Follow-up BP Check Appointment' : tlFilter.actionMode === 'order' ? 'Fasting Lipid Panel (LOINC 24331-1)' : 'Progress Note — Medication Adherence'}" />
              </div>
              <textarea id="t3TlActBody" rows="2" placeholder="Enter details to save to source and refresh timeline...">${tlFilter.actionMode === 'book' ? 'Scheduled with Dr. James Carter, MD.' : tlFilter.actionMode === 'order' ? 'Ordered fasting lipid panel and BMP.' : 'Patient tolerating current regimen without side effects.'}</textarea>
              <div style="display:flex;justify-content:flex-end;">
                <button type="submit" class="t3-btn-primary-sm">Save &amp; Refresh Timeline</button>
              </div>
            </form>` : ''}

          <!-- Problem Filter Dropdown + Actions + Date Range -->
          <section class="t3-card t3-tl-controls">
            <div class="t3-tl-filter-wrap">
              <button type="button" class="t3-tl-filter-btn ${tlFilter.filterOpen ? 'is-open' : ''}" id="t3TlFilterBtn" aria-expanded="${tlFilter.filterOpen}">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
                <span>Filter${tlFilter.problems.length ? ` (${tlFilter.problems.length})` : ''}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
              </button>

              ${tlFilter.problems.length === 0
                ? `<span class="t3-tl-active-tag">✓ All Problems (${tlApi.sources.encounters.length})</span>`
                : tlFilter.problems.map((code) => {
                    const p = res.problems.find((x) => x.code === code);
                    const lbl = p ? `${p.code} · ${p.code === 'K35.80' ? 'Appendectomy' : p.name}` : code;
                    return `<span class="t3-tl-active-tag">✓ ${escapeHtml(lbl)} <button type="button" data-tl-remove-prob="${escapeHtml(code)}" aria-label="Remove filter">×</button></span>`;
                  }).join('')}

              <div class="t3-tl-dropdown" id="t3TlDropdown" ${tlFilter.filterOpen ? '' : 'hidden'}>
                <button type="button" class="t3-tl-opt ${tlFilter.problems.length === 0 ? 'is-checked' : ''}" data-tl-prob="">
                  <span class="t3-tl-opt-left">
                    <span class="t3-tl-chk">${tlFilter.problems.length === 0 ? '✓' : ''}</span>
                    <span>All Problems (${tlApi.sources.encounters.length})</span>
                  </span>
                  <span class="t3-pill is-gray">All</span>
                </button>
                ${res.problems.map((p) => {
                  const checked = tlFilter.problems.includes(p.code);
                  return `
                  <button type="button" class="t3-tl-opt ${checked ? 'is-checked' : ''}" data-tl-prob="${escapeHtml(p.code)}">
                    <span class="t3-tl-opt-left">
                      <span class="t3-tl-chk">${checked ? '✓' : ''}</span>
                      <span>${escapeHtml(p.code)} · ${escapeHtml(p.code === 'K35.80' ? 'Appendectomy' : p.name)}</span>
                    </span>
                    <span class="t3-pill ${p.status === 'Resolved' ? 'is-gray' : 'is-green'}">${escapeHtml(p.status)}</span>
                  </button>`;
                }).join('')}
              </div>
            </div>

            <div class="t3-tl-actions">
              <button type="button" class="t3-outline-btn" id="t3TlBookBtn">+ Book Visit</button>
              <button type="button" class="t3-outline-btn" id="t3TlOrderBtn">+ Order Lab</button>
              <button type="button" class="t3-btn-primary-sm" id="t3TlNoteBtn">+ Add Note</button>
            </div>

            <div class="t3-tl-dates">
              <label>From <input type="date" id="t3TlFrom" value="${escapeHtml(tlFilter.from)}" /></label>
              <label>To <input type="date" id="t3TlTo" value="${escapeHtml(tlFilter.to)}" /></label>
              <button type="button" class="t3-outline-btn" id="t3TlReset" style="height:30px;">Reset</button>
              <span style="font-size:11.5px;color:#6b778c;">Showing <strong>${res.items.length}</strong></span>
            </div>
          </section>

          <!-- Timeline + Detail Drawer -->
          <div class="t3-tl-body">
            <div class="t3-tl-feed">
              ${res.items.length ? res.items.map((item) => {
                const pendingTasks = item.tasks.filter((t) => !t.done).length;
                const counts = [
                  item.vitals.length ? `${item.vitals.length} Vitals` : '',
                  item.labs.length ? `${item.labs.length} Labs` : '',
                  item.medicines.length ? `${item.medicines.length} Meds` : '',
                ].filter(Boolean).join(' · ');
                const srcCls = item.source === 'Labs' ? 'is-green' : item.source === 'Pharmacy' ? 'is-amber' : item.source === 'Registration' ? 'is-gray' : 'is-blue';
                const [monthDay, yearPart] = (item.dateLabel || '').split(',').map((s) => s.trim());
                return `
                <article class="t3-tl-node ${item.id === tlFilter.selectedId ? 'is-selected' : ''}" data-tl-node="${escapeHtml(item.id)}">
                  <div class="t3-tl-stamp" aria-hidden="true">
                    <span class="t3-tl-stamp-year">${escapeHtml(yearPart || item.date.slice(0, 4))}</span>
                    <span class="t3-tl-stamp-date">${escapeHtml(monthDay || item.dateLabel)}</span>
                    <span class="t3-tl-stamp-time">${escapeHtml(item.timeLabel || '10:00 AM')}</span>
                  </div>
                  <div class="t3-tl-node-head">
                    <span class="t3-tl-node-title">${escapeHtml(item.title)}</span>
                    <span class="t3-pill ${srcCls}">${escapeHtml(item.source)}</span>
                  </div>
                  <div class="t3-tl-node-meta">${escapeHtml(item.dateLabel)} · ${escapeHtml(item.provider)} · ${escapeHtml(item.id)}</div>
                  <div class="t3-tl-node-preview">${escapeHtml(item.note)}</div>
                  <div class="t3-tl-node-foot">
                    <div class="t3-tl-links">
                      ${item.problemCodes.map((c) => `<span class="t3-pill is-gray">${escapeHtml(c)}</span>`).join('')}
                      ${pendingTasks ? `<span class="t3-pill is-red">${pendingTasks} Follow-up</span>` : ''}
                    </div>
                    ${counts ? `<span class="t3-tl-counts">${escapeHtml(counts)}</span>` : ''}
                  </div>
                </article>`;
              }).join('') : `<div class="t3-card t3-section-card" style="color:#6b778c;font-size:13px;">No timeline encounters match the selected problem or date range.</div>`}
            </div>

            <!-- Detail Drawer -->
            <aside class="t3-card t3-tl-drawer">
              ${activeNode ? `
                <div class="t3-card-head" style="margin-bottom:4px;">
                  <div>
                    <span class="t3-pill is-blue">${escapeHtml(activeNode.source)}</span>
                    <h3 class="t3-card-title" style="margin-top:6px;">${escapeHtml(activeNode.title)}</h3>
                    <div style="font-size:11.5px;color:#6b778c;margin-top:2px;">${escapeHtml(activeNode.dateLabel)} · ${escapeHtml(activeNode.provider)}</div>
                  </div>
                </div>
                <div class="t3-tl-note-callout">${escapeHtml(activeNode.note)}</div>

                <div class="t3-tl-drawer-sec">
                  <h4>Linked Problems (ICD-10)</h4>
                  <div class="t3-tl-links">${activeNode.problemCodes.map((c) => {
                    const p = res.problems.find((x) => x.code === c);
                    return `<span class="t3-pill ${p?.status === 'Resolved' ? 'is-gray' : 'is-blue'}">${escapeHtml(c)}${p ? ` · ${escapeHtml(p.name)}` : ''}</span>`;
                  }).join('')}</div>
                </div>

                ${activeNode.vitals.length ? `
                <div class="t3-tl-drawer-sec">
                  <h4>Vitals</h4>
                  <div class="t3-tl-vitals-grid">
                    ${activeNode.vitals.map((v) => {
                      const clean = v.replace(/\s*\(LOINC[^)]+\)/i, '');
                      const parts = clean.split(' ');
                      const lbl = parts.shift() || '';
                      const val = parts.join(' ');
                      return `<div class="t3-tl-vital-tile"><span>${escapeHtml(lbl)}</span><strong>${escapeHtml(val)}</strong></div>`;
                    }).join('')}
                  </div>
                </div>` : ''}

                <div class="t3-tl-drawer-sec">
                  <h4>Labs (LOINC)</h4>
                  <div class="t3-tl-kv-list">${activeNode.labs.map((l) => `<div class="t3-tl-kv-row"><span>${escapeHtml(l)}</span></div>`).join('') || '<span style="font-size:12px;color:#6b778c;">No labs recorded</span>'}</div>
                </div>

                <div class="t3-tl-drawer-sec">
                  <h4>Medicines</h4>
                  <div class="t3-tl-kv-list">${activeNode.medicines.map((m) => `<div class="t3-tl-kv-row"><span>${escapeHtml(m)}</span><span class="t3-pill is-amber">Rx</span></div>`).join('') || '<span style="font-size:12px;color:#6b778c;">No medicines recorded</span>'}</div>
                </div>

                <div class="t3-tl-drawer-sec">
                  <h4>Follow-up Tasks</h4>
                  <div class="t3-tasks-list">
                    ${activeNode.tasks.map((t) => `
                      <label class="t3-task-item">
                        <input type="checkbox" data-tl-task="${escapeHtml(t.id)}" ${t.done ? 'checked' : ''} />
                        <span>${escapeHtml(t.label)} ${t.overdue && !t.done ? '<span class="t3-pill is-red" style="margin-left:4px;">Overdue</span>' : ''}</span>
                      </label>`).join('') || '<span style="font-size:12px;color:#6b778c;">No follow-up tasks</span>'}
                  </div>
                </div>
              ` : `<p style="font-size:12.5px;color:#6b778c;">Select an encounter on the timeline to inspect linked codes, vitals, labs, medicines, and follow-up tasks.</p>`}
            </aside>
          </div>`;

        document.getElementById('t3TlFilterBtn')?.addEventListener('click', (e) => {
          e.stopPropagation();
          tlFilter.filterOpen = !tlFilter.filterOpen;
          renderPatientTab('history');
        });
        tabHost.querySelectorAll('[data-tl-prob]').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const code = btn.dataset.tlProb;
            if (!code) {
              tlFilter.problems = [];
            } else if (tlFilter.problems.includes(code)) {
              tlFilter.problems = tlFilter.problems.filter((c) => c !== code);
            } else {
              tlFilter.problems = [...tlFilter.problems, code];
            }
            renderPatientTab('history');
          });
        });
        tabHost.querySelectorAll('[data-tl-remove-prob]').forEach((btn) => {
          btn.addEventListener('click', () => {
            tlFilter.problems = tlFilter.problems.filter((c) => c !== btn.dataset.tlRemoveProb);
            renderPatientTab('history');
          });
        });
        document.getElementById('t3TlFrom')?.addEventListener('change', (e) => {
          tlFilter.from = e.target.value;
          renderPatientTab('history');
        });
        document.getElementById('t3TlTo')?.addEventListener('change', (e) => {
          tlFilter.to = e.target.value;
          renderPatientTab('history');
        });
        document.getElementById('t3TlReset')?.addEventListener('click', () => {
          tlFilter.problems = [];
          tlFilter.filterOpen = false;
          tlFilter.from = '';
          tlFilter.to = '';
          renderPatientTab('history');
        });
        tabHost.querySelectorAll('[data-tl-node]').forEach((el) => {
          el.addEventListener('click', () => {
            tlFilter.selectedId = el.dataset.tlNode;
            renderPatientTab('history');
          });
        });
        tabHost.querySelectorAll('[data-tl-task]').forEach((chk) => {
          chk.addEventListener('change', () => {
            if (!activeNode) return;
            const task = activeNode.tasks.find((t) => t.id === chk.dataset.tlTask);
            if (task) task.done = chk.checked;
            renderPatientTab('history');
          });
        });

        document.getElementById('t3TlBookBtn')?.addEventListener('click', () => { tlFilter.actionMode = 'book'; renderPatientTab('history'); });
        document.getElementById('t3TlOrderBtn')?.addEventListener('click', () => { tlFilter.actionMode = 'order'; renderPatientTab('history'); });
        document.getElementById('t3TlNoteBtn')?.addEventListener('click', () => { tlFilter.actionMode = 'note'; renderPatientTab('history'); });
        document.getElementById('t3TlCancelAction')?.addEventListener('click', () => { tlFilter.actionMode = null; renderPatientTab('history'); });
        document.getElementById('t3TlActionForm')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const prob = document.getElementById('t3TlActProb')?.value || 'I10';
          const title = document.getElementById('t3TlActTitle')?.value.trim() || 'Clinical Update';
          const body = document.getElementById('t3TlActBody')?.value.trim() || '';
          const mode = tlFilter.actionMode;
          const newId = `ENC-2024-${Math.floor(500 + Math.random() * 499)}`;
          const newEntry = {
            id: newId,
            patientId: '789456',
            date: '2024-05-30',
            dateLabel: 'May 30, 2024',
            source: mode === 'book' ? 'Appointments' : mode === 'order' ? 'Labs' : 'Clinical notes',
            title,
            provider: 'Dr. James Carter, MD',
            problemCodes: [prob],
            vitals: mode === 'note' ? ['BP 124/76 mmHg (LOINC 85354-9)'] : [],
            labs: mode === 'order' ? [title] : [],
            medicines: [],
            tasks: mode === 'book' ? [{ id: `t-${Date.now()}`, label: 'Complete pre-visit vitals check', overdue: false, done: false }] : [],
            note: body,
          };
          tlApi.sources.encounters.unshift(newEntry);
          tlFilter.selectedId = newId;
          tlFilter.actionMode = null;
          showToast(`Saved to ${newEntry.source} and refreshed timeline.`);
          renderPatientTab('history');
        });
      } else if (key === 'appointments') {
        const counts = {
          all: t3State.appointments.length,
          upcoming: t3State.appointments.filter((a) => a.category === 'upcoming').length,
          past: t3State.appointments.filter((a) => a.category === 'past').length,
          cancelled: t3State.appointments.filter((a) => a.category === 'cancelled').length,
        };
        const visible = t3State.apptFilter === 'all'
          ? t3State.appointments
          : t3State.appointments.filter((a) => a.category === t3State.apptFilter);

        tabHost.innerHTML = `
          <div class="t3-appt-toolbar">
            <div class="t3-appt-filter-bar" role="group" aria-label="Filter appointments">
              <button type="button" class="t3-appt-chip ${t3State.apptFilter === 'all' ? 'is-active' : ''}" data-t3-appt-filter="all">All <span class="t3-appt-count">${counts.all}</span></button>
              <button type="button" class="t3-appt-chip ${t3State.apptFilter === 'upcoming' ? 'is-active' : ''}" data-t3-appt-filter="upcoming">Upcoming <span class="t3-appt-count">${counts.upcoming}</span></button>
              <button type="button" class="t3-appt-chip ${t3State.apptFilter === 'past' ? 'is-active' : ''}" data-t3-appt-filter="past">Past <span class="t3-appt-count">${counts.past}</span></button>
              <button type="button" class="t3-appt-chip ${t3State.apptFilter === 'cancelled' ? 'is-active' : ''}" data-t3-appt-filter="cancelled">Cancelled <span class="t3-appt-count">${counts.cancelled}</span></button>
            </div>
            <button type="button" class="t3-btn-primary-sm" id="t3BookApptBtn">+ Schedule Appointment</button>
          </div>

          <section class="t3-card" style="overflow:hidden;">
            <div class="t3-table-wrap"><table class="t3-table t3-appt-table">
              <thead>
                <tr>
                  <th>Appointment</th>
                  <th>Specialty</th>
                  <th>Patient</th>
                  <th>Date &amp; Time</th>
                  <th>Status</th>
                  <th>Pre-Consult Form</th>
                  <th style="text-align:right;">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${visible.length ? visible.map((a) => `
                  <tr class="${a.accent === 'green' ? 't3-appt-row-accent-green' : a.accent === 'blue' ? 't3-appt-row-accent-blue' : ''}">
                    <td>
                      <div class="t3-appt-cell-main">
                        <span class="t3-appt-ico-tile" aria-hidden="true">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                        </span>
                        <div>
                          <strong style="display:block;font-size:12.5px;color:var(--t3-ink);">${escapeHtml(a.title)}</strong>
                          <span style="font-size:11.5px;color:var(--t3-muted);">${escapeHtml(a.provider)}</span>
                        </div>
                      </div>
                    </td>
                    <td style="color:var(--t3-secondary);">${escapeHtml(a.specialty)}</td>
                    <td style="color:var(--t3-secondary);">${escapeHtml(a.patient)}</td>
                    <td><strong style="font-size:12px;color:var(--t3-ink);">${escapeHtml(a.dateTime)}</strong></td>
                    <td><span class="t3-pill ${a.statusCls}">• ${escapeHtml(a.status)}</span></td>
                    <td>
                      <span class="t3-pill ${a.formCls}">• ${escapeHtml(a.formStatus)}</span>
                      <div style="font-size:11px;color:var(--t3-muted);margin-top:3px;">${escapeHtml(a.formSub)}</div>
                    </td>
                    <td style="text-align:right;white-space:nowrap;">
                      <div style="display:inline-flex;align-items:center;gap:6px;">
                        <button type="button" class="t3-outline-btn" style="height:30px;" data-t3-viewform="${escapeHtml(a.id)}">View Form</button>
                        <button type="button" class="t3-btn-primary-sm" data-t3-ask="${escapeHtml(a.id)}">Ask</button>
                      </div>
                    </td>
                  </tr>`).join('') : `<tr><td colspan="7" style="text-align:center;color:var(--t3-muted);padding:20px;">No appointments in this category.</td></tr>`}
              </tbody>
            </table></div>
            <div class="t3-appt-foot-bar">Showing ${visible.length ? `1–${visible.length}` : '0'} of ${visible.length}</div>
          </section>`;

        tabHost.querySelectorAll('[data-t3-appt-filter]').forEach((btn) => {
          btn.addEventListener('click', () => {
            t3State.apptFilter = btn.dataset.t3ApptFilter;
            renderPatientTab('appointments');
          });
        });
        tabHost.querySelectorAll('[data-t3-viewform]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const appt = t3State.appointments.find((x) => x.id === btn.dataset.t3Viewform);
            if (appt) showToast(`Pre-Consult Form (${appt.formStatus}) — ${appt.title} (${appt.patient}).`);
          });
        });
        tabHost.querySelectorAll('[data-t3-ask]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const appt = t3State.appointments.find((x) => x.id === btn.dataset.t3Ask);
            if (appt) showToast(`Opened Ojas Assistant for ${appt.title} with ${appt.provider}.`);
          });
        });
        document.getElementById('t3BookApptBtn')?.addEventListener('click', () => {
          t3State.appointments.unshift({ id: `APT-${204 + t3State.appointments.length}`, title: 'Cardiology Consult', provider: 'Dr. James Carter', specialty: 'Cardiology', patient: 'Me (Asha)', dateTime: 'May 30, 9:15 AM', category: 'upcoming', status: 'Confirmed', statusCls: 'is-green', formStatus: 'Form Pending', formCls: 'is-amber', formSub: 'Awaiting patient', accent: 'green' });
          t3State.apptFilter = 'all';
          showToast('Scheduled Cardiology Consult for May 30, 9:15 AM.');
          renderPatientTab('appointments');
        });
      } else if (key === 'medications') {
        tabHost.innerHTML = `
          <section class="t3-card t3-section-card">
            <div class="t3-card-head">
              <h2 class="t3-card-title">Medications (${t3State.medications.length})</h2>
              <button type="button" class="t3-btn-primary-sm" id="t3AddMedTabBtn">+ Add Medication</button>
            </div>
            <div class="t3-table-wrap"><table class="t3-table">
              <thead><tr><th>Medication</th><th>Dosage</th><th>Directions</th><th>Prescribed</th><th>Refills</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                ${t3State.medications.map((m, i) => `
                  <tr>
                    <td><strong>${escapeHtml(m.name)}</strong></td>
                    <td>${escapeHtml(m.dose)}</td>
                    <td>${escapeHtml(m.freq)}</td>
                    <td>${escapeHtml(m.rxDate)}</td>
                    <td>${escapeHtml(m.refills)}</td>
                    <td><span class="t3-pill ${m.status === 'Active' ? 'is-green' : 'is-gray'}">${escapeHtml(m.status)}</span></td>
                    <td>${m.status === 'Active' ? `<button type="button" class="t3-outline-btn" data-t3-refill="${i}">Send Refill</button>` : '—'}</td>
                  </tr>`).join('')}
              </tbody>
            </table></div>
          </section>`;
        tabHost.querySelectorAll('[data-t3-refill]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const med = t3State.medications[Number(btn.dataset.t3Refill)];
            if (med) showToast(`e-Prescribed refill for ${med.name} ${med.dose} to CVS Pharmacy.`);
          });
        });
        document.getElementById('t3AddMedTabBtn')?.addEventListener('click', () => {
          t3State.medications.unshift({ name: 'Vitamin D3', dose: '2000 IU', freq: '1 softgel daily', rxDate: 'May 30, 2024', refills: '5 left', prescriber: 'Dr. James Carter, MD', status: 'Active' });
          showToast('Added Vitamin D3 2000 IU to active medications.');
          renderPatientTab('medications');
        });
      } else if (key === 'allergies') {
        tabHost.innerHTML = `
          <section class="t3-card t3-section-card">
            <div class="t3-card-head">
              <h2 class="t3-card-title">Allergies &amp; Adverse Reactions (${t3State.allergies.length})</h2>
              <button type="button" class="t3-btn-primary-sm" id="t3AddAllergyBtn">+ Add Allergy</button>
            </div>
            <div class="t3-table-wrap"><table class="t3-table">
              <thead><tr><th>Allergen</th><th>Category</th><th>Reaction</th><th>Severity</th><th>Onset</th><th>Status</th></tr></thead>
              <tbody>
                ${t3State.allergies.map((a) => `
                  <tr>
                    <td><strong>${escapeHtml(a.substance)}</strong></td>
                    <td>${escapeHtml(a.category)}</td>
                    <td>${escapeHtml(a.reaction)}</td>
                    <td><span class="t3-pill ${a.severity === 'Severe' ? 'is-red' : a.severity === 'Moderate' ? 'is-amber' : 'is-blue'}">${escapeHtml(a.severity)}</span></td>
                    <td>${escapeHtml(a.onset)}</td>
                    <td><span class="t3-pill is-green">${escapeHtml(a.status)}</span></td>
                  </tr>`).join('')}
              </tbody>
            </table></div>
          </section>`;
        document.getElementById('t3AddAllergyBtn')?.addEventListener('click', () => {
          t3State.allergies.push({ substance: 'Latex', category: 'Environmental', reaction: 'Contact dermatitis', severity: 'Mild', onset: '2022', status: 'Active' });
          showToast('Added Latex allergy to patient chart.');
          renderPatientTab('allergies');
        });
      } else if (key === 'documents') {
        tabHost.innerHTML = `
          <section class="t3-card t3-section-card">
            <div class="t3-card-head">
              <h2 class="t3-card-title">Clinical Documents (${t3State.documents.length})</h2>
              <button type="button" class="t3-btn-primary-sm" id="t3UploadDocBtn">+ Upload Document</button>
            </div>
            <div class="t3-table-wrap"><table class="t3-table">
              <thead><tr><th>Document Name</th><th>Type</th><th>Date</th><th>Source</th><th>Size</th><th>Action</th></tr></thead>
              <tbody>
                ${t3State.documents.map((d) => `
                  <tr>
                    <td><strong>${escapeHtml(d.title)}</strong></td>
                    <td><span class="t3-pill is-blue">${escapeHtml(d.type)}</span></td>
                    <td>${escapeHtml(d.date)}</td>
                    <td>${escapeHtml(d.author)}</td>
                    <td>${escapeHtml(d.size)}</td>
                    <td><button type="button" class="t3-link" data-t3-doc="${escapeHtml(d.title)}">Preview</button></td>
                  </tr>`).join('')}
              </tbody>
            </table></div>
          </section>`;
        tabHost.querySelectorAll('[data-t3-doc]').forEach((btn) => {
          btn.addEventListener('click', () => showToast(`Opening ${btn.dataset.t3Doc}...`));
        });
        document.getElementById('t3UploadDocBtn')?.addEventListener('click', () => {
          t3State.documents.unshift({ title: 'Home BP Log — May 2024.pdf', type: 'Patient Log', date: 'May 28, 2024', author: 'Patient Portal', size: '134 KB' });
          showToast('Uploaded Home BP Log — May 2024.pdf.');
          renderPatientTab('documents');
        });
      } else if (key === 'insurance') {
        const ins = t3State.insurance || (t3State.insurance = {
          company: 'Demo Health Insurance Ltd',
          tpa: 'Demo TPA Services',
          policyId: 'POL-000123 / MEM-4567',
          plan: 'Demo Family Floater',
          holder: 'Self',
          validFrom: '1 Apr 2026',
          validTo: '31 Mar 2027',
          expiryIso: '2027-03-31',
          lastVerified: '31 Dec 2026',
          sumInsured: 50000,
          used: 12400,
          copay: '20% on outpatient & specialist visits',
          deductible: '$500 ($350 met · $150 remaining)',
          roomLimit: 'Up to $350 / day (Single Private Room)',
          waitingPeriod: '30 days initial (Completed) · 24 mos pre-existing',
          exclusions: 'Cosmetic procedures, experimental therapies',
          opdCovered: 'Covered (80% after deductible)',
          testsCovered: 'Covered (100% preventive · 80% diagnostic)',
          medsCovered: 'Covered (Generic $10 / Brand $35)',
          primaryInsurer: 'Demo Health Insurance Ltd (POL-000123) — Pays First',
          secondaryInsurer: 'Demo Supplemental Care (SEC-88912) — Coordination of Benefits',
          helpline: '1-800-555-0199 (24/7 TPA Desk)',
          email: 'claims@demotpa.example.com',
          preAuths: [
            { ref: 'PA-2026-4410', service: '24-Hr Ambulatory BP Monitoring', approved: '$420.00', status: 'Approved', expiry: '15 Feb 2027' },
            { ref: 'PA-2026-3892', service: 'Comprehensive Lipid & Cardiac Workup', approved: '$680.00', status: 'Pending', expiry: '—' },
          ],
          claims: [
            { id: 'CLM-9482', date: '18 Apr 2026', billed: '$340.00', approved: '$255.00', rejected: '$85.00', paid: '$255.00', status: 'Partially Paid', reason: 'Annual deductible share ($85.00)' },
            { id: 'CLM-9104', date: '15 Jan 2026', billed: '$420.00', approved: '$420.00', rejected: '$0.00', paid: '$420.00', status: 'Paid', reason: '—' },
            { id: 'CLM-8810', date: '04 Oct 2025', billed: '$185.00', approved: '$155.00', rejected: '$30.00', paid: '$155.00', status: 'Paid', reason: 'Non-covered disposable supply' },
          ],
          docs: [
            { name: 'Insurance Card (POL-000123).pdf', type: 'Insurance Card', date: '01 Apr 2026' },
            { name: 'Government ID Proof.pdf', type: 'ID Proof', date: '01 Apr 2026' },
            { name: 'TPA Consent & Authorization Form.pdf', type: 'Consent Form', date: '01 Apr 2026' },
            { name: 'Claim Form — CLM-9482.pdf', type: 'Claim Form', date: '18 Apr 2026' },
          ],
        });

        const todayRef = new Date('2026-12-31T00:00:00');
        const expRef = new Date(`${ins.expiryIso}T00:00:00`);
        const daysLeft = Math.max(0, Math.round((expRef - todayRef) / 86400000));
        const usedPct = Math.round((ins.used / ins.sumInsured) * 100);
        const balance = ins.sumInsured - ins.used;

        tabHost.innerHTML = `
          ${daysLeft <= 90 ? `
            <div class="t3-ins-alert">
              <div><strong>⚠ Renewal Warning:</strong> Policy <strong>${escapeHtml(ins.policyId)}</strong> expires in <strong>${daysLeft} days</strong> (${escapeHtml(ins.validTo)}).</div>
              <button type="button" class="t3-outline-btn" id="t3InsVerifyBtn">Verify Coverage</button>
            </div>` : ''}

          <div class="t3-panel-grid-2">
            <!-- Policy Details -->
            <section class="t3-card t3-section-card">
              <div class="t3-card-head">
                <h2 class="t3-card-title">Policy Details</h2>
                <span class="t3-pill is-green">• Active · Last verified ${escapeHtml(ins.lastVerified)}</span>
              </div>
              <div class="t3-ins-kv-grid">
                <div class="t3-ins-kv"><span>Insurance Company</span><strong>${escapeHtml(ins.company)}</strong></div>
                <div class="t3-ins-kv"><span>TPA (Claims Administrator)</span><strong>${escapeHtml(ins.tpa)}</strong></div>
                <div class="t3-ins-kv"><span>Policy / Member ID</span><strong>${escapeHtml(ins.policyId)}</strong></div>
                <div class="t3-ins-kv"><span>Plan Name &amp; Type</span><strong>${escapeHtml(ins.plan)}</strong></div>
                <div class="t3-ins-kv"><span>Policyholder &amp; Relation</span><strong>${escapeHtml(ins.holder)}</strong></div>
                <div class="t3-ins-kv"><span>Valid From &amp; To</span><strong>${escapeHtml(ins.validFrom)} to ${escapeHtml(ins.validTo)}</strong></div>
              </div>
            </section>

            <!-- Coverage -->
            <section class="t3-card t3-section-card">
              <div class="t3-card-head">
                <h2 class="t3-card-title">Coverage &amp; Limits</h2>
                <span class="t3-pill is-blue">${usedPct}% Utilized</span>
              </div>
              <div class="t3-panel-grid-3" style="margin-bottom:10px;">
                <div class="t3-ins-kv"><span>Sum Insured</span><strong>$${ins.sumInsured.toLocaleString()}</strong></div>
                <div class="t3-ins-kv"><span>Amount Used</span><strong>$${ins.used.toLocaleString()}</strong></div>
                <div class="t3-ins-kv"><span>Balance</span><strong style="color:var(--t3-green);">$${balance.toLocaleString()}</strong></div>
              </div>
              <div class="t3-progress-track" style="margin-bottom:12px;"><div class="t3-progress-fill" style="width:${usedPct}%;"></div></div>
              <div class="t3-ins-kv-grid">
                <div class="t3-ins-kv"><span>Co-pay</span><strong>${escapeHtml(ins.copay)}</strong></div>
                <div class="t3-ins-kv"><span>Deductible</span><strong>${escapeHtml(ins.deductible)}</strong></div>
                <div class="t3-ins-kv"><span>Room Rent Limit</span><strong>${escapeHtml(ins.roomLimit)}</strong></div>
                <div class="t3-ins-kv"><span>Outpatient / Tests / Meds</span><strong>${escapeHtml(ins.opdCovered)} · ${escapeHtml(ins.testsCovered)} · ${escapeHtml(ins.medsCovered)}</strong></div>
                <div class="t3-ins-kv"><span>Waiting Periods &amp; Exclusions</span><strong>${escapeHtml(ins.waitingPeriod)} · Excl: ${escapeHtml(ins.exclusions)}</strong></div>
                <div class="t3-ins-kv"><span>Priority (Primary / Secondary)</span><strong>1° ${escapeHtml(ins.primaryInsurer)}<br/>2° ${escapeHtml(ins.secondaryInsurer)}</strong></div>
              </div>
            </section>
          </div>

          <!-- Pre-Authorizations -->
          <section class="t3-card t3-section-card">
            <div class="t3-card-head">
              <h2 class="t3-card-title">Pre-Authorizations</h2>
              <button type="button" class="t3-btn-primary-sm" id="t3ReqPreAuthBtn">+ Request Pre-Auth</button>
            </div>
            <div class="t3-table-wrap"><table class="t3-table">
              <thead><tr><th>Reference #</th><th>Service</th><th>Approved Amount</th><th>Status</th><th>Expiry</th></tr></thead>
              <tbody>
                ${ins.preAuths.map((p) => `
                  <tr>
                    <td><strong>${escapeHtml(p.ref)}</strong></td>
                    <td>${escapeHtml(p.service)}</td>
                    <td><strong>${escapeHtml(p.approved)}</strong></td>
                    <td><span class="t3-pill ${p.status === 'Approved' ? 'is-green' : 'is-amber'}">${escapeHtml(p.status)}</span></td>
                    <td>${escapeHtml(p.expiry)}</td>
                  </tr>`).join('')}
              </tbody>
            </table></div>
          </section>

          <!-- Claims -->
          <section class="t3-card t3-section-card">
            <div class="t3-card-head"><h2 class="t3-card-title">Insurance Claims (${ins.claims.length})</h2></div>
            <div class="t3-table-wrap"><table class="t3-table">
              <thead><tr><th>Claim #</th><th>Visit Date</th><th>Billed</th><th>Approved</th><th>Rejected</th><th>Paid</th><th>Status</th><th>Rejection Reason</th></tr></thead>
              <tbody>
                ${ins.claims.map((c) => `
                  <tr>
                    <td><strong>${escapeHtml(c.id)}</strong></td>
                    <td>${escapeHtml(c.date)}</td>
                    <td>${escapeHtml(c.billed)}</td>
                    <td>${escapeHtml(c.approved)}</td>
                    <td style="color:${c.rejected !== '$0.00' ? 'var(--t3-red)' : 'var(--t3-muted)'};">${escapeHtml(c.rejected)}</td>
                    <td><strong>${escapeHtml(c.paid)}</strong></td>
                    <td><span class="t3-pill ${c.status === 'Paid' ? 'is-green' : 'is-amber'}">${escapeHtml(c.status)}</span></td>
                    <td style="color:var(--t3-secondary);">${escapeHtml(c.reason)}</td>
                  </tr>`).join('')}
              </tbody>
            </table></div>
          </section>

          <div class="t3-panel-grid-2">
            <!-- Documents -->
            <section class="t3-card t3-section-card">
              <div class="t3-card-head"><h2 class="t3-card-title">Insurance Documents</h2></div>
              <div class="t3-tl-kv-list">
                ${ins.docs.map((d) => `
                  <div class="t3-tl-kv-row">
                    <div><strong>${escapeHtml(d.name)}</strong><div style="font-size:11px;color:var(--t3-muted);">${escapeHtml(d.type)} · ${escapeHtml(d.date)}</div></div>
                    <button type="button" class="t3-link" data-t3-ins-doc="${escapeHtml(d.name)}">View</button>
                  </div>`).join('')}
              </div>
            </section>

            <!-- Contacts -->
            <section class="t3-card t3-section-card">
              <div class="t3-card-head"><h2 class="t3-card-title">Insurer &amp; TPA Contacts</h2></div>
              <div class="t3-ins-kv-grid" style="grid-template-columns:1fr;">
                <div class="t3-ins-kv"><span>TPA / Insurer Helpline</span><strong>${escapeHtml(ins.helpline)}</strong></div>
                <div class="t3-ins-kv"><span>Claims &amp; Pre-Auth Email</span><strong>${escapeHtml(ins.email)}</strong></div>
              </div>
            </section>
          </div>`;

        document.getElementById('t3InsVerifyBtn')?.addEventListener('click', () => {
          ins.lastVerified = '31 Dec 2026 (Just now)';
          showToast('Verified active coverage with Demo TPA Services.');
          renderPatientTab('insurance');
        });
        document.getElementById('t3ReqPreAuthBtn')?.addEventListener('click', () => {
          ins.preAuths.unshift({ ref: `PA-2026-${4411 + ins.preAuths.length}`, service: 'Follow-up Echocardiogram', approved: '$550.00', status: 'Pending', expiry: '—' });
          showToast('Submitted pre-authorization request to Demo TPA Services.');
          renderPatientTab('insurance');
        });
        tabHost.querySelectorAll('[data-t3-ins-doc]').forEach((btn) => {
          btn.addEventListener('click', () => showToast(`Opening ${btn.dataset.t3InsDoc}...`));
        });
      } else if (key === 'billing') {
        tabHost.innerHTML = `
          <section class="t3-card t3-section-card">
            <div class="t3-card-head">
              <div>
                <h2 class="t3-card-title">Billing &amp; Insurance Claims</h2>
                <span style="font-size:12px;color:#6b778c;">Primary Insurance: Blue Shield PPO · Member ID: BS987654321 · Balance Due: <strong style="color:${t3State.balanceDue > 0 ? '#dc2626' : '#16a34a'};">$${t3State.balanceDue.toFixed(2)}</strong></span>
              </div>
              ${t3State.balanceDue > 0 ? `<button type="button" class="t3-btn-primary-sm" id="t3PayBalBtn">Collect $${t3State.balanceDue.toFixed(2)}</button>` : `<span class="t3-pill is-green">Account Paid in Full</span>`}
            </div>
            <div class="t3-table-wrap"><table class="t3-table">
              <thead><tr><th>Claim ID</th><th>Date</th><th>Service</th><th>Billed</th><th>Insurance Paid</th><th>Patient Resp.</th><th>Status</th></tr></thead>
              <tbody>
                ${t3State.claims.map((c) => `
                  <tr>
                    <td><strong>${escapeHtml(c.id)}</strong></td>
                    <td>${escapeHtml(c.date)}</td>
                    <td>${escapeHtml(c.service)}</td>
                    <td>${escapeHtml(c.billed)}</td>
                    <td>${escapeHtml(c.insurance)}</td>
                    <td><strong>${escapeHtml(c.patient)}</strong></td>
                    <td><span class="t3-pill ${c.status === 'Paid' ? 'is-green' : 'is-red'}">${escapeHtml(c.status)}</span></td>
                  </tr>`).join('')}
              </tbody>
            </table></div>
          </section>`;
        document.getElementById('t3PayBalBtn')?.addEventListener('click', () => {
          t3State.balanceDue = 0;
          t3State.claims = t3State.claims.map((c) => ({ ...c, status: 'Paid' }));
          const balEl = viewT3.querySelector('.t3-pmeta-val.is-due');
          if (balEl) {
            balEl.textContent = '$0.00';
            balEl.style.color = '#16a34a';
          }
          showToast('Collected $85.00 payment. Balance is now $0.00.');
          renderPatientTab('billing');
        });
      } else if (key === 'care-plans') {
        tabHost.innerHTML = `
          <section class="t3-card t3-section-card">
            <div class="t3-card-head">
              <h2 class="t3-card-title">Active Care Plans — Hypertension &amp; Lipid Management</h2>
              <span class="t3-pill is-blue">${t3State.carePlans.filter((g) => g.done).length}/${t3State.carePlans.length} Goals Met</span>
            </div>
            <div class="t3-panel-grid-2">
              ${t3State.carePlans.map((g) => `
                <div class="t3-subcard">
                  <label class="t3-task-item" style="font-weight:700;font-size:13px;">
                    <input type="checkbox" data-t3-cp="${escapeHtml(g.id)}" ${g.done ? 'checked' : ''} />
                    <span>${escapeHtml(g.title)}</span>
                  </label>
                  <p style="font-size:12px;color:#4a5568;margin:6px 0 8px;line-height:1.45;">${escapeHtml(g.detail)}</p>
                  <div style="display:flex;justify-content:space-between;font-size:11px;color:#6b778c;"><span>Progress</span><strong>${g.done ? 100 : g.progress}%</strong></div>
                  <div class="t3-progress-track"><div class="t3-progress-fill" style="width:${g.done ? 100 : g.progress}%;background:${g.done ? '#16a34a' : '#1a73e8'};"></div></div>
                </div>`).join('')}
            </div>
          </section>`;
        tabHost.querySelectorAll('[data-t3-cp]').forEach((chk) => {
          chk.addEventListener('change', () => {
            const g = t3State.carePlans.find((x) => x.id === chk.dataset.t3Cp);
            if (g) {
              g.done = chk.checked;
              renderPatientTab('care-plans');
            }
          });
        });
      } else if (key === 'communications') {
        tabHost.innerHTML = `
          <section class="t3-card t3-section-card">
            <div class="t3-card-head">
              <h2 class="t3-card-title">Patient Communications — Sarah Thompson</h2>
              <span class="t3-pill is-green">Portal Messaging Active</span>
            </div>
            <div class="t3-comm-thread" id="t3CommThread">
              ${t3State.messages.map((m) => `
                <div class="t3-msg-bubble ${m.outbound ? 'is-outbound' : ''}">
                  <div class="t3-msg-meta">${escapeHtml(m.sender)} · ${escapeHtml(m.time)}</div>
                  <div>${escapeHtml(m.text)}</div>
                </div>`).join('')}
            </div>
            <form class="t3-reply-bar" id="t3ReplyForm">
              <input type="text" id="t3ReplyInput" placeholder="Write a message to Sarah Thompson..." autocomplete="off" />
              <button type="submit" class="t3-btn-primary-sm">Send Message</button>
            </form>
          </section>`;
        document.getElementById('t3ReplyForm')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const inp = document.getElementById('t3ReplyInput');
          const txt = inp?.value.trim();
          if (!txt) return;
          t3State.messages.push({ sender: 'Dr. James Carter, MD', time: 'Just now', text: txt, outbound: true });
          renderPatientTab('communications');
        });
      }
    };

    const renderCenterTab = (key) => {
      if (!centerOverview || !centerHost) return;
      if (key === 'clinical-overview') {
        centerOverview.hidden = false;
        centerHost.hidden = true;
        return;
      }
      centerOverview.hidden = true;
      centerHost.hidden = false;

      if (key === 'labs') {
        centerHost.innerHTML = `
          <div class="t3-table-wrap"><table class="t3-table">
            <thead><tr><th>Lab Test</th><th>Result</th><th>Reference Range</th><th>Date</th><th>Flag</th></tr></thead>
            <tbody>
              <tr><td><strong>Total Cholesterol</strong></td><td>212 mg/dL</td><td>&lt; 200 mg/dL</td><td>Apr 18, 2024</td><td><span class="t3-pill is-amber">Borderline High</span></td></tr>
              <tr><td><strong>LDL Cholesterol</strong></td><td>128 mg/dL</td><td>&lt; 100 mg/dL</td><td>Apr 18, 2024</td><td><span class="t3-pill is-amber">High</span></td></tr>
              <tr><td><strong>HbA1c</strong></td><td>5.6 %</td><td>4.0 – 5.6 %</td><td>Apr 18, 2024</td><td><span class="t3-pill is-green">Normal</span></td></tr>
              <tr><td><strong>eGFR (Kidney)</strong></td><td>94 mL/min</td><td>&gt; 60 mL/min</td><td>Apr 18, 2024</td><td><span class="t3-pill is-green">Normal</span></td></tr>
              <tr><td><strong>Potassium (K+)</strong></td><td>4.2 mEq/L</td><td>3.5 – 5.1 mEq/L</td><td>Apr 18, 2024</td><td><span class="t3-pill is-green">Normal</span></td></tr>
            </tbody>
          </table></div>`;
      } else if (key === 'imaging') {
        centerHost.innerHTML = `
          <div class="t3-table-wrap"><table class="t3-table">
            <thead><tr><th>Study</th><th>Date</th><th>Ordering MD</th><th>Impression</th><th>Status</th></tr></thead>
            <tbody>
              <tr><td><strong>Chest X-Ray (PA &amp; Lateral)</strong></td><td>Jan 15, 2024</td><td>Dr. James Carter</td><td>Normal cardiopulmonary silhouette; clear lung fields.</td><td><span class="t3-pill is-green">Final</span></td></tr>
              <tr><td><strong>Carotid Duplex Ultrasound</strong></td><td>Oct 10, 2023</td><td>Dr. James Carter</td><td>No hemodynamically significant stenosis bilaterally.</td><td><span class="t3-pill is-green">Final</span></td></tr>
            </tbody>
          </table></div>`;
      } else if (key === 'procedures') {
        centerHost.innerHTML = `
          <div class="t3-table-wrap"><table class="t3-table">
            <thead><tr><th>Procedure</th><th>CPT</th><th>Date</th><th>Outcome</th></tr></thead>
            <tbody>
              <tr><td><strong>12-Lead Electrocardiogram (ECG)</strong></td><td>93000</td><td>Jan 15, 2024</td><td>Normal sinus rhythm, 68 bpm; no acute ST-T changes.</td></tr>
              <tr><td><strong>Influenza Quadrivalent Vaccine</strong></td><td>90686</td><td>Oct 04, 2023</td><td>Administered left deltoid; no adverse reaction.</td></tr>
            </tbody>
          </table></div>`;
      } else if (key === 'notes') {
        centerHost.innerHTML = `
          <div style="display:flex;flex-direction:column;gap:10px;">
            <div class="t3-subcard">
              <div class="t3-card-head" style="margin-bottom:4px;"><strong>Apr 18, 2024 — Hypertension Follow-up Note</strong><span class="t3-pill is-green">Signed</span></div>
              <p style="font-size:12px;color:#4a5568;line-height:1.45;">Patient is stable on Lisinopril 10 mg daily and Atorvastatin 20 mg nightly. Home BP logs average 124/76 mmHg. Encouraged continued low-sodium diet and 150 min/week exercise. Recheck lipids and BMP in 3 months.</p>
            </div>
            <div class="t3-subcard">
              <div class="t3-card-head" style="margin-bottom:4px;"><strong>Jan 15, 2024 — Annual Preventive Physical</strong><span class="t3-pill is-green">Signed</span></div>
              <p style="font-size:12px;color:#4a5568;line-height:1.45;">Comprehensive exam unremarkable. ECG normal sinus rhythm. Ordered annual mammogram screening and routine metabolic panel.</p>
            </div>
          </div>`;
      } else if (key === 'care-gaps') {
        centerHost.innerHTML = `
          <div class="t3-table-wrap"><table class="t3-table">
            <thead><tr><th>Care Gap Measure</th><th>Due Date</th><th>Priority</th><th>Action</th></tr></thead>
            <tbody>
              <tr><td><strong>Tdap Booster Immunization</strong></td><td>Due Jun 2024</td><td><span class="t3-pill is-amber">Due Soon</span></td><td><button type="button" class="t3-outline-btn" data-t3-gap="Tdap Booster">Order</button></td></tr>
              <tr><td><strong>Annual Screening Mammogram</strong></td><td>Due Jul 2024</td><td><span class="t3-pill is-blue">Open</span></td><td><button type="button" class="t3-outline-btn" data-t3-gap="Mammogram">Order</button></td></tr>
              <tr><td><strong>Fasting Lipid Panel Recheck</strong></td><td>Due Jul 2024</td><td><span class="t3-pill is-blue">Open</span></td><td><button type="button" class="t3-outline-btn" data-t3-gap="Lipid Panel">Order</button></td></tr>
            </tbody>
          </table></div>`;
        centerHost.querySelectorAll('[data-t3-gap]').forEach((btn) => {
          btn.addEventListener('click', () => {
            btn.textContent = 'Ordered ✓';
            btn.disabled = true;
            showToast(`Ordered ${btn.dataset.t3Gap} for Sarah Thompson.`);
          });
        });
      }
    };

    pTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        pTabs.forEach((t) => {
          const act = t === tab;
          t.classList.toggle('is-active', act);
          t.setAttribute('aria-selected', String(act));
        });
        renderPatientTab(tab.dataset.t3Ptab);
      });
    });

    cTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        cTabs.forEach((t) => {
          const act = t === tab;
          t.classList.toggle('is-active', act);
          t.setAttribute('aria-selected', String(act));
        });
        renderCenterTab(tab.dataset.t3Ctab);
      });
    });

    // Overview quick-action wiring
    viewT3.querySelector('.t3-appt-foot .t3-outline-btn')?.addEventListener('click', (e) => {
      t3State.checkedIn = true;
      t3State.appointments[0].status = 'Checked In';
      e.currentTarget.textContent = 'Checked In ✓';
      e.currentTarget.disabled = true;
      showToast('Sarah Thompson checked in for May 30, 2024 9:15 AM visit.');
    });

    viewT3.querySelector('.t3-patient-meta-grid .t3-outline-btn')?.addEventListener('click', () => {
      pTabs.forEach((t) => t.classList.toggle('is-active', t.dataset.t3Ptab === 'history'));
      renderPatientTab('history');
    });

    viewT3.querySelector('.t3-visit-card .t3-link')?.addEventListener('click', () => {
      cTabs.forEach((t) => t.classList.toggle('is-active', t.dataset.t3Ctab === 'notes'));
      renderCenterTab('notes');
    });

    viewT3.querySelectorAll('.t3-add-link').forEach((btn) => {
      btn.addEventListener('click', () => {
        const isMed = btn.textContent.includes('Medication');
        const target = isMed ? 'medications' : 'history';
        pTabs.forEach((t) => t.classList.toggle('is-active', t.dataset.t3Ptab === target));
        renderPatientTab(target);
      });
    });

    document.getElementById('t3OvInsLink')?.addEventListener('click', () => {
      pTabs.forEach((t) => {
        const act = t.dataset.t3Ptab === 'insurance';
        t.classList.toggle('is-active', act);
        t.setAttribute('aria-selected', String(act));
      });
      renderPatientTab('insurance');
    });

    document.getElementById('t3OvDocsLink')?.addEventListener('click', () => {
      pTabs.forEach((t) => {
        const act = t.dataset.t3Ptab === 'documents';
        t.classList.toggle('is-active', act);
        t.setAttribute('aria-selected', String(act));
      });
      renderPatientTab('documents');
    });

    const ovTlBtns = viewT3.querySelectorAll('[data-ov-tl]');
    const ovTlItems = viewT3.querySelectorAll('.t3-ov-tl-item');
    ovTlBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.ovTl;
        ovTlBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        ovTlItems.forEach((item) => {
          item.hidden = cat !== 'all' && item.dataset.ovCat !== cat;
        });
      });
    });

    viewT3.querySelectorAll('[data-ov-note-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const note = btn.nextElementSibling;
        if (!note || !note.classList.contains('t3-ov-tl-note')) return;
        const open = note.hidden;
        note.hidden = !open;
        btn.setAttribute('aria-expanded', String(open));
        const lbl = btn.dataset.label || 'View details';
        btn.textContent = `${open ? '▾' : '▸'} ${lbl}`;
      });
    });

    try {
      const qTab = new URLSearchParams(window.location.search).get('tab');
      if (qTab && viewT3.querySelector(`[data-t3-ptab="${qTab}"]`)) {
        pTabs.forEach((t) => {
          const act = t.dataset.t3Ptab === qTab;
          t.classList.toggle('is-active', act);
          t.setAttribute('aria-selected', String(act));
        });
        renderPatientTab(qTab);
      }
    } catch {
      // ignore query param errors
    }
  })();
})();
