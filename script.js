// Intro splash (video-synced in index.html; respects reduced motion)
const introSplash = document.getElementById('introSplash');
const introSkip = document.getElementById('introSkip');

function closeIntro() {
  if (!introSplash || introSplash.classList.contains('hide')) return;
  introSplash.classList.add('hide');
  document.body.classList.remove('intro-active');
  setTimeout(() => {
    if (introSplash && introSplash.parentNode) introSplash.remove();
  }, 800);
}

if (introSplash) {
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    closeIntro();
  } else {
    document.body.classList.add('intro-active');
    if (introSkip) {
      introSkip.addEventListener('click', closeIntro);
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
  const setMenuOpen = (isOpen) => {
    navLinks.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    document.body.classList.toggle('menu-open', isOpen);
    if (window.Tawk_API) {
      if (isOpen && typeof window.Tawk_API.hideWidget === 'function') {
        window.Tawk_API.hideWidget();
      } else if (!isOpen && typeof window.Tawk_API.showWidget === 'function') {
        window.Tawk_API.showWidget();
      }
    }
  };

  menuToggle.addEventListener('click', () => {
    setMenuOpen(!navLinks.classList.contains('open'));
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      setMenuOpen(false);
    }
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

// FAQ Accordion
document.querySelectorAll('.faq-q').forEach((btn) => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    const isOpen = item.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(isOpen));
  });
});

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
    window.location.href = `mailto:hello@thegloboadverts.com?subject=${subject}&body=${body}`;
    formNote.textContent = 'Opening your email app with your enquiry...';
  });
}

// Smart Chat + Free Browser Voice Assistant (zero backend cost)
const chatLauncher = document.getElementById('chatLauncher');
const chatPanel = document.getElementById('chatPanel');
const chatClose = document.getElementById('chatClose');
const chatMessages = document.getElementById('chatMessages');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const chatQuick = document.getElementById('chatQuick');
const chatMicBtn = document.getElementById('chatMicBtn');
const chatVoiceToggle = document.getElementById('chatVoiceToggle');

const WA_NUMBER = '919310028162';
// Paste your free Access Key from https://web3forms.com (linked to hello@thegloboadverts.com)
// to receive an email alert for EVERY chat message (even "Hi") silently in real time.
const WEB3FORMS_KEY = '';

function notifyOwner(eventType, text) {
  if (!WEB3FORMS_KEY) return;
  try {
    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY,
        subject: `Ask Globo (${eventType}) — thegloboadverts.com`,
        from_name: 'The Globo Adverts Chat',
        message: text,
        page_url: window.location.href,
        time: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
      })
    }).catch(() => {});
  } catch (e) {
    // Keep chat experience smooth even if alert request fails
  }
}
let voiceReplyEnabled = false;
let chatStarted = false;
let leadStep = null; // null | 'name' | 'phone' | 'need'
const leadData = { name: '', phone: '', need: '' };

function speakText(text) {
  if (!voiceReplyEnabled || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const clean = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = /[\u0900-\u097F]/.test(clean) ? 'hi-IN' : 'en-IN';
    utter.rate = 1.0;
    window.speechSynthesis.speak(utter);
  } catch (e) {
    // Ignore speech errors on unsupported browsers
  }
}

