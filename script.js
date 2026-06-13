document.addEventListener('DOMContentLoaded', () => {

  const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const loader = document.getElementById('loader');
  if (loader) {
    setTimeout(() => {
      loader.classList.add('hidden');
      document.body.style.overflow = '';
    }, 2000);
    document.body.style.overflow = 'hidden';
  }

  const scrollProgress = document.getElementById('scrollProgress');
  const backToTop = document.getElementById('backToTop');
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const themeToggle = document.getElementById('themeToggle');
  const notification = document.getElementById('notification');
  const notificationMessage = document.getElementById('notificationMessage');

  let testimonialIndex = 0;

  const getTheme = () => localStorage.getItem('theme') || 'light';
  const setTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  };

  setTheme(getTheme());

  themeToggle.addEventListener('click', () => {
    const current = getTheme();
    setTheme(current === 'light' ? 'dark' : 'light');
  });

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = (scrollTop / docHeight) * 100;

    if (scrollProgress) {
      scrollProgress.style.width = scrollPercent + '%';
    }

    if (backToTop) {
      backToTop.classList.toggle('visible', scrollTop > 500);
    }

    if (navbar) {
      navbar.classList.toggle('scrolled', scrollTop > 50);
    }

    updateActiveNav();
  }, { passive: true });

  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navLinks.classList.toggle('active');
    document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
  });

  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('active');
      navLinks.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  function updateActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPos = window.scrollY + 150;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      const link = document.querySelector(`.nav-links a[href="#${id}"]`);

      if (link) {
        link.classList.toggle('active', scrollPos >= top && scrollPos < top + height);
      }
    });
  }

  if (!isReduced) {
    const revealElements = document.querySelectorAll('[data-reveal]');

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const delay = entry.target.getAttribute('data-delay') || 0;
          setTimeout(() => {
            entry.target.classList.add('revealed');
          }, parseInt(delay));
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    document.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('revealed'));
  }

  function animateCounter(el, target, suffix) {
    const duration = 2000;
    const start = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);
      el.textContent = current.toLocaleString();
      if (el.nextElementSibling && el.nextElementSibling.classList.contains('stat-suffix')) {
        // already has suffix
      }
      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = target.toLocaleString();
      }
    }
    requestAnimationFrame(update);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-count'));
        if (!isNaN(target)) {
          animateCounter(el, target);
        }
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.stat-number, .hero-stat-number').forEach(el => {
    counterObserver.observe(el);
  });

  const track = document.getElementById('testimonialsTrack');
  const dots = document.querySelectorAll('.testimonial-btn');
  const totalSlides = dots.length;

  function goToSlide(index) {
    testimonialIndex = index;
    if (track) {
      track.style.transform = `translateX(-${index * 100}%)`;
    }
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });
  }

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      goToSlide(parseInt(dot.getAttribute('data-index')));
    });
  });

  let testimonialInterval;
  function startAutoplay() {
    if (isReduced) return;
    testimonialInterval = setInterval(() => {
      const next = (testimonialIndex + 1) % totalSlides;
      goToSlide(next);
    }, 5000);
  }

  function stopAutoplay() {
    clearInterval(testimonialInterval);
  }

  if (track) {
    startAutoplay();
    const sliderWrapper = track.closest('.testimonials-slider');
    if (sliderWrapper) {
      sliderWrapper.addEventListener('mouseenter', stopAutoplay);
      sliderWrapper.addEventListener('mouseleave', startAutoplay);
    }
  }

  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      const isActive = item.classList.contains('active');
      const answer = item.querySelector('.faq-answer');

      document.querySelectorAll('.faq-item.active').forEach(active => {
        if (active !== item) {
          active.classList.remove('active');
          active.querySelector('.faq-answer').style.maxHeight = '0';
        }
      });

      if (isActive) {
        item.classList.remove('active');
        answer.style.maxHeight = '0';
      } else {
        item.classList.add('active');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  function showNotification(message, isError = false) {
    if (!notification || !notificationMessage) return;
    notificationMessage.textContent = message;
    const icon = notification.querySelector('.notification-icon');
    if (icon) {
      if (isError) {
        icon.innerHTML = '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>';
        icon.style.color = '#e74c3c';
      } else {
        icon.innerHTML = '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>';
        icon.style.color = '#2ecc71';
      }
    }
    notification.classList.add('show');
    setTimeout(() => {
      notification.classList.remove('show');
    }, 4000);
  }

  function validateField(input) {
    const group = input.closest('.form-group');
    const error = group ? group.querySelector('.form-error') : null;
    let valid = true;
    let message = '';

    if (input.hasAttribute('required') && !input.value.trim()) {
      valid = false;
      message = 'This field is required';
    } else if (input.type === 'email' && input.value.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(input.value.trim())) {
        valid = false;
        message = 'Please enter a valid email';
      }
    } else if (input.type === 'tel' && input.value.trim()) {
      const phoneRegex = /^[\d\s\-\+\(\)]{7,}$/;
      if (!phoneRegex.test(input.value.trim())) {
        valid = false;
        message = 'Please enter a valid phone number';
      }
    } else if (input.type === 'date' && input.value) {
      const selected = new Date(input.value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selected < today) {
        valid = false;
        message = 'Date cannot be in the past';
      }
    }

    if (group) {
      input.classList.remove('error', 'valid');
      group.classList.remove('error');
      if (!valid) {
        input.classList.add('error');
        group.classList.add('error');
        if (error) error.textContent = message;
      } else if (input.value.trim()) {
        input.classList.add('valid');
      }
    }

    return valid;
  }

  document.querySelectorAll('.appointment-form input, .appointment-form select, .appointment-form textarea, .contact-form input, .contact-form textarea').forEach(input => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.classList.contains('error') || input.classList.contains('valid')) {
        validateField(input);
      }
    });
  });

  const appointmentForm = document.getElementById('appointmentForm');
  if (appointmentForm) {
    appointmentForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const inputs = appointmentForm.querySelectorAll('input, select, textarea');
      let allValid = true;

      inputs.forEach(input => {
        if (!validateField(input)) {
          allValid = false;
        }
      });

      if (allValid) {
        const btn = appointmentForm.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.innerHTML = '<span>Booking...</span>';

        setTimeout(() => {
          btn.disabled = false;
          btn.innerHTML = '<span>Book Appointment</span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';
          appointmentForm.reset();
          inputs.forEach(i => i.classList.remove('valid'));
          showNotification('Appointment booked successfully! We will contact you shortly.');
        }, 1500);
      } else {
        showNotification('Please fix the errors in the form.', true);
        const firstError = appointmentForm.querySelector('.error input, .error select, .error textarea');
        if (firstError) firstError.focus();
      }
    });
  }

  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const inputs = contactForm.querySelectorAll('input, textarea');
      let allValid = true;

      inputs.forEach(input => {
        if (!validateField(input)) {
          allValid = false;
        }
      });

      if (allValid) {
        const btn = contactForm.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.innerHTML = '<span>Sending...</span>';

        setTimeout(() => {
          btn.disabled = false;
          btn.innerHTML = '<span>Send Message</span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>';
          contactForm.reset();
          inputs.forEach(i => i.classList.remove('valid'));
          showNotification('Message sent successfully! We will get back to you soon.');
        }, 1500);
      } else {
        showNotification('Please fix the errors in the form.', true);
        const firstError = contactForm.querySelector('.error input, .error textarea');
        if (firstError) firstError.focus();
      }
    });
  }

  const newsletterForm = document.getElementById('newsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input');
      if (input && input.value.trim()) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (emailRegex.test(input.value.trim())) {
          input.value = '';
          showNotification('Subscribed to newsletter successfully!');
        } else {
          showNotification('Please enter a valid email address.', true);
        }
      } else {
        showNotification('Please enter your email address.', true);
      }
    });
  }

  const today = new Date().toISOString().split('T')[0];
  document.querySelectorAll('input[type="date"]').forEach(el => {
    el.setAttribute('min', today);
  });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

});
