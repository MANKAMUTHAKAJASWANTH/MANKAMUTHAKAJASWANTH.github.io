/* ===================================================
   MAIN JS — Theme, Nav, Modals, Particles, Scroll
   =================================================== */

'use strict';

// ─── Theme Manager ───────────────────────────────────
const ThemeManager = (() => {
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');
  let current = localStorage.getItem('theme') || 'dark';

  function apply(theme) {
    root.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    current = theme;
  }

  function init() {
    apply(current);
    if (toggle) {
      toggle.addEventListener('click', () => {
        apply(current === 'dark' ? 'light' : 'dark');
      });
    }
  }

  return { init, current: () => current };
})();

// ─── Navigation ──────────────────────────────────────
const NavManager = (() => {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobile-nav');
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const sections = document.querySelectorAll('section[id]');

  function init() {
    // Scroll handler
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Hamburger
    if (hamburger) {
      hamburger.addEventListener('click', () => {
        const isOpen = hamburger.classList.toggle('open');
        mobileNav?.classList.toggle('open', isOpen);
        document.body.style.overflow = isOpen ? 'hidden' : '';
      });
    }

    // Close mobile nav on link click
    mobileNavLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburger?.classList.remove('open');
        mobileNav?.classList.remove('open');
        document.body.style.overflow = '';
      });
    });

    // Active section indicator
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${id}`));
          mobileNavLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${id}`));
        }
      });
    }, { rootMargin: '-40% 0px -40% 0px' });

    sections.forEach(s => observer.observe(s));
  }

  function onScroll() {
    if (navbar) {
      navbar.classList.toggle('scrolled', window.scrollY > 20);
    }
  }

  return { init };
})();

// ─── Particle Background ─────────────────────────────
const ParticleSystem = (() => {
  let canvas, ctx, particles = [], animId;

  function Particle() {
    this.reset();
  }

  Particle.prototype.reset = function () {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.vx = (Math.random() - 0.5) * 0.35;
    this.vy = (Math.random() - 0.5) * 0.35;
    this.size = Math.random() * 1.8 + 0.4;
    this.opacity = Math.random() * 0.5 + 0.1;
    this.hue = [220, 260, 190][Math.floor(Math.random() * 3)];
  };

  Particle.prototype.update = function () {
    this.x += this.vx;
    this.y += this.vy;
    if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
    if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
  };

  Particle.prototype.draw = function () {
    ctx.save();
    ctx.globalAlpha = this.opacity;
    ctx.fillStyle = `hsl(${this.hue}, 70%, 65%)`;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.save();
          ctx.globalAlpha = (1 - dist / 120) * 0.15;
          ctx.strokeStyle = `hsl(230, 60%, 65%)`;
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    drawConnections();
    animId = requestAnimationFrame(tick);
  }

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function init() {
    canvas = document.getElementById('particles-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize, { passive: true });
    const count = Math.min(80, Math.floor((window.innerWidth * window.innerHeight) / 18000));
    for (let i = 0; i < count; i++) particles.push(new Particle());
    tick();
  }

  return { init };
})();

// ─── Scroll Reveal ───────────────────────────────────
const ScrollReveal = (() => {
  function init() {
    const revealTargets = document.querySelectorAll(
      '.skill-card, .project-card, .cert-card, .beyond-card, ' +
      '.stat-card, .trophy-card, .focus-card, .edu-card, .timeline-item'
    );

    const observer = new IntersectionObserver(entries => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const delay = el.dataset.delay || 0;
          setTimeout(() => {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0) translateX(0)';
            el.classList.add('revealed');
          }, Number(delay));
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.12 });

    revealTargets.forEach((el, i) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(28px)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      el.dataset.delay = (i % 6) * 80;
      observer.observe(el);
    });

    // Section headers
    document.querySelectorAll('.section-header, .hero-content > *').forEach((el, i) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = `opacity 0.7s ease ${i * 120}ms, transform 0.7s ease ${i * 120}ms`;
      const obs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15 });
      obs.observe(el);
    });
  }

  return { init };
})();

// ─── Number Counter ──────────────────────────────────
const CounterManager = (() => {
  function animateCounter(el) {
    const target = parseFloat(el.dataset.target);
    const isDecimal = target % 1 !== 0;
    const duration = 1800;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = eased * target;
      el.textContent = isDecimal ? val.toFixed(2) : Math.floor(val) + (target > 1 && !isDecimal ? '+' : '');
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = isDecimal ? target.toFixed(2) : target + '+';
    }

    requestAnimationFrame(update);
  }

  function init() {
    const counters = document.querySelectorAll('.stat-number[data-target]');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(c => {
      c.textContent = '0';
      observer.observe(c);
    });
  }

  return { init };
})();