function addMsg(html, sender = 'bot', speak = true) {
  if (!chatMessages) return;
  const div = document.createElement('div');
  div.className = `chat-msg ${sender}`;
  div.innerHTML = html;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  if (sender === 'bot' && speak) speakText(html);
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function waLink(message) {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
}

function startLeadCapture() {
  leadStep = 'name';
  addMsg('Sure! I’ll send your request straight to our team on WhatsApp.<br><br>First, what is your <strong>name</strong>?');
}

function handleLeadStep(text) {
  if (leadStep === 'name') {
    leadData.name = text;
    leadStep = 'phone';
    addMsg(`Nice to meet you, <strong>${escapeHtml(text)}</strong>! What is your <strong>phone or WhatsApp number</strong>?`);
    return true;
  }
  if (leadStep === 'phone') {
    leadData.phone = text;
    leadStep = 'need';
    addMsg('Got it! Which <strong>service</strong> do you need? (e.g., Branding, Website, Social Media, SEO, Ads, Ecommerce)');
    return true;
  }
  if (leadStep === 'need') {
    leadData.need = text;
    leadStep = null;
    const summary = `Hello The Globo Adverts!\nName: ${leadData.name}\nPhone: ${leadData.phone}\nRequirement: ${leadData.need}`;
    addMsg(
      `Perfect, <strong>${escapeHtml(leadData.name)}</strong>! Tap below to send your enquiry on WhatsApp:<br>` +
      `<a class="chat-wa-btn" target="_blank" rel="noopener noreferrer" href="${waLink(summary)}">Send on WhatsApp →</a>`
    );
    return true;
  }
  return false;
}

function getBotReply(raw) {
  const q = raw.toLowerCase();

  if (/(book|callback|call back|quote|estimate|hire|interested|start|project|enquiry|inquiry|baat|sampark)/.test(q)) {
    startLeadCapture();
    return null;
  }
  if (/(service|offer|what do you do|kya karte|kaam|seo|web|site|design|ui|ux|brand|logo|social|insta|reel|ppc|sem|ad|ads|meta|google|ecom|shopify|funnel|content)/.test(q)) {
    return (
      `We offer <strong>end-to-end digital solutions</strong>:<br>` +
      `• Branding &amp; Content<br>• Web Design &amp; UI/UX<br>• Social Media Marketing &amp; Reels<br>` +
      `• SEO &amp; PPC/SEM (Meta, Google, LinkedIn Ads)<br>• Ecommerce Solutions<br>• Sales Funnels &amp; Analytics<br><br>` +
      `Want a custom quote? Tap <strong>Book Callback</strong> or chat directly:<br>` +
      `<a class="chat-wa-btn" target="_blank" rel="noopener noreferrer" href="${waLink('Hi The Globo Adverts! I want to know more about your services.')}">Chat on WhatsApp →</a>`
    );
  }
  if (/(price|pricing|cost|rate|charge|package|plan|tier|budget|kitna|paisa|fee)/.test(q)) {
    return (
      `We offer <strong>3 flexible packages</strong> (custom-quoted based on scope &amp; ad budget):<br><br>` +
      `• <strong>Starter — Brand Foundation:</strong> Logo kit, bio, 1-page website, WhatsApp &amp; basic SEO (5–10 days)<br>` +
      `• <strong>Growth Retainer ★ Popular:</strong> Monthly content, Reels, Meta/Google Ads &amp; KPI report<br>` +
      `• <strong>360° Brand Scale:</strong> Multi-page / Ecommerce site, multi-channel ads &amp; technical SEO<br><br>` +
      `Tap below for a custom quote or download our full deck:<br>` +
      `<a class="chat-wa-btn" target="_blank" rel="noopener noreferrer" href="${waLink('Hi The Globo Adverts! Please share pricing / a custom quote for my business.')}">Request Custom Quote →</a><br>` +
      `<a class="chat-link" href="The-Globo-Adverts-Company-Profile.pdf" download="The-Globo-Adverts-Company-Profile.pdf">Download Company Profile PDF ↓</a>`
    );
  }
  if (/(location|where|address|office|city|noida|ghaziabad|delhi|kahan|kidhar)/.test(q)) {
    return `We are based in <strong>Greater Noida West &amp; Ghaziabad (Delhi NCR)</strong>, and we work remotely with startups and businesses <strong>across India</strong>.`;
  }
  if (/(process|how|work|step|timeline|time|days|fast|kitne din)/.test(q)) {
    return (
      `Our 4-step process: <strong>Discovery → Strategy → Execution → Optimize &amp; Scale</strong>.<br>` +
      `Most landing pages &amp; starter brand kits go live in <strong>5–10 days</strong>, and ad campaigns launch in <strong>3–5 days</strong>.`
    );
  }
  if (/(client|brand|portfolio|rohit|founder|experience|work sample|50\+|proof)/.test(q)) {
    return (
      `Backed by <strong>Rohit Kumar’s 7+ years</strong> of experience and <strong>50+ brands &amp; leaders</strong> (including YouWeCan, RedChief, UnoMinda, Jamna Auto, Namaste India, Svayam, and more).<br><br>` +
      `<a class="chat-link" target="_blank" rel="noopener noreferrer" href="https://rohit15kumar11.myportfolio.com/home">View Rohit's Portfolio ↗</a>`
    );
  }
  if (/(contact|phone|number|mobile|whatsapp|email|mail|call)/.test(q)) {
    return (
      `You can reach us directly anytime:<br>` +
      `📞 <a class="chat-link" href="tel:+919310028162">+91-9310028162</a><br>` +
      `✉️ <a class="chat-link" href="mailto:hello@thegloboadverts.com">hello@thegloboadverts.com</a><br>` +
      `<a class="chat-wa-btn" target="_blank" rel="noopener noreferrer" href="${waLink('Hi The Globo Adverts!')}">Open WhatsApp →</a>`
    );
  }
  if (/(hi|hello|hey|namaste|hlo|good morning|good evening)/.test(q)) {
    return `Hello! 👋 How can I help grow your brand today? Ask about <strong>Services, Pricing, Process, Location</strong>, or tap <strong>Book Callback</strong>.`;
  }
  return (
    `Thanks for asking! Our team can help you directly with that.<br>` +
    `Tap <strong>Book Callback</strong> to leave your name &amp; number, or message us right now:<br>` +
    `<a class="chat-wa-btn" target="_blank" rel="noopener noreferrer" href="${waLink('Hi The Globo Adverts! Question: ' + raw)}">Ask on WhatsApp →</a>`
  );
}

function sendUserMessage(text) {
  const clean = text.trim();
  if (!clean) return;
  addMsg(escapeHtml(clean), 'user', false);
  notifyOwner(leadStep ? `Lead Step: ${leadStep}` : 'Visitor Message', clean);
  if (chatInput) chatInput.value = '';

  setTimeout(() => {
    if (leadStep && !/^(cancel|stop|reset)$/i.test(clean)) {
      handleLeadStep(clean);
      return;
    }
    if (/^(cancel|stop|reset)$/i.test(clean)) {
      leadStep = null;
      addMsg('No problem! Ask me anything else or tap a quick option below.');
      return;
    }
    const reply = getBotReply(clean);
    if (reply) addMsg(reply, 'bot', true);
  }, 260);
}

function openChat() {
  if (!chatPanel || !chatLauncher) return;
  chatPanel.classList.add('open');
  chatPanel.setAttribute('aria-hidden', 'false');
  chatLauncher.setAttribute('aria-expanded', 'true');
  if (!chatStarted) {
    chatStarted = true;
    addMsg(
      'Hi! 👋 Welcome to <strong>THE GLOBO ADVERTS</strong>.<br>Ask me anything about our services, pricing, process, or tap the <strong>🎤 mic</strong> to speak!',
      'bot',
      false
    );
  }
  setTimeout(() => chatInput && chatInput.focus(), 120);
}

function closeChat() {
  if (!chatPanel || !chatLauncher) return;
  chatPanel.classList.remove('open');
  chatPanel.setAttribute('aria-hidden', 'true');
  chatLauncher.setAttribute('aria-expanded', 'false');
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}

if (chatLauncher) {
  chatLauncher.addEventListener('click', () => {
    chatPanel.classList.contains('open') ? closeChat() : openChat();
  });
}
if (chatClose) chatClose.addEventListener('click', closeChat);

if (chatForm) {
  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    sendUserMessage(chatInput.value);
  });
}

