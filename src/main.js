import './main.css';

// ---------- Theme ----------
const html = document.documentElement;
const themeToggle = document.getElementById('theme-toggle');
const savedTheme = localStorage.getItem('theme');
const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
  html.classList.add('dark');
}

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    html.classList.toggle('dark');
    localStorage.setItem('theme', html.classList.contains('dark') ? 'dark' : 'light');
  });
}

// ---------- Mobile menu ----------
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const mobileMenuClose = document.getElementById('mobile-menu-close');
const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');
const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

function openMobileMenu() {
  if (!mobileMenu || !mobileMenuOverlay) return;
  mobileMenu.classList.add('active');
  mobileMenuOverlay.classList.add('active');
  mobileMenu.setAttribute('aria-hidden', 'false');
  mobileMenuBtn?.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeMobileMenu() {
  if (!mobileMenu || !mobileMenuOverlay) return;
  mobileMenu.classList.remove('active');
  mobileMenuOverlay.classList.remove('active');
  mobileMenu.setAttribute('aria-hidden', 'true');
  mobileMenuBtn?.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

mobileMenuBtn?.addEventListener('click', openMobileMenu);
mobileMenuClose?.addEventListener('click', closeMobileMenu);
mobileMenuOverlay?.addEventListener('click', closeMobileMenu);
mobileNavLinks.forEach((link) => link.addEventListener('click', closeMobileMenu));

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMobileMenu();
});

// ---------- Sticky nav + scroll-top (single rAF-throttled scroll handler) ----------
const navbar = document.getElementById('navbar');
const scrollTopBtn = document.getElementById('scroll-top');
let scrollTicking = false;

function handleScroll() {
  const y = window.scrollY || window.pageYOffset;
  if (navbar) {
    if (y > 10) {
      navbar.classList.add('shadow-md');
      navbar.classList.remove('shadow-none');
    } else {
      navbar.classList.remove('shadow-md');
      navbar.classList.add('shadow-none');
    }
  }
  if (scrollTopBtn) {
    if (y > 400) {
      scrollTopBtn.classList.add('visible');
    } else {
      scrollTopBtn.classList.remove('visible');
    }
  }
  scrollTicking = false;
}

window.addEventListener(
  'scroll',
  () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(handleScroll);
      scrollTicking = true;
    }
  },
  { passive: true }
);
handleScroll();

scrollTopBtn?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ---------- Scroll reveal (IntersectionObserver) ----------
const revealElements = document.querySelectorAll('.reveal');
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!prefersReduced && 'IntersectionObserver' in window) {
  revealElements.forEach((el) => el.classList.add('reveal-ready'));
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  revealElements.forEach((el) => revealObserver.observe(el));
}

// ---------- Counter animation ----------
function animateCounter(el) {
  const target = Number(el.getAttribute('data-target') || '0');
  const duration = 1800;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    // ease-out
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target).toString();
    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      el.textContent = String(target);
    }
  }
  requestAnimationFrame(tick);
}

const counters = document.querySelectorAll('.counter[data-target]');
if (counters.length > 0 && 'IntersectionObserver' in window) {
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );
  counters.forEach((c) => counterObserver.observe(c));
} else {
  // Fallback: just show the numbers
  counters.forEach((c) => {
    c.textContent = c.getAttribute('data-target') || '0';
  });
}

// ---------- FAQ accordion ----------
const faqButtons = document.querySelectorAll('.faq-button');
faqButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const content = button.nextElementSibling;
    const icon = button.querySelector('.faq-icon');
    const isOpen = content?.classList.contains('open');

    // close others
    faqButtons.forEach((other) => {
      if (other === button) return;
      const otherContent = other.nextElementSibling;
      const otherIcon = other.querySelector('.faq-icon');
      otherContent?.classList.remove('open');
      otherIcon?.classList.remove('rotate-180');
      other.setAttribute('aria-expanded', 'false');
    });

    // toggle current
    if (content) {
      content.classList.toggle('open', !isOpen);
      icon?.classList.toggle('rotate-180', !isOpen);
      button.setAttribute('aria-expanded', String(!isOpen));
    }
  });
});

// ---------- Portfolio filter ----------
const filterButtons = document.querySelectorAll('.portfolio-filter');
const portfolioItems = document.querySelectorAll('.portfolio-item');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.getAttribute('data-filter');

    filterButtons.forEach((btn) => {
      btn.classList.remove('bg-primary', 'text-white');
      btn.classList.add('bg-gray-100', 'dark:bg-gray-800', 'text-gray-700', 'dark:text-gray-300');
      btn.setAttribute('aria-pressed', 'false');
    });
    button.classList.remove('bg-gray-100', 'dark:bg-gray-800', 'text-gray-700', 'dark:text-gray-300');
    button.classList.add('bg-primary', 'text-white');
    button.setAttribute('aria-pressed', 'true');

    portfolioItems.forEach((item) => {
      const category = item.getAttribute('data-category');
      const show = filter === 'all' || category === filter;
      item.style.display = show ? '' : 'none';
    });
  });
});

