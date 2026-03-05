/* ── PARTICLES ── */
(function spawnParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
  const count = 28;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 4 + 2;
    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${Math.random() * 100}%;
      --dur: ${Math.random() * 8 + 6}s;
      --delay: ${Math.random() * 10}s;
      opacity: 0;
      background: ${Math.random() > 0.5 ? '#00e5b4' : '#7c6dfa'};
    `;
    container.appendChild(p);
  }
})();

/* ── NAVBAR SCROLL EFFECT ── */
window.addEventListener('scroll', () => {
  const nav = document.querySelector('.navbar');
  if (window.scrollY > 40) {
    nav.style.background = 'rgba(8,12,24,0.95)';
  } else {
    nav.style.background = 'rgba(8,12,24,0.7)';
  }
}, { passive: true });

/* ── FEATURE CARD STAGGERED REVEAL ── */
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const delay = entry.target.dataset.delay || 0;
      setTimeout(() => {
        entry.target.style.animationDelay = '0ms';
        entry.target.classList.add('visible');
      }, parseInt(delay));
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.feature-card').forEach(card => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(28px)';
  card.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
  observer.observe(card);
});

// Add a CSS class that triggers the transition
const style = document.createElement('style');
style.textContent = `.feature-card.visible { opacity: 1 !important; transform: translateY(0) !important; }`;
document.head.appendChild(style);

/* ── FORM VALIDATION ── */
const form = document.getElementById('signupForm');
const successState = document.getElementById('successState');
const successEmail = document.getElementById('successEmail');

function getAge(dobStr) {
  const dob = new Date(dobStr);
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) age--;
  return age;
}

function setError(groupId, errId, msg) {
  const group = document.getElementById(groupId);
  const err   = document.getElementById(errId);
  if (msg) {
    group.classList.add('has-error');
    group.classList.remove('has-success');
    err.textContent = msg;
    return false;
  } else {
    group.classList.remove('has-error');
    group.classList.add('has-success');
    err.textContent = '';
    return true;
  }
}

function validateField(id) {
  const val = document.getElementById(id)?.value.trim();
  switch (id) {
    case 'fullName':
      if (!val) return setError('group-name', 'err-name', 'Please enter your full name.');
      if (val.length < 2) return setError('group-name', 'err-name', 'Name must be at least 2 characters.');
      return setError('group-name', 'err-name', '');

    case 'email': {
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!val) return setError('group-email', 'err-email', 'Please enter your email address.');
      if (!emailRe.test(val)) return setError('group-email', 'err-email', 'Please enter a valid email address.');
      return setError('group-email', 'err-email', '');
    }

    case 'dob': {
      const dobVal = document.getElementById('dob')?.value;
      if (!dobVal) return setError('group-dob', 'err-dob', 'Please enter your date of birth.');
      const age = getAge(dobVal);
      if (age < 16) return setError('group-dob', 'err-dob', 'You must be at least 16 years old.');
      if (age > 120) return setError('group-dob', 'err-dob', 'Please enter a valid date of birth.');
      return setError('group-dob', 'err-dob', '');
    }

    case 'income': {
      const incVal = document.getElementById('income')?.value;
      if (incVal === '' || incVal === null) return setError('group-income', 'err-income', 'Please enter your monthly income.');
      if (parseFloat(incVal) < 0) return setError('group-income', 'err-income', 'Income cannot be negative.');
      return setError('group-income', 'err-income', '');
    }

    default: return true;
  }
}

// Live validation on blur
['fullName', 'email', 'dob', 'income'].forEach(id => {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener('blur', () => validateField(id));
  el.addEventListener('input', () => {
    // Only clear errors on input (not re-validate) for smoother UX
    const group = el.closest('.form-group');
    if (group?.classList.contains('has-error')) validateField(id);
  });
});

/* ── SUBMIT ── */
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const v1 = validateField('fullName');
  const v2 = validateField('email');
  const v3 = validateField('dob');
  const v4 = validateField('income');

  const agreeEl = document.getElementById('agree');
  if (!agreeEl.checked) {
    agreeEl.closest('.checkbox-group').style.outline = '2px solid #ff6b6b';
    agreeEl.closest('.checkbox-group').style.borderRadius = '8px';
    setTimeout(() => { agreeEl.closest('.checkbox-group').style.outline = ''; }, 2000);
  }

  if (!v1 || !v2 || !v3 || !v4 || !agreeEl.checked) return;

  // Simulate submission
  const btn = document.getElementById('submitBtn');
  btn.disabled = true;
  btn.querySelector('.btn-text').textContent = 'Submitting…';

  // Simulate API delay
  await new Promise(r => setTimeout(r, 1200));

  // Collect data (in a real app, POST to your API here)
  const payload = {
    name:   document.getElementById('fullName').value.trim(),
    email:  document.getElementById('email').value.trim(),
    dob:    document.getElementById('dob').value,
    income: parseFloat(document.getElementById('income').value),
  };
  console.log('Form submitted:', payload);

  // Show success
  successEmail.textContent = payload.email;
  form.hidden = true;
  successState.hidden = false;
});
