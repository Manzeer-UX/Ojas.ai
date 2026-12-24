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
        { id: 'l1', timeRange: '8:30am – 9:30am', duration: '1hour', patient: 'Natalie Johnson', email: 'natalie.johnson@example.com', phone: '+91 98102 57620', service: 'General Medicine Consultation', col: 'gen', action: 'Checked-In' },
        { id: 'l2', timeRange: '9:30am – 9:45am', duration: '15min', patient: 'Tia Murchinson', email: 'tia.murchinson@example.com', phone: '+91 98104 41209', service: 'Gastroenterology Evaluation', col: 'gastro', action: 'Cancelled' },
        { id: 'l3', timeRange: '5:30pm – 7:30pm', duration: '2hour', patient: 'Kartik patient', email: 'kartik.patient@example.com', phone: '+91 98765 43210', service: 'Follow-up Care Consultation', col: 'follow', action: 'Re-Schedule' },
      ],
    },
    {
      date: 'Tuesday, 14 Feb 2025',
      items: [
        { id: 'l4', timeRange: '8:30am – 9:30am', duration: '1hour', patient: 'Heather McKim', email: 'heather.mckim@example.com', phone: '+91 98111 22440', service: 'Lab & Diagnostics Review', col: 'lab', action: 'Checked-In' },
        { id: 'l5', timeRange: '9:30am – 9:45am', duration: '15min', patient: 'Julie Hagood', email: 'julie.hagood@example.com', phone: '+91 98220 33115', service: 'Dermatology Consultation', col: 'derm', action: 'Cancelled' },
        { id: 'l6', timeRange: '5:30pm – 7:30pm', duration: '2hour', patient: 'Gayle Butler', email: 'gayle.butler@example.com', phone: '+91 98330 77882', service: 'General Wellness Check-up', col: 'well', action: 'Re-Schedule' },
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

      const q = searchQuery.toLowerCase();
      const groupsHtml = LIST_GROUPS.map((g) => {
        const items = g.items.filter((it) => {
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

  // Mobile sidebar & nav
  const rail = document.getElementById('docDashRail');
  const backdrop = document.getElementById('docSidebarBackdrop');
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

  document.querySelectorAll('[data-doc-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-doc-nav]').forEach((b) => b.classList.toggle('is-active', b === btn));
      closeMobile();
      if (btn.dataset.docNav === 'forms') {
        viewMode = 'list';
        document.querySelectorAll('[data-cal-mode]').forEach((b) => b.classList.toggle('is-active', b.dataset.calMode === 'list'));
        renderCalendar();
      } else if (btn.dataset.docNav === 'calendar') {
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
})();
