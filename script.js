// Cinematic intro splash (~2.2s, skippable)
const introSplash = document.getElementById('introSplash');
const introSkip = document.getElementById('introSkip');

function closeIntro() {
  if (!introSplash || introSplash.classList.contains('hide')) return;
  introSplash.classList.add('hide');
  document.body.classList.remove('intro-active');
  setTimeout(() => {
    introSplash.remove();
  }, 800);
}

if (introSplash) {
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    closeIntro();
  } else {
    document.body.classList.add('intro-active');
    const timer = setTimeout(closeIntro, 2300);
    if (introSkip) {
      introSkip.addEventListener('click', () => {
        clearTimeout(timer);
        closeIntro();
      });
    }
  }
}

// Dynamic copyright year
const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

// Sticky navbar shadow
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 32) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// Mobile menu toggle
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// Scroll reveal observer
const revealElements = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );
  revealElements.forEach((el) => observer.observe(el));
} else {
  revealElements.forEach((el) => el.classList.add('visible'));
}

// Inquiry form handlers (WhatsApp + Email)
const inquiryForm = document.getElementById('inquiryForm');
const emailBtn = document.getElementById('emailBtn');
const formNote = document.getElementById('formNote');

function getFormValues() {
  const name = document.getElementById('name').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const service = document.getElementById('service').value;
  const message = document.getElementById('message').value.trim();
  return { name, phone, service, message };
}

function buildText({ name, phone, service, message }) {
  return (
    `Hello The Globo Adverts!\n\n` +
    `Name: ${name}\n` +
    `Phone: ${phone}\n` +
    `Service: ${service}\n` +
    `Message: ${message}`
  );
}

if (inquiryForm) {
  inquiryForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const values = getFormValues();
    if (!values.name || !values.phone || !values.message) {
      formNote.textContent = 'Please fill in your name, phone number, and message.';
      return;
    }
    const text = encodeURIComponent(buildText(values));
    window.open(`https://wa.me/919310028162?text=${text}`, '_blank', 'noopener,noreferrer');
    formNote.textContent = 'Opening WhatsApp with your enquiry details...';
  });
}

if (emailBtn) {
  emailBtn.addEventListener('click', () => {
    const values = getFormValues();
    if (!values.name || !values.message) {
      formNote.textContent = 'Please enter at least your name and message before emailing.';
      return;
    }
    const subject = encodeURIComponent(`New Enquiry: ${values.service} — ${values.name}`);
    const body = encodeURIComponent(buildText(values));
    window.location.href = `mailto:thegloboadverts@gmail.com?subject=${subject}&body=${body}`;
    formNote.textContent = 'Opening your email app with your enquiry...';
  });
}
