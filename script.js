/* ----------------------------------------------------
   PORTFOLIO STATE & DATA MANAGEMENT
------------------------------------------------------- */

let portfolioData = {};
const fallbackScriptTag = document.getElementById('portfolio-data-fallback');

// Load portfolio data from LocalStorage or fallback script tag
function initData() {
  const localData = localStorage.getItem('yeanp_portfolio_data');
  if (localData) {
    try {
      portfolioData = JSON.parse(localData);
    } catch (e) {
      console.error('Failed to parse portfolio data from LocalStorage', e);
      loadFallbackData();
    }
  } else {
    loadFallbackData();
  }
  
  // Set default theme class on body
  document.body.className = `theme-${portfolioData.activeTheme || 'terminal'}`;
}

function loadFallbackData() {
  if (fallbackScriptTag) {
    try {
      portfolioData = JSON.parse(fallbackScriptTag.textContent);
      saveDataToLocal();
    } catch (e) {
      console.error('Failed to parse fallback JSON data', e);
    }
  }
}

function saveDataToLocal() {
  localStorage.setItem('yeanp_portfolio_data', JSON.stringify(portfolioData));
}

// ----------------------------------------------------
// DYNAMIC DOM POPULATION / RENDERING
// ----------------------------------------------------

function renderPortfolio() {
  // 1. Text Info
  document.getElementById('logo-text').textContent = portfolioData.name;
  document.getElementById('hero-name').textContent = portfolioData.name;
  document.getElementById('hero-bio-short').textContent = portfolioData.bioShort;
  document.getElementById('about-bio-long').textContent = portfolioData.bioLong;
  document.getElementById('footer-name').textContent = portfolioData.name;
  
  // Year
  document.getElementById('footer-year').textContent = new Date().getFullYear();

  // 2. Links
  document.getElementById('link-github').href = portfolioData.github;
  document.getElementById('link-linkedin').href = portfolioData.linkedin;
  document.getElementById('link-telegram').href = portfolioData.telegram;
  
  document.getElementById('contact-email-link').href = `mailto:${portfolioData.email}`;
  document.getElementById('contact-email-link').textContent = portfolioData.email;
  document.getElementById('contact-telegram-link').href = portfolioData.telegram;

  // 3. Timeline (Experience & Education)
  const timelineEl = document.getElementById('experience-timeline');
  timelineEl.innerHTML = '';
  
  // Combine & sort or render in sequence. Let's render experience first, then education
  portfolioData.experience.forEach(exp => {
    const item = document.createElement('div');
    item.className = 'timeline-item';
    item.innerHTML = `
      <div class="timeline-dot-node"></div>
      <div class="timeline-period">${exp.period}</div>
      <h4 class="timeline-title">${exp.role}</h4>
      <div class="timeline-org">${exp.company}</div>
      <p class="timeline-desc">${exp.desc}</p>
    `;
    timelineEl.appendChild(item);
  });
  
  portfolioData.education.forEach(edu => {
    const item = document.createElement('div');
    item.className = 'timeline-item';
    item.innerHTML = `
      <div class="timeline-dot-node"></div>
      <div class="timeline-period">${edu.year}</div>
      <h4 class="timeline-title">${edu.degree}</h4>
      <div class="timeline-org">${edu.school}</div>
      <p class="timeline-desc">${edu.description}</p>
    `;
    timelineEl.appendChild(item);
  });

  // 4. Skills Section
  const skillsGrid = document.getElementById('skills-grid');
  skillsGrid.innerHTML = '';
  
  const skillCategories = [
    { title: 'Backend Development', key: 'backend', icon: 'fa-code' },
    { title: 'Linux & DevOps', key: 'devops', icon: 'fa-server' },
    { title: 'Tools & Workflows', key: 'tools', icon: 'fa-screwdriver-wrench' }
  ];
  
  skillCategories.forEach(cat => {
    const skillsList = portfolioData.skills[cat.key];
    if (!skillsList) return;
    
    const card = document.createElement('div');
    card.className = 'skills-category-card glass-panel';
    
    let skillsHTML = `
      <h3><i class="fa-solid ${cat.icon} text-gradient-accent"></i> ${cat.title}</h3>
      <div class="skills-list">
    `;
    
    skillsList.forEach(skill => {
      skillsHTML += `
        <div class="skill-bar-container">
          <div class="skill-info">
            <span class="skill-name">${skill.name}</span>
            <span class="skill-percentage">${skill.level}%</span>
          </div>
          <div class="skill-track">
            <div class="skill-progress" data-level="${skill.level}"></div>
          </div>
        </div>
      `;
    });
    
    skillsHTML += `</div>`;
    card.innerHTML = skillsHTML;
    skillsGrid.appendChild(card);
  });

  // 5. Projects Section
  const projectsGrid = document.getElementById('projects-grid');
  projectsGrid.innerHTML = '';
  
  portfolioData.projects.forEach((proj, idx) => {
    const card = document.createElement('div');
    card.className = `project-card glass-panel filter-item ${proj.cat}`;
    card.setAttribute('data-index', idx);
    
    const techBadges = proj.tech.map(t => `<span class="tag-badge">${t}</span>`).join('');
    
    card.innerHTML = `
      <div class="project-img-wrapper">
        <img src="${proj.image}" alt="${proj.title}" loading="lazy">
        <div class="project-overlay-glow"></div>
      </div>
      <div class="project-info">
        <div class="tech-tags">
          ${techBadges}
        </div>
        <h3 class="project-title">${proj.title}</h3>
        <p class="project-desc-short">${proj.desc}</p>
        <div class="project-card-footer">
          <span>View Details <i class="fa-solid fa-arrow-right-long"></i></span>
        </div>
      </div>
    `;
    
    // Open modal on click
    card.addEventListener('click', () => openProjectModal(idx));
    projectsGrid.appendChild(card);
  });

  // 6. Testimonials
  const testimonialCarousel = document.getElementById('testimonials-carousel');
  testimonialCarousel.innerHTML = '';
  
  portfolioData.testimonials.forEach((test, idx) => {
    const slide = document.createElement('div');
    slide.className = `testimonial-slide ${idx === 0 ? 'active' : ''}`;
    slide.innerHTML = `
      <div class="testimonial-card glass-panel">
        <i class="fa-solid fa-quote-left quote-icon"></i>
        <p class="testimonial-text">"${test.quote}"</p>
        <h4 class="testimonial-author-title">${test.author}</h4>
        <p class="testimonial-company">${test.company}</p>
      </div>
    `;
    testimonialCarousel.appendChild(slide);
  });
  
  // Setup testimonial dots
  renderTestimonialDots();
  
  // Trigger animations for visible skills
  animateSkillBars();
}