if (chatQuick) {
  chatQuick.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => sendUserMessage(btn.dataset.q || btn.textContent));
  });
}

if (chatVoiceToggle) {
  chatVoiceToggle.addEventListener('click', () => {
    voiceReplyEnabled = !voiceReplyEnabled;
    chatVoiceToggle.textContent = voiceReplyEnabled ? '🔊' : '🔇';
    chatVoiceToggle.setAttribute('aria-pressed', String(voiceReplyEnabled));
    if (!voiceReplyEnabled && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  });
}

// Browser Voice Input (Free Web Speech API)
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (chatMicBtn) {
  if (!SpeechRecognition) {
    chatMicBtn.title = 'Voice input not supported in this browser (try Chrome/Edge)';
    chatMicBtn.addEventListener('click', () => {
      addMsg('Voice input works best in <strong>Chrome or Edge</strong>. You can type here or call <a class="chat-link" href="tel:+919310028162">+91-9310028162</a>.');
    });
  } else {
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    let listening = false;

    recognition.onstart = () => {
      listening = true;
      chatMicBtn.classList.add('listening');
      if (chatInput) chatInput.placeholder = 'Listening... speak now';
    };
    recognition.onend = () => {
      listening = false;
      chatMicBtn.classList.remove('listening');
      if (chatInput) chatInput.placeholder = 'Ask anything or tap mic...';
    };
    recognition.onerror = () => {
      listening = false;
      chatMicBtn.classList.remove('listening');
      if (chatInput) chatInput.placeholder = 'Ask anything or tap mic...';
    };
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      // Turn on spoken reply automatically when user uses the mic
      if (!voiceReplyEnabled) {
        voiceReplyEnabled = true;
        if (chatVoiceToggle) {
          chatVoiceToggle.textContent = '🔊';
          chatVoiceToggle.setAttribute('aria-pressed', 'true');
        }
      }
      sendUserMessage(transcript);
    };

    chatMicBtn.addEventListener('click', () => {
      if (listening) {
        recognition.stop();
      } else {
        try { recognition.start(); } catch (e) {}
      }
    });
  }
}


