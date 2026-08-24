/**
 * =====================================================
 *  Esraa Ehab — iOS Developer Portfolio
 *  Main JavaScript
 * =====================================================
 */

'use strict';

/* --------------------------------------------------
   1. DOM ELEMENTS
   -------------------------------------------------- */
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

const navbar = $('#navbar');
const navLinks = $('#navLinks');
const navOverlay = $('#navOverlay');
const hamburger = $('#hamburger');
const themeToggle = $('#themeToggle');
const backToTop = $('#back-to-top');
const contactForm = $('#contactForm');
const allNavLinks = $$('.nav-link');
const sections = $$('section[id]');
const reveals = $$('.reveal');

/* --------------------------------------------------
   2. THEME MANAGEMENT
   -------------------------------------------------- */
const ThemeManager = {
  STORAGE_KEY: 'portfolio-theme',
  
  init() {
    // Check saved preference, then system preference
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      this.setTheme(saved);
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      this.setTheme(prefersDark ? 'dark' : 'light');
    }
    
    // Listen for system preference changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!localStorage.getItem(this.STORAGE_KEY)) {
        this.setTheme(e.matches ? 'dark' : 'light');
      }
    });
    
    // Toggle button
    themeToggle.addEventListener('click', () => this.toggle());
  },
  
  setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const sunIcon = themeToggle.querySelector('.icon-sun');
    const moonIcon = themeToggle.querySelector('.icon-moon');
    if (theme === 'dark') {
      sunIcon.style.display = 'block';
      moonIcon.style.display = 'none';
    } else {
      sunIcon.style.display = 'none';
      moonIcon.style.display = 'block';
    }
  },
  
  toggle() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    this.setTheme(next);
    localStorage.setItem(this.STORAGE_KEY, next);
  }
};

/* --------------------------------------------------
   3. MOBILE NAVIGATION
   -------------------------------------------------- */
const MobileNav = {
  isOpen: false,
  
  init() {
    hamburger.addEventListener('click', () => this.toggle());
    navOverlay.addEventListener('click', () => this.close());
    
    // Close on nav link click
    allNavLinks.forEach(link => {
      link.addEventListener('click', () => this.close());
    });
    
    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) this.close();
    });
  },
  
  toggle() {
    this.isOpen ? this.close() : this.open();
  },
  
  open() {
    this.isOpen = true;
    navLinks.classList.add('open');
    navOverlay.classList.add('active');
    hamburger.setAttribute('aria-expanded', 'true');
    hamburger.classList.add('active');
    document.body.style.overflow = 'hidden';
  },
  
  close() {
    this.isOpen = false;
    navLinks.classList.remove('open');
    navOverlay.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.classList.remove('active');
    document.body.style.overflow = '';
  }
};

/* --------------------------------------------------
   4. NAVBAR SCROLL BEHAVIOR
   -------------------------------------------------- */
const NavbarScroll = {
  lastScroll: 0,
  
  init() {
    window.addEventListener('scroll', () => this.onScroll(), { passive: true });
    // Run once on load
    this.onScroll();
  },
  
  onScroll() {
    const scrollY = window.scrollY;
    
    // Add scrolled class for background
    if (scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
};

/* --------------------------------------------------
   5. ACTIVE NAVIGATION LINK HIGHLIGHT
   -------------------------------------------------- */
const ActiveNav = {
  init() {
    window.addEventListener('scroll', () => this.update(), { passive: true });
    // Run once on load
    this.update();
  },
  
  update() {
    const scrollY = window.scrollY;
    const offset = 200;
    
    sections.forEach(section => {
      const top = section.offsetTop - offset;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      
      if (scrollY >= top && scrollY < top + height) {
        allNavLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }
};

/* --------------------------------------------------
   6. SCROLL REVEAL ANIMATIONS
   -------------------------------------------------- */
const ScrollReveal = {
  init() {
    // Check for reduced motion preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // If reduced motion preferred, show everything immediately
      reveals.forEach(el => el.classList.add('revealed'));
      return;
    }
    
    // Create Intersection Observer
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target); // Only animate once
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      }
    );
    
    reveals.forEach(el => observer.observe(el));
  }
};

/* --------------------------------------------------
   7. BACK TO TOP BUTTON
   -------------------------------------------------- */
const BackToTop = {
  init() {
    window.addEventListener('scroll', () => this.toggle(), { passive: true });
    backToTop.addEventListener('click', () => this.scrollToTop());
  },
  
  toggle() {
    if (window.scrollY > 600) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }
  },
  
  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
};

/* --------------------------------------------------
   8. CONTACT FORM HANDLING
   -------------------------------------------------- */
const ContactForm = {
  init() {
    if (!contactForm) return;
    
    contactForm.addEventListener('submit', (e) => this.handleSubmit(e));
  },
  
  handleSubmit(e) {
    // TODO: Remove this e.preventDefault() once you connect the form to Formspree
    // or another form handling service. The form action should be updated to:
    // action="https://formspree.io/f/YOUR_FORM_ID" method="POST"
    e.preventDefault();
    
    const formData = new FormData(contactForm);
    const data = Object.fromEntries(formData);
    
    // Basic validation
    if (!data.name || !data.email || !data.message) {
      this.showFeedback('Please fill in all required fields.', 'error');
      return;
    }
    
    // Show success message (placeholder behavior)
    this.showFeedback('Thanks for reaching out! This form is not yet connected to a backend. Please email me directly for now.', 'success');
    contactForm.reset();
  },
  
  showFeedback(message, type) {
    // Remove existing feedback
    const existing = contactForm.querySelector('.form-feedback');
    if (existing) existing.remove();
    
    const feedback = document.createElement('div');
    feedback.className = `form-feedback form-feedback-${type}`;
    feedback.textContent = message;
    feedback.style.cssText = `
      padding: 12px 16px;
      border-radius: 8px;
      font-size: 0.875rem;
      margin-top: 16px;
      animation: fadeIn 0.3s ease;
      ${type === 'success' 
        ? 'background: rgba(34,197,94,0.1); color: #22c55e; border: 1px solid rgba(34,197,94,0.2);'
        : 'background: rgba(239,68,68,0.1); color: #ef4444; border: 1px solid rgba(239,68,68,0.2);'
      }
    `;
    contactForm.appendChild(feedback);
    
    // Auto-remove after 5 seconds
    setTimeout(() => feedback.remove(), 5000);
  }
};

/* --------------------------------------------------
   9. SMOOTH SCROLL FOR ANCHOR LINKS
   -------------------------------------------------- */
const SmoothScroll = {
  init() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (href === '#') return; // Skip download/placeholder links
        
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }
};

/* --------------------------------------------------
   10. INITIALIZE ALL MODULES
   -------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  ThemeManager.init();
  MobileNav.init();
  NavbarScroll.init();
  ActiveNav.init();
  ScrollReveal.init();
  BackToTop.init();
  ContactForm.init();
  SmoothScroll.init();
});