// ----------------------------------------------------
// SKILL BAR SCROLL ANIMATIONS
// ----------------------------------------------------

function animateSkillBars() {
  const bars = document.querySelectorAll('.skill-progress');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        const level = bar.getAttribute('data-level');
        bar.style.width = `${level}%`;
        observer.unobserve(bar);
      }
    });
  }, { threshold: 0.1 });
  
  bars.forEach(bar => observer.observe(bar));
}

// ----------------------------------------------------
// PROJECT MODAL
// ----------------------------------------------------

const modal = document.getElementById('project-modal');
const modalClose = document.querySelector('.modal-close');
const modalBackdrop = document.querySelector('.modal-backdrop');

function openProjectModal(index) {
  const proj = portfolioData.projects[index];
  if (!proj) return;
  
  document.getElementById('modal-image').src = proj.image;
  document.getElementById('modal-title').textContent = proj.title;
  document.getElementById('modal-description').textContent = proj.desc;
  
  const tagsContainer = document.getElementById('modal-tags');
  tagsContainer.innerHTML = proj.tech.map(t => `<span class="tag-badge">${t}</span>`).join('');
  
  document.getElementById('modal-github-link').href = proj.github;
  
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  modal.classList.remove('active');
  document.body.style.overflow = '';
}

modalClose.addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', closeModal);

// ----------------------------------------------------
// TESTIMONIALS SLIDER
// ----------------------------------------------------

let currentTestimonialIndex = 0;
let testimonialTimer = null;