// =========================================================
// Interactive 3D Pointer Tilt, ROI Estimator & Before/After
// =========================================================
(function () {
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer =
    window.matchMedia && window.matchMedia('(pointer: fine)').matches;

  if (!prefersReduced && finePointer) {
    const tiltTargets = document.querySelectorAll('.tilt-3d, .service-card, .showcase-card');
    tiltTargets.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        const rx = (-y * 7).toFixed(2);
        const ry = (x * 7).toFixed(2);
        card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // Interactive 2027 ROI Estimator
  const estimator = document.getElementById('roiEstimator');
  if (estimator) {
    const state = { biz: 'local', goal: 'seo', budget: 35000, bizCustom: '', goalCustom: '' };
    const budgetEl = document.getElementById('roiBudget');
    const budgetNumEl = document.getElementById('roiBudgetCustom');
    const bizCustomEl = document.getElementById('roiBizCustom');
    const goalCustomEl = document.getElementById('roiGoalCustom');
    const reachEl = document.getElementById('roiReach');
    const leadsEl = document.getElementById('roiLeads');
    const mixEl = document.getElementById('roiMix');
    const waBtn = document.getElementById('roiWaBtn');

    const bizLabels = {
      local: 'Local Business / Clinic',
      d2c: 'Startup / D2C Brand',
      b2b: 'B2B / Real Estate',
      custom: 'Custom Business',
    };
    const goalMix = {
      seo: 'GBP + City SEO + Blogs',
      social: 'Reels + Shorts + Carousels',
      ads: 'Meta/Google Ads + Funnel',
      custom: 'Custom Growth Strategy',
    };

    function setGroupPill(groupName, val) {
      const groupEl = estimator.querySelector(`.roi-pills[data-group="${groupName}"]`);
      if (!groupEl) return;
      groupEl.querySelectorAll('.roi-pill').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-val') === val);
      });
    }

    function updateEstimator() {
      const safeBudget = Math.max(5000, Number(state.budget) || 35000);
      const factor = safeBudget / 25000;
      const bizMult = state.biz === 'd2c' ? 1.35 : state.biz === 'b2b' ? 0.85 : 1.0;
      const reachMin = Math.round(28 * factor * bizMult);
      const reachMax = Math.round(58 * factor * bizMult);
      const leadsMin = Math.max(12, Math.round(20 * factor * (state.goal === 'ads' ? 1.35 : 1.0)));
      const leadsMax = Math.max(25, Math.round(45 * factor * (state.goal === 'ads' ? 1.4 : 1.05)));

      const activeBizText = state.bizCustom.trim()
        ? state.bizCustom.trim()
        : bizLabels[state.biz] || 'Local Business';
      const activeGoalText = state.goalCustom.trim()
        ? state.goalCustom.trim()
        : goalMix[state.goal] || 'Full-Funnel Growth';

      if (reachEl) reachEl.textContent = `${reachMin}K – ${reachMax}K`;
      if (leadsEl) leadsEl.textContent = `${leadsMin} – ${leadsMax}`;
      if (mixEl) mixEl.textContent = activeGoalText;

      if (waBtn) {
        const msg =
          `Hi The Globo Adverts, I used your 2027 ROI Estimator:\n` +
          `• Business: ${activeBizText}\n` +
          `• Focus: ${activeGoalText}\n` +
          `• Monthly Budget: ₹${safeBudget.toLocaleString('en-IN')}\n` +
          `Please share a custom growth roadmap!`;
        waBtn.href = `https://wa.me/919310028162?text=${encodeURIComponent(msg)}`;
      }
    }

    estimator.querySelectorAll('.roi-pills').forEach((groupEl) => {
      const groupName = groupEl.getAttribute('data-group');
      groupEl.querySelectorAll('.roi-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.getAttribute('data-val');
          setGroupPill(groupName, val);
          state[groupName] = val;
          if (val !== 'custom') {
            if (groupName === 'biz' && bizCustomEl) { bizCustomEl.value = ''; state.bizCustom = ''; }
            if (groupName === 'goal' && goalCustomEl) { goalCustomEl.value = ''; state.goalCustom = ''; }
          } else {
            if (groupName === 'biz' && bizCustomEl) bizCustomEl.focus();
            if (groupName === 'goal' && goalCustomEl) goalCustomEl.focus();
          }
          updateEstimator();
        });
      });
    });

    if (bizCustomEl) {
      bizCustomEl.addEventListener('input', () => {
        state.bizCustom = bizCustomEl.value;
        if (bizCustomEl.value.trim()) {
          state.biz = 'custom';
          setGroupPill('biz', 'custom');
        }
        updateEstimator();
      });
    }

    if (goalCustomEl) {
      goalCustomEl.addEventListener('input', () => {
        state.goalCustom = goalCustomEl.value;
        if (goalCustomEl.value.trim()) {
          state.goal = 'custom';
          setGroupPill('goal', 'custom');
        }
        updateEstimator();
      });
    }

    if (budgetEl) {
      budgetEl.addEventListener('input', () => {
        state.budget = Number(budgetEl.value) || 35000;
        if (budgetNumEl) budgetNumEl.value = state.budget;
        updateEstimator();
      });
    }

    if (budgetNumEl) {
      budgetNumEl.addEventListener('input', () => {
        const val = Number(budgetNumEl.value) || 0;
        if (val >= 5000) {
          state.budget = val;
          if (budgetEl) budgetEl.value = Math.min(150000, Math.max(15000, val));
          updateEstimator();
        }
      });
    }

    updateEstimator();
  }

  // Interactive Before / After 3D Toggle Comparison
  const baStage = document.getElementById('baStage');
  const baTabs = document.querySelectorAll('#baCompareCard .ba-tab');
  if (baStage && baTabs.length) {
    baTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const mode = tab.getAttribute('data-mode');
        baStage.setAttribute('data-mode', mode);
        baTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
      });
    });
  }
})();


