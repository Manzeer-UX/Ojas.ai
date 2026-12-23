(() => {
  'use strict';

  const STORAGE_KEY = 'ojas_patient_signup';
  const loadDraft = () => {
    try {
      return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  };
  const saveDraft = (patch) => {
    try {
      const next = { ...loadDraft(), ...patch };
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    } catch {
      return patch;
    }
  };

  // Password show/hide toggles (works for both text "Show" and eye icon buttons)
  document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.togglePassword);
      if (!input) return;
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      btn.setAttribute('aria-pressed', String(!showing));
      if (btn.classList.contains('password-toggle-text')) {
        btn.textContent = showing ? 'Show' : 'Hide';
      } else {
        btn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
      }
    });
  });

  // Social sign-up / sign-in preview notice
  const statusEl = document.getElementById('authStatus');
  const setStatus = (msg, isError = false) => {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.classList.toggle('is-error', isError);
  };

  document.querySelectorAll('[data-social]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setStatus(`Continue with ${btn.dataset.social} is a static preview — connect OAuth to enable it.`);
    });
  });

  // Modal helpers (Doctor / Organization role info, Privacy/Terms preview)
  const modalBackdrop = document.getElementById('authModal');
  const modalEyebrow = document.getElementById('authModalEyebrow');
  const modalTitle = document.getElementById('authModalTitle');
  const modalDesc = document.getElementById('authModalDesc');
  const modalPrimary = document.getElementById('authModalPrimary');

  const openInfoModal = ({ eyebrow, title, desc, primaryHref, primaryText }) => {
    if (!modalBackdrop) return;
    if (modalEyebrow) modalEyebrow.textContent = eyebrow;
    if (modalTitle) modalTitle.textContent = title;
    if (modalDesc) modalDesc.textContent = desc;
    if (modalPrimary) {
      modalPrimary.href = primaryHref;
      modalPrimary.textContent = primaryText;
    }
    modalBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    modalBackdrop.querySelector('.auth-modal-close')?.focus();
  };

  const closeInfoModal = () => {
    if (!modalBackdrop) return;
    modalBackdrop.hidden = true;
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-role-soon]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const role = btn.dataset.roleSoon;
      if (role === 'Doctor') {
        openInfoModal({
          eyebrow: 'FOR DOCTORS',
          title: 'Doctor portal coming next',
          desc: 'The Figma file currently includes the Patient sign-up and sign-in pages. You can explore doctor onboarding on the home page or continue as a patient.',
          primaryHref: 'index.html#for-doctors',
          primaryText: 'View For doctors →',
        });
      } else {
        openInfoModal({
          eyebrow: 'FOR ORGANIZATIONS',
          title: 'Organization portal coming next',
          desc: 'The Figma file currently includes the Patient sign-up and sign-in pages. You can explore care organiser capabilities on the home page or continue as a patient.',
          primaryHref: 'index.html#for-organisers',
          primaryText: 'View For organisers →',
        });
      }
    });
  });

  document.querySelectorAll('[data-legal-link]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const label = el.dataset.legalLink;
      openInfoModal({
        eyebrow: 'OJAS.AI',
        title: label,
        desc: `Placeholder dialog for ${label}. Connect your published legal document URL when deploying to production.`,
        primaryHref: 'index.html',
        primaryText: 'Back Home',
      });
    });
  });

  modalBackdrop?.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeInfoModal();
  });
  modalBackdrop?.querySelectorAll('[data-close-auth-modal]').forEach((btn) => {
    btn.addEventListener('click', closeInfoModal);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalBackdrop && !modalBackdrop.hidden) {
      closeInfoModal();
    }
  });

  // Step 1: Contact (patient-signup.html)
  const contactForm = document.getElementById('signupContactForm');
  if (contactForm) {
    const draft = loadDraft();
    const fullName = document.getElementById('fullName');
    const email = document.getElementById('email');
    const countryCode = document.getElementById('countryCode');
    const mobile = document.getElementById('mobile');

    if (draft.fullName && fullName) fullName.value = draft.fullName;
    if (draft.email && email) email.value = draft.email;
    if (draft.countryCode && countryCode) countryCode.value = draft.countryCode;
    if (draft.mobile && mobile) mobile.value = draft.mobile;

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!fullName.value.trim() || !email.value.trim() || !mobile.value.trim()) {
        setStatus('Please fill in all required contact fields.', true);
        return;
      }
      saveDraft({
        fullName: fullName.value.trim(),
        email: email.value.trim(),
        countryCode: countryCode.value,
        mobile: mobile.value.trim(),
      });
      window.location.href = 'patient-signup-location.html';
    });
  }

  // Step 2: Location (patient-signup-location.html)
  const locationForm = document.getElementById('signupLocationForm');
  if (locationForm) {
    const statesByCountry = {
      IN: ['Delhi', 'Karnataka', 'Maharashtra', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'West Bengal'],
      US: ['California', 'Illinois', 'New York', 'Texas', 'Washington'],
      GB: ['England', 'Northern Ireland', 'Scotland', 'Wales'],
      AE: ['Abu Dhabi', 'Dubai', 'Sharjah'],
      SG: ['Central', 'East', 'North', 'West'],
    };

    const country = document.getElementById('country');
    const state = document.getElementById('state');
    const city = document.getElementById('city');
    const draft = loadDraft();

    const populateStates = (code, selected = '') => {
      if (!state) return;
      const list = statesByCountry[code] || [];
      state.innerHTML = '<option value="">Select state / province</option>';
      list.forEach((name) => {
        const opt = document.createElement('option');
        opt.value = name;
        opt.textContent = name;
        if (name === selected) opt.selected = true;
        state.appendChild(opt);
      });
    };

    if (draft.country && country) country.value = draft.country;
    populateStates(country?.value || 'IN', draft.state || '');
    if (draft.city && city) city.value = draft.city;

    country?.addEventListener('change', () => populateStates(country.value));

    locationForm.addEventListener('submit', (e) => {
      e.preventDefault();
      saveDraft({
        country: country.value,
        state: state.value,
        city: city.value.trim(),
      });
      window.location.href = 'patient-signup-security.html';
    });
  }

  // Step 3: Security (patient-signup-security.html)
  const securityForm = document.getElementById('signupSecurityForm');
  if (securityForm) {
    const password = document.getElementById('password');
    const consent = document.getElementById('consent');

    securityForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = password?.value || '';
      const validPassword = val.length >= 8 && val.length <= 64 && /[A-Za-z]/.test(val) && /\d/.test(val);
      if (!validPassword) {
        setStatus('Use 8–64 characters with at least one letter and one number.', true);
        password?.focus();
        return;
      }
      if (!consent?.checked) {
        setStatus('Please agree to the Terms of Service and Privacy Policy to continue.', true);
        consent?.focus();
        return;
      }
      const draft = loadDraft();
      const namePart = draft.fullName ? ` for ${draft.fullName}` : '';
      openInfoModal({
        eyebrow: 'PREVIEW COMPLETE',
        title: `Patient account ready${namePart}`,
        desc: 'This is a static frontend preview. Connect your registration API to persist accounts, then continue to Sign in.',
        primaryHref: 'patient-login.html',
        primaryText: 'Go to Sign in →',
      });
      try {
        sessionStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
    });
  }

  // Login page (patient-login.html)
  const loginForm = document.getElementById('patientLoginForm');
  if (loginForm) {
    const forgotLink = document.getElementById('forgotPasswordLink');
    forgotLink?.addEventListener('click', (e) => {
      e.preventDefault();
      setStatus('Password reset preview — enter your email above and connect your auth endpoint.');
    });

    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail')?.value.trim();
      const pw = document.getElementById('loginPassword')?.value || '';
      if (!email || !pw) {
        setStatus('Please enter both your email address and password.', true);
        return;
      }
      try {
        sessionStorage.setItem(
          'ojas_patient_session',
          JSON.stringify({
            email,
            name: 'Test Asha Sharma',
            firstName: 'Asha',
            initials: 'AS',
          })
        );
      } catch {
        // ignore storage errors
      }
      window.location.href = 'patient-home.html';
    });
  }
})();
