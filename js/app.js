/**
 * Sal-unitech - Main Application Script
 * Orchestrating 3D particle morphing, audio synthesis, cursor, modals, and interactions
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize 3D Particle Engine
  const canvasContainer = document.getElementById('webgl-container');
  let particleEngine = null;

  try {
    if (window.ParticleEngine && canvasContainer) {
      particleEngine = new window.ParticleEngine(canvasContainer);
    }
  } catch (err) {
    console.error('WebGL initialization error:', err);
  }

  // 2. Initialize Cosmic Audio Engine
  let audioEngine = null;
  try {
    if (window.CosmicAudioEngine) {
      audioEngine = new window.CosmicAudioEngine();
    }
  } catch (err) {
    console.warn('Audio initialization notice:', err);
  }

  // 3. Preloader Sequence
  const preloaderBar = document.getElementById('preloader-bar');
  const preloaderPercent = document.getElementById('preloader-percent');
  const preloaderText = document.getElementById('preloader-text');
  const preloader = document.getElementById('preloader');
  let progress = 0;
  let preloaderDismissed = false;

  const dismissPreloader = () => {
    if (preloaderDismissed) return;
    preloaderDismissed = true;
    document.body.classList.remove('loading-state');
    if (preloader) {
      preloader.style.opacity = '0';
      preloader.style.pointerEvents = 'none';
      setTimeout(() => {
        preloader.style.display = 'none';
      }, 500);
    }
  };

  const preloaderInterval = setInterval(() => {
    progress += Math.floor(Math.random() * 15) + 12;
    if (progress > 100) progress = 100;

    if (preloaderBar) preloaderBar.style.width = progress + '%';
    if (preloaderPercent) preloaderPercent.textContent = progress + '%';

    if (progress === 100) {
      clearInterval(preloaderInterval);
      if (preloaderText) preloaderText.textContent = 'SYSTEM READY // RENDERING UNIVERSE';
      setTimeout(dismissPreloader, 300);
    }
  }, 35);

  // Safety fallback: guarantee preloader dismissal after 1.2s max
  setTimeout(dismissPreloader, 1200);

  // 4. Custom Magnetic Cursor
  const cursor = document.getElementById('custom-cursor');
  let cursorX = window.innerWidth / 2;
  let cursorY = window.innerHeight / 2;
  let targetX = cursorX;
  let targetY = cursorY;

  window.addEventListener('pointermove', (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
  });

  const renderCursor = () => {
    cursorX += (targetX - cursorX) * 0.2;
    cursorY += (targetY - cursorY) * 0.2;
    if (cursor) {
      cursor.style.transform = `translate(${cursorX}px, ${cursorY}px)`;
    }
    requestAnimationFrame(renderCursor);
  };
  renderCursor();

  // Hover states for magnetic cursor
  const interactiveElements = document.querySelectorAll(
    'a, button, input, textarea, select, .shape-pill, .interactive-card, .team-card, .solution-row'
  );

  interactiveElements.forEach((el) => {
    el.addEventListener('mouseenter', () => {
      document.body.classList.add('cursor-hover');
      if (audioEngine) audioEngine.playHoverChime(1.1);
    });
    el.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-hover');
    });
  });

  // 5. Ambient Audio Controls & Visualizer
  const soundBtn = document.getElementById('sound-toggle-btn');
  const soundTooltip = document.getElementById('sound-tooltip');
  const bars = soundBtn ? soundBtn.querySelectorAll('.bar') : [];

  if (soundBtn && audioEngine) {
    audioEngine.onVisualizerTick = (levels) => {
      if (bars.length >= 4) {
        bars[0].style.height = Math.max(4, levels[0] * 18) + 'px';
        bars[1].style.height = Math.max(4, levels[1] * 20) + 'px';
        bars[2].style.height = Math.max(4, levels[2] * 22) + 'px';
        bars[3].style.height = Math.max(4, levels[3] * 16) + 'px';
      }
    };

    soundBtn.addEventListener('click', () => {
      const isNowPlaying = audioEngine.toggle();
      soundBtn.classList.toggle('playing', isNowPlaying);
      soundBtn.setAttribute('aria-pressed', isNowPlaying ? 'true' : 'false');

      if (isNowPlaying) {
        if (soundTooltip) soundTooltip.textContent = 'SOUND: ON (SYNTHESIZING)';
        showToast('Cosmic ambient audio initialized');
      } else {
        if (soundTooltip) soundTooltip.textContent = 'SOUND: MUTED';
        bars.forEach((b) => (b.style.height = '4px'));
        showToast('Ambient audio muted');
      }
    });
  }

  // 6. 3D Shape HUD Switcher
  const shapePills = document.querySelectorAll('.shape-pill');

  const switchShape = (shapeIdx) => {
    shapePills.forEach((p) => {
      const active = parseInt(p.dataset.shape, 10) === shapeIdx;
      p.classList.toggle('active', active);
    });

    if (particleEngine) {
      particleEngine.morphToShape(shapeIdx);
    }
    if (audioEngine) {
      audioEngine.playMorphSweep();
    }
  };

  shapePills.forEach((pill) => {
    pill.addEventListener('click', (e) => {
      const idx = parseInt(pill.dataset.shape, 10);
      switchShape(idx);
    });
  });

  // 7. Scroll-Driven Shape Morphing & Active Navigation
  const sections = document.querySelectorAll('.content-section');
  const navLinks = document.querySelectorAll('.nav-link');
  const header = document.getElementById('main-header');

  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -20% 0px',
    threshold: 0.35
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const targetShape = parseInt(entry.target.dataset.shapeTarget, 10);
        if (!isNaN(targetShape)) {
          switchShape(targetShape);
        }

        const id = entry.target.id;
        navLinks.forEach((link) => {
          const href = link.getAttribute('href');
          link.classList.toggle('active', href === `#${id}`);
        });
      }
    });
  }, observerOptions);

  sections.forEach((sec) => sectionObserver.observe(sec));

  // Header background on scroll
  window.addEventListener('scroll', () => {
    if (header) {
      header.classList.toggle('scrolled', window.scrollY > 40);
    }
  });

  // 8. Fullscreen Navigation Drawer
  const menuToggle = document.getElementById('menu-toggle-btn');
  const navDrawer = document.getElementById('nav-drawer');
  const drawerClose = document.getElementById('drawer-close-btn');
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const drawerLinks = document.querySelectorAll('.drawer-link');

  const toggleDrawer = (open) => {
    if (!navDrawer) return;
    navDrawer.classList.toggle('open', open);
    navDrawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (menuToggle) {
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
  };

  if (menuToggle) menuToggle.addEventListener('click', () => toggleDrawer(true));
  if (drawerClose) drawerClose.addEventListener('click', () => toggleDrawer(false));
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', () => toggleDrawer(false));

  drawerLinks.forEach((link) => {
    link.addEventListener('click', () => {
      toggleDrawer(false);
      const targetShape = parseInt(link.dataset.index, 10);
      if (!isNaN(targetShape)) {
        setTimeout(() => switchShape(targetShape), 200);
      }
    });
  });

  // 9. Modern Project Inquiry Modal (Dialog element compliant with modern web guidance)
  const modal = document.getElementById('project-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const openModalBtns = [
    document.getElementById('btn-talk-cta'),
    document.getElementById('btn-hero-explore'),
    document.getElementById('btn-hero-contact'),
    document.getElementById('btn-start-project-footer')
  ].filter(Boolean);

  const openProjectModal = () => {
    if (!modal) return;
    if (typeof modal.showModal === 'function') {
      modal.showModal();
    } else {
      modal.setAttribute('open', '');
    }
    if (audioEngine) audioEngine.playHoverChime(1.3);
  };

  const closeProjectModal = () => {
    if (!modal) return;
    if (typeof modal.close === 'function') {
      modal.close();
    } else {
      modal.removeAttribute('open');
    }
  };

  openModalBtns.forEach((btn) => {
    btn.addEventListener('click', openProjectModal);
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeProjectModal);
  }

  // Graceful degradation for light dismiss outside dialog
  if (modal && !('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, dlg) => {
      const r = dlg.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    modal.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e, modal);
    });
    modal.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, modal)) {
        closeProjectModal();
      }
    });
  }

  // Inquiry Form Submission
  const inquiryForm = document.getElementById('project-inquiry-form');
  if (inquiryForm) {
    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('client-name');
      const clientName = nameInput ? nameInput.value : 'Partner';

      closeProjectModal();
      showToast(`Thank you, ${clientName}! Brief transmitted to Sal-unitech.`);

      if (audioEngine) {
        audioEngine.playHoverChime(1.6);
      }
      inquiryForm.reset();
    });
  }

  // 10. Click-to-Copy Giant Email Headline
  const giantEmail = document.getElementById('giant-contact-email');
  if (giantEmail) {
    giantEmail.addEventListener('click', (e) => {
      e.preventDefault();
      const email = 'hello@sal-unitech.com';

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(() => {
          showToast(`Copied ${email} to clipboard!`);
          const badge = document.getElementById('email-copy-badge');
          if (badge) {
            badge.textContent = 'COPIED TO CLIPBOARD ✓';
            setTimeout(() => {
              badge.textContent = 'CLICK TO COPY';
            }, 3000);
          }
        }).catch(() => {
          window.location.href = `mailto:${email}`;
        });
      } else {
        window.location.href = `mailto:${email}`;
      }

      if (audioEngine) audioEngine.playHoverChime(1.4);
    });
  }

  // 11. Language Switcher
  const langEn = document.getElementById('lang-en');
  const langIt = document.getElementById('lang-it');

  if (langEn && langIt) {
    langEn.addEventListener('click', () => {
      langEn.classList.add('active');
      langIt.classList.remove('active');
      showToast('Language: English');
    });

    langIt.addEventListener('click', () => {
      langIt.classList.add('active');
      langEn.classList.remove('active');
      showToast('Lingua impostata: Italiano');
    });
  }

  // 12. Toast Notification Utility
  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span>✦</span><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 350);
    }, 3200);
  }
});
