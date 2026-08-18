/**
 * TechFix Support - Interactive Functionality & Application Logic
 * Vanilla JavaScript (ES6+)
 */

document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileNav();
  initActiveNavHighlight();
  initCostEstimator();
  initServiceFilters();
  initServiceBookingLinks();
  initFaqAccordion();
  initSupportTicketForm();
  initModalHandlers();
});

/* ==========================================================================
   1. STICKY HEADER SCROLL EFFECT
   ========================================================================== */
function initHeaderScroll() {
  const header = document.getElementById('header');
  if (!header) return;

  const handleScroll = () => {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
}

/* ==========================================================================
   2. MOBILE NAVIGATION DRAWER
   ========================================================================== */
function initMobileNav() {
  const mobileToggle = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');
  if (!mobileToggle || !navMenu) return;

  mobileToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = navMenu.classList.toggle('active');
    mobileToggle.setAttribute('aria-expanded', isOpen.toString());
  });

  // Close mobile menu when clicking any nav link or CTA button inside drawer
  const drawerLinks = navMenu.querySelectorAll('.nav-link, .nav-mobile-cta');
  drawerLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('active');
      mobileToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!navMenu.contains(e.target) && !mobileToggle.contains(e.target)) {
      navMenu.classList.remove('active');
      mobileToggle.setAttribute('aria-expanded', 'false');
    }
  });

  // Close menu on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('active')) {
      navMenu.classList.remove('active');
      mobileToggle.setAttribute('aria-expanded', 'false');
    }
  });
}

/* ==========================================================================
   3. ACTIVE NAVIGATION LINK HIGHLIGHTING ON SCROLL
   ========================================================================== */
function initActiveNavHighlight() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-menu .nav-link');
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const currentId = entry.target.getAttribute('id');
          navLinks.forEach(link => {
            if (link.getAttribute('href') === `#${currentId}`) {
              link.classList.add('active');
            } else {
              link.classList.remove('active');
            }
          });
        }
      });
    },
    { rootMargin: '-20% 0px -60% 0px', threshold: 0.1 }
  );

  sections.forEach(section => observer.observe(section));
}

/* ==========================================================================
   4. INTERACTIVE SUPPORT COST ESTIMATOR
   ========================================================================== */
function initCostEstimator() {
  const serviceSelect = document.getElementById('calc-service-type');
  const deviceSlider = document.getElementById('calc-device-count');
  const deviceCountDisplay = document.getElementById('device-count-display');
  const urgencyButtons = document.querySelectorAll('.urgency-btn');
  const timeEstimateDisplay = document.getElementById('calc-time-estimate');
  const totalPriceDisplay = document.getElementById('calc-total-price');
  const btnBookFromCalc = document.getElementById('btn-book-from-calc');

  if (!serviceSelect || !deviceSlider || !totalPriceDisplay) return;

  let currentMultiplier = 1.0;
  let currentUrgencyLabel = 'Standard (Normal Queue)';

  function calculateEstimate() {
    const selectedOption = serviceSelect.options[serviceSelect.selectedIndex];
    const basePrice = parseFloat(selectedOption.getAttribute('data-base')) || 35;
    const baseHours = parseInt(selectedOption.getAttribute('data-hours')) || 1;
    const devices = parseInt(deviceSlider.value) || 1;

    deviceCountDisplay.textContent = devices === 1 ? '1 Device' : `${devices} Devices`;

    const extraDeviceRate = Math.round(basePrice * 0.35);
    const subtotal = basePrice + (devices - 1) * extraDeviceRate;
    const finalPrice = Math.round(subtotal * currentMultiplier);

    totalPriceDisplay.textContent = `$${finalPrice}`;

    if (currentMultiplier >= 1.25) {
      timeEstimateDisplay.textContent = 'Next In Line (1 - 2 Hours)';
    } else {
      const estimatedHours = Math.min(4, Math.ceil(baseHours * (1 + (devices - 1) * 0.2)));
      timeEstimateDisplay.textContent = estimatedHours <= 1 ? '1 - 2 Hours' : `${estimatedHours} - ${estimatedHours + 1} Hours`;
    }
  }

  serviceSelect.addEventListener('change', calculateEstimate);
  deviceSlider.addEventListener('input', calculateEstimate);

  urgencyButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      urgencyButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentMultiplier = parseFloat(btn.getAttribute('data-multiplier')) || 1.0;

      const btnText = btn.textContent.trim();
      if (btnText.includes('Priority')) {
        currentUrgencyLabel = 'Priority (Next In Line)';
      } else {
        currentUrgencyLabel = 'Standard (Normal Queue)';
      }

      calculateEstimate();
    });
  });

  calculateEstimate();

  if (btnBookFromCalc) {
    btnBookFromCalc.addEventListener('click', () => {
      const selectedServiceName = serviceSelect.value;
      const deviceCount = deviceSlider.value;

      const ticketService = document.getElementById('ticket-service');
      const ticketMessage = document.getElementById('ticket-message');

      if (ticketService) {
        for (let i = 0; i < ticketService.options.length; i++) {
          if (ticketService.options[i].value === selectedServiceName) {
            ticketService.selectedIndex = i;
            break;
          }
        }
      }

      if (ticketMessage) {
        ticketMessage.value = `[Estimator Reference]\nService: ${selectedServiceName}\nDevices: ${deviceCount}\nUrgency: ${currentUrgencyLabel}\nEstimated Quote: ${totalPriceDisplay.textContent}\n\nProblem Details: `;
      }

      const contactSection = document.getElementById('contact');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
      }

      showToast(`Estimate applied to support form (${totalPriceDisplay.textContent})`, 'success');
    });
  }
}

