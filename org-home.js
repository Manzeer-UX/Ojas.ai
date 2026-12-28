(() => {
  'use strict';

  const toastEl = document.getElementById('orgToast');
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2600);
  };

  const escapeHtml = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[ch]));

  // Seeded with exact verified live data
  const DOCTORS = [
    {
      id: '6fe70694-3e39-4682-9bd6-06a89f564ee7',
      name: 'Arun Doctor',
      email: 'arundoctor1@yopmail.com',
      phone: '+913344221133',
      regNo: 'NMC-2202/2135',
      council: 'Punjab Medical Council',
      country: 'IN',
      specialty: 'General Medicine',
      qualification: 'MBBS',
      regYear: '2007',
      submittedDate: '18 Dec 2026',
      submittedAgo: '9 days ago',
      submittedFull: '18 Dec 2026, 17:55',
      clinic: 'Sector 16 Chandigarh',
      verifiedAt: '18 Dec 2026, 17:56',
      status: 'approved',
      certificate: { name: 'dummy_lab_report (1) (1).jpg', meta: 'image/jpeg · 139.4 KB' },
      history: [
        {
          title: 'Submission #1',
          when: 'Submitted 18 Dec 2026, 17:55',
          detail: 'License: NMC-2202/2135 · Council: Punjab Medical Council · Status: verified',
        },
      ],
    },
    {
      id: 'doc-syn-2',
      name: 'Dr. Neha Verma',
      email: 'neha.verma@ojasdemo.com',
      phone: '+919814011223',
      regNo: 'PMC-5521/1092',
      council: 'Punjab Medical Council',
      country: 'IN',
      specialty: 'Dermatology',
      qualification: 'MBBS, MD',
      regYear: '2016',
      submittedDate: '19 Dec 2026',
      submittedAgo: '9 days ago',
      submittedFull: '19 Dec 2026, 10:15',
      clinic: 'Sector 16 Chandigarh',
      verifiedAt: '—',
      status: 'pending',
      certificate: { name: 'pmc_registration_neha.jpg', meta: 'image/jpeg · 214.8 KB' },
      history: [
        {
          title: 'Submission #1',
          when: 'Submitted 19 Dec 2026, 10:15',
          detail: 'License: PMC-5521/1092 · Council: Punjab Medical Council · Status: pending review',
        },
      ],
    },
    {
      id: 'doc-syn-3',
      name: 'Dr. Sameer Khan',
      email: 'sameer.khan@ojasdemo.com',
      phone: '+919820144556',
      regNo: 'MMC-7734/6610',
      council: 'Maharashtra Medical Council',
      country: 'IN',
      specialty: 'Orthopedics',
      qualification: 'MBBS, MS',
      regYear: '2014',
      submittedDate: '24 Dec 2026',
      submittedAgo: '4 days ago',
      submittedFull: '24 Dec 2026, 14:40',
      clinic: 'Sector 16 Chandigarh',
      verifiedAt: '—',
      status: 'pending',
      certificate: { name: 'ortho_license_sameer.pdf', meta: 'application/pdf · 428.2 KB' },
      history: [
        {
          title: 'Submission #1',
          when: 'Submitted 24 Dec 2026, 14:40',
          detail: 'License: MMC-7734/6610 · Council: Maharashtra Medical Council · Status: pending review',
        },
      ],
    },
    {
      id: 'doc-syn-4',
      name: 'Dr. Priya Nair',
      email: 'priya.nair@ojasdemo.com',
      phone: '+919845077889',
      regNo: 'KMC-4410/8821',
      council: 'Karnataka Medical Council',
      country: 'IN',
      specialty: 'Pediatrics',
      qualification: 'MBBS, MD',
      regYear: '2012',
      submittedDate: '12 Dec 2026',
      submittedAgo: '16 days ago',
      submittedFull: '12 Dec 2026, 09:20',
      clinic: 'Sector 16 Chandigarh',
      verifiedAt: '12 Dec 2026, 11:05',
      status: 'approved',
      certificate: { name: 'kmc_cert_priya.jpg', meta: 'image/jpeg · 182.6 KB' },
      history: [
        {
          title: 'Submission #1',
          when: 'Submitted 12 Dec 2026, 09:20',
          detail: 'License: KMC-4410/8821 · Council: Karnataka Medical Council · Status: verified',
        },
      ],
    },
    {
      id: 'doc-syn-5',
      name: 'Dr. Rahul Sharma',
      email: 'rahul.sharma@ojasdemo.com',
      phone: '+919811233445',
      regNo: 'DMC-9012/3345',
      council: 'Delhi Medical Council',
      country: 'IN',
      specialty: 'Cardiology',
      qualification: 'MBBS, DM',
      regYear: '2010',
      submittedDate: '08 Dec 2026',
      submittedAgo: '20 days ago',
      submittedFull: '08 Dec 2026, 16:05',
      clinic: 'Sector 16 Chandigarh',
      verifiedAt: '09 Dec 2026, 10:30',
      status: 'approved',
      certificate: { name: 'dmc_reg_rahul.jpg', meta: 'image/jpeg · 164.1 KB' },
      history: [
        {
          title: 'Submission #1',
          when: 'Submitted 08 Dec 2026, 16:05',
          detail: 'License: DMC-9012/3345 · Council: Delhi Medical Council · Status: verified',
        },
      ],
    },
    {
      id: 'doc-syn-6',
      name: 'Dr. Ananya Gupta',
      email: 'ananya.gupta@ojasdemo.com',
      phone: '+919876599001',
      regNo: '—',
      council: '—',
      country: 'IN',
      specialty: 'Gynecology & Obstetrics',
      qualification: 'MBBS, MS',
      regYear: '—',
      submittedDate: '26 Dec 2026',
      submittedAgo: '2 days ago',
      submittedFull: 'Invited 26 Dec 2026, 12:10',
      clinic: 'Sector 16 Chandigarh',
      verifiedAt: '—',
      status: 'invited',
      certificate: null,
      history: [
        {
          title: 'Invitation sent',
          when: 'Invited 26 Dec 2026, 12:10',
          detail: 'Awaiting license and council certificate submission from doctor.',
        },
      ],
    },
    {
      id: 'doc-syn-7',
      name: 'Dr. Vikram Patel',
      email: 'vikram.patel@ojasdemo.com',
      phone: '+919825066778',
      regNo: 'GMC-3189/4420',
      council: 'Gujarat Medical Council',
      country: 'IN',
      specialty: 'Internal Medicine',
      qualification: 'MBBS',
      regYear: '2018',
      submittedDate: '15 Dec 2026',
      submittedAgo: '13 days ago',
      submittedFull: '15 Dec 2026, 11:50',
      clinic: 'Sector 16 Chandigarh',
      verifiedAt: '—',
      status: 'rejected',
      certificate: { name: 'gmc_scan_blurry.jpg', meta: 'image/jpeg · 95.3 KB' },
      history: [
        {
          title: 'Submission #1',
          when: 'Submitted 15 Dec 2026, 11:50',
          detail: 'License: GMC-3189/4420 · Council: Gujarat Medical Council · Status: rejected (illegible scan)',
        },
      ],
    },
    {
      id: 'doc-syn-8',
      name: 'Dr. Kiran Rao',
      email: 'kiran.rao@ojasdemo.com',
      phone: '+919849022334',
      regNo: 'TSMC-6204/9155',
      council: 'Telangana State Medical Council',
      country: 'IN',
      specialty: 'ENT (Otolaryngology)',
      qualification: 'MBBS, MS',
      regYear: '2013',
      submittedDate: '10 Dec 2026',
      submittedAgo: '18 days ago',
      submittedFull: '10 Dec 2026, 15:25',
      clinic: 'Sector 16 Chandigarh',
      verifiedAt: '10 Dec 2026, 18:10',
      status: 'suspended',
      certificate: { name: 'tsmc_cert_kiran.pdf', meta: 'application/pdf · 310.7 KB' },
      history: [
        {
          title: 'Submission #1',
          when: 'Submitted 10 Dec 2026, 15:25',
          detail: 'License: TSMC-6204/9155 · Council: Telangana State Medical Council · Status: suspended by admin',
        },
      ],
    },
  ];

  const EMPTY_COPY = {
    pending: ['No pending doctors found', 'There are currently no doctors with status pending in your organization.'],
    invited: ['No not submitted doctors found', 'There are currently no doctors with status not submitted in your organization.'],
    rejected: ['No rejected doctors found', 'There are currently no doctors with status rejected in your organization.'],
    suspended: ['No suspended doctors found', 'There are currently no doctors with status suspended in your organization.'],
    all: ['No doctors found', 'No doctors match your current search query.'],
    approved: ['No approved doctors found', 'There are currently no approved doctors matching your search.'],
  };

  const STATUS_LABEL = {
    approved: 'Approved',
    pending: 'Pending',
    invited: 'Not submitted',
    rejected: 'Rejected',
    suspended: 'Suspended',
  };

  const state = {
    statusFilter: 'all',
    searchQuery: '',
    activeDoctorId: null,
  };

  const views = {
    home: document.getElementById('orgViewHome'),
    doctors: document.getElementById('orgViewDoctors'),
    detail: document.getElementById('orgViewDoctorDetail'),
    settings: document.getElementById('orgViewSettings'),
    account: document.getElementById('orgViewAccount'),
  };
  const topbarLabel = document.getElementById('orgTopbarLabel');
  const rail = document.getElementById('orgDashRail');
  const backdrop = document.getElementById('orgSidebarBackdrop');

  const closeMobile = () => {
    rail?.classList.remove('is-open');
    if (backdrop) backdrop.hidden = true;
  };
  document.getElementById('orgMobileMenuBtn')?.addEventListener('click', () => {
    rail?.classList.add('is-open');
    if (backdrop) backdrop.hidden = false;
  });
  document.getElementById('orgSidebarCloseBtn')?.addEventListener('click', closeMobile);
  backdrop?.addEventListener('click', closeMobile);

  const showView = (name, navKey) => {
    Object.entries(views).forEach(([k, el]) => {
      if (el) el.hidden = k !== name;
    });
    if (navKey) {
      document.querySelectorAll('[data-org-nav]').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.orgNav === navKey);
      });
    }
    const orgName = document.getElementById('orgName')?.value.trim() || 'Sector 16 Chandigarh';
    const labels = {
      home: `Ojas.AI Organization · ${orgName}`,
      doctors: `Doctors · ${orgName}`,
      detail: `Doctor Review · ${orgName}`,
      settings: `Organization Settings · ${orgName}`,
      account: `Account Settings · Mankrit Aulkh`,
    };
    if (topbarLabel) topbarLabel.textContent = labels[name] || `Ojas.AI Organization`;
    closeMobile();
  };

  const updateCounts = () => {
    const counts = {
      all: DOCTORS.length,
      pending: DOCTORS.filter((d) => d.status === 'pending').length,
      invited: DOCTORS.filter((d) => d.status === 'invited').length,
      approved: DOCTORS.filter((d) => d.status === 'approved').length,
      rejected: DOCTORS.filter((d) => d.status === 'rejected').length,
      suspended: DOCTORS.filter((d) => d.status === 'suspended').length,
    };

    const setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = String(v); };
    setText('orgStatAll', counts.all);
    setText('orgStatPending', counts.pending);
    setText('orgStatApproved', counts.approved);
    setText('orgStatRejected', counts.rejected);
    setText('orgStatSuspended', counts.suspended);

    setText('orgCntAll', counts.all);
    setText('orgCntPending', counts.pending);
    setText('orgCntInvited', counts.invited);
    setText('orgCntApproved', counts.approved);
    setText('orgCntRejected', counts.rejected);
    setText('orgCntSuspended', counts.suspended);
  };

  const renderDoctors = () => {
    updateCounts();
    const wrap = document.getElementById('orgDoctorsTableWrap');
    const summary = document.getElementById('orgPageSummary');
    if (!wrap) return;

    document.querySelectorAll('[data-doc-status]').forEach((t) => {
      const act = t.dataset.docStatus === state.statusFilter;
      t.classList.toggle('is-active', act);
      t.setAttribute('aria-selected', String(act));
    });

    const q = state.searchQuery.toLowerCase();
    const filtered = DOCTORS.filter((d) => {
      if (state.statusFilter !== 'all' && d.status !== state.statusFilter) return false;
      if (q) {
        const hay = `${d.name} ${d.regNo} ${d.email} ${d.council}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (summary) {
      summary.textContent = filtered.length
        ? `Showing page 1 of 1 (${filtered.length} total)`
        : 'Showing 0 results';
    }

    if (!filtered.length) {
      const [title, desc] = EMPTY_COPY[state.statusFilter] || EMPTY_COPY.all;
      wrap.innerHTML = `<div class="org-empty-state"><strong>${escapeHtml(title)}</strong><p>${escapeHtml(desc)}</p></div>`;
      return;
    }

    const getInitials = (name) =>
      String(name || 'D')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase() || '')
        .join('') || 'D';

    wrap.innerHTML = `
      <div class="org-doc-head">
        <span>Name</span>
        <span>Registration number</span>
        <span>Council</span>
        <span>Country</span>
        <span>Submitted</span>
        <span>Status</span>
        <span class="org-col-right">Action</span>
      </div>
      ${filtered.map((d) => `
        <div class="org-doc-row">
          <div class="org-doc-person">
            <div class="org-doc-avatar" aria-hidden="true">${escapeHtml(getInitials(d.name))}</div>
            <div class="org-doc-name-cell">
              <strong>${escapeHtml(d.name)}</strong>
              <span>${escapeHtml(d.email)}</span>
            </div>
          </div>
          <div><span class="org-reg-pill">${escapeHtml(d.regNo || '—')}</span></div>
          <span style="font-weight:500;color:#334155;">${escapeHtml(d.council || '—')}</span>
          <div><span class="org-country-pill">${escapeHtml(d.country || 'IN')}</span></div>
          <div class="org-date-cell">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            <div>
              <strong>${escapeHtml(d.submittedDate || '—')}</strong>
              <small>${escapeHtml(d.submittedAgo || '')}</small>
            </div>
          </div>
          <div>
            <span class="org-badge is-${escapeHtml(d.status)}">
              <span class="org-badge-dot" aria-hidden="true"></span>
              <span>${escapeHtml(STATUS_LABEL[d.status] || d.status)}</span>
            </span>
          </div>
          <div class="org-col-right">
            <button type="button" class="org-review-btn" data-review-id="${escapeHtml(d.id)}">
              <span>Review</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      `).join('')}
    `;

    wrap.querySelectorAll('[data-review-id]').forEach((b) => {
      b.addEventListener('click', () => openDoctorDetail(b.dataset.reviewId));
    });
  };

  const openDoctorDetail = (id) => {
    const d = DOCTORS.find((x) => x.id === id);
    if (!d) return;
    state.activeDoctorId = id;
    const target = document.getElementById('orgDoctorDetailContent');
    if (!target) return;

    const certHtml = d.certificate
      ? `
        <div class="org-cert-row">
          <div class="org-cert-meta">
            <strong>${escapeHtml(d.certificate.name)}</strong>
            <span>${escapeHtml(d.certificate.meta)}</span>
          </div>
          <button type="button" class="org-btn-secondary" id="orgViewCertBtn">View certificate</button>
        </div>`
      : `<p class="org-sub" style="margin:0;">No registration certificates uploaded.</p>`;

    const decisionHtml = d.status === 'approved'
      ? `<div class="org-decision-note">This doctor is approved. No further action is available to organization administrators.</div>`
      : `
        <div class="org-decision-actions">
          <button type="button" class="org-btn-primary" id="orgApproveDocBtn">Approve doctor</button>
          <button type="button" class="org-btn-danger" id="orgRejectDocBtn">Reject</button>
        </div>`;

    target.innerHTML = `
      <div class="org-page-head" style="margin-bottom:4px;">
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
          <h1 class="org-title">${escapeHtml(d.name)}</h1>
          <span class="org-badge is-${escapeHtml(d.status)}">
            <span class="org-badge-dot"></span>
            <span>${escapeHtml(STATUS_LABEL[d.status] || d.status)}</span>
          </span>
        </div>
      </div>

      <div class="org-detail-grid">
        <div class="org-detail-main">
          <div class="org-card org-card-pad">
            <h2 class="org-card-title">Professional &amp; contact details</h2>
            <div class="org-info-grid">
              <div class="org-kv"><span>Full name</span><strong>${escapeHtml(d.name)}</strong></div>
              <div class="org-kv"><span>Email</span><strong>${escapeHtml(d.email)}</strong></div>
              <div class="org-kv"><span>Phone</span><strong>${escapeHtml(d.phone || '—')}</strong></div>
              <div class="org-kv"><span>Registration number</span><strong>${escapeHtml(d.regNo || '—')}</strong></div>
              <div class="org-kv"><span>Issuing council</span><strong>${escapeHtml(d.council || '—')}</strong></div>
              <div class="org-kv"><span>Country</span><strong>${escapeHtml(d.country || 'IN')}</strong></div>
              <div class="org-kv"><span>Specialty</span><strong>${escapeHtml(d.specialty || '—')}</strong></div>
              <div class="org-kv"><span>Qualification</span><strong>${escapeHtml(d.qualification || '—')}</strong></div>
              <div class="org-kv"><span>Year of registration</span><strong>${escapeHtml(d.regYear || '—')}</strong></div>
              <div class="org-kv"><span>Submitted</span><strong>${escapeHtml(d.submittedFull || '—')}</strong></div>
              <div class="org-kv"><span>Clinic</span><strong>${escapeHtml(d.clinic || '—')}</strong></div>
              <div class="org-kv"><span>Verified at</span><strong>${escapeHtml(d.verifiedAt || '—')}</strong></div>
            </div>
          </div>

          <div class="org-card org-card-pad">
            <div>
              <h2 class="org-card-title">Registration certificates</h2>
              <p class="org-card-sub">Viewing is audit-logged</p>
            </div>
            ${certHtml}
          </div>

          <div class="org-card org-card-pad">
            <h2 class="org-card-title">Submission history</h2>
            ${d.history.map((h) => `
              <div class="org-history-item">
                <strong>${escapeHtml(h.title)}</strong>
                <span>${escapeHtml(h.when)}</span>
                <span>${escapeHtml(h.detail)}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <aside class="org-card org-card-pad">
          <h2 class="org-card-title">Verification decision</h2>
          <p class="org-card-sub">Every decision applies immediately, records your account and timestamp in the audit log, and notifies the doctor.</p>
          ${decisionHtml}
        </aside>
      </div>
    `;

    document.getElementById('orgViewCertBtn')?.addEventListener('click', () => {
      const m = document.getElementById('orgCertModal');
      if (d.certificate) {
        document.getElementById('orgCertFileName').textContent = d.certificate.name;
        document.getElementById('orgCertFileMeta').textContent = d.certificate.meta;
      }
      if (m) m.hidden = false;
      showToast('Certificate view recorded in audit log.');
    });

    document.getElementById('orgApproveDocBtn')?.addEventListener('click', () => {
      d.status = 'approved';
      d.verifiedAt = new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      updateCounts();
      openDoctorDetail(d.id);
      showToast(`${d.name} approved.`);
    });

    document.getElementById('orgRejectDocBtn')?.addEventListener('click', () => {
      d.status = 'rejected';
      updateCounts();
      openDoctorDetail(d.id);
      showToast(`${d.name} rejected.`);
    });

    showView('detail', 'doctors');
  };

  // Navigation listeners
  document.querySelectorAll('[data-org-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.dataset.orgNav;
      if (t === 'home') { updateCounts(); showView('home', 'home'); }
      else if (t === 'doctors') { renderDoctors(); showView('doctors', 'doctors'); }
      else if (t === 'settings') { showView('settings', 'settings'); }
    });
  });

  document.querySelectorAll('[data-org-metric]').forEach((card) => {
    card.addEventListener('click', () => {
      state.statusFilter = card.dataset.orgMetric;
      state.searchQuery = '';
      const inp = document.getElementById('orgDocSearchInput');
      if (inp) inp.value = '';
      renderDoctors();
      showView('doctors', 'doctors');
    });
  });

  document.getElementById('orgOpenQueueBtn')?.addEventListener('click', () => {
    state.statusFilter = 'pending';
    renderDoctors();
    showView('doctors', 'doctors');
  });

  document.getElementById('orgRefreshBtn')?.addEventListener('click', () => {
    updateCounts();
    showToast('Organization data refreshed.');
  });

  document.getElementById('orgBackToDoctorsBtn')?.addEventListener('click', () => {
    renderDoctors();
    showView('doctors', 'doctors');
  });

  document.getElementById('orgGoAccountBtn')?.addEventListener('click', () => showView('account', 'settings'));
  document.getElementById('orgBackToPortalBtn')?.addEventListener('click', () => showView('home', 'home'));

  document.querySelectorAll('[data-doc-status]').forEach((tab) => {
    tab.addEventListener('click', () => {
      state.statusFilter = tab.dataset.docStatus;
      renderDoctors();
    });
  });

  document.getElementById('orgSearchForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    state.searchQuery = document.getElementById('orgDocSearchInput')?.value.trim() || '';
    renderDoctors();
  });

  // Create Doctor modal
  const createModal = document.getElementById('orgCreateDoctorModal');
  const closeCreateModal = () => { if (createModal) createModal.hidden = true; };
  document.getElementById('orgCreateDocBtn')?.addEventListener('click', () => {
    document.getElementById('orgCreateDoctorForm')?.reset();
    if (createModal) createModal.hidden = false;
  });
  createModal?.querySelectorAll('[data-org-close]').forEach((b) => b.addEventListener('click', closeCreateModal));
  createModal?.addEventListener('click', (e) => { if (e.target === createModal) closeCreateModal(); });

  document.getElementById('orgCreateDoctorForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('cdFullName').value.trim();
    const email = document.getElementById('cdEmail').value.trim();
    const code = document.getElementById('cdPhoneCode').value;
    const phone = document.getElementById('cdPhone').value.trim();
    const country = document.getElementById('cdCountry').value;
    const specialty = document.getElementById('cdSpecialty').value.trim() || 'General Medicine';
    const qualification = document.getElementById('cdQualification').value.trim() || 'MBBS';
    const regNo = document.getElementById('cdLicense').value.trim() || '—';
    const council = document.getElementById('cdCouncil').value.trim() || '—';
    const clinic = document.getElementById('orgName')?.value.trim() || 'Sector 16 Chandigarh';
    const nowStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const fullStr = new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

    DOCTORS.unshift({
      id: `doc-${Date.now()}`,
      name,
      email,
      phone: `${code}${phone}`,
      regNo,
      council,
      country,
      specialty,
      qualification,
      regYear: '2026',
      submittedDate: nowStr,
      submittedAgo: 'Just now',
      submittedFull: fullStr,
      clinic,
      verifiedAt: fullStr,
      status: 'approved',
      certificate: null,
      history: [{
        title: 'Submission #1',
        when: `Added directly ${fullStr}`,
        detail: `License: ${regNo} · Council: ${council} · Status: verified`,
      }],
    });

    closeCreateModal();
    state.statusFilter = 'all';
    renderDoctors();
    showToast(`${name} added under ${clinic}.`);
  });

  // Certificate modal close
  const certModal = document.getElementById('orgCertModal');
  certModal?.querySelectorAll('[data-cert-close]').forEach((b) => b.addEventListener('click', () => { certModal.hidden = true; }));
  certModal?.addEventListener('click', (e) => { if (e.target === certModal) certModal.hidden = true; });

  // Organization details save
  document.getElementById('orgDetailsForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('orgName').value.trim() || 'Sector 16 Chandigarh';
    if (topbarLabel) topbarLabel.textContent = `Organization Settings · ${name}`;
    showToast('Organization details saved.');
  });

  // Password toggles
  document.querySelectorAll('[data-org-pw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const inp = document.getElementById(btn.dataset.orgPw);
      if (!inp) return;
      const isPw = inp.type === 'password';
      inp.type = isPw ? 'text' : 'password';
      btn.textContent = isPw ? 'Hide' : 'Show';
    });
  });

  document.getElementById('orgPwForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const np = document.getElementById('orgNewPw').value;
    const cp = document.getElementById('orgConfirmPw').value;
    if (np.length < 8) { showToast('New password must be at least 8 characters.'); return; }
    if (np !== cp) { showToast('Passwords do not match.'); return; }
    e.target.reset();
    showToast('Password updated. Other sessions signed out.');
  });

  const signOut = () => {
    showToast('Signed out.');
    setTimeout(() => { window.location.href = 'choose-role.html'; }, 500);
  };
  document.getElementById('orgSignOutBtn')?.addEventListener('click', signOut);
  document.getElementById('orgSignOutAllBtn')?.addEventListener('click', signOut);

  updateCounts();
  renderDoctors();
})();