function renderTestimonialDots() {
  const dotsContainer = document.getElementById('carousel-dots');
  dotsContainer.innerHTML = '';
  
  portfolioData.testimonials.forEach((_, idx) => {
    const dot = document.createElement('span');
    dot.className = `carousel-dot ${idx === 0 ? 'active' : ''}`;
    dot.addEventListener('click', () => {
      showTestimonial(idx);
      resetTestimonialTimer();
    });
    dotsContainer.appendChild(dot);
  });
}

function showTestimonial(index) {
  const slides = document.querySelectorAll('.testimonial-slide');
  const dots = document.querySelectorAll('.carousel-dot');
  if (slides.length === 0) return;
  
  // Wrap bounds
  if (index >= slides.length) index = 0;
  if (index < 0) index = slides.length - 1;
  
  slides[currentTestimonialIndex].classList.remove('active');
  dots[currentTestimonialIndex].classList.remove('active');
  
  currentTestimonialIndex = index;
  
  slides[currentTestimonialIndex].classList.add('active');
  dots[currentTestimonialIndex].classList.add('active');
}

function nextTestimonial() {
  showTestimonial(currentTestimonialIndex + 1);
}

function prevTestimonial() {
  showTestimonial(currentTestimonialIndex - 1);
}

function startTestimonialTimer() {
  testimonialTimer = setInterval(nextTestimonial, 6000);
}

function resetTestimonialTimer() {
  clearInterval(testimonialTimer);
  startTestimonialTimer();
}

document.getElementById('carousel-next').addEventListener('click', () => {
  nextTestimonial();
  resetTestimonialTimer();
});

document.getElementById('carousel-prev').addEventListener('click', () => {
  prevTestimonial();
  resetTestimonialTimer();
});

// ----------------------------------------------------
// DYNAMIC TYPING EFFECT
// ----------------------------------------------------

const typingTextEl = document.getElementById('typing-text');
let roles = [];
let roleIdx = 0;
let charIdx = 0;
let isDeleting = false;
let typingDelay = 150;

function updateRolesList() {
  roles = [
    portfolioData.role,
    "Linux Systems Geek",
    "RESTful API Architect",
    "Open Source Developer"
  ];
}

function typeAnimation() {
  if (roles.length === 0) return;
  const currentRole = roles[roleIdx];
  
  if (isDeleting) {
    typingTextEl.textContent = currentRole.substring(0, charIdx - 1);
    charIdx--;
    typingDelay = 60;
  } else {
    typingTextEl.textContent = currentRole.substring(0, charIdx + 1);
    charIdx++;
    typingDelay = 120;
  }
  
  if (!isDeleting && charIdx === currentRole.length) {
    // Hold at end
    isDeleting = true;
    typingDelay = 2000;
  } else if (isDeleting && charIdx === 0) {
    isDeleting = false;
    roleIdx = (roleIdx + 1) % roles.length;
    typingDelay = 500;
  }
  
  setTimeout(typeAnimation, typingDelay);
}

// ----------------------------------------------------
// INTERACTIVE PARTICLES NETWORK CANVAS
// ----------------------------------------------------

const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');

let particles = [];
let maxParticles = 65;
let connectionDistance = 115;
let mouse = { x: null, y: null, radius: 150 };

// Accent colors depending on active theme
let particleColors = {
  primary: '#00f2fe',
  secondary: '#c084fc'
};

function updateThemeColors() {
  const theme = portfolioData.activeTheme;
  if (theme === 'terminal') {
    particleColors = { primary: '#00f2fe', secondary: '#c084fc' };
  } else if (theme === 'emerald') {
    particleColors = { primary: '#10b981', secondary: '#14b8a6' };
  } else if (theme === 'cyberpunk') {
    particleColors = { primary: '#ec4899', secondary: '#f97316' };
  } else if (theme === 'steel') {
    particleColors = { primary: '#60a5fa', secondary: '#94a3b8' };
  }
}

class Particle {
  constructor() {
    this.reset();
  }
  