/* ==========================================================================
   5. SERVICES CATEGORY FILTER
   ========================================================================== */
function initServiceFilters() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const serviceCards = document.querySelectorAll('.service-card');

  if (!filterButtons.length || !serviceCards.length) return;

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });

      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const filterValue = btn.getAttribute('data-filter');

      serviceCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue) {
          card.style.display = 'flex';
          card.style.opacity = '0';
          card.style.transform = 'translateY(8px)';
          setTimeout(() => {
            card.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 20);
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/* ==========================================================================
   6. SERVICE CARD "REQUEST SUPPORT" DIRECT PRE-FILL
   ========================================================================== */
function initServiceBookingLinks() {
  const bookingLinks = document.querySelectorAll('.service-link[data-prefill]');
  const ticketServiceSelect = document.getElementById('ticket-service');
  const contactSection = document.getElementById('contact');

  bookingLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const serviceName = link.getAttribute('data-prefill');

      if (ticketServiceSelect && serviceName) {
        for (let i = 0; i < ticketServiceSelect.options.length; i++) {
          if (ticketServiceSelect.options[i].value === serviceName) {
            ticketServiceSelect.selectedIndex = i;
            break;
          }
        }
      }

      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
      }

      showToast(`Selected "${serviceName}" in support form.`, 'success');
    });
  });
}

/* ==========================================================================
   7. ACCESSIBLE FAQ ACCORDION
   ========================================================================== */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');
  if (!faqItems.length) return;

  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');

    if (!questionBtn || !answer) return;

    questionBtn.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      faqItems.forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('active');
          const otherBtn = otherItem.querySelector('.faq-question');
          const otherAnswer = otherItem.querySelector('.faq-answer');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          if (otherAnswer) otherAnswer.style.maxHeight = '0';
        }
      });

      if (isActive) {
        item.classList.remove('active');
        questionBtn.setAttribute('aria-expanded', 'false');
        answer.style.maxHeight = '0';
      } else {
        item.classList.add('active');
        questionBtn.setAttribute('aria-expanded', 'true');
        answer.style.maxHeight = `${answer.scrollHeight + 15}px`;
      }
    });
  });
}

/* ==========================================================================
   8. SUPPORT REQUEST SUBMISSION & MODAL
   ========================================================================== */
function initSupportTicketForm() {
  const form = document.getElementById('support-ticket-form');
  const successAlert = document.getElementById('form-success-alert');
  const successTicketId = document.getElementById('form-success-ticket-id');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameInput = document.getElementById('ticket-name');
    const emailInput = document.getElementById('ticket-email');
    const serviceInput = document.getElementById('ticket-service');
    const messageInput = document.getElementById('ticket-message');

    const name = nameInput ? nameInput.value.trim() : 'User';
    const email = emailInput ? emailInput.value.trim() : '';
    const service = serviceInput && serviceInput.value ? serviceInput.value : 'General Technical Support';

    if (!name || !email) {
      showToast('Please provide your name and email address.', 'error');
      return;
    }

    const randomTicketNumber = '#TF-' + Math.floor(10000 + Math.random() * 90000);

    // 1. Show in-form success message and generated ticket number
    if (successAlert) {
      successAlert.style.display = 'flex';
      if (successTicketId) {
        successTicketId.textContent = randomTicketNumber;
      }
    }

    // Modal popup fields
    const modalTicketNumber = document.getElementById('generated-ticket-number');
    const modalClientName = document.getElementById('modal-client-name');
    const modalClientService = document.getElementById('modal-client-service');

    if (modalTicketNumber) modalTicketNumber.textContent = randomTicketNumber;
    if (modalClientName) modalClientName.textContent = name;
    if (modalClientService) modalClientService.textContent = service;

    openModal();
    showToast(`Support request submitted successfully. (${randomTicketNumber})`, 'success');

    // Clear Name and Message fields after submission
    if (nameInput) nameInput.value = '';
    if (messageInput) messageInput.value = '';
  });
}

/* ==========================================================================
   9. MODAL CONTROLS & CLIPBOARD COPY
   ========================================================================== */
function initModalHandlers() {
  const modal = document.getElementById('ticket-modal');
  const btnClose = document.getElementById('btn-close-modal');
  const btnCopy = document.getElementById('btn-copy-ticket');

  if (!modal) return;

  if (btnClose) {
    btnClose.addEventListener('click', closeModal);
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });

  if (btnCopy) {
    btnCopy.addEventListener('click', () => {
      const ticketNum = document.getElementById('generated-ticket-number');
      if (ticketNum) {
        const textToCopy = ticketNum.textContent;
        navigator.clipboard.writeText(textToCopy).then(() => {
          showToast(`Copied ${textToCopy} to clipboard!`, 'success');
          btnCopy.textContent = 'Copied!';
          setTimeout(() => {
            btnCopy.textContent = 'Copy Request ID';
          }, 2000);
        }).catch(() => {
          showToast(`Request ID: ${textToCopy}`, 'success');
        });
      }
    });
  }
}

function openModal() {
  const modal = document.getElementById('ticket-modal');
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closeModal() {
  const modal = document.getElementById('ticket-modal');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

/* ==========================================================================
   10. TOAST NOTIFICATION SYSTEM
   ========================================================================== */
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  const iconSvg = type === 'success'
    ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`
    : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;

  toast.innerHTML = `
    ${iconSvg}
    <span>${escapeHtml(message)}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('show');
  }, 10);

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      if (container.contains(toast)) {
        container.removeChild(toast);
      }
    }, 300);
  }, 4000);
}

function escapeHtml(str) {
  return str.replace(/[&<>'"]/g,
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}
