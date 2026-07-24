// Initialize Lucide icons
lucide.createIcons();

/* ---------------------------------------------
   Mobile navigation toggle
--------------------------------------------- */
const mobileToggle = document.getElementById('mobileToggle');
const mobileMenu = document.getElementById('mobileMenu');

if (mobileToggle && mobileMenu) {
  mobileToggle.addEventListener('click', function () {
    const isOpen = mobileMenu.classList.toggle('open');
    mobileToggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Close mobile menu when a link is tapped, and return focus to the toggle
  mobileMenu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      mobileMenu.classList.remove('open');
      mobileToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Allow closing the menu with Escape for keyboard users
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
      mobileMenu.classList.remove('open');
      mobileToggle.setAttribute('aria-expanded', 'false');
      mobileToggle.focus();
    }
  });
}

/* ---------------------------------------------
   Scroll reveal animations (respects reduced motion)
--------------------------------------------- */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealEls = document.querySelectorAll('.reveal');

if (revealEls.length && !prefersReducedMotion && 'IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(
    function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  revealEls.forEach(function (el, i) {
    // Small stagger within the same section for a natural cascade
    el.style.transitionDelay = (i % 3) * 0.08 + 's';
    revealObserver.observe(el);
  });
} else {
  // No IO support or reduced motion requested: show everything immediately
  revealEls.forEach(function (el) {
    el.classList.add('is-visible');
  });
}

/* ---------------------------------------------
   Animated stat counters
--------------------------------------------- */
const statEls = document.querySelectorAll('.stat-number[data-target]');

function animateCount(el) {
  const target = parseFloat(el.getAttribute('data-target')) || 0;
  const prefix = el.getAttribute('data-prefix') || '';
  const suffix = el.getAttribute('data-suffix') || '';

  if (prefersReducedMotion) {
    el.textContent = prefix + target + suffix;
    return;
  }

  const duration = 1400;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const current = Math.round(target * eased);
    el.textContent = prefix + current + suffix;
    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      el.textContent = prefix + target + suffix;
    }
  }

  requestAnimationFrame(tick);
}

if (statEls.length && 'IntersectionObserver' in window) {
  const statObserver = new IntersectionObserver(
    function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  statEls.forEach(function (el) {
    statObserver.observe(el);
  });
} else {
  statEls.forEach(animateCount);
}

/* ---------------------------------------------
   Contact form: validation, inline errors, feedback
--------------------------------------------- */
const contactForm = document.getElementById('contactForm');
const successMessage = document.getElementById('successMessage');
const resetFormBtn = document.getElementById('resetFormBtn');
const phoneInput = document.getElementById('phoneInput');
const companyInput = document.getElementById('companyInput');
const nameInput = document.getElementById('nameInput');
const emailInput = document.getElementById('emailInput');
const messageInput = document.getElementById('messageInput');
const formStatus = document.getElementById('formStatus');
const submitBtn = document.getElementById('submitBtn');

// Restrict phone input to numbers only
if (phoneInput) {
  phoneInput.addEventListener('input', function () {
    this.value = this.value.replace(/[^0-9]/g, '');
  });
}

function setFieldError(input, errorEl, message) {
  if (message) {
    input.setAttribute('aria-invalid', 'true');
    errorEl.textContent = message;
  } else {
    input.removeAttribute('aria-invalid');
    errorEl.textContent = '';
  }
}

function validateForm() {
  let isValid = true;

  // Name
  const nameError = document.getElementById('nameError');
  if (nameInput.value.trim().length < 2) {
    setFieldError(nameInput, nameError, 'Please enter your full name.');
    isValid = false;
  } else {
    setFieldError(nameInput, nameError, '');
  }

  // Email
  const emailError = document.getElementById('emailError');
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(emailInput.value.trim())) {
    setFieldError(emailInput, emailError, 'Please enter a valid email address.');
    isValid = false;
  } else {
    setFieldError(emailInput, emailError, '');
  }

  // Phone
  const phoneError = document.getElementById('phoneError');
  if (phoneInput.value.length < 10) {
    setFieldError(phoneInput, phoneError, 'Enter at least 10 digits.');
    isValid = false;
  } else {
    setFieldError(phoneInput, phoneError, '');
  }

  // Company
  const companyError = document.getElementById('companyError');
  if (companyInput.value.trim() === '') {
    setFieldError(companyInput, companyError, 'Please enter your company name.');
    isValid = false;
  } else {
    setFieldError(companyInput, companyError, '');
  }

  // Message
  const messageError = document.getElementById('messageError');
  if (messageInput.value.trim().length < 10) {
    setFieldError(messageInput, messageError, 'Tell us a little more (10+ characters).');
    isValid = false;
  } else {
    setFieldError(messageInput, messageError, '');
  }

  return isValid;
}

if (contactForm) {
  contactForm.addEventListener('submit', function (e) {
    e.preventDefault();

    formStatus.textContent = '';
    formStatus.className = 'form-status';

    if (!validateForm()) {
      formStatus.textContent = 'Please fix the highlighted fields and try again.';
      formStatus.classList.add('error');
      const firstInvalid = contactForm.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Simulate a network request so the UI shows real submit feedback
    submitBtn.disabled = true;
    submitBtn.querySelector('.btn-label').textContent = 'Sending...';

    setTimeout(function () {
      submitBtn.disabled = false;
      submitBtn.querySelector('.btn-label').textContent = 'Send Message';

      contactForm.style.display = 'none';
      successMessage.style.display = 'block';
      successMessage.focus();
    }, 700);
  });
}

if (resetFormBtn) {
  resetFormBtn.addEventListener('click', function () {
    contactForm.reset();
    contactForm.querySelectorAll('[aria-invalid]').forEach(function (el) {
      el.removeAttribute('aria-invalid');
    });
    contactForm.querySelectorAll('.field-error').forEach(function (el) {
      el.textContent = '';
    });
    formStatus.textContent = '';
    formStatus.className = 'form-status';
    successMessage.style.display = 'none';
    contactForm.style.display = 'block';
    nameInput.focus();
  });
}