  reset() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.vx = (Math.random() - 0.5) * 0.7;
    this.vy = (Math.random() - 0.5) * 0.7;
    this.radius = Math.random() * 2.5 + 1;
    this.color = Math.random() > 0.5 ? particleColors.primary : particleColors.secondary;
  }
  
  update() {
    this.x += this.vx;
    this.y += this.vy;
    
    // Bounds check
    if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
    if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
    
    // Interaction with mouse
    if (mouse.x && mouse.y) {
      let dx = mouse.x - this.x;
      let dy = mouse.y - this.y;
      let distance = Math.hypot(dx, dy);
      
      if (distance < mouse.radius) {
        // Push particles away slowly
        let force = (mouse.radius - distance) / mouse.radius;
        this.x -= (dx / distance) * force * 1.5;
        this.y -= (dy / distance) * force * 1.5;
      }
    }
  }
  
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
  }
}

function initParticles() {
  particles = [];
  resizeCanvas();
  for (let i = 0; i < maxParticles; i++) {
    particles.push(new Particle());
  }
}

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

window.addEventListener('resize', () => {
  resizeCanvas();
});

window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

window.addEventListener('mouseleave', () => {
  mouse.x = null;
  mouse.y = null;
});

function drawLines() {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      let dx = particles[i].x - particles[j].x;
      let dy = particles[i].y - particles[j].y;
      let dist = Math.hypot(dx, dy);
      
      if (dist < connectionDistance) {
        let alpha = (1 - (dist / connectionDistance)) * 0.14;
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.stroke();
      }
    }
    
    // Draw line to mouse
    if (mouse.x && mouse.y) {
      let dx = particles[i].x - mouse.x;
      let dy = particles[i].y - mouse.y;
      let dist = Math.hypot(dx, dy);
      if (dist < connectionDistance * 1.2) {
        let alpha = (1 - (dist / (connectionDistance * 1.2))) * 0.2;
        ctx.strokeStyle = `${particleColors.primary}${Math.floor(alpha * 255).toString(16).padStart(2, '0')}`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }
    }
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => {
    p.update();
    p.draw();
  });
  drawLines();
  requestAnimationFrame(animateParticles);
}

// ----------------------------------------------------
// SCROLL HOOKS (PROGRESS BAR, REVEALS, HEADER HEIGHT)
// ----------------------------------------------------

const header = document.getElementById('main-header');
const scrollProgress = document.getElementById('scroll-progress');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section');

