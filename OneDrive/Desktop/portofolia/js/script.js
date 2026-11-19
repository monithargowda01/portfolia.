/**
 * MONITHA R - PERSONAL PORTFOLIO JAVASCRIPT
 * Features: Interactive Canvas Particles, Custom Cursor, Dynamic Typing,
 * Light/Dark Mode Switcher, Scroll Reveal, Skill Filter, Project Modals,
 * Form Validation, Toast Notifications, and Smooth Navigation.
 */

document.addEventListener('DOMContentLoaded', () => {

  // ========================================================================
  // 1. Light / Dark Theme Switcher
  // ========================================================================
  const themeToggleBtn = document.getElementById('theme-toggle');
  const htmlRoot = document.documentElement;

  // Retrieve saved theme or system preference
  const savedTheme = localStorage.getItem('theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initialTheme = savedTheme || (systemPrefersDark ? 'dark' : 'dark');

  htmlRoot.setAttribute('data-theme', initialTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = htmlRoot.getAttribute('data-theme');
      const targetTheme = currentTheme === 'dark' ? 'light' : 'dark';
      
      htmlRoot.setAttribute('data-theme', targetTheme);
      localStorage.setItem('theme', targetTheme);
      
      showToast(`Switched to ${targetTheme === 'dark' ? 'Dark' : 'Light'} Mode`, 'info');
    });
  }


  // ========================================================================
  // 2. Interactive Canvas Particles Background
  // ========================================================================
  const canvas = document.getElementById('particles-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    let particles = [];
    const particleCount = Math.min(Math.floor(window.innerWidth / 18), 65);

    const mouse = {
      x: null,
      y: null,
      radius: 120
    };

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }, { passive: true });

    window.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });

    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.radius = Math.random() * 2 + 1;
        this.vx = (Math.random() - 0.5) * 0.7;
        this.vy = (Math.random() - 0.5) * 0.7;
        // Accent colors: purple, cyan, violet
        const colors = ['#8b5cf6', '#00f2fe', '#a855f7', '#38bdf8'];
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.alpha = Math.random() * 0.45 + 0.2;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.alpha;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      update() {
        // Bounce off edges
        if (this.x < 0 || this.x > width) this.vx = -this.vx;
        if (this.y < 0 || this.y > height) this.vy = -this.vy;

        // Mouse interaction (gentle repulsion)
        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            const angle = Math.atan2(dy, dx);
            this.x -= Math.cos(angle) * force * 2.2;
            this.y -= Math.sin(angle) * force * 2.2;
          }
        }

        this.x += this.vx;
        this.y += this.vy;
        this.draw();
      }
    }

    function initParticles() {
      particles = [];
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
      }
    }

    function connectParticles() {
      const maxDist = 110;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.16;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = '#8b5cf6';
            ctx.globalAlpha = alpha;
            ctx.lineWidth = 0.8;
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      }
    }

    function animateParticles() {
      ctx.clearRect(0, 0, width, height);
      particles.forEach(p => p.update());
      connectParticles();
      requestAnimationFrame(animateParticles);
    }

    initParticles();
    animateParticles();

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initParticles();
    }, { passive: true });
  }


  // ========================================================================
  // 3. Custom Animated Cursor
  // ========================================================================
  const cursorDot = document.getElementById('cursor-dot');
  const cursorOutline = document.getElementById('cursor-outline');

  if (cursorDot && cursorOutline && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let mouseX = -100;
    let mouseY = -100;
    let outlineX = -100;
    let outlineY = -100;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
    }, { passive: true });

    function renderCursor() {
      // Smooth lerp (linear interpolation)
      outlineX += (mouseX - outlineX) * 0.18;
      outlineY += (mouseY - outlineY) * 0.18;

      cursorOutline.style.left = `${outlineX}px`;
      cursorOutline.style.top = `${outlineY}px`;

      requestAnimationFrame(renderCursor);
    }
    requestAnimationFrame(renderCursor);

    // Expand cursor on interactive elements
    const hoverables = document.querySelectorAll('a, button, input, textarea, .card-glow, .floating-tech-icon, .filter-tab');
    hoverables.forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
  }


  // ========================================================================
  // 4. Dynamic Typing Effect (Hero Section)
  // Phrases requested: "Web Developer", "Python Programmer", "CSE Student", "Tech Enthusiast"
  // ========================================================================
  const typedTextSpan = document.getElementById('typed-text');
  const roles = [
    'Web Developer',
    'Python Programmer',
    'CSE Student',
    'Tech Enthusiast'
  ];

  let roleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  const typingDelay = 100;
  const erasingDelay = 50;
  const newTextDelay = 1800;

  function typeEffect() {
    if (!typedTextSpan) return;

    const currentRole = roles[roleIndex];

    if (isDeleting) {
      typedTextSpan.textContent = currentRole.substring(0, charIndex - 1);
      charIndex--;
    } else {
      typedTextSpan.textContent = currentRole.substring(0, charIndex + 1);
      charIndex++;
    }

    let speed = isDeleting ? erasingDelay : typingDelay;

    if (!isDeleting && charIndex === currentRole.length) {
      speed = newTextDelay;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      speed = 400;
    }

    setTimeout(typeEffect, speed);
  }

  setTimeout(typeEffect, 600);


  // ========================================================================
  // 5. Sticky Navigation Bar & Mobile Drawer
  // ========================================================================
  const header = document.getElementById('header');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  // Sticky header with glass blur on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }, { passive: true });

  // Toggle mobile menu drawer
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('open');
      navMenu.classList.toggle('open');
    });

    // Close menu when clicking any nav link
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('open');
        navMenu.classList.remove('open');
      });
    });

    // Close menu on clicking outside
    document.addEventListener('click', (e) => {
      if (!navMenu.contains(e.target) && !navToggle.contains(e.target) && navMenu.classList.contains('open')) {
        navToggle.classList.remove('open');
        navMenu.classList.remove('open');
      }
    });
  }


  // ========================================================================
  // 6. Active Nav Link on Scroll (Intersection Observer)
  // ========================================================================
  const sections = document.querySelectorAll('section[id]');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }, {
    rootMargin: '-30% 0px -60% 0px'
  });

  sections.forEach(sec => sectionObserver.observe(sec));


  // ========================================================================
  // 7. Scroll Reveal Animations
  // ========================================================================
  const revealElements = document.querySelectorAll('.reveal-on-scroll');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));


  // ========================================================================
  // 8. Skills Category Filter
  // ========================================================================
  const filterTabs = document.querySelectorAll('.filter-tab');
  const skillCards = document.querySelectorAll('.skill-card');

  filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      filterTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const filterValue = tab.getAttribute('data-filter');

      skillCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 20);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(12px)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 220);
        }
      });
    });
  });


  // ========================================================================
  // 9. Project Details & Live Demo Modals
  // ========================================================================
  const projectDetails = {
    'vendor': {
      title: 'Local Vendor Marketplace',
      tag: 'Web Development & Database Design',
      summary: 'A community-first platform designed to empower neighborhood merchants by offering them a dedicated digital storefront to showcase their inventory, receive customer inquiries, and boost local trade.',
      problem: 'Small local shopkeepers often lack the technical resources to set up expensive ecommerce portals, resulting in lower local discoverability against massive retail giants.',
      solution: 'Built an accessible, lightweight web portal allowing local vendors to manage simple product listings, update prices in real time, and connect with nearby community residents seamlessly.',
      keyFeatures: [
        'Multi-vendor directory categorized by groceries, dairy, essentials, and crafts.',
        'Real-time product availability and price catalog.',
        'Responsive customer shopping cart and order enquiry preview.',
        'Relational SQL database schema mapping vendors, categories, items, and customer orders.'
      ],
      techStack: ['HTML5', 'CSS3', 'JavaScript', 'SQL (Relational Schema)'],
      github: 'https://github.com/monithargowda01/local-vendor-marketplace'
    },
    'resume-parser': {
      title: 'Resume Parser and Analyzer',
      tag: 'Python & AI Text Processing',
      summary: 'An intelligent Python-based application that parses candidate resumes across various document formats, extracts key entities like technical skills and qualifications, and calculates relevance scores against job descriptions.',
      problem: 'Recruiters and academic reviewers frequently spend hours scanning hundreds of resumes manually to locate specific programming skills and relevant education.',
      solution: 'Engineered an automated parsing engine using regular expressions and text processing pipelines in Python to tokenize and match technical credentials with targeted job specifications.',
      keyFeatures: [
        'Automated extraction of contact information (emails, GitHub/LinkedIn links).',
        'Entity recognition for technical programming skills, tools, and frameworks.',
        'Algorithmic match score calculating percentage fit for specific technical roles.',
        'Structured SQL schema export enabling fast candidate filtering and sorting.'
      ],
      techStack: ['Python', 'Regular Expressions', 'Text Processing / NLP Logic', 'SQL'],
      github: 'https://github.com/monithargowda01/resume-parser-analyzer'
    },
    'portfolio': {
      title: 'Personal Portfolio Website',
      tag: 'Modern Web Development & UI/UX',
      summary: 'A modern, accessible, dark-themed portfolio crafted to highlight academic journey, technical skills, and software projects as a 2nd-year CSE student at Alva\'s Institute of Engineering and Technology.',
      problem: 'Showcasing engineering capabilities and code quality requires a polished, authentic, responsive digital platform rather than just a flat document.',
      solution: 'Designed and developed a custom, high-performance website from scratch using semantic HTML5, CSS custom properties, responsive glassmorphism, vertical education timeline, and vanilla JavaScript.',
      keyFeatures: [
        'Sleek dark navy theme with electric purple, violet, and cyan gradient accents.',
        'Interactive particle canvas, dynamic typing role animation, and custom smooth cursor.',
        'Vertical timeline for engineering education at Alva\'s Institute of Engineering and Technology.',
        'Client-side contact form validation with real-time feedback and toast notifications.',
        'One-click PDF resume download and standalone printable resume viewer.'
      ],
      techStack: ['HTML5', 'CSS3 (Variables & Animations)', 'JavaScript (ES6+)', 'Canvas API'],
      github: 'https://github.com/monithargowda01/portfolio'
    }
  };

  const projectModal = document.getElementById('project-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalContent = document.getElementById('modal-dynamic-content');
  const openModalBtns = document.querySelectorAll('.open-modal-btn');

  function openProjectModal(projectId) {
    const data = projectDetails[projectId];
    if (!data || !modalContent) return;

    modalContent.innerHTML = `
      <span class="modal-project-badge">${data.tag}</span>
      <h2 class="modal-project-title">${data.title}</h2>
      
      <p class="modal-body-text">${data.summary}</p>

      <h4 class="modal-section-title"><i class="fa-solid fa-bullseye"></i> Problem Statement</h4>
      <p class="modal-body-text">${data.problem}</p>

      <h4 class="modal-section-title"><i class="fa-solid fa-lightbulb"></i> Implemented Solution</h4>
      <p class="modal-body-text">${data.solution}</p>

      <h4 class="modal-section-title"><i class="fa-solid fa-list-check"></i> Key Features</h4>
      <ul class="modal-list">
        ${data.keyFeatures.map(feat => `<li><i class="fa-solid fa-check text-cyan" style="color: #00f2fe; margin-right: 6px;"></i> ${feat}</li>`).join('')}
      </ul>

      <h4 class="modal-section-title"><i class="fa-solid fa-code"></i> Tech Stack Utilized</h4>
      <div class="project-tech-tags" style="margin-bottom: 1.5rem;">
        ${data.techStack.map(t => `<span class="tech-tag">${t}</span>`).join('')}
      </div>

      <div class="project-action-buttons" style="margin-top: 1rem;">
        <a href="${data.github}" target="_blank" rel="noopener noreferrer" class="btn btn-primary-sm">
          <i class="fa-brands fa-github"></i> <span>View GitHub Repository</span>
        </a>
      </div>
    `;

    projectModal.classList.add('open');
    projectModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeProjectModal() {
    if (!projectModal) return;
    projectModal.classList.remove('open');
    projectModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  openModalBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const proj = btn.getAttribute('data-project');
      openProjectModal(proj);
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeProjectModal);
  }

  if (projectModal) {
    projectModal.addEventListener('click', (e) => {
      if (e.target === projectModal) {
        closeProjectModal();
      }
    });
  }

  // Close modal on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeProjectModal();
    }
  });


  // ========================================================================
  // 10. Toast Notification System
  // ========================================================================
  const toastContainer = document.getElementById('toast-container');

  function showToast(message, type = 'success') {
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const iconClass = type === 'success' ? 'fa-solid fa-circle-check' : 'fa-solid fa-circle-info';

    toast.innerHTML = `
      <i class="${iconClass}"></i>
      <span>${message}</span>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, 3800);
  }


  // ========================================================================
  // 11. Contact Form Validation & Submission
  // ========================================================================
  const contactForm = document.getElementById('contact-form');
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const subjectInput = document.getElementById('subject');
  const messageInput = document.getElementById('message');

  const nameError = document.getElementById('name-error');
  const emailError = document.getElementById('email-error');
  const subjectError = document.getElementById('subject-error');
  const messageError = document.getElementById('message-error');

  const submitBtn = document.getElementById('submit-btn');
  const formSpinner = document.getElementById('form-spinner');
  const btnText = submitBtn ? submitBtn.querySelector('.btn-text') : null;
  const btnIcon = submitBtn ? submitBtn.querySelector('.btn-icon') : null;

  function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  }

  function clearErrors() {
    [nameError, emailError, subjectError, messageError].forEach(el => {
      if (el) el.textContent = '';
    });
    [nameInput, emailInput, subjectInput, messageInput].forEach(el => {
      if (el) el.classList.remove('invalid');
    });
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors();

      let isValid = true;

      // Name validation
      if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
        nameError.textContent = 'Please enter your full name (minimum 2 characters).';
        nameInput.classList.add('invalid');
        isValid = false;
      }

      // Email validation
      if (!emailInput.value.trim() || !validateEmail(emailInput.value.trim())) {
        emailError.textContent = 'Please enter a valid email address.';
        emailInput.classList.add('invalid');
        isValid = false;
      }

      // Subject validation
      if (!subjectInput.value.trim() || subjectInput.value.trim().length < 3) {
        subjectError.textContent = 'Please specify the subject (minimum 3 characters).';
        subjectInput.classList.add('invalid');
        isValid = false;
      }

      // Message validation
      if (!messageInput.value.trim() || messageInput.value.trim().length < 10) {
        messageError.textContent = 'Please enter your message (minimum 10 characters).';
        messageInput.classList.add('invalid');
        isValid = false;
      }

      if (!isValid) return;

      // Submit feedback simulation
      submitBtn.disabled = true;
      if (btnText) btnText.textContent = 'Sending Message...';
      if (btnIcon) btnIcon.style.display = 'none';
      if (formSpinner) formSpinner.style.display = 'inline-block';

      setTimeout(() => {
        submitBtn.disabled = false;
        if (btnText) btnText.textContent = 'Send Message';
        if (btnIcon) btnIcon.style.display = 'inline-block';
        if (formSpinner) formSpinner.style.display = 'none';

        contactForm.reset();
        showToast('Thank you! Your message has been sent to Monitha R.', 'success');
      }, 1000);
    });
  }


  // ========================================================================
  // 12. Copy Email to Clipboard
  // ========================================================================
  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', () => {
      const email = 'monithargowda01@gmail.com';
      navigator.clipboard.writeText(email).then(() => {
        showToast('Email address copied to clipboard!', 'info');
      }).catch(() => {
        showToast('Email: monithargowda01@gmail.com', 'info');
      });
    });
  }


  // ========================================================================
  // 13. Resume Download Feedback Handlers
  // ========================================================================
  const resumeDownloadBtns = [
    document.getElementById('hero-resume-download'),
    document.getElementById('contact-resume-download')
  ];

  resumeDownloadBtns.forEach(btn => {
    if (btn) {
      btn.addEventListener('click', () => {
        showToast('Downloading Monitha R - Resume (PDF)...', 'info');
      });
    }
  });


  // ========================================================================
  // 14. Scroll to Top Floating Button
  // ========================================================================
  const scrollTopBtn = document.getElementById('scroll-top-btn');

  if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 400) {
        scrollTopBtn.classList.add('visible');
      } else {
        scrollTopBtn.classList.remove('visible');
      }
    }, { passive: true });

    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

});