// ---------- Contact form (mailto fallback) ----------
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');

contactForm?.addEventListener('submit', (e) => {
  e.preventDefault();

  const name = document.getElementById('name')?.value.trim() || '';
  const email = document.getElementById('email')?.value.trim() || '';
  const phone = document.getElementById('phone')?.value.trim() || '';
  const service = document.getElementById('service')?.value || '';
  const message = document.getElementById('message')?.value.trim() || '';

  if (!name || !email || !service || !message) {
    showFormStatus('Please fill in all required fields.', 'error');
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    showFormStatus('Please enter a valid email address.', 'error');
    return;
  }

  const subject = encodeURIComponent(`New inquiry from ${name} — ${service}`);
  const body = encodeURIComponent(
    `Name: ${name}\nEmail: ${email}\nPhone: ${phone || 'N/A'}\nService: ${service}\n\nMessage:\n${message}`
  );

  // Open the user's mail client with a prefilled message to the business.
  window.location.href = `mailto:akindelepeace11@gmail.com?subject=${subject}&body=${body}`;

  showFormStatus('Your email app should open with the message ready to send. Thank you for reaching out!', 'success');
  contactForm.reset();
});

function showFormStatus(message, type) {
  if (!formStatus) {
    alert(message);
    return;
  }
  formStatus.textContent = message;
  formStatus.className =
    'mt-4 rounded-xl px-4 py-3 text-sm ' +
    (type === 'error'
      ? 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/40 dark:text-red-200 dark:border-red-900'
      : 'bg-green-50 text-green-700 border border-green-200 dark:bg-green-950/40 dark:text-green-200 dark:border-green-900');
  formStatus.classList.remove('hidden');
}

// ---------- Active nav link on scroll (IntersectionObserver) ----------
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link[data-nav]');

if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
  const activeObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const match = link.getAttribute('data-nav') === id;
            link.classList.toggle('is-active', match);
          });
        }
      });
    },
    { rootMargin: '-30% 0px -55% 0px', threshold: 0 }
  );
  sections.forEach((s) => activeObserver.observe(s));
}

// ---------- Footer year ----------
const yearEl = document.getElementById('footer-year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

// ---------- Newsletter (mailto fallback) ----------
const newsletterForm = document.getElementById('newsletter-form');
const newsletterStatus = document.getElementById('newsletter-status');

newsletterForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const emailInput = document.getElementById('newsletter-email');
  const email = emailInput?.value.trim() || '';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    if (newsletterStatus) {
      newsletterStatus.textContent = 'Please enter a valid email address.';
      newsletterStatus.classList.remove('hidden');
    }
    return;
  }
  const subject = encodeURIComponent('Newsletter subscription request');
  const body = encodeURIComponent(`Hello Peacetech,\n\nPlease add this email to your newsletter list:\n${email}\n\nThank you.`);
  window.location.href = `mailto:akindelepeace11@gmail.com?subject=${subject}&body=${body}`;
  if (newsletterStatus) {
    newsletterStatus.textContent = 'Your email app should open so you can confirm your subscription. Thank you!';
    newsletterStatus.classList.remove('hidden');
  }
  newsletterForm.reset();
});

// ---------- AI Receptionist Chat ----------
const chatToggle = document.getElementById('chat-toggle');
const chatPanel = document.getElementById('chat-panel');
const chatClose = document.getElementById('chat-close');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const chatMessages = document.getElementById('chat-messages');
const chatSend = document.getElementById('chat-send');
const chatSuggestions = document.getElementById('chat-suggestions');
const chatIconOpen = document.getElementById('chat-toggle-icon-open');
const chatIconClose = document.getElementById('chat-toggle-icon-close');

const chatHistory = [];
let chatBusy = false;
let chatOpenedOnce = false;

function setChatOpen(open) {
  if (!chatPanel || !chatToggle) return;
  chatPanel.classList.toggle('hidden', !open);
  chatPanel.classList.toggle('chat-open', open);
  chatToggle.setAttribute('aria-expanded', String(open));
  chatIconOpen?.classList.toggle('hidden', open);
  chatIconClose?.classList.toggle('hidden', !open);

  // hide the ping dot once opened
  const ping = chatToggle.querySelector('.animate-ping');
  if (ping && open) ping.parentElement?.classList.add('hidden');

  if (open && !chatOpenedOnce) {
    chatOpenedOnce = true;
    addAssistantMessage(
      "Hi! I'm Peace, Peacetech's AI receptionist. 👋\n\nI can help you learn about our services, get a quote, or figure out the best next step for your project. How can I help you today?"
    );
  }
  if (open) {
    setTimeout(() => chatInput?.focus(), 100);
  }
}

