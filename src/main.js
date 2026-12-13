import './main.css';

document.addEventListener('DOMContentLoaded', () => {
  const html = document.documentElement;

  // ---------- Theme toggle (no flash; initial state set in <head>) ----------
  const themeToggle = document.getElementById('theme-toggle');
  const setTheme = (dark) => {
    html.classList.toggle('dark', dark);
    try {
      localStorage.setItem('theme', dark ? 'dark' : 'light');
    } catch (e) {
      /* ignore */
    }
  };

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      setTheme(!html.classList.contains('dark'));
    });
  }

  // ---------- Header shadow / top state on scroll ----------
  const navbar = document.getElementById('navbar');
  const syncNavbar = () => {
    if (!navbar) return;
    const scrolled = window.scrollY > 40;
    navbar.classList.toggle('shadow-sm', scrolled);
    navbar.classList.toggle('header-at-top', !scrolled);
  };
  window.addEventListener('scroll', syncNavbar, { passive: true });
  syncNavbar();

  // ---------- Active nav link ----------
  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-nav]'));
  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.nav))
    .filter(Boolean);

  const syncActiveNav = () => {
    if (!sections.length) return;
    const offset = 120;
    let currentId = sections[0].id;
    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= offset && rect.bottom > offset) {
        currentId = section.id;
      }
    });
    navLinks.forEach((link) => {
      const isActive = link.dataset.nav === currentId;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };
  window.addEventListener('scroll', syncActiveNav, { passive: true });
  syncActiveNav();

  // ---------- Mobile menu ----------
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');
  const mobileMenuClose = document.getElementById('mobile-menu-close');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  const openMobileMenu = () => {
    if (!mobileMenu || !mobileMenuOverlay) return;
    mobileMenu.classList.add('active');
    mobileMenuOverlay.classList.add('active');
    mobileMenu.setAttribute('aria-hidden', 'false');
    mobileMenuBtn?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  const closeMobileMenu = () => {
    if (!mobileMenu || !mobileMenuOverlay) return;
    mobileMenu.classList.remove('active');
    mobileMenuOverlay.classList.remove('active');
    mobileMenu.setAttribute('aria-hidden', 'true');
    mobileMenuBtn?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  mobileMenuBtn?.addEventListener('click', openMobileMenu);
  mobileMenuClose?.addEventListener('click', closeMobileMenu);
  mobileMenuOverlay?.addEventListener('click', closeMobileMenu);
  mobileNavLinks.forEach((link) => link.addEventListener('click', closeMobileMenu));
  // Also close when any in-menu anchor is clicked (e.g. CTA buttons).
  mobileMenu?.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu?.classList.contains('active')) {
      closeMobileMenu();
      mobileMenuBtn?.focus();
    }
  });

  // ---------- FAQ accordion ----------
  document.querySelectorAll('.faq-button').forEach((button) => {
    button.addEventListener('click', () => {
      const content = button.nextElementSibling;
      const icon = button.querySelector('.faq-icon');
      const isOpen = content.classList.contains('open');

      // Close others
      document.querySelectorAll('.faq-content').forEach((c) => {
        c.classList.remove('open');
        c.style.maxHeight = null;
        const b = c.previousElementSibling;
        b?.setAttribute('aria-expanded', 'false');
        b?.querySelector('.faq-icon')?.classList.remove('rotate-180');
      });

      if (!isOpen) {
        content.classList.add('open');
        content.style.maxHeight = content.scrollHeight + 'px';
        icon?.classList.add('rotate-180');
        button.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // ---------- Scroll-to-top ----------
  const scrollTopBtn = document.getElementById('scroll-top');
  const syncScrollTop = () => {
    if (!scrollTopBtn) return;
    if (window.scrollY > 500) scrollTopBtn.classList.add('visible');
    else scrollTopBtn.classList.remove('visible');
  };
  window.addEventListener('scroll', syncScrollTop, { passive: true });
  syncScrollTop();
  scrollTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ---------- Animated counters ----------
  const counters = document.querySelectorAll('.counter[data-target]');
  const animateCounter = (counter) => {
    const target = parseInt(counter.getAttribute('data-target'), 10);
    if (!Number.isFinite(target)) return;
    const duration = 1800;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = Math.floor(eased * target);
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        counter.textContent = target;
      }
    };
    requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window && counters.length) {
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
    counters.forEach((c) => {
      c.textContent = c.getAttribute('data-target') || c.textContent;
    });
  }

  // ---------- Scroll reveal ----------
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

  // ---------- Contact form ----------
  const contactForm = document.getElementById('contact-form');
  const formMessage = document.getElementById('form-message');

  const showFormMessage = (text, type) => {
    if (!formMessage) return;
    formMessage.textContent = text;
    formMessage.className =
      'mt-6 rounded-xl px-4 py-3 text-sm ' +
      (type === 'success'
        ? 'bg-green-50 text-green-800 border border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800'
        : 'bg-red-50 text-red-800 border border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800');
    formMessage.classList.remove('hidden');
  };

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = contactForm.querySelector('#name')?.value.trim() || '';
      const email = contactForm.querySelector('#email')?.value.trim() || '';
      const message = contactForm.querySelector('#message')?.value.trim() || '';
      const service = contactForm.querySelector('#service')?.value || '';
      const budget = contactForm.querySelector('#budget')?.value || '';
      const phone = contactForm.querySelector('#phone')?.value.trim() || '';

      if (!name || !email || !message) {
        showFormMessage('Please fill in your name, email, and project details.', 'error');
        return;
      }
      if (!isValidEmail(email)) {
        showFormMessage('Please enter a valid email address.', 'error');
        return;
      }

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>Sending...</span>';
      }

      const action = (contactForm.getAttribute('action') || '').trim();
      const isPlaceholder = !action || action.includes('YOUR_FORM_ID');

      try {
        if (isPlaceholder) {
          // Fallback: open the user's email client with a prefilled message.
          const subject = encodeURIComponent('New enquiry from ' + name + ' (Peacetech website)');
          const body = encodeURIComponent(
            `Name: ${name}\nEmail: ${email}\nPhone: ${phone || 'N/A'}\nService: ${service || 'N/A'}\nBudget: ${budget || 'N/A'}\n\nMessage:\n${message}`
          );
          window.location.href = `mailto:akindelepeace11@gmail.com?subject=${subject}&body=${body}`;
          showFormMessage(
            "Your email app should open with the message ready to send. If it didn't, please email us directly at akindelepeace11@gmail.com or use WhatsApp.",
            'success'
          );
          contactForm.reset();
        } else {
          const response = await fetch(action, {
            method: 'POST',
            body: new FormData(contactForm),
            headers: { Accept: 'application/json' },
          });
          if (response.ok) {
            showFormMessage("Thank you! Your message has been sent. We'll get back to you soon.", 'success');
            contactForm.reset();
          } else {
            let errText = 'Something went wrong. Please try again or contact us directly on WhatsApp.';
            try {
              const data = await response.json();
              if (data && data.errors) {
                errText = data.errors.map((er) => er.message).join(', ');
              }
            } catch (_) {
              /* ignore */
            }
            showFormMessage(errText, 'error');
          }
        }
      } catch (err) {
        showFormMessage(
          'Unable to send right now. Please check your connection or contact us directly at akindelepeace11@gmail.com / WhatsApp.',
          'error'
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
        }
      }
    });
  }

  // ---------- Newsletter (mailto fallback) ----------
  const newsletterForm = document.getElementById('newsletter-form');
  const newsletterMessage = document.getElementById('newsletter-message');

  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('newsletter-email');
      const email = (input?.value || '').trim();

      if (!email || !isValidEmail(email)) {
        if (newsletterMessage) {
          newsletterMessage.textContent = 'Please enter a valid email address.';
          newsletterMessage.className = 'mt-2 text-xs text-red-400';
          newsletterMessage.classList.remove('hidden');
        }
        return;
      }

      const subject = encodeURIComponent('Newsletter subscription request');
      const body = encodeURIComponent(`Hello Peacetech,\n\nPlease add me to your updates/newsletter list.\n\nEmail: ${email}`);
      window.location.href = `mailto:akindelepeace11@gmail.com?subject=${subject}&body=${body}`;

      if (newsletterMessage) {
        newsletterMessage.textContent = 'Thanks! Your email app should open to confirm your subscription.';
        newsletterMessage.className = 'mt-2 text-xs text-green-400';
        newsletterMessage.classList.remove('hidden');
      }
      newsletterForm.reset();
    });
  }

  // ---------- AI Chat Widget ----------
  const chatToggle = document.getElementById('chat-toggle');
  const chatPanel = document.getElementById('chat-panel');
  const chatClose = document.getElementById('chat-close');
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input');
  const chatMessages = document.getElementById('chat-messages');
  const chatSend = document.getElementById('chat-send');
  const chatSuggestions = document.getElementById('chat-suggestions');
  const chatToggleIconOpen = document.getElementById('chat-toggle-icon-open');
  const chatToggleIconClose = document.getElementById('chat-toggle-icon-close');

  const chatHistory = [];
  let chatBusy = false;

  const scrollChatToBottom = () => {
    if (!chatMessages) return;
    chatMessages.scrollTop = chatMessages.scrollHeight;
  };

  const openChat = () => {
    if (!chatPanel) return;
    chatPanel.classList.add('chat-open');
    chatPanel.classList.remove('hidden');
    chatToggle?.setAttribute('aria-expanded', 'true');
    chatToggle?.setAttribute('aria-label', 'Close chat');
    chatToggleIconOpen?.classList.add('hidden');
    chatToggleIconClose?.classList.remove('hidden');
    scrollChatToBottom();
    setTimeout(() => chatInput?.focus(), 120);
  };

  const closeChat = () => {
    if (!chatPanel) return;
    chatPanel.classList.remove('chat-open');
    chatPanel.classList.add('hidden');
    chatToggle?.setAttribute('aria-expanded', 'false');
    chatToggle?.setAttribute('aria-label', 'Open chat');
    chatToggleIconOpen?.classList.remove('hidden');
    chatToggleIconClose?.classList.add('hidden');
  };

  chatToggle?.addEventListener('click', () => {
    if (chatPanel?.classList.contains('chat-open')) closeChat();
    else openChat();
  });
  chatClose?.addEventListener('click', closeChat);

  const appendChatMessage = (role, text) => {
    if (!chatMessages) return null;
    const el = document.createElement('div');
    el.className =
      'chat-msg ' +
      (role === 'user'
        ? 'chat-msg-user'
        : role === 'error'
          ? 'chat-msg-error'
          : 'chat-msg-assistant');
    el.textContent = text;
    chatMessages.appendChild(el);
    scrollChatToBottom();
    return el;
  };

  const showTyping = () => {
    if (!chatMessages) return null;
    const el = document.createElement('div');
    el.className = 'chat-msg chat-msg-assistant chat-typing';
    el.setAttribute('aria-label', 'Assistant is typing');
    el.innerHTML = '<span></span><span></span><span></span>';
    chatMessages.appendChild(el);
    scrollChatToBottom();
    return el;
  };

  const setChatBusy = (busy) => {
    chatBusy = busy;
    if (chatSend) chatSend.disabled = busy;
    if (chatInput) chatInput.disabled = busy;
  };

  const sendChatMessage = async (text) => {
    const message = (text || '').trim();
    if (!message || chatBusy) return;

    chatSuggestions?.remove();
    appendChatMessage('user', message);
    chatHistory.push({ role: 'user', content: message });

    if (chatInput) {
      chatInput.value = '';
      chatInput.style.height = 'auto';
    }

    setChatBusy(true);
    const typingEl = showTyping();

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: chatHistory.slice(-12) }),
      });

      const data = await response.json().catch(() => ({}));
      typingEl?.remove();

      if (!response.ok) {
        const errMsg =
          data && data.error
            ? data.error
            : 'Sorry, something went wrong. Please try again or reach us on WhatsApp.';
        appendChatMessage('error', errMsg);
        // Remove the failed user turn from history so it can be retried cleanly.
        chatHistory.pop();
        return;
      }

      const reply = (data && data.reply ? String(data.reply) : '').trim();
      if (!reply) {
        appendChatMessage('error', 'Sorry, I could not generate a response. Please try again.');
        chatHistory.pop();
        return;
      }

      appendChatMessage('assistant', reply);
      chatHistory.push({ role: 'assistant', content: reply });
    } catch (err) {
      typingEl?.remove();
      appendChatMessage(
        'error',
        'Unable to connect right now. Please check your connection, or chat with us directly on WhatsApp.'
      );
      chatHistory.pop();
    } finally {
      setChatBusy(false);
      chatInput?.focus();
    }
  };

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
  chatSuggestions?.addEventListener('click', (e) => {
    const btn = e.target.closest('.chat-suggestion');
    if (!btn) return;
    const msg = btn.getAttribute('data-message') || btn.textContent || '';
    openChat();
    sendChatMessage(msg);
  });

  // Any element with [data-open-chat] opens the widget and optionally sends a message
  document.querySelectorAll('[data-open-chat]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const msg = el.getAttribute('data-chat-message');
      openChat();
      if (msg) sendChatMessage(msg);
    });
  });

  // ---------- Course filters ----------
  const courseFilters = Array.from(document.querySelectorAll('.course-filter[data-filter]'));
  const courseCards = Array.from(document.querySelectorAll('.course-card[data-category]'));
  const coursesCountNum = document.getElementById('courses-count-num');

  const applyCourseFilter = (filter) => {
    let visible = 0;
    courseCards.forEach((card) => {
      const categories = (card.getAttribute('data-category') || '').split(/\s+/).filter(Boolean);
      const isAskCard = categories.includes('all') && categories.length > 1;
      const match = filter === 'all' ? true : categories.includes(filter);
      card.classList.toggle('hidden', !match);
      // Count only actual course cards (not the "ask" card)
      if (match && !isAskCard) visible += 1;
    });
    if (coursesCountNum) coursesCountNum.textContent = String(visible);

    courseFilters.forEach((btn) => {
      const active = btn.getAttribute('data-filter') === filter;
      btn.classList.toggle('active', active);
      btn.classList.toggle('bg-primary', active);
      btn.classList.toggle('text-white', active);
      btn.classList.toggle('border-primary', active);
      btn.classList.toggle('bg-white', !active);
      btn.classList.toggle('text-slate-600', !active);
      btn.classList.toggle('border-slate-200', !active);
      btn.classList.toggle('dark:bg-slate-800', !active);
      btn.classList.toggle('dark:text-slate-300', !active);
      btn.classList.toggle('dark:border-slate-700', !active);
    });
  };

  courseFilters.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyCourseFilter(btn.getAttribute('data-filter') || 'all');
    });
  });

  // ---------- Footer year ----------
  const yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
