(() => {
  'use strict';

  const toastEl = document.getElementById('docToast');
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2500);
  };

  // Columns matching reference layout (adapted to Ojas clinic)
  const COLUMNS = [
    { key: 'gen', label: 'Dr. Arun · Gen Med' },
    { key: 'gastro', label: 'Dr. Rahul · Gastro' },
    { key: 'peds', label: 'Dr. Mehta · Peds' },
    { key: 'derm', label: 'Dr. Rao · Derm' },
    { key: 'lab', label: 'Lab & Diagnostics' },
    { key: 'follow', label: 'Follow-up Care' },
    { key: 'well', label: 'General Wellness' },
  ];

  // Hour markers (6:00 AM -> 11:00 AM, 76px per hour)
  const HOURS = ['6:00 AM', '7:00 AM', '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM'];

  // Appointment blocks (matching screenshot rhythm & colors)
  const EVENTS = [
    { id: 'e1', col: 'gen', patient: 'Natalie Johnson', time: '6:15 AM – 6:35 AM', top: 20, height: 22, color: 'is-amber', tag: 'FORM', status: 'Submitted', notes: 'General Medicine check-up. Pre-consultation form submitted.' },
    { id: 'e2', col: 'gen', patient: 'Heather McKim', time: '7:45 AM – 8:20 AM', top: 132, height: 42, color: 'is-amber', tag: 'FORM', status: 'Submitted', notes: 'Routine blood pressure review. Intake form completed.' },
    { id: 'e3', col: 'gen', patient: 'Natalie Johnson', time: '10:00 AM – 11:00 AM', top: 304, height: 74, color: 'is-amber', tag: 'FORM', status: 'Reviewed', notes: 'Follow-up consultation with lab summary reviewed.' },

    { id: 'e4', col: 'gastro', patient: 'Tia Murchinson', time: '6:30 AM – 7:05 AM', top: 38, height: 42, color: 'is-rose', tag: '', status: 'Pending', notes: 'Upper stomach pain consultation. Awaiting pre-consult form.' },
    { id: 'e5', col: 'gastro', patient: 'Julie Hagood', time: '8:15 AM – 8:35 AM', top: 170, height: 22, color: 'is-rose', tag: '', status: 'Submitted', notes: 'Acidity follow-up. Form ready for doctor review.' },

    { id: 'e6', col: 'peds', patient: 'Lindsey Walt', time: '9:35 AM – 10:05 AM', top: 266, height: 34, color: 'is-sand', tag: '', status: 'Pending', notes: 'Pediatric vaccination check. Form pending.' },

    { id: 'e7', col: 'lab', patient: 'Gayle Butler', time: '7:10 AM – 7:45 AM', top: 84, height: 42, color: 'is-mint', tag: '', status: 'Submitted', notes: 'HbA1c & fasting lipid panel review.' },
    { id: 'e8', col: 'lab', patient: 'Ashley Moore', time: '8:40 AM – 9:05 AM', top: 204, height: 24, color: 'is-mint', tag: '', status: 'Reviewed', notes: 'Thyroid panel discussed.' },
    { id: 'e9', col: 'lab', patient: 'Heather McKim', time: '9:05 AM – 10:05 AM', top: 228, height: 74, color: 'is-mint', tag: '', status: 'Submitted', notes: 'Comprehensive wellness lab review.' },

    { id: 'e10', col: 'follow', patient: 'Kartik patient', time: '10:50 AM – 11:45 AM', top: 378, height: 68, color: 'is-sand', tag: '', status: 'Submitted', notes: 'Follow-up consultation assigned to Arun Doctor.' },

    { id: 'e11', col: 'well', patient: 'Julie Hagood', time: '9:05 AM – 10:05 AM', top: 228, height: 74, color: 'is-blue', tag: '', status: 'Reviewed', notes: 'General wellness & preventive care visit.' },
  ];

  const LIST_GROUPS = [
    {
      date: 'Monday, 13 Feb 2025',
      items: [
        { id: 'l1', timeRange: '8:30am – 9:30am', duration: '1hour', patient: 'Natalie Johnson', email: 'natalie.johnson@example.com', phone: '+91 98102 57620', service: 'General Medicine Consultation', col: 'gen', action: 'Checked-In', formStatus: 'Submitted', visitType: 'medical' },
        { id: 'l2', timeRange: '9:30am – 9:45am', duration: '15min', patient: 'Tia Murchinson', email: 'tia.murchinson@example.com', phone: '+91 98104 41209', service: 'Gastroenterology Evaluation', col: 'gastro', action: 'Cancelled', formStatus: 'Pending', visitType: 'medical' },
        { id: 'l3', timeRange: '5:30pm – 7:30pm', duration: '2hour', patient: 'Kartik patient', email: 'kartik.patient@example.com', phone: '+91 98765 43210', service: 'Follow-up Care Consultation', col: 'follow', action: 'Re-Schedule', formStatus: 'Submitted', visitType: 'followup' },
      ],
    },
    {
      date: 'Tuesday, 14 Feb 2025',
      items: [
        { id: 'l4', timeRange: '8:30am – 9:30am', duration: '1hour', patient: 'Heather McKim', email: 'heather.mckim@example.com', phone: '+91 98111 22440', service: 'Lab & Diagnostics Review', col: 'lab', action: 'Checked-In', formStatus: 'Submitted', visitType: 'followup' },
        { id: 'l5', timeRange: '9:30am – 9:45am', duration: '15min', patient: 'Julie Hagood', email: 'julie.hagood@example.com', phone: '+91 98220 33115', service: 'Dermatology Consultation', col: 'derm', action: 'Cancelled', formStatus: 'Pending', visitType: 'medical' },
        { id: 'l6', timeRange: '5:30pm – 7:30pm', duration: '2hour', patient: 'Gayle Butler', email: 'gayle.butler@example.com', phone: '+91 98330 77882', service: 'General Wellness Check-up', col: 'well', action: 'Re-Schedule', formStatus: 'Pending', visitType: 'followup' },
      ],
    },
  ];

  const ACTION_CYCLE = ['Checked-In', 'Cancelled', 'Re-Schedule'];

  const renderActionPill = (item) => {
    if (item.action === 'Checked-In') {
      return `<button type="button" class="cal-action-select-pill is-checkedin" data-list-action="${item.id}" title="Click to change status">
        <span class="cal-action-left"><span class="cal-action-ico">✓</span><span>Checked-In</span></span>
        <span class="cal-action-chev">▾</span>
      </button>`;
    }
    if (item.action === 'Cancelled') {
      return `<button type="button" class="cal-action-select-pill is-cancelled" data-list-action="${item.id}" title="Click to change status">
        <span class="cal-action-left"><span class="cal-action-ico">✕</span><span>Cancelled</span></span>
        <span class="cal-action-chev">▾</span>
      </button>`;
    }
    return `<button type="button" class="cal-action-select-pill is-reschedule" data-list-action="${item.id}" title="Click to change status">
      <span class="cal-action-left"><span class="cal-action-ico">📅</span><span>Re-Schedule</span></span>
      <span class="cal-action-chev">▾</span>
    </button>`;
  };

  let viewMode = 'grid';
  let searchQuery = '';
  let serviceFilter = 'all';
  let kpiFilter = null; // null | 'all' | 'upcoming' | 'submitted' | 'pending' | 'medical' | 'followup'
  let page = 1;
  const totalPages = 9;
  const dates = [
    'Sunday, 11 Feb 2025',
    'Monday, 12 Feb 2025',
    'Tuesday, 13 Feb 2025',
    'Wednesday, 14 Feb 2025',
  ];
  let dateIdx = 1;

  const gridEl = document.getElementById('calGridTable');
  const gridWrap = document.getElementById('calGridView');
  const listWrap = document.getElementById('calListView');
  const dateLabel = document.getElementById('calDateLabel');
  const pageLabel = document.getElementById('calPageLabel');

  const getFilteredEvents = () =>
    EVENTS.filter((e) => {
      if (serviceFilter !== 'all' && e.col !== serviceFilter) return false;
      if (searchQuery) {
        const colName = COLUMNS.find((c) => c.key === e.col)?.label || '';
        const q = searchQuery.toLowerCase();
        return e.patient.toLowerCase().includes(q) || colName.toLowerCase().includes(q);
      }
      return true;
    });

  const renderCalendar = () => {
    const filtered = getFilteredEvents();

    if (viewMode === 'grid') {
      if (gridWrap) gridWrap.hidden = false;
      if (listWrap) listWrap.hidden = true;
      if (!gridEl) return;

      const headHtml =
        `<div class="cal-col-head"><span></span></div>` +
        COLUMNS.map(
          (c) => `<div class="cal-col-head"><span title="${c.label}">${c.label}</span><span class="cal-col-dots" aria-hidden="true">⋮</span></div>`
        ).join('');

      const timeColHtml =
        `<div class="cal-time-col">` +
        HOURS.map((h) => `<div class="cal-time-slot">${h}</div>`).join('') +
        `</div>`;

      const resColsHtml = COLUMNS.map((c) => {
        const evs = filtered.filter((e) => e.col === c.key);
        const evHtml = evs
          .map(
            (e) => `
            <button
              type="button"
              class="cal-event ${e.color} ${e.status === 'Reviewed' ? 'is-reviewed' : ''}"
              style="top:${e.top}px;height:${e.height}px;"
              data-ev-id="${e.id}"
              title="${e.patient} · ${e.time} (${e.status})"
            >
              <span>${e.patient}</span>
              ${e.tag ? `<span class="cal-ev-tag">${e.tag}</span>` : ''}
            </button>`
          )
          .join('');
        return `<div class="cal-res-col">${evHtml}</div>`;
      }).join('');

      gridEl.innerHTML = headHtml + timeColHtml + resColsHtml;
      gridEl.querySelectorAll('[data-ev-id]').forEach((btn) => {
        btn.addEventListener('click', () => openEventModal(btn.dataset.evId));
      });
    } else {
      if (gridWrap) gridWrap.hidden = true;
      if (listWrap) listWrap.hidden = false;
      if (!listWrap) return;

      const matchesKpi = (it) => {
        if (!kpiFilter || kpiFilter === 'all') return true;
        if (kpiFilter === 'upcoming') return it.action !== 'Cancelled';
        if (kpiFilter === 'submitted') return it.formStatus === 'Submitted';
        if (kpiFilter === 'pending') return it.formStatus === 'Pending';
        if (kpiFilter === 'medical') return it.visitType === 'medical';
        if (kpiFilter === 'followup') return it.visitType === 'followup';
        return true;
      };

      const q = searchQuery.toLowerCase();
      const groupsHtml = LIST_GROUPS.map((g) => {
        const items = g.items.filter((it) => {
          if (!matchesKpi(it)) return false;
          if (serviceFilter !== 'all' && it.col !== serviceFilter) return false;
          if (q) {
            return it.patient.toLowerCase().includes(q) || it.service.toLowerCase().includes(q);
          }
          return true;
        });
        if (!items.length) return '';
        return `
          <div class="cal-day-group">
            <h3 class="cal-day-heading">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              <span>${g.date}</span>
            </h3>
            <div class="cal-day-table">
              <div class="cal-dl-head">
                <span>Time &amp; Duration</span>
                <span>Patient Name</span>
                <span></span>
                <span>Service</span>
                <span>Action</span>
              </div>
              ${items.map((it) => `
                <div class="cal-dl-row">
                  <div class="cal-dl-time">
                    <strong>${it.timeRange},</strong>
                    <small>${it.duration}</small>
                  </div>
                  <button type="button" class="cal-dl-patient" data-list-open="${it.id}">${it.patient}</button>
                  <div class="cal-dl-contact">
                    <span>${it.email}</span>
                    <span>${it.phone}</span>
                  </div>
                  <span class="cal-dl-service">${it.service}</span>
                  <div class="cal-dl-action-wrap">${renderActionPill(it)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      }).join('');

      listWrap.innerHTML = groupsHtml || `<div class="cal-day-table"><div class="cal-dl-empty">No matching appointments found.</div></div>`;

      listWrap.querySelectorAll('[data-list-action]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.listAction;
          for (const g of LIST_GROUPS) {
            const found = g.items.find((x) => x.id === id);
            if (found) {
              const next = ACTION_CYCLE[(ACTION_CYCLE.indexOf(found.action) + 1) % ACTION_CYCLE.length];
              found.action = next;
              renderCalendar();
              showToast(`${found.patient} updated to ${next}.`);
              break;
            }
          }
        });
      });

      listWrap.querySelectorAll('[data-list-open]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.listOpen;
          for (const g of LIST_GROUPS) {
            const found = g.items.find((x) => x.id === id);
            if (found && modal) {
              const badge = document.getElementById('calApptBadge');
              document.getElementById('calApptTitle').textContent = found.patient;
              document.getElementById('calApptSub').textContent = `${g.date} · ${found.timeRange} (${found.duration})`;
              document.getElementById('calApptCol').textContent = found.service;
              document.getElementById('calApptTime').textContent = `${found.timeRange} (${found.duration})`;
              document.getElementById('calApptNotes').textContent = `Contact: ${found.email} · ${found.phone} · Status: ${found.action}`;
              if (badge) {
                badge.textContent = `● ${found.action.toUpperCase()}`;
                badge.style.background = found.action === 'Checked-In' ? '#ecfdf5' : found.action === 'Cancelled' ? '#fef2f2' : '#e6f0fd';
                badge.style.color = found.action === 'Checked-In' ? '#047857' : found.action === 'Cancelled' ? '#b91c1c' : '#2158b4';
              }
              const markBtn = document.getElementById('calMarkReviewedBtn');
              if (markBtn) markBtn.hidden = true;
              modal.hidden = false;
              break;
            }
          }
        });
      });
    }
  };

  // Event detail / Form review modal
  const modal = document.getElementById('calApptModal');
  let activeEvent = null;
  const openEventModal = (id) => {
    const ev = EVENTS.find((e) => e.id === id);
    if (!ev || !modal) return;
    activeEvent = ev;
    const colName = COLUMNS.find((c) => c.key === ev.col)?.label || '';
    const badge = document.getElementById('calApptBadge');
    const title = document.getElementById('calApptTitle');
    const sub = document.getElementById('calApptSub');
    const colEl = document.getElementById('calApptCol');
    const timeEl = document.getElementById('calApptTime');
    const notesEl = document.getElementById('calApptNotes');
    const markBtn = document.getElementById('calMarkReviewedBtn');

    if (title) title.textContent = ev.patient;
    if (sub) sub.textContent = `${dateLabel?.textContent || 'Monday, 12 Feb 2025'} · ${ev.time}`;
    if (colEl) colEl.textContent = colName;
    if (timeEl) timeEl.textContent = ev.time;
    if (notesEl) notesEl.textContent = ev.notes;
    if (badge) {
      if (ev.status === 'Reviewed') {
        badge.textContent = '✓ FORM REVIEWED';
        badge.style.background = '#e6f0fd';
        badge.style.color = '#2158b4';
      } else if (ev.status === 'Submitted') {
        badge.textContent = '● FORM SUBMITTED';
        badge.style.background = '#ecfdf5';
        badge.style.color = '#047857';
      } else {
        badge.textContent = '● FORM PENDING';
        badge.style.background = '#fffbeb';
        badge.style.color = '#b45309';
      }
    }
    if (markBtn) markBtn.hidden = ev.status !== 'Submitted';
    modal.hidden = false;
  };

  const closeModal = () => { if (modal) modal.hidden = true; };
  modal?.querySelectorAll('[data-cal-close]').forEach((b) => b.addEventListener('click', closeModal));
  modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.getElementById('calMarkReviewedBtn')?.addEventListener('click', () => {
    if (!activeEvent) return;
    activeEvent.status = 'Reviewed';
    renderCalendar();
    closeModal();
    showToast(`${activeEvent.patient}'s form marked as Reviewed.`);
  });

  // KPI cards act as interactive list-view filters
  const kpiBtns = Array.from(document.querySelectorAll('[data-kpi-filter]'));
  const syncKpiActive = () => {
    kpiBtns.forEach((b) => {
      const active = b.dataset.kpiFilter === kpiFilter;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
  };
  kpiBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.kpiFilter;
      if (kpiFilter === filter) {
        kpiFilter = null;
        syncKpiActive();
        renderCalendar();
        showToast('Showing all appointments.');
        return;
      }
      kpiFilter = filter;
      viewMode = 'list';
      document.querySelectorAll('[data-cal-mode]').forEach((b) => b.classList.toggle('is-active', b.dataset.calMode === 'list'));
      syncKpiActive();
      renderCalendar();
      const label = btn.querySelector('.cal-kpi-label')?.textContent?.trim() || 'Filtered';
      showToast(`Filtered list view: ${label}.`);
    });
  });

  // Controls
  document.getElementById('calSearchInput')?.addEventListener('input', (e) => {
    searchQuery = e.target.value.trim();
    renderCalendar();
  });
  document.getElementById('calServiceSelect')?.addEventListener('change', (e) => {
    serviceFilter = e.target.value;
    renderCalendar();
  });
  document.getElementById('calResetFilterBtn')?.addEventListener('click', () => {
    searchQuery = '';
    serviceFilter = 'all';
    kpiFilter = null;
    syncKpiActive();
    const inp = document.getElementById('calSearchInput');
    const sel = document.getElementById('calServiceSelect');
    if (inp) inp.value = '';
    if (sel) sel.value = 'all';
    renderCalendar();
    showToast('Filters reset.');
  });

  document.querySelectorAll('[data-cal-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      viewMode = btn.dataset.calMode;
      document.querySelectorAll('[data-cal-mode]').forEach((b) => b.classList.toggle('is-active', b === btn));
      if (viewMode === 'list') {
        if (dateLabel) dateLabel.textContent = '13 Feb, 2025 - 19 Feb, 2025';
        document.querySelectorAll('[data-range]').forEach((b) => b.classList.toggle('is-active', b.dataset.range === 'Week'));
      } else {
        if (dateLabel) dateLabel.textContent = dates[dateIdx];
        document.querySelectorAll('[data-range]').forEach((b) => b.classList.toggle('is-active', b.dataset.range === 'Today'));
      }
      renderCalendar();
    });
  });
  document.querySelectorAll('[data-range]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-range]').forEach((b) => b.classList.toggle('is-active', b === btn));
      showToast(`Showing ${btn.dataset.range} schedule.`);
    });
  });

  document.getElementById('calPrevDay')?.addEventListener('click', () => {
    dateIdx = (dateIdx - 1 + dates.length) % dates.length;
    if (dateLabel) dateLabel.textContent = dates[dateIdx];
  });
  document.getElementById('calNextDay')?.addEventListener('click', () => {
    dateIdx = (dateIdx + 1) % dates.length;
    if (dateLabel) dateLabel.textContent = dates[dateIdx];
  });

  document.getElementById('calPagePrev')?.addEventListener('click', () => {
    page = Math.max(1, page - 1);
    if (pageLabel) pageLabel.textContent = `${page} / ${totalPages}`;
  });
  document.getElementById('calPageNext')?.addEventListener('click', () => {
    page = Math.min(totalPages, page + 1);
    if (pageLabel) pageLabel.textContent = `${page} / ${totalPages}`;
  });

  document.getElementById('calAddApptBtn')?.addEventListener('click', () => {
    showToast('Add an Appointment preview — connect booking API to save new slots.');
  });

  // =========================================================================
  // PATIENTS VIEW
  // =========================================================================
  const PATIENTS = [
    {
      id: 'p1',
      name: 'Kartik patient',
      status: 'Active',
      shared: true,
      age: 35,
      gender: 'male',
      phone: '+915643456323',
      lastVisit: 'Dec 22, 2026',
      records: 0,
    },
  ];

  const escapeHtml = (str) =>
    String(str ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[ch]));

  const getInitials = (name) =>
    String(name || 'P')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() || '')
      .join('') || 'P';

  const patState = {
    search: '',
    status: 'all',
    ageFrom: '',
    ageTo: '',
    page: 1,
    pageSize: 10,
    editingId: null,
  };

  const patStatTotal = document.getElementById('patStatTotal');
  const patStatActive = document.getElementById('patStatActive');
  const patStatRecords = document.getElementById('patStatRecords');
  const patListBody = document.getElementById('patListBody');
  const patShowingText = document.getElementById('patShowingText');
  const patPageNums = document.getElementById('patPageNums');
  const patPagePrev = document.getElementById('patPagePrev');
  const patPageNext = document.getElementById('patPageNext');

  const patSearchInput = document.getElementById('patSearchInput');
  const patStatusSelect = document.getElementById('patStatusSelect');
  const patAgeFromInput = document.getElementById('patAgeFrom');
  const patAgeToInput = document.getElementById('patAgeTo');

  const patModal = document.getElementById('patEditModal');
  const patForm = document.getElementById('patEditForm');
  const patModalTitle = document.getElementById('patModalTitle');
  const patTabBtns = Array.from(document.querySelectorAll('[data-pat-tab]'));
  const patTabBasic = document.getElementById('patTabBasic');
  const patTabClinical = document.getElementById('patTabClinical');
  const patNextBtn = document.getElementById('patNextBtn');
  const patSaveBtn = document.getElementById('patSaveBtn');

  const setPatientTab = (tabName) => {
    const isBasic = tabName === 'basic';
    patTabBtns.forEach((b) => {
      const active = b.dataset.patTab === tabName;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    if (patTabBasic) patTabBasic.hidden = !isBasic;
    if (patTabClinical) patTabClinical.hidden = isBasic;
    if (patNextBtn) patNextBtn.hidden = !isBasic;
    if (patSaveBtn) patSaveBtn.hidden = isBasic;
  };

  patTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => setPatientTab(btn.dataset.patTab));
  });

  patNextBtn?.addEventListener('click', () => {
    const nameInput = document.getElementById('patFormName');
    if (nameInput && !nameInput.value.trim()) {
      nameInput.reportValidity();
      nameInput.focus();
      return;
    }
    setPatientTab('clinical');
  });

  const patFormClinicalNotes = document.getElementById('patFormClinicalNotes');
  const patNotesCount = document.getElementById('patNotesCount');
  const patFormDob = document.getElementById('patFormDob');
  const patFormAge = document.getElementById('patFormAge');

  const updateNotesCount = () => {
    if (!patNotesCount || !patFormClinicalNotes) return;
    patNotesCount.textContent = `${patFormClinicalNotes.value.length}/1000`;
  };
  patFormClinicalNotes?.addEventListener('input', updateNotesCount);

  patFormDob?.addEventListener('change', () => {
    if (!patFormDob.value || !patFormAge) return;
    const dob = new Date(patFormDob.value);
    if (Number.isNaN(dob.getTime())) return;
    const today = new Date();
    let years = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) years -= 1;
    if (years >= 0 && years <= 120) patFormAge.value = String(years);
  });

  const getFilteredPatients = () => {
    const q = patState.search.toLowerCase();
    const minAge = patState.ageFrom !== '' ? Number(patState.ageFrom) : null;
    const maxAge = patState.ageTo !== '' ? Number(patState.ageTo) : null;

    return PATIENTS.filter((p) => {
      if (patState.status !== 'all' && p.status !== patState.status) return false;
      if (minAge !== null && !Number.isNaN(minAge) && p.age < minAge) return false;
      if (maxAge !== null && !Number.isNaN(maxAge) && p.age > maxAge) return false;
      if (q) {
        const hay = `${p.name} ${p.phone} ${p.gender} ${p.lastVisit}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  };

  const renderPatients = () => {
    if (!patListBody) return;

    const totalAll = PATIENTS.length;
    const activeAll = PATIENTS.filter((p) => p.status === 'Active').length;
    const recordsAll = PATIENTS.reduce((sum, p) => sum + (Number(p.records) || 0), 0);

    if (patStatTotal) patStatTotal.textContent = String(totalAll);
    if (patStatActive) patStatActive.textContent = String(activeAll);
    if (patStatRecords) patStatRecords.textContent = String(recordsAll);

    const filtered = getFilteredPatients();
    const totalPagesPat = Math.max(1, Math.ceil(filtered.length / patState.pageSize));
    if (patState.page > totalPagesPat) patState.page = totalPagesPat;

    const startIdx = (patState.page - 1) * patState.pageSize;
    const pageItems = filtered.slice(startIdx, startIdx + patState.pageSize);

    const headHtml = `
      <div class="pat-table-head" aria-hidden="true">
        <span>Patient</span>
        <span>Age / Gender</span>
        <span>Contact</span>
        <span>Last Visit</span>
        <span>Records</span>
        <span>Status</span>
        <span class="pat-col-right">Actions</span>
      </div>
    `;

    if (!pageItems.length) {
      patListBody.innerHTML = `${headHtml}<div class="pat-empty">No patients match your current filters.</div>`;
    } else {
      const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '—');
      const rowsHtml = pageItems.map((p) => {
        const isActive = p.status === 'Active';
        const recCount = Number(p.records) || 0;
        return `
          <div class="pat-row ${isActive ? '' : 'is-inactive'}">
            <div class="pat-cell-patient">
              <div class="pat-row-avatar" aria-hidden="true">${escapeHtml(getInitials(p.name))}</div>
              <div class="pat-patient-text">
                <span class="pat-name">${escapeHtml(p.name)}</span>
                ${p.shared ? `
                  <span class="pat-shared-tag">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                    <span>Shared with you</span>
                  </span>` : `<span class="pat-cell-sub">Clinic patient</span>`}
              </div>
            </div>

            <div class="pat-cell-stack">
              <span class="pat-cell-primary">${escapeHtml(p.age)} yrs</span>
              <span class="pat-cell-sub">${escapeHtml(cap(p.gender))}</span>
            </div>

            <span class="pat-cell-icon">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              <span>${escapeHtml(p.phone)}</span>
            </span>

            <span class="pat-cell-icon">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              <span>${escapeHtml(p.lastVisit || '—')}</span>
            </span>

            <div>
              <span class="pat-records-pill ${recCount > 0 ? 'has-records' : ''}">${recCount}</span>
            </div>

            <div>
              <span class="pat-badge ${isActive ? 'is-active' : 'is-inactive'}">
                <span class="pat-status-dot" aria-hidden="true"></span>
                <span>${escapeHtml(p.status)}</span>
              </span>
            </div>

            <div class="pat-actions">
              <button type="button" class="pat-act-btn is-edit" data-pat-edit="${escapeHtml(p.id)}">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>
                <span>Edit</span>
              </button>
              <button type="button" class="pat-act-btn is-toggle ${isActive ? '' : 'is-activate'}" data-pat-toggle="${escapeHtml(p.id)}">
                ${isActive ? 'Make inactive' : 'Make active'}
              </button>
            </div>
          </div>
        `;
      }).join('');
      patListBody.innerHTML = headHtml + rowsHtml;
    }

    if (patShowingText) {
      if (!filtered.length) {
        patShowingText.textContent = 'Showing 0 of 0';
      } else {
        const from = startIdx + 1;
        const to = startIdx + pageItems.length;
        patShowingText.textContent = `Showing ${from}–${to} of ${filtered.length}`;
      }
    }

    if (patPagePrev) patPagePrev.disabled = patState.page <= 1;
    if (patPageNext) patPageNext.disabled = patState.page >= totalPagesPat;

    if (patPageNums) {
      patPageNums.innerHTML = Array.from({ length: totalPagesPat }, (_, i) => {
        const num = i + 1;
        return `<button type="button" class="pat-page-btn ${num === patState.page ? 'is-active' : ''}" data-pat-page="${num}">${num}</button>`;
      }).join('');
      patPageNums.querySelectorAll('[data-pat-page]').forEach((b) => {
        b.addEventListener('click', () => {
          patState.page = Number(b.dataset.patPage);
          renderPatients();
        });
      });
    }

    patListBody.querySelectorAll('[data-pat-edit]').forEach((btn) => {
      btn.addEventListener('click', () => openPatientModal(btn.dataset.patEdit));
    });

    patListBody.querySelectorAll('[data-pat-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = PATIENTS.find((x) => x.id === btn.dataset.patToggle);
        if (!target) return;
        target.status = target.status === 'Active' ? 'Inactive' : 'Active';
        renderPatients();
        showToast(`${target.name} marked as ${target.status}.`);
      });
    });
  };

  const applyPatientFilters = () => {
    patState.search = patSearchInput?.value.trim() || '';
    patState.status = patStatusSelect?.value || 'all';
    patState.ageFrom = patAgeFromInput?.value.trim() || '';
    patState.ageTo = patAgeToInput?.value.trim() || '';
    patState.page = 1;
    renderPatients();
  };

  document.getElementById('patApplyFiltersBtn')?.addEventListener('click', applyPatientFilters);
  patSearchInput?.addEventListener('input', applyPatientFilters);
  patStatusSelect?.addEventListener('change', applyPatientFilters);
  [patAgeFromInput, patAgeToInput].forEach((inp) => {
    inp?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') applyPatientFilters();
    });
  });

  patPagePrev?.addEventListener('click', () => {
    if (patState.page > 1) {
      patState.page -= 1;
      renderPatients();
    }
  });
  patPageNext?.addEventListener('click', () => {
    patState.page += 1;
    renderPatients();
  });

  const openPatientModal = (id = null) => {
    if (!patModal || !patForm) return;
    patState.editingId = id;
    const existing = id ? PATIENTS.find((p) => p.id === id) : null;

    if (patModalTitle) patModalTitle.textContent = existing ? 'Edit Patient' : 'Add Patient';

    document.getElementById('patFormName').value = existing?.name || '';
    document.getElementById('patFormDob').value = existing?.dob || '';
    document.getElementById('patFormAge').value = existing?.age ?? '';
    document.getElementById('patFormGender').value = existing?.gender || '';
    document.getElementById('patFormWeight').value = existing?.weight ?? '';
    document.getElementById('patFormCountry').value = existing?.country || 'India (+91)';
    document.getElementById('patFormPhone').value = existing?.phone || '';
    document.getElementById('patFormEmail').value = existing?.email || '';
    document.getElementById('patFormOccupation').value = existing?.occupation || '';
    document.getElementById('patFormFamilyHistory').value = existing?.familyHistory || '';
    document.getElementById('patFormClinicalNotes').value = existing?.clinicalNotes || '';
    document.getElementById('patFormTobacco').value = existing?.tobacco || '';
    document.getElementById('patFormAlcohol').value = existing?.alcohol || '';
    document.getElementById('patFormDiet').value = existing?.diet || '';
    document.getElementById('patFormSleep').value = existing?.sleep || '';
    document.getElementById('patFormLiving').value = existing?.living || '';

    updateNotesCount();
    setPatientTab('basic');
    patModal.hidden = false;
    setTimeout(() => document.getElementById('patFormName')?.focus(), 40);
  };

  const closePatientModal = () => {
    if (patModal) patModal.hidden = true;
    patState.editingId = null;
  };

  document.getElementById('patAddBtn')?.addEventListener('click', () => openPatientModal(null));
  patModal?.querySelectorAll('[data-pat-close]').forEach((b) => b.addEventListener('click', closePatientModal));
  patModal?.addEventListener('click', (e) => { if (e.target === patModal) closePatientModal(); });

  patForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('patFormName');
    const name = nameInput?.value.trim() || '';
    if (!name) {
      setPatientTab('basic');
      nameInput?.focus();
      return;
    }

    const payload = {
      name,
      dob: document.getElementById('patFormDob').value,
      age: document.getElementById('patFormAge').value !== '' ? Number(document.getElementById('patFormAge').value) : '',
      gender: document.getElementById('patFormGender').value,
      weight: document.getElementById('patFormWeight').value !== '' ? Number(document.getElementById('patFormWeight').value) : '',
      country: document.getElementById('patFormCountry').value,
      phone: document.getElementById('patFormPhone').value.trim(),
      email: document.getElementById('patFormEmail').value.trim(),
      occupation: document.getElementById('patFormOccupation').value.trim(),
      familyHistory: document.getElementById('patFormFamilyHistory').value.trim(),
      clinicalNotes: document.getElementById('patFormClinicalNotes').value.trim(),
      tobacco: document.getElementById('patFormTobacco').value.trim(),
      alcohol: document.getElementById('patFormAlcohol').value.trim(),
      diet: document.getElementById('patFormDiet').value.trim(),
      sleep: document.getElementById('patFormSleep').value.trim(),
      living: document.getElementById('patFormLiving').value.trim(),
    };

    if (patState.editingId) {
      const target = PATIENTS.find((p) => p.id === patState.editingId);
      if (target) {
        Object.assign(target, payload);
        showToast(`${name} updated.`);
      }
    } else {
      PATIENTS.unshift({
        id: `p${Date.now()}`,
        ...payload,
        status: 'Active',
        shared: false,
        lastVisit: '—',
        records: 0,
      });
      showToast(`${name} added to Patient List.`);
    }

    closePatientModal();
    renderPatients();
  });

  // =========================================================================
  // CONSULTATIONS VIEW
  // =========================================================================
  const AVAILABLE_DOCS = [
    'Shared patient doc: shared image (1).jpg',
    'Shared patient doc: dummy_lab_report (1) (2).jpg',
  ];

  const CONSULTATIONS = [
    {
      id: 'c1',
      patient: 'Kartik patient',
      type: 'Typed transcript',
      date: '12/28/2026, 11:47:49 AM',
      status: 'Completed',
      mode: 'legacy',
      transcript: 'fsdfsdfksdfsdf',
      soap: {
        Subjective: 'Patient presented for routine follow-up via typed transcript.',
        Objective: 'Pending clinical vitals and physical examination notes.',
        Assessment: 'Initial summary generated from typed consultation note.',
        Plan: 'Review notes and create a structured SOAP draft for clinical validation.',
      },
      validation: 'stale',
      version: 'v1',
      signed: false,
      linkedDocs: [],
    },
    {
      id: 'c2',
      patient: 'Kartik patient',
      type: 'Audio upload',
      date: '12/22/2026, 3:37:47 PM',
      status: 'Completed',
      mode: 'structured',
      transcript: 'Audio consultation transcript uploaded on Dec 22, 2026 at 3:37 PM for Kartik patient.',
      soap: {
        Subjective: 'Patient reports follow-up progress and symptom updates from recent visit.',
        Objective: 'Uploaded audio reviewed; linked shared image available for reference.',
        Assessment: 'Follow-up evaluation in progress. Validation marked stale pending re-run.',
        Plan: 'Re-run full validation before signing note and confirm next follow-up date.',
      },
      validation: 'stale',
      version: 'v1',
      signed: false,
      linkedDocs: ['Shared patient doc: shared image (1).jpg'],
    },
    {
      id: 'c3',
      patient: 'Kartik patient',
      type: 'Audio upload',
      date: '12/22/2026, 3:27:54 PM',
      status: 'Completed',
      mode: 'structured',
      transcript: 'Audio consultation transcript uploaded on Dec 22, 2026 at 3:27 PM for Kartik patient.',
      soap: {
        Subjective: 'Initial check-in audio captured for symptom history review.',
        Objective: 'Audio file processed successfully.',
        Assessment: 'Preliminary draft ready for physician review.',
        Plan: 'Verify clinical accuracy and sign note once validated.',
      },
      validation: 'stale',
      version: 'v1',
      signed: false,
      linkedDocs: [],
    },
  ];

  const conState = {
    activePatient: 'Kartik patient',
    selectedId: null,
    consent: 'consented',
  };

  const conPatientSelect = document.getElementById('conPatientSelect');
  const conActivePatientName = document.getElementById('conActivePatientName');
  const conActivePatientPill = document.getElementById('conActivePatientPill');
  const conConsentStatus = document.getElementById('conConsentStatus');
  const conTranscriptInput = document.getElementById('conTranscriptInput');
  const conGenerateBtn = document.getElementById('conGenerateBtn');
  const conBetaToggle = document.getElementById('conBetaToggle');
  const conBetaPanel = document.getElementById('conBetaPanel');
  const conHistoryList = document.getElementById('conHistoryList');
  const conReviewBadges = document.getElementById('conReviewBadges');
  const conReviewBody = document.getElementById('conReviewBody');

  const syncConPatientOptions = () => {
    if (!conPatientSelect) return;
    const names = Array.from(new Set(PATIENTS.map((p) => p.name)));
    conPatientSelect.innerHTML =
      `<option value="">Select patient</option>` +
      names.map((n) => `<option value="${escapeHtml(n)}" ${n === conState.activePatient ? 'selected' : ''}>${escapeHtml(n)}</option>`).join('');
    if (conActivePatientPill) conActivePatientPill.hidden = !conState.activePatient;
    if (conActivePatientName) conActivePatientName.textContent = conState.activePatient || 'None';
  };

  const renderConsultationHistory = () => {
    if (!conHistoryList) return;
    const items = conState.activePatient
      ? CONSULTATIONS.filter((c) => c.patient === conState.activePatient)
      : [];

    if (!items.length) {
      conHistoryList.innerHTML = `<div class="con-hist-empty">${conState.activePatient ? 'No consultations recorded for this patient yet.' : 'Select a patient to view consultation history.'}</div>`;
      return;
    }

    conHistoryList.innerHTML = items.map((c) => `
      <button type="button" class="con-hist-item ${c.id === conState.selectedId ? 'is-selected' : ''}" data-con-select="${escapeHtml(c.id)}">
        <div class="con-hist-main">
          <span class="con-hist-type">${escapeHtml(c.type)}</span>
          <span class="con-hist-date">${escapeHtml(c.date)}</span>
        </div>
        <span class="con-hist-badge">${escapeHtml(c.status)}</span>
      </button>
    `).join('');

    conHistoryList.querySelectorAll('[data-con-select]').forEach((btn) => {
      btn.addEventListener('click', () => {
        conState.selectedId = btn.dataset.conSelect;
        renderConsultationHistory();
        renderConsultationReview();
      });
    });
  };

  const renderConsultationReview = () => {
    if (!conReviewBody || !conReviewBadges) return;
    const c = CONSULTATIONS.find((x) => x.id === conState.selectedId);

    if (!c) {
      conReviewBadges.innerHTML = '';
      conReviewBody.innerHTML = `
        <div class="con-empty-state">
          <div class="con-empty-ico" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
          </div>
          <h3>No consultation selected</h3>
          <p>Generate a SOAP note from a transcript, or pick a consultation from the history.</p>
        </div>
      `;
      return;
    }

    if (c.mode === 'legacy') {
      conReviewBadges.innerHTML = `<span class="con-pill is-version">${escapeHtml(c.type)}</span>`;
      conReviewBody.innerHTML = `
        <div class="con-detail-block">
          <span class="con-detail-label">Transcription</span>
          <p class="con-detail-text">${escapeHtml(c.transcript)}</p>
        </div>
        <div class="con-detail-block">
          <span class="con-detail-label">Legacy SOAP / summary</span>
          <p class="con-detail-text"><strong>SOAP Note</strong>\n<strong>Subjective:</strong> ${escapeHtml(c.soap.Subjective)}\n<strong>Objective:</strong> ${escapeHtml(c.soap.Objective)}\n<strong>Assessment:</strong> ${escapeHtml(c.soap.Assessment)}\n<strong>Plan:</strong> ${escapeHtml(c.soap.Plan)}</p>
        </div>
        <div class="con-notice-bar">
          <span>No structured SOAP draft exists for this consultation yet.</span>
          <button type="button" class="con-tb-btn is-primary" id="conCreateDraftBtn">Create structured SOAP draft</button>
        </div>
      `;
      document.getElementById('conCreateDraftBtn')?.addEventListener('click', () => {
        c.mode = 'structured';
        renderConsultationReview();
        showToast('Structured SOAP draft created.');
      });
      return;
    }

    const isValidated = c.validation === 'valid';
    conReviewBadges.innerHTML = `
      <span class="con-pill is-draft">${c.signed ? 'signed' : 'draft'}</span>
      <span class="con-pill ${isValidated ? 'is-valid' : 'is-stale'}">${isValidated ? 'Validated' : 'Validation stale'}</span>
      <span class="con-pill is-version">${escapeHtml(c.version)}</span>
    `;

    const docsHtml = c.linkedDocs.length
      ? c.linkedDocs.map((d, idx) => `
          <div class="con-doc-row">
            <span>${escapeHtml(d)}</span>
            <button type="button" class="con-tb-btn is-danger" data-unlink-idx="${idx}">Unlink</button>
          </div>
        `).join('')
      : `<p class="con-cell-sub" style="margin:0;">No documents linked yet.</p>`;

    const sections = ['Subjective', 'Objective', 'Assessment', 'Plan'];
    conReviewBody.innerHTML = `
      <div class="con-detail-block">
        <details class="con-transcript-details">
          <summary>▸ Consultation transcript</summary>
          <p>${escapeHtml(c.transcript)}</p>
        </details>
      </div>

      <div class="con-action-bar">
        <button type="button" class="con-tb-btn" id="conCopyBtn">Copy text</button>
        <button type="button" class="con-tb-btn" id="conPrintBtn">Print</button>
        <button type="button" class="con-tb-btn" id="conExportBtn">Export Draft PDF</button>
        <button type="button" class="con-tb-btn" id="conValidateBtn">Run validation</button>
        <button type="button" class="con-tb-btn" id="conRegenBtn">Regenerate</button>
        <button type="button" class="con-tb-btn is-danger" id="conDiscardBtn">Discard</button>
        <button type="button" class="con-tb-btn is-primary" id="conSignBtn" ${!isValidated || c.signed ? 'disabled' : ''} title="${!isValidated ? 'Signing unavailable: Validation is stale. Re-run full validation before signing.' : ''}">${c.signed ? 'Signed' : 'Sign Note'}</button>
      </div>

      ${!isValidated ? `
        <div class="con-notice-bar is-warn">
          <span>Signing unavailable: Validation is stale. Re-run full validation before signing.</span>
          <button type="button" class="con-tb-btn is-primary" id="conRerunValidBtn">Re-run full validation</button>
        </div>
      ` : ''}

      <div class="con-soap-grid">
        ${sections.map((sec) => `
          <div class="con-soap-section">
            <div class="con-soap-section-head">
              <strong>${sec}</strong>
              <span class="con-evidence-tag">Evidence (1)</span>
            </div>
            <textarea class="con-soap-textarea" data-soap-sec="${sec}">${escapeHtml(c.soap[sec] || '')}</textarea>
          </div>
        `).join('')}
      </div>

      <div class="con-docs-card">
        <span class="con-detail-label">Linked documents (${c.linkedDocs.length})</span>
        ${docsHtml}
        <div class="con-doc-link-bar">
          <select class="con-select" id="conDocSelect" aria-label="Select document to link">
            <option value="">Link a clinical document...</option>
            ${AVAILABLE_DOCS.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('')}
          </select>
          <button type="button" class="con-tb-btn is-primary" id="conLinkDocBtn" disabled>Link document</button>
        </div>
      </div>
    `;

    conReviewBody.querySelectorAll('[data-soap-sec]').forEach((ta) => {
      ta.addEventListener('input', () => {
        c.soap[ta.dataset.soapSec] = ta.value;
        if (c.validation === 'valid') {
          c.validation = 'stale';
        }
      });
    });

    const runValidation = () => {
      c.validation = 'valid';
      renderConsultationReview();
      showToast('Full clinical validation completed.');
    };

    document.getElementById('conValidateBtn')?.addEventListener('click', runValidation);
    document.getElementById('conRerunValidBtn')?.addEventListener('click', runValidation);
    document.getElementById('conCopyBtn')?.addEventListener('click', () => {
      const text = sections.map((s) => `${s}: ${c.soap[s]}`).join('\n');
      navigator.clipboard?.writeText(text).catch(() => {});
      showToast('SOAP note copied to clipboard.');
    });
    const buildPrintLetterhead = () => {
      const lh = document.getElementById('printLetterhead');
      if (!lh) return;
      const pat = PATIENTS.find((p) => p.name === c.patient);
      const clinicName = document.getElementById('setClinicName')?.value.trim() || 'Sector 16 Chandigarh';
      const specialty = document.getElementById('setClinicSpecialty')?.value.trim() || 'General Medicine';
      const clinicPhone = document.getElementById('setClinicPhone')?.value.trim() || '+916773334412';
      const addr1 = document.getElementById('setClinicAddr1')?.value.trim() || 'Sector 16 D';
      const city = document.getElementById('setClinicCity')?.value.trim() || 'Mohali';
      const state = document.getElementById('setClinicState')?.value.trim() || 'Punjab';
      const pin = document.getElementById('setClinicPin')?.value.trim() || '160016';
      const docEmail = document.getElementById('setAcctEmailHead')?.textContent?.trim() || 'arundoctor1@yopmail.com';
      const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '—');
      const patAgeGender = pat ? `${pat.age || '—'} yrs · ${cap(pat.gender)}` : '—';
      const patPhone = pat?.phone || '—';
      const shortDate = (c.date || '').split(',')[0] || new Date().toLocaleDateString('en-US');
      const docStatus = c.signed ? 'SIGNED' : 'DRAFT';
      const validText = c.validation === 'valid' ? 'Validated' : 'Validation pending';
      const docsHtml = c.linkedDocs.length
        ? c.linkedDocs.map((d) => `<div>${escapeHtml(d)}</div>`).join('')
        : '<div>No documents linked</div>';

      lh.innerHTML = `
        <header class="lh-top">
          <div class="lh-brand">
            <div class="lh-brand-text">
              <span class="lh-brand-name">Ojas.ai</span>
              <span class="lh-brand-slogan">Clinical Intelligence · Doctor Portal</span>
            </div>
          </div>
          <div class="lh-doc-heading">
            <h1 class="lh-doc-big">SOAP Note</h1>
            <p class="lh-doc-date">Date. ${escapeHtml(shortDate)}</p>
          </div>
        </header>

        <section class="lh-info-panel">
          <div class="lh-info-col">
            <span class="lh-info-eyebrow">Patient Details</span>
            <span class="lh-info-name">${escapeHtml(c.patient)}</span>
            <span>${escapeHtml(patAgeGender)}</span>
            <span>Last visit: ${escapeHtml(pat?.lastVisit || '—')}</span>
            <span>${escapeHtml(patPhone)}</span>
          </div>
          <div class="lh-info-col">
            <span class="lh-info-eyebrow">Attending Doctor &amp; Clinic</span>
            <span class="lh-info-name">Arun Doctor</span>
            <span>${escapeHtml(specialty)} · MBBS</span>
            <span>${escapeHtml(clinicName)}</span>
            <span>${escapeHtml(addr1)}, ${escapeHtml(city)}, ${escapeHtml(state)} ${escapeHtml(pin)}</span>
            <span>${escapeHtml(clinicPhone)}</span>
          </div>
        </section>

        <div class="lh-meta-strip">
          <span>Date: ${escapeHtml(c.date)}</span>
          <strong>Ref No: ${escapeHtml(c.id.toUpperCase())} · ${escapeHtml(c.version || 'v1')}</strong>
        </div>

        <table class="lh-table">
          <thead>
            <tr>
              <th class="lh-td-no">No</th>
              <th class="lh-td-sec">Section</th>
              <th>Clinical Summary / Findings</th>
              <th class="lh-th-right">Status</th>
            </tr>
          </thead>
          <tbody>
            ${sections.map((sec, idx) => `
              <tr>
                <td class="lh-td-no">${idx + 1}.</td>
                <td class="lh-td-sec">${sec}</td>
                <td>${escapeHtml(c.soap[sec] || '—')}</td>
                <td class="lh-td-status">Evidence (1)</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <section class="lh-summary-row">
          <div class="lh-status-callout">
            <span class="lh-callout-label">Document Status</span>
            <div class="lh-callout-box">
              <div class="lh-callout-big">${docStatus}</div>
              <div class="lh-callout-sub">${validText}</div>
            </div>
          </div>
          <div class="lh-totals">
            <div class="lh-total-line"><span>RECORD TYPE:</span><strong>${escapeHtml(c.type)}</strong></div>
            <div class="lh-total-line"><span>LINKED DOCS:</span><strong>${c.linkedDocs.length}</strong></div>
            <div class="lh-total-line is-grand"><span>VERSION:</span><span>${escapeHtml((c.version || 'v1').toUpperCase())}</span></div>
          </div>
        </section>

        <section class="lh-three-col">
          <div class="lh-col-block">
            <span class="lh-col-title">Linked Documents:</span>
            ${docsHtml}
          </div>
          <div class="lh-col-block">
            <span class="lh-col-title">Clinical Notice</span>
            <div>Confidential medical record prepared to assist the treating physician with clinical documentation and follow-up care.</div>
          </div>
          <div class="lh-sig-col">
            <span class="lh-sig-eyebrow">Attending Doctor</span>
            <span class="lh-sig-script">Arun Doctor</span>
            <span class="lh-sig-name">Arun Doctor</span>
          </div>
        </section>

        <div class="lh-bottom-wrap">
          <div class="lh-questions">
            <strong>Questions?</strong>
            Email us at ${escapeHtml(docEmail)}<br/>
            or call us at ${escapeHtml(clinicPhone)}
          </div>
          <footer class="lh-footer-bar">
            <span>${escapeHtml(addr1)}, ${escapeHtml(city)}, ${escapeHtml(state)} ${escapeHtml(pin)} &nbsp;·&nbsp; ojas.ai</span>
            <span class="lh-footer-right">
              <span>${escapeHtml(clinicPhone)}</span>
              <span>·</span>
              <span>Verified</span>
            </span>
          </footer>
        </div>
      `;
    };

    document.getElementById('conPrintBtn')?.addEventListener('click', () => {
      buildPrintLetterhead();
      window.print();
    });
    document.getElementById('conExportBtn')?.addEventListener('click', () => {
      buildPrintLetterhead();
      window.print();
    });
    document.getElementById('conRegenBtn')?.addEventListener('click', () => showToast('SOAP draft regenerated from transcript.'));
    document.getElementById('conDiscardBtn')?.addEventListener('click', () => {
      const idx = CONSULTATIONS.findIndex((x) => x.id === c.id);
      if (idx !== -1) CONSULTATIONS.splice(idx, 1);
      conState.selectedId = null;
      renderConsultationHistory();
      renderConsultationReview();
      showToast('Draft discarded.');
    });
    document.getElementById('conSignBtn')?.addEventListener('click', () => {
      c.signed = true;
      renderConsultationReview();
      showToast('SOAP note signed.');
    });

    conReviewBody.querySelectorAll('[data-unlink-idx]').forEach((b) => {
      b.addEventListener('click', () => {
        c.linkedDocs.splice(Number(b.dataset.unlinkIdx), 1);
        renderConsultationReview();
        showToast('Document unlinked.');
      });
    });

    const docSel = document.getElementById('conDocSelect');
    const linkBtn = document.getElementById('conLinkDocBtn');
    docSel?.addEventListener('change', () => {
      if (linkBtn) linkBtn.disabled = !docSel.value;
    });
    linkBtn?.addEventListener('click', () => {
      if (!docSel?.value) return;
      if (!c.linkedDocs.includes(docSel.value)) {
        c.linkedDocs.push(docSel.value);
        renderConsultationReview();
        showToast('Document linked.');
      }
    });
  };

  conPatientSelect?.addEventListener('change', () => {
    conState.activePatient = conPatientSelect.value;
    conState.selectedId = null;
    if (conActivePatientPill) conActivePatientPill.hidden = !conState.activePatient;
    if (conActivePatientName) conActivePatientName.textContent = conState.activePatient || 'None';
    renderConsultationHistory();
    renderConsultationReview();
  });

  document.querySelectorAll('[data-consent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      conState.consent = btn.dataset.consent;
      document.querySelectorAll('[data-consent]').forEach((b) => b.classList.toggle('is-active', b === btn));
      if (conConsentStatus) {
        if (conState.consent === 'consented') {
          conConsentStatus.textContent = 'The patient agreed to recording for note-taking.';
          conConsentStatus.classList.remove('is-declined');
        } else {
          conConsentStatus.textContent = 'The patient declined recording for note-taking.';
          conConsentStatus.classList.add('is-declined');
        }
      }
    });
  });

  conTranscriptInput?.addEventListener('input', () => {
    if (conGenerateBtn) conGenerateBtn.disabled = !conTranscriptInput.value.trim();
  });

  conGenerateBtn?.addEventListener('click', () => {
    const text = conTranscriptInput?.value.trim();
    if (!text) return;
    if (!conState.activePatient) {
      showToast('Please select a patient first.');
      return;
    }
    const nowStr = new Date().toLocaleString('en-US');
    const newItem = {
      id: `c${Date.now()}`,
      patient: conState.activePatient,
      type: 'Typed transcript',
      date: nowStr,
      status: 'Completed',
      mode: 'structured',
      transcript: text,
      soap: {
        Subjective: text,
        Objective: 'Review vitals and relevant clinical findings.',
        Assessment: 'Draft generated from typed consultation transcript.',
        Plan: 'Validate and sign note before finalizing.',
      },
      validation: 'stale',
      version: 'v1',
      signed: false,
      linkedDocs: [],
    };
    CONSULTATIONS.unshift(newItem);
    conState.selectedId = newItem.id;
    conTranscriptInput.value = '';
    conGenerateBtn.disabled = true;
    renderConsultationHistory();
    renderConsultationReview();
    showToast('SOAP note draft generated.');
  });

  conBetaToggle?.addEventListener('click', () => {
    const expanded = conBetaToggle.getAttribute('aria-expanded') === 'true';
    conBetaToggle.setAttribute('aria-expanded', String(!expanded));
    if (conBetaPanel) conBetaPanel.hidden = expanded;
  });

  document.getElementById('conRefreshHistoryBtn')?.addEventListener('click', () => {
    renderConsultationHistory();
    showToast('Consultation history refreshed.');
  });

  // =========================================================================
  // SETTINGS VIEW
  // =========================================================================
  const WEEKLY_HOURS = [
    { day: 'Monday', enabled: true, ranges: [{ start: '09:00', end: '17:00' }] },
    { day: 'Tuesday', enabled: true, ranges: [{ start: '09:00', end: '17:00' }] },
    { day: 'Wednesday', enabled: true, ranges: [{ start: '09:00', end: '17:00' }] },
    { day: 'Thursday', enabled: true, ranges: [{ start: '09:00', end: '17:00' }] },
    { day: 'Friday', enabled: true, ranges: [{ start: '09:00', end: '17:00' }] },
    { day: 'Saturday', enabled: true, ranges: [{ start: '09:00', end: '17:00' }] },
    { day: 'Sunday', enabled: false, ranges: [] },
  ];

  const DAYS_OFF = [
    { id: 'do1', start: '2026-12-27', end: '', note: 'Leave' },
  ];

  const setTabBtns = Array.from(document.querySelectorAll('[data-set-tab]'));
  const setPanels = {
    clinic: document.getElementById('setPanelClinic'),
    intake: document.getElementById('setPanelIntake'),
    account: document.getElementById('setPanelAccount'),
  };

  const setSettingsTab = (tab) => {
    setTabBtns.forEach((b) => {
      const active = b.dataset.setTab === tab;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    Object.entries(setPanels).forEach(([k, el]) => {
      if (el) el.hidden = k !== tab;
    });
  };

  setTabBtns.forEach((b) => b.addEventListener('click', () => setSettingsTab(b.dataset.setTab)));

  const setDaysList = document.getElementById('setDaysList');
  const renderWeeklyHours = () => {
    if (!setDaysList) return;
    setDaysList.innerHTML = WEEKLY_HOURS.map((d, dIdx) => `
      <div class="set-day-row">
        <label class="set-day-toggle">
          <input type="checkbox" data-day-toggle="${dIdx}" ${d.enabled ? 'checked' : ''} />
          <span>${escapeHtml(d.day)}</span>
        </label>
        <div class="set-day-ranges">
          ${d.enabled ? `
            ${d.ranges.map((r, rIdx) => `
              <div class="set-range-item">
                <input type="time" value="${escapeHtml(r.start)}" data-day-start="${dIdx}:${rIdx}" aria-label="${escapeHtml(d.day)} start time ${rIdx + 1}" />
                <span class="con-cell-sub">to</span>
                <input type="time" value="${escapeHtml(r.end)}" data-day-end="${dIdx}:${rIdx}" aria-label="${escapeHtml(d.day)} end time ${rIdx + 1}" />
                <button type="button" class="set-icon-del" data-day-rem="${dIdx}:${rIdx}" aria-label="Remove ${escapeHtml(d.day)} range ${rIdx + 1}">Remove</button>
              </div>
            `).join('')}
            <div>
              <button type="button" class="set-link-btn" data-day-add="${dIdx}">+ Add range</button>
            </div>
          ` : `<span class="set-day-off-label">Off</span>`}
        </div>
      </div>
    `).join('');

    setDaysList.querySelectorAll('[data-day-toggle]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const d = WEEKLY_HOURS[Number(chk.dataset.dayToggle)];
        d.enabled = chk.checked;
        if (d.enabled && !d.ranges.length) d.ranges.push({ start: '09:00', end: '17:00' });
        renderWeeklyHours();
      });
    });
    setDaysList.querySelectorAll('[data-day-add]').forEach((b) => {
      b.addEventListener('click', () => {
        WEEKLY_HOURS[Number(b.dataset.dayAdd)].ranges.push({ start: '09:00', end: '17:00' });
        renderWeeklyHours();
      });
    });
    setDaysList.querySelectorAll('[data-day-rem]').forEach((b) => {
      b.addEventListener('click', () => {
        const [dIdx, rIdx] = b.dataset.dayRem.split(':').map(Number);
        WEEKLY_HOURS[dIdx].ranges.splice(rIdx, 1);
        if (!WEEKLY_HOURS[dIdx].ranges.length) WEEKLY_HOURS[dIdx].enabled = false;
        renderWeeklyHours();
      });
    });
    setDaysList.querySelectorAll('[data-day-start]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const [dIdx, rIdx] = inp.dataset.dayStart.split(':').map(Number);
        WEEKLY_HOURS[dIdx].ranges[rIdx].start = inp.value;
      });
    });
    setDaysList.querySelectorAll('[data-day-end]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const [dIdx, rIdx] = inp.dataset.dayEnd.split(':').map(Number);
        WEEKLY_HOURS[dIdx].ranges[rIdx].end = inp.value;
      });
    });
  };

  document.querySelectorAll('[data-slot]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-slot]').forEach((x) => x.classList.toggle('is-active', x === b));
    });
  });

  const setDayOffList = document.getElementById('setDayOffList');
  const renderDaysOff = () => {
    if (!setDayOffList) return;
    if (!DAYS_OFF.length) {
      setDayOffList.innerHTML = `<div class="con-hist-empty">No days off scheduled.</div>`;
      return;
    }
    setDayOffList.innerHTML = DAYS_OFF.map((d) => `
      <div class="set-dayoff-item">
        <span><strong>${escapeHtml(d.start)}${d.end ? ` – ${escapeHtml(d.end)}` : ''}</strong>${d.note ? ` · ${escapeHtml(d.note)}` : ''}</span>
        <button type="button" class="set-icon-del" data-dayoff-rem="${escapeHtml(d.id)}">Remove</button>
      </div>
    `).join('');
    setDayOffList.querySelectorAll('[data-dayoff-rem]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = DAYS_OFF.findIndex((x) => x.id === b.dataset.dayoffRem);
        if (idx !== -1) DAYS_OFF.splice(idx, 1);
        renderDaysOff();
        showToast('Day off removed.');
      });
    });
  };

  document.getElementById('setClinicForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const clinicName = document.getElementById('setClinicName')?.value.trim() || 'Sector 16 Chandigarh';
    if (topbarLabel) topbarLabel.textContent = `Settings · ${clinicName}`;
    showToast('Clinic details saved.');
  });

  document.getElementById('setSaveHoursBtn')?.addEventListener('click', () => {
    showToast('Weekly hours saved.');
  });

  document.getElementById('setDayOffForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const start = document.getElementById('setDayOffStart')?.value;
    const end = document.getElementById('setDayOffEnd')?.value || '';
    const note = document.getElementById('setDayOffNote')?.value.trim() || '';
    if (!start) return;
    DAYS_OFF.push({ id: `do${Date.now()}`, start, end, note });
    document.getElementById('setDayOffStart').value = '';
    document.getElementById('setDayOffEnd').value = '';
    document.getElementById('setDayOffNote').value = '';
    renderDaysOff();
    showToast('Day off added.');
  });

  document.getElementById('setIntakeRetryBtn')?.addEventListener('click', () => {
    showToast('GET /ojasai/doctor/intake-form returned 404 Not Found.');
  });

  document.getElementById('setChangeEmailBtn')?.addEventListener('click', () => {
    const next = prompt('Enter new email address:', 'arundoctor1@yopmail.com');
    if (next && next.trim()) {
      const val = next.trim();
      const head = document.getElementById('setAcctEmailHead');
      const row = document.getElementById('setAcctEmailVal');
      if (head) head.textContent = val;
      if (row) row.innerHTML = `${escapeHtml(val)} <span class="con-pill is-stale">Unverified</span>`;
      showToast('Email update requested.');
    }
  });

  document.getElementById('setChangePhoneBtn')?.addEventListener('click', () => {
    const next = prompt('Enter phone number:', '+91');
    if (next && next.trim()) {
      const row = document.getElementById('setAcctPhoneVal');
      if (row) {
        row.textContent = next.trim();
        row.classList.remove('is-muted');
      }
      showToast('Phone number updated.');
    }
  });

  document.querySelectorAll('[data-pw-target]').forEach((b) => {
    b.addEventListener('click', () => {
      const inp = document.getElementById(b.dataset.pwTarget);
      if (!inp) return;
      const isPw = inp.type === 'password';
      inp.type = isPw ? 'text' : 'password';
      b.textContent = isPw ? 'Hide' : 'Show';
    });
  });

  document.getElementById('setPasswordForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const cur = document.getElementById('setCurPw')?.value || '';
    const np = document.getElementById('setNewPw')?.value || '';
    const cp = document.getElementById('setConfirmPw')?.value || '';
    if (!cur || np.length < 8) {
      showToast('New password must be at least 8 characters.');
      return;
    }
    if (np !== cp) {
      showToast('Passwords do not match.');
      return;
    }
    e.target.reset();
    showToast('Password updated. Other sessions signed out.');
  });

  document.getElementById('setSignOutAllBtn')?.addEventListener('click', () => {
    try { sessionStorage.removeItem('ojas_doctor_session'); } catch {}
    showToast('Signed out of all devices.');
    setTimeout(() => { window.location.href = 'choose-role.html'; }, 700);
  });

  // Mobile sidebar & nav
  const rail = document.getElementById('docDashRail');
  const backdrop = document.getElementById('docSidebarBackdrop');
  const viewCalendar = document.getElementById('docViewCalendar');
  const viewPatients = document.getElementById('docViewPatients');
  const viewConsultations = document.getElementById('docViewConsultations');
  const viewSettings = document.getElementById('docViewSettings');
  const topbarLabel = document.getElementById('docTopbarLabel');

  const closeMobile = () => {
    rail?.classList.remove('is-open');
    if (backdrop) backdrop.hidden = true;
  };
  document.getElementById('docMobileMenuBtn')?.addEventListener('click', () => {
    rail?.classList.add('is-open');
    if (backdrop) backdrop.hidden = false;
  });
  document.getElementById('docSidebarCloseBtn')?.addEventListener('click', closeMobile);
  backdrop?.addEventListener('click', closeMobile);

  const showOnlyView = (viewEl, labelText) => {
    [viewCalendar, viewPatients, viewConsultations, viewSettings].forEach((el) => {
      if (el) el.hidden = el !== viewEl;
    });
    if (topbarLabel) topbarLabel.textContent = labelText;
  };

  document.querySelectorAll('[data-doc-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-doc-nav]').forEach((b) => b.classList.toggle('is-active', b === btn));
      closeMobile();
      const target = btn.dataset.docNav;
      if (target === 'patients') {
        showOnlyView(viewPatients, 'Patients · Sector 16 Chandigarh');
        renderPatients();
      } else if (target === 'consultations') {
        showOnlyView(viewConsultations, 'Consultations · Sector 16 Chandigarh');
        syncConPatientOptions();
        renderConsultationHistory();
        renderConsultationReview();
      } else if (target === 'settings') {
        showOnlyView(viewSettings, 'Settings · Sector 16 Chandigarh');
        setSettingsTab('clinic');
      } else if (target === 'forms') {
        showOnlyView(viewSettings, 'Pre-visit questions · Sector 16 Chandigarh');
        setSettingsTab('intake');
      } else if (target === 'calendar') {
        showOnlyView(viewCalendar, 'Doctor Dashboard · Sector 16 Chandigarh');
        viewMode = 'grid';
        document.querySelectorAll('[data-cal-mode]').forEach((b) => b.classList.toggle('is-active', b.dataset.calMode === 'grid'));
        renderCalendar();
      }
    });
  });

  document.getElementById('docSignOutBtn')?.addEventListener('click', () => {
    try { sessionStorage.removeItem('ojas_doctor_session'); } catch {}
    window.location.href = 'choose-role.html';
  });

  renderCalendar();
  renderPatients();
  syncConPatientOptions();
  renderConsultationHistory();
  renderConsultationReview();
  renderWeeklyHours();
  renderDaysOff();
})();