function isChatOpen() {
  return chatPanel?.classList.contains('chat-open');
}

chatToggle?.addEventListener('click', () => {
  setChatOpen(!isChatOpen());
});

chatClose?.addEventListener('click', () => setChatOpen(false));

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && isChatOpen()) {
    setChatOpen(false);
    chatToggle?.focus();
  }
});

function scrollChatToBottom() {
  if (!chatMessages) return;
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function appendMessage(role, text) {
  if (!chatMessages) return null;
  const wrap = document.createElement('div');
  wrap.className = `mb-3 flex ${role === 'user' ? 'justify-end' : 'justify-start'}`;

  const bubble = document.createElement('div');
  bubble.className =
    'chat-msg ' +
    (role === 'user'
      ? 'chat-msg-user'
      : role === 'error'
      ? 'chat-msg-error'
      : 'chat-msg-assistant');
  bubble.textContent = text;
  wrap.appendChild(bubble);
  chatMessages.appendChild(wrap);
  scrollChatToBottom();
  return wrap;
}

function addAssistantMessage(text) {
  appendMessage('assistant', text);
  chatHistory.push({ role: 'assistant', content: text });
}

function addUserMessage(text) {
  appendMessage('user', text);
  chatHistory.push({ role: 'user', content: text });
}

function addErrorMessage(text) {
  appendMessage('error', text);
}

function showTypingIndicator() {
  if (!chatMessages) return null;
  const wrap = document.createElement('div');
  wrap.id = 'chat-typing';
  wrap.className = 'mb-3 flex justify-start';
  wrap.innerHTML =
    '<div class="chat-msg chat-msg-assistant chat-typing" aria-label="Assistant is typing"><span></span><span></span><span></span></div>';
  chatMessages.appendChild(wrap);
  scrollChatToBottom();
  return wrap;
}

function removeTypingIndicator() {
  document.getElementById('chat-typing')?.remove();
}

function setChatBusy(busy) {
  chatBusy = busy;
  if (chatSend) chatSend.disabled = busy;
  if (chatInput) chatInput.disabled = busy;
}

async function sendChatMessage(rawText) {
  const text = (rawText || '').trim();
  if (!text || chatBusy) return;

  // Hide suggestions after first user interaction
  if (chatSuggestions) chatSuggestions.classList.add('hidden');

  addUserMessage(text);
  if (chatInput) {
    chatInput.value = '';
    chatInput.style.height = 'auto';
  }

  setChatBusy(true);
  showTypingIndicator();

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: chatHistory.map((m) => ({ role: m.role, content: m.content })),
      }),
    });

    const data = await response.json().catch(() => ({}));
    removeTypingIndicator();

    if (!response.ok) {
      const msg =
        (data && typeof data.error === 'string' && data.error) ||
        'Sorry, I could not respond right now. Please try again or reach us on WhatsApp.';
      addErrorMessage(msg);
      return;
    }

    const reply = typeof data.reply === 'string' ? data.reply.trim() : '';
    if (!reply) {
      addErrorMessage('Sorry, I could not generate a response. Please try again.');
      return;
    }

    addAssistantMessage(reply);
  } catch (err) {
    removeTypingIndicator();
    addErrorMessage('Network error. Please check your connection and try again.');
    console.error('Chat error:', err);
  } finally {
    setChatBusy(false);
    chatInput?.focus();
  }
}

chatForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  sendChatMessage(chatInput?.value || '');
});

// Enter to send, Shift+Enter for newline
chatInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendChatMessage(chatInput.value);
  }
});

// Auto-resize textarea
chatInput?.addEventListener('input', () => {
  chatInput.style.height = 'auto';
  chatInput.style.height = Math.min(chatInput.scrollHeight, 128) + 'px';
});

// Suggestion chips
document.querySelectorAll('.chat-suggestion').forEach((btn) => {
  btn.addEventListener('click', () => {
    const msg = btn.getAttribute('data-message') || btn.textContent || '';
    if (!isChatOpen()) setChatOpen(true);
    sendChatMessage(msg);
  });
});

// Open chat from any element with [data-open-chat]
document.querySelectorAll('[data-open-chat]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    setChatOpen(true);
  });
});
