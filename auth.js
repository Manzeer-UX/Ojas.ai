(() => {
  'use strict';

  const STORAGE_KEY = 'ojas_patient_signup';
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const loadDraft = () => {
    try {
      const parsed = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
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

  // Accessible inline error helpers (WCAG: aria-invalid + aria-describedby + role="alert")
  const getOrCreateErrorEl = (input) => {
    const id = `${input.id || input.name || 'field'}-error`;
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('p');
      el.id = id;
      el.className = 'field-error';
      el.setAttribute('role', 'alert');
      const anchor = input.closest('.password-wrap, .phone-row, .select-wrap') || input;
      const container = input.closest('.consent-row') || anchor.parentElement;
      if (input.closest('.consent-row')) {
        input.closest('.consent-row').insertAdjacentElement('afterend', el);
      } else {
        container?.appendChild(el);
      }
    }
    return el;
  };

  const setFieldError = (input, message) => {
    if (!input) return;
    const errEl = getOrCreateErrorEl(input);
    if (message) {
      input.classList.add('is-invalid');
      input.closest('.consent-row')?.classList.add('is-invalid');
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', errEl.id);
      errEl.textContent = message;
      errEl.hidden = false;
    } else {
      input.classList.remove('is-invalid');
      input.closest('.consent-row')?.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
      if (input.getAttribute('aria-describedby') === errEl.id) {
        input.removeAttribute('aria-describedby');
      }
      errEl.textContent = '';
      errEl.hidden = true;
    }
  };

  const clearFormErrors = (form) => {
    form?.querySelectorAll('.is-invalid').forEach((el) => {
      el.classList.remove('is-invalid');
      el.removeAttribute('aria-invalid');
    });
    form?.querySelectorAll('.field-error').forEach((el) => {
      el.textContent = '';
      el.hidden = true;
    });
  };

  const bindLiveClear = (input, validator) => {
    if (!input) return;
    const evt = input.type === 'checkbox' || input.tagName === 'SELECT' ? 'change' : 'input';
    input.addEventListener(evt, () => {
      if (input.classList.contains('is-invalid')) {
        const msg = validator ? validator() : '';
        setFieldError(input, msg);
      }
    });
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

  // Status banner helper
  const statusEl = document.getElementById('authStatus');
  const setStatus = (msg, isError = false) => {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.classList.toggle('is-error', isError);
    statusEl.setAttribute('role', isError ? 'alert' : 'status');
    statusEl.setAttribute('aria-live', isError ? 'assertive' : 'polite');
  };

  document.querySelectorAll('[data-social]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (document.getElementById('patientLoginForm')) {
        try {
          sessionStorage.setItem(
            'ojas_patient_session',
            JSON.stringify({
              email: 'asha.sharma@example.com',
              name: 'Test Asha Sharma',
              firstName: 'Asha',
              initials: 'AS',
            })
          );
        } catch {
          // ignore storage errors
        }
        window.location.href = 'patient-home.html';
        return;
      }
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

    const validateName = () => {
      const val = fullName?.value.trim() || '';
      if (!val) return 'Enter your full name to continue.';
      if (val.length < 2) return 'Full name must be at least 2 characters.';
      return '';
    };
    const validateEmail = () => {
      const val = email?.value.trim() || '';
      if (!val) return 'Enter your email address.';
      if (!EMAIL_RE.test(val)) return 'Enter a valid email address (for example, name@example.com).';
      return '';
    };
    const validateMobile = () => {
      const digits = (mobile?.value || '').replace(/\D/g, '');
      if (!mobile?.value.trim()) return 'Enter your mobile number.';
      if (digits.length < 7 || digits.length > 15) return 'Enter a valid mobile number (7–15 digits).';
      return '';
    };

    bindLiveClear(fullName, validateName);
    bindLiveClear(email, validateEmail);
    bindLiveClear(mobile, validateMobile);

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearFormErrors(contactForm);
      setStatus('');

      const checks = [
        [fullName, validateName()],
        [email, validateEmail()],
        [mobile, validateMobile()],
      ];

      let firstInvalid = null;
      checks.forEach(([input, msg]) => {
        if (msg) {
          setFieldError(input, msg);
          if (!firstInvalid) firstInvalid = input;
        }
      });

      if (firstInvalid) {
        setStatus('Please fix the highlighted fields above to continue.', true);
        firstInvalid.focus();
        return;
      }

      saveDraft({
        fullName: fullName.value.trim(),
        email: email.value.trim(),
        countryCode: countryCode?.value || '+91',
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
      state.disabled = list.length === 0;
    };

    if (draft.country && country) country.value = draft.country;
    populateStates(country?.value || 'IN', draft.state || '');
    if (draft.city && city) city.value = draft.city;

    country?.addEventListener('change', () => {
      populateStates(country.value);
      setFieldError(country, '');
      setFieldError(state, '');
    });

    locationForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearFormErrors(locationForm);
      setStatus('');

      saveDraft({
        country: country?.value || '',
        state: state?.value || '',
        city: city?.value.trim() || '',
      });
      window.location.href = 'patient-signup-security.html';
    });
  }

  // Step 3: Security (patient-signup-security.html)
  const securityForm = document.getElementById('signupSecurityForm');
  if (securityForm) {
    const password = document.getElementById('password');
    const consent = document.getElementById('consent');

    const validatePassword = () => {
      const val = password?.value || '';
      if (!val) return 'Create a password to secure your account.';
      if (val.length < 8 || val.length > 64) return 'Password must be between 8 and 64 characters.';
      if (!/[A-Za-z]/.test(val) || !/\d/.test(val)) return 'Include at least one letter and one number.';
      return '';
    };
    const validateConsent = () =>
      consent?.checked ? '' : 'Agree to the Terms of Service and Privacy Policy to continue.';

    bindLiveClear(password, validatePassword);
    bindLiveClear(consent, validateConsent);

    securityForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearFormErrors(securityForm);
      setStatus('');

      const pwErr = validatePassword();
      const consentErr = validateConsent();

      if (pwErr) setFieldError(password, pwErr);
      if (consentErr) setFieldError(consent, consentErr);

      if (pwErr || consentErr) {
        setStatus('Please resolve the highlighted items before creating your account.', true);
        (pwErr ? password : consent)?.focus();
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
    const emailEl = document.getElementById('loginEmail');
    const pwEl = document.getElementById('loginPassword');
    const forgotLink = document.getElementById('forgotPasswordLink');

    const validateLoginEmail = () => {
      const val = emailEl?.value.trim() || '';
      if (!val) return 'Enter your email address.';
      if (!EMAIL_RE.test(val)) return 'Enter a valid email address (for example, name@example.com).';
      return '';
    };
    const validateLoginPassword = () => {
      const val = pwEl?.value || '';
      if (!val) return 'Enter your password.';
      return '';
    };

    bindLiveClear(emailEl, validateLoginEmail);
    bindLiveClear(pwEl, validateLoginPassword);

    forgotLink?.addEventListener('click', (e) => {
      e.preventDefault();
      const err = validateLoginEmail();
      if (err) {
        setFieldError(emailEl, err);
        setStatus('Enter your account email above to request a password reset.', true);
        emailEl?.focus();
        return;
      }
      setFieldError(emailEl, '');
      setStatus(`Password reset preview sent to ${emailEl.value.trim()} — connect your auth endpoint to enable emails.`);
    });

    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearFormErrors(loginForm);
      setStatus('');

      const email = (emailEl?.value || '').trim();
      const lowerEmail = email.toLowerCase();
      if (lowerEmail && (lowerEmail.includes('doctor') || lowerEmail.includes('arun'))) {
        try {
          sessionStorage.setItem(
            'ojas_doctor_session',
            JSON.stringify({
              email,
              name: 'Arun Doctor',
              initials: 'AD',
            })
          );
        } catch {
          // ignore storage errors
        }
        window.location.href = 'doctor-home.html';
        return;
      }
      try {
        sessionStorage.setItem(
          'ojas_patient_session',
          JSON.stringify({
            email: email || 'asha.sharma@example.com',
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