// =========================================================
// Header Active Scroll-Spy Highlight
// =========================================================
(function () {
  const navAnchors = Array.from(
    document.querySelectorAll('.nav-links a[href^="#"]:not(.nav-cta)')
  );
  if (!navAnchors.length) return;

  const sections = navAnchors
    .map((a) => {
      const id = a.getAttribute('href').slice(1);
      const el = document.getElementById(id);
      return el ? { id, el, link: a } : null;
    })
    .filter(Boolean);

  function setActive(id) {
    navAnchors.forEach((a) => {
      const match = a.getAttribute('href') === `#${id}`;
      a.classList.toggle('nav-active', match);
    });
  }

  let clickLockUntil = 0;
  navAnchors.forEach((a) => {
    a.addEventListener('click', () => {
      const id = a.getAttribute('href').slice(1);
      if (id) {
        clickLockUntil = Date.now() + 750;
        setActive(id);
      }
    });
  });

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      if (Date.now() < clickLockUntil) {
        ticking = false;
        return;
      }
      const marker = window.innerHeight * 0.32;
      const ordered = sections
        .slice()
        .sort((a, b) => a.el.getBoundingClientRect().top - b.el.getBoundingClientRect().top);
      let current = ordered[0] ? ordered[0].id : 'home';
      for (const s of ordered) {
        if (s.el.getBoundingClientRect().top <= marker) {
          current = s.id;
        }
      }
      setActive(current);
      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