// ─── Project Modal ───────────────────────────────────
const ModalManager = (() => {
  const overlay = document.getElementById('project-modal');
  const closeBtn = document.getElementById('modal-close');

  const projects = {
    visionguard: {
      title: 'VisionGuard',
      subtitle: 'AI Face Recognition & Security Alert System',
      category: 'AI / Computer Vision / Security / IoT',
      problem: 'Traditional security systems lack intelligent identification, making it hard to distinguish authorized from unauthorized individuals in real time.',
      solution: 'Developed an AI-based system that uses face recognition to identify authorized users and trigger alerts for unauthorized access attempts. Integrates software with hardware for a complete end-to-end security solution.',
      contribution: 'Designed and implemented the entire system — from face recognition pipeline and Supabase PostgreSQL database integration, to the Arduino Uno alert hardware interface and the centralized monitoring dashboard.',
      tech: ['Python', 'OpenCV', 'Face Recognition', 'Supabase', 'PostgreSQL', 'Arduino Uno'],
      features: [
        'AI-based face recognition',
        'Authorized user detection',
        'Unauthorized access detection',
        'Face embeddings database',
        'User records management',
        'Detection logs & audit trail',
        'Real-time security alerts',
        'Arduino LED & buzzer alerts',
        'Centralized monitoring dashboard',
        'Supabase PostgreSQL backend'
      ],
      liveUrl: 'https://visionguard-security.netlify.app/',
      githubUrl: null
    },
    logicgate: {
      title: 'AI-Assisted Logic Gate Identifier',
      subtitle: 'Machine Learning Based Digital Logic Gate Classification',
      category: 'Machine Learning / Python / Digital Electronics',
      problem: 'Manually analyzing input-output truth tables to classify digital logic gates is tedious and error-prone, especially for complex combinational circuits.',
      solution: 'Built a machine learning system that takes input-output patterns and automatically classifies the underlying logic gate, bridging the gap between digital electronics and AI.',
      contribution: 'Designed the ML classification pipeline, handled data preprocessing, model training, and truth-table validation. Integrated digital electronics knowledge to ensure accurate and scalable gate identification.',
      tech: ['Python', 'Machine Learning', 'NumPy', 'Pandas', 'Digital Electronics'],
      features: [
        'Logic gate classification (AND, OR, NOT, XOR, NAND, NOR)',
        'Input-output pattern analysis',
        'Machine learning classification model',
        'Data preprocessing pipeline',
        'Model training & evaluation',
        'Truth-table validation',
        'Digital electronics integration',
        'Scalable for combinational circuits'
      ],
      liveUrl: null,
      githubUrl: 'https://github.com/MANKAMUTHAKAJASWANTH/gate-logic-ai'
    }
  };

  function open(projectKey) {
    const data = projects[projectKey];
    if (!data || !overlay) return;

    document.getElementById('modal-title').textContent = data.title;
    document.getElementById('modal-subtitle').textContent = data.subtitle;
    document.getElementById('modal-category').textContent = data.category;
    document.getElementById('modal-problem').textContent = data.problem;
    document.getElementById('modal-solution').textContent = data.solution;
    document.getElementById('modal-contribution').textContent = data.contribution;

    const techList = document.getElementById('modal-tech');
    techList.innerHTML = data.tech.map(t => `<span class="tech-badge">${t}</span>`).join('');

    const featureList = document.getElementById('modal-features');
    featureList.innerHTML = data.features.map(f => `<div class="modal-feature">${f}</div>`).join('');

    const footer = document.getElementById('modal-footer');
    footer.innerHTML = '';
    if (data.liveUrl) {
      footer.innerHTML += `<a href="${data.liveUrl}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">🌐 Live Demo</a>`;
    }
    if (data.githubUrl) {
      footer.innerHTML += `<a href="${data.githubUrl}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">⬡ View on GitHub</a>`;
    }

    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    overlay?.classList.remove('open');
    document.body.style.overflow = '';
  }

  function init() {
    closeBtn?.addEventListener('click', close);
    overlay?.addEventListener('click', e => { if (e.target === overlay) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

    document.querySelectorAll('[data-modal]').forEach(card => {
      card.addEventListener('click', () => open(card.dataset.modal));
    });
  }

  return { init };
})();

// ─── 3D Tilt Effect ──────────────────────────────────
const TiltEffect = (() => {
  function applyTilt(el, e) {
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    el.style.transform = `perspective(600px) rotateY(${dx * 8}deg) rotateX(${-dy * 8}deg) scale(1.02)`;
  }

  function resetTilt(el) {
    el.style.transform = '';
  }

  function init() {
    document.querySelectorAll('.tilt-card').forEach(el => {
      el.addEventListener('mousemove', e => applyTilt(el, e));
      el.addEventListener('mouseleave', () => resetTilt(el));
    });
  }

  return { init };
})();

// ─── Hero Mouse Parallax ─────────────────────────────
const HeroParallax = (() => {
  function init() {
    const hero = document.getElementById('hero');
    if (!hero) return;
    const pills = hero.querySelectorAll('.floating-pill');

    document.addEventListener('mousemove', e => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      const dx = (e.clientX - cx) / cx;
      const dy = (e.clientY - cy) / cy;

      pills.forEach((pill, i) => {
        const factor = (i + 1) * 5;
        pill.style.transform = `translate(${dx * factor}px, ${dy * factor}px)`;
      });
    });
  }

  return { init };
})();

// ─── Preloader ───────────────────────────────────────
function hidePreloader() {
  const preloader = document.getElementById('preloader');
  if (preloader) {
    setTimeout(() => preloader.classList.add('hidden'), 1600);
  }
}

// ─── Smooth Scroll ───────────────────────────────────
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const id = link.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// ─── App Init ────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  hidePreloader();
  ThemeManager.init();
  NavManager.init();
  ParticleSystem.init();
  ScrollReveal.init();
  CounterManager.init();
  ModalManager.init();
  TiltEffect.init();
  HeroParallax.init();
  initSmoothScroll();
});
