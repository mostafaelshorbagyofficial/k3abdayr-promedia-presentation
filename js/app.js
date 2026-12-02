/**
 * K3AB DAYR × PROMEDIA — UMRAH SPECIAL (SEASON 3)
 * Interactive Presentation Engine + AR/EN Switcher
 */

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const sections = Array.from(document.querySelectorAll('.slide-section'));
  const navTrack = document.querySelector('.nav-timeline-fill');
  const navSteps = Array.from(document.querySelectorAll('.nav-timeline-step'));
  const navCounterCurrent = document.querySelector('.nav-counter-current');
  const navCounterTotal = document.querySelector('.nav-counter-total');
  const navbar = document.querySelector('.top-navbar');
  const prevBtn = document.getElementById('prevSlideBtn');
  const nextBtn = document.getElementById('nextSlideBtn');
  const fullscreenBtn = document.getElementById('fullscreenBtn');
  const galleryModal = document.getElementById('galleryModal');
  const videoModal = document.getElementById('videoModal');
  const modalCloseBtns = document.querySelectorAll('.modal-close-btn');
  const langBtns = Array.from(document.querySelectorAll('.lang-btn'));

  let currentSectionIndex = 0;
  const totalSections = sections.length;

  if (navCounterTotal) {
    navCounterTotal.textContent = String(totalSections).padStart(2, '0');
  }

  // Language Switcher (Pure Arabic RTL / Pure English LTR)
  function setLanguage(lang) {
    const dict = (window.PRESENTATION_I18N && window.PRESENTATION_I18N[lang]) || null;
    if (!dict) return;

    const isEn = lang === 'en';
    document.documentElement.lang = lang;
    document.documentElement.dir = isEn ? 'ltr' : 'rtl';

    if (dict['doc.title']) {
      document.title = dict['doc.title'];
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && dict['doc.desc']) {
      metaDesc.setAttribute('content', dict['doc.desc']);
    }

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (Object.prototype.hasOwnProperty.call(dict, key)) {
        el.innerHTML = dict[key];
      }
    });

    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const key = el.getAttribute('data-i18n-title');
      if (Object.prototype.hasOwnProperty.call(dict, key)) {
        el.setAttribute('title', dict[key]);
      }
    });

    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
      const key = el.getAttribute('data-i18n-aria');
      if (Object.prototype.hasOwnProperty.call(dict, key)) {
        el.setAttribute('aria-label', dict[key]);
      }
    });

    document.querySelectorAll('[data-i18n-gallery]').forEach(el => {
      const key = el.getAttribute('data-i18n-gallery');
      if (Object.prototype.hasOwnProperty.call(dict, key)) {
        el.setAttribute('data-gallery-title', dict[key]);
      }
    });

    if (prevBtn) {
      const icon = prevBtn.querySelector('i');
      if (icon) icon.className = isEn ? 'fa-solid fa-arrow-left' : 'fa-solid fa-arrow-right';
    }
    if (nextBtn) {
      const icon = nextBtn.querySelector('i');
      if (icon) icon.className = isEn ? 'fa-solid fa-arrow-right' : 'fa-solid fa-arrow-left';
    }

    langBtns.forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });

    try {
      localStorage.setItem('k3ab_lang', lang);
    } catch (_) {}
  }

  langBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetLang = btn.getAttribute('data-lang');
      if (targetLang) setLanguage(targetLang);
    });
  });

  // Update Navigation UI
  function updateNav(index) {
    currentSectionIndex = index;
    
    // Update Counter
    if (navCounterCurrent) {
      navCounterCurrent.textContent = String(index + 1).padStart(2, '0');
    }

    // Update Progress Fill
    if (navTrack) {
      const progressPercent = ((index) / (totalSections - 1)) * 100;
      navTrack.style.width = `${Math.max(4, progressPercent)}%`;
    }

    // Update Dots
    navSteps.forEach((step, i) => {
      if (i === index) {
        step.classList.add('active');
        step.classList.remove('passed');
      } else if (i < index) {
        step.classList.remove('active');
        step.classList.add('passed');
      } else {
        step.classList.remove('active', 'passed');
      }
    });

    // Update Navbar Theme based on active slide theme
    const activeSection = sections[index];
    if (activeSection) {
      const isDark = activeSection.classList.contains('theme-cinematic') || 
                     activeSection.classList.contains('theme-blue') || 
                     activeSection.classList.contains('cover-section') || 
                     activeSection.classList.contains('closing-section');
      
      if (isDark) {
        navbar.classList.add('is-dark-section');
      } else {
        navbar.classList.remove('is-dark-section');
      }
    }
  }

  // Intersection Observer for Smooth Scrolling
  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -20% 0px',
    threshold: 0.2
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const index = sections.indexOf(entry.target);
        if (index !== -1) {
          updateNav(index);
        }
      }
    });
  }, observerOptions);

  sections.forEach(section => observer.observe(section));

  // Jump to slide function
  function goToSlide(index) {
    if (index < 0 || index >= totalSections) return;
    const targetSection = sections[index];
    if (targetSection) {
      targetSection.scrollIntoView({ behavior: 'smooth' });
    }
  }

  // Timeline dot clicks
  navSteps.forEach((step, i) => {
    step.addEventListener('click', () => {
      goToSlide(i);
    });
  });

  // Next / Prev button listeners
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      goToSlide(Math.max(0, currentSectionIndex - 1));
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      goToSlide(Math.min(totalSections - 1, currentSectionIndex + 1));
    });
  }

  // Keyboard Navigation (adapts to RTL / LTR)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllModals();
      return;
    }

    const isLtr = document.documentElement.dir === 'ltr';
    const nextArrow = isLtr ? 'ArrowRight' : 'ArrowLeft';
    const prevArrow = isLtr ? 'ArrowLeft' : 'ArrowRight';

    if (e.key === 'ArrowDown' || e.key === nextArrow || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault();
      goToSlide(Math.min(totalSections - 1, currentSectionIndex + 1));
    } else if (e.key === 'ArrowUp' || e.key === prevArrow || e.key === 'PageUp') {
      e.preventDefault();
      goToSlide(Math.max(0, currentSectionIndex - 1));
    } else if (e.key === 'Home') {
      e.preventDefault();
      goToSlide(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goToSlide(totalSections - 1);
    } else if (e.key === 'f' || e.key === 'F') {
      toggleFullscreen();
    }
  });

  // Fullscreen Handler
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.warn(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  }

  if (fullscreenBtn) {
    fullscreenBtn.addEventListener('click', toggleFullscreen);
  }

  // Modal Handlers
  function closeAllModals() {
    if (galleryModal) galleryModal.classList.remove('active');
    if (videoModal) videoModal.classList.remove('active');
  }

  modalCloseBtns.forEach(btn => {
    btn.addEventListener('click', closeAllModals);
  });

  [galleryModal, videoModal].forEach(modal => {
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeAllModals();
      });
    }
  });

  // Gallery Trigger Hooks
  document.querySelectorAll('[data-gallery-src]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const imgSrc = el.getAttribute('data-gallery-src');
      const imgTitle = el.getAttribute('data-gallery-title') || '';
      
      const modalImg = document.getElementById('galleryModalImg');
      const modalTitle = document.getElementById('galleryModalTitle');
      
      if (modalImg) modalImg.src = imgSrc;
      if (modalTitle) modalTitle.textContent = imgTitle;
      if (galleryModal) galleryModal.classList.add('active');
    });
  });

  // Video Reference Trigger Hooks
  document.querySelectorAll('[data-video-url]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const videoUrl = el.getAttribute('data-video-url');
      const videoTitle = el.getAttribute('data-video-title') || '';
      const videoDesc = el.getAttribute('data-video-desc') || '';

      const modalTitle = document.getElementById('videoModalTitle');
      const modalDesc = document.getElementById('videoModalDesc');
      const modalLink = document.getElementById('videoModalLink');

      if (modalTitle) modalTitle.textContent = videoTitle;
      if (modalDesc) modalDesc.textContent = videoDesc;
      if (modalLink) modalLink.href = videoUrl;

      if (videoModal) videoModal.classList.add('active');
    });
  });

  // Initialize language from URL (?lang=en|ar) or localStorage, defaulting to 'ar'
  const urlLang = new URLSearchParams(window.location.search).get('lang');
  let initialLang = 'ar';
  if (urlLang === 'en' || urlLang === 'ar') {
    initialLang = urlLang;
  } else {
    try {
      const saved = localStorage.getItem('k3ab_lang');
      if (saved === 'en' || saved === 'ar') initialLang = saved;
    } catch (_) {}
  }

  setLanguage(initialLang);
  updateNav(0);
});