window.addEventListener('scroll', () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = (scrollTop / docHeight) * 100;
  
  // Progress bar
  scrollProgress.style.width = `${pct}%`;
  
  // Header scrolled class
  if (scrollTop > 50) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
  
  // Active links on scroll
  let currentSectionId = 'home';
  sections.forEach(sec => {
    const top = sec.offsetTop - 120;
    const height = sec.offsetHeight;
    if (scrollTop >= top && scrollTop < top + height) {
      currentSectionId = sec.getAttribute('id');
    }
  });
  
  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${currentSectionId}`) {
      link.classList.add('active');
    }
  });
  
  // Scroll reveal trigger
  const reveals = document.querySelectorAll('.scroll-reveal');
  reveals.forEach(reveal => {
    const trigger = window.innerHeight * 0.85;
    const elementTop = reveal.getBoundingClientRect().top;
    if (elementTop < trigger) {
      reveal.classList.add('revealed');
    }
  });
});

// Smooth scroll to links
navLinks.forEach(link => {
  link.addEventListener('click', function(e) {
    e.preventDefault();
    const targetId = this.getAttribute('href');
    const targetSection = document.querySelector(targetId);
    if (!targetSection) return;
    
    // Close mobile menu if open
    document.getElementById('nav-menu').classList.remove('active');
    
    window.scrollTo({
      top: targetSection.offsetTop - 70,
      behavior: 'smooth'
    });
  });
});

// ----------------------------------------------------
// MOBILE NAVIGATION MENU
// ----------------------------------------------------

const menuToggle = document.getElementById('mobile-menu-toggle');
const navMenu = document.getElementById('nav-menu');

menuToggle.addEventListener('click', () => {
  navMenu.classList.toggle('active');
  const icon = menuToggle.querySelector('i');
  if (navMenu.classList.contains('active')) {
    icon.className = 'fa-solid fa-xmark';
  } else {
    icon.className = 'fa-solid fa-bars';
  }
});

// ----------------------------------------------------
// PROJECTS FILTER GALLERY
// ----------------------------------------------------

const filterButtons = document.querySelectorAll('.filter-btn');

filterButtons.forEach(btn => {
  btn.addEventListener('click', function() {
    filterButtons.forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    
    const filterValue = this.getAttribute('data-filter');
    const projectCards = document.querySelectorAll('.project-card');
    
    projectCards.forEach(card => {
      if (filterValue === 'all' || card.classList.contains(filterValue)) {
        card.style.display = 'flex';
        setTimeout(() => {
          card.style.opacity = '1';
          card.style.transform = 'scale(1)';
        }, 50);
      } else {
        card.style.opacity = '0';
        card.style.transform = 'scale(0.85)';
        setTimeout(() => {
          card.style.display = 'none';
        }, 300);
      }
    });
  });
});

// ----------------------------------------------------
// SIMULATED CONTACT FORM
// ----------------------------------------------------

const contactForm = document.getElementById('contact-form');
const submitBtn = document.getElementById('submit-btn');

contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const name = document.getElementById('contact-name').value;
  const email = document.getElementById('contact-email').value;
  const message = document.getElementById('contact-message').value;
  
  const originalText = submitBtn.querySelector('.btn-text').textContent;
  const btnIcon = submitBtn.querySelector('.btn-icon i');
  
  // Disable fields
  submitBtn.disabled = true;
  submitBtn.querySelector('.btn-text').textContent = 'Sending Message...';
  btnIcon.className = 'fa-solid fa-circle-notch fa-spin';
  
  // Store local copy of messages
  const existingMsgs = JSON.parse(localStorage.getItem('yeanp_messages') || '[]');
  existingMsgs.push({ name, email, message, date: new Date().toISOString() });
  localStorage.setItem('yeanp_messages', JSON.stringify(existingMsgs));
  
  // Simulate delay
  setTimeout(() => {
    submitBtn.style.background = 'linear-gradient(135deg, #10b981 0%, #14b8a6 100%)';
    submitBtn.querySelector('.btn-text').textContent = 'Message Sent Successfully!';
    btnIcon.className = 'fa-solid fa-check';
    
    contactForm.reset();
    
    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.style.background = '';
      submitBtn.querySelector('.btn-text').textContent = originalText;
      btnIcon.className = 'fa-solid fa-paper-plane';
    }, 3000);
  }, 2000);
});

// ----------------------------------------------------
// PORTFOLIO LIVE CUSTOMIZER DRAWER SYSTEM
// ----------------------------------------------------

const customizerToggle = document.getElementById('customizer-toggle');
const customizerDrawer = document.getElementById('customizer-drawer');
const customizerClose = document.getElementById('customizer-close');

customizerToggle.addEventListener('click', () => {
  customizerDrawer.classList.toggle('active');
  // Populate customizer fields on opening
  if (customizerDrawer.classList.contains('active')) {
    populateCustomizerFields();
  }
});

customizerClose.addEventListener('click', () => {
  customizerDrawer.classList.remove('active');
});

// Close customizer if clicked outside
document.addEventListener('click', (e) => {
  if (!customizerDrawer.contains(e.target) && !customizerToggle.contains(e.target) && customizerDrawer.classList.contains('active')) {
    customizerDrawer.classList.remove('active');
  }
});

function populateCustomizerFields() {
  document.getElementById('edit-name').value = portfolioData.name;
  document.getElementById('edit-role').value = portfolioData.role;
  document.getElementById('edit-bio-short').value = portfolioData.bioShort;
  document.getElementById('edit-bio-long').value = portfolioData.bioLong;
  document.getElementById('edit-email').value = portfolioData.email;
  document.getElementById('edit-github').value = portfolioData.github;
  document.getElementById('edit-linkedin').value = portfolioData.linkedin;
  document.getElementById('edit-telegram').value = portfolioData.telegram;
  
  // Highlight active theme button
  const presetButtons = document.querySelectorAll('.theme-preset-btn');
  presetButtons.forEach(btn => {
    btn.classList.remove('active');
    btn.style.borderColor = 'transparent';
    if (btn.getAttribute('data-theme') === portfolioData.activeTheme) {
      btn.classList.add('active');
      btn.style.borderColor = `var(--accent-primary)`;
    }
  });
}

// Bind customizer input listeners
function bindCustomizerEvents() {
  const inputs = [
    { id: 'edit-name', key: 'name' },
    { id: 'edit-role', key: 'role' },
    { id: 'edit-bio-short', key: 'bioShort' },
    { id: 'edit-bio-long', key: 'bioLong' },
    { id: 'edit-email', key: 'email' },
    { id: 'edit-github', key: 'github' },
    { id: 'edit-linkedin', key: 'linkedin' },
    { id: 'edit-telegram', key: 'telegram' }
  ];
  
  inputs.forEach(input => {
    const el = document.getElementById(input.id);
    el.addEventListener('input', (e) => {
      portfolioData[input.key] = e.target.value;
      saveDataToLocal();
      renderPortfolio();
      if (input.key === 'role') {
        updateRolesList();
      }
    });
  });
  
  // Themepreset buttons
  const presetButtons = document.querySelectorAll('.theme-preset-btn');
  presetButtons.forEach(btn => {
    btn.addEventListener('click', function() {
      const selectedTheme = this.getAttribute('data-theme');
      
      presetButtons.forEach(b => {
        b.classList.remove('active');
        b.style.borderColor = 'transparent';
      });
      
      this.classList.add('active');
      
      // Update body classes
      document.body.className = `theme-${selectedTheme}`;
      this.style.borderColor = `var(--accent-primary)`;
      
      portfolioData.activeTheme = selectedTheme;
      saveDataToLocal();
      updateThemeColors();
      
      // Re-trigger particle colors
      particles.forEach(p => {
        p.color = Math.random() > 0.5 ? particleColors.primary : particleColors.secondary;
      });
      
      renderPortfolio();
    });
  });
  
  // Reset Data button
  document.getElementById('btn-reset-data').addEventListener('click', () => {
    if (confirm('Are you sure you want to reset all portfolio changes back to the default values?')) {
      localStorage.removeItem('yeanp_portfolio_data');
      initData();
      renderPortfolio();
      updateRolesList();
      updateThemeColors();
      populateCustomizerFields();
      alert('Data reset successfully!');
    }
  });

  // Export HTML button
  document.getElementById('btn-export').addEventListener('click', () => {
    exportPortfolio();
  });
}

// ----------------------------------------------------
// EXPORT COMPILATION & DOWNLOAD SYSTEM
// ----------------------------------------------------

function exportPortfolio() {
  // Fetch the current page content from the server
  fetch(window.location.pathname)
    .then(res => {
      if (!res.ok) throw new Error('Could not fetch index.html template');
      return res.text();
    })
    .then(htmlText => {
      // 1. Bake the active theme inside the <body> class
      let modifiedHTML = htmlText.replace(
        /<body class="[^"]*">/,
        `<body class="theme-${portfolioData.activeTheme}">`
      );
      
      // 2. Replace the JSON string inside script fallback
      const dataString = JSON.stringify(portfolioData, null, 2);
      modifiedHTML = modifiedHTML.replace(
        /<script id="portfolio-data-fallback" type="application\/json">([\s\S]*?)<\/script>/,
        `<script id="portfolio-data-fallback" type="application/json">\n${dataString}\n  </script>`
      );
      
      // Create Blob & trigger download
      const blob = new Blob([modifiedHTML], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'index.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    })
    .catch(err => {
      console.error(err);
      alert('Failed to export. Please try copying the file manually or view logs.');
    });
}

// ----------------------------------------------------
// SYSTEM STARTUP
// ----------------------------------------------------

window.addEventListener('DOMContentLoaded', () => {
  initData();
  renderPortfolio();
  updateRolesList();
  typeAnimation();
  
  // Particles
  initParticles();
  updateThemeColors();
  animateParticles();
  
  // Customizer Setup
  bindCustomizerEvents();
  
  // Fade in first reveal elements
  setTimeout(() => {
    const reveals = document.querySelectorAll('.scroll-reveal');
    reveals.forEach(reveal => {
      const trigger = window.innerHeight * 0.95;
      const elementTop = reveal.getBoundingClientRect().top;
      if (elementTop < trigger) {
        reveal.classList.add('revealed');
      }
    });
  }, 100);
});
