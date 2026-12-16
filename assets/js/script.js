const navToggle = document.querySelector('.nav-toggle');
const siteNav = document.querySelector('.site-header .site-nav');
const navClose = document.querySelector('.nav-close');
const navOverlay = document.querySelector('.nav-overlay');
const desktopNavQuery = window.matchMedia('(min-width: 900px)');

if (navToggle && siteNav && navOverlay && navClose) {
  // The visual editor assigns a different navigation ID on each page.
  navToggle.setAttribute('aria-controls', siteNav.id);
  const focusableSelector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
  let lockedScrollY = 0;
  let isBodyScrollLocked = false;

  const lockBodyScroll = () => {
    if (isBodyScrollLocked) {
      return;
    }

    lockedScrollY = window.scrollY;
    document.body.style.position = 'fixed';
    document.body.style.top = `-${lockedScrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
    isBodyScrollLocked = true;
  };

  const unlockBodyScroll = () => {
    if (!isBodyScrollLocked) {
      return;
    }

    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.left = '';
    document.body.style.right = '';
    document.body.style.width = '';
    window.scrollTo({ top: lockedScrollY, behavior: 'instant' });
    isBodyScrollLocked = false;
  };

  const setOpenState = (isOpen) => {
    if (isOpen) {
      const trigger = navToggle.getBoundingClientRect();
      siteNav.style.setProperty('--menu-x', `${trigger.left + trigger.width / 2}px`);
      siteNav.style.setProperty('--menu-y', `${trigger.top + trigger.height / 2}px`);
      lockBodyScroll();
    } else {
      unlockBodyScroll();
      navToggle.focus({ preventScroll: true });
    }
    siteNav.inert = !isOpen;
    siteNav.classList.toggle('open', isOpen);
    navOverlay.classList.toggle('open', isOpen);
    navOverlay.hidden = !isOpen;
    navToggle.setAttribute('aria-expanded', String(isOpen));
    siteNav.setAttribute('aria-hidden', String(!isOpen));

    if (isOpen) navClose.focus({ preventScroll: true });
  };

  const closeNav = () => setOpenState(false);

  navToggle.addEventListener('click', () => {
    const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
    setOpenState(!isOpen);
  });

  navClose.addEventListener('click', closeNav);
  navOverlay.addEventListener('click', closeNav);

  document.addEventListener('keydown', (event) => {
    const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
    if (!isOpen) {
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      closeNav();
      return;
    }

    if (event.key !== 'Tab') {
      return;
    }

    const focusable = siteNav.querySelectorAll(focusableSelector);
    if (!focusable.length) {
      return;
    }

    const firstElement = focusable[0];
    const lastElement = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
      return;
    }

    if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  });

  siteNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      if (!desktopNavQuery.matches) {
        closeNav();
      }
    });
  });

  const syncForViewport = () => {
    if (desktopNavQuery.matches) {
      siteNav.inert = false;
      siteNav.classList.remove('open');
      navOverlay.classList.remove('open');
      navOverlay.hidden = true;
      siteNav.removeAttribute('role');
      siteNav.removeAttribute('aria-modal');
      siteNav.setAttribute('aria-hidden', 'false');
      navToggle.setAttribute('aria-expanded', 'false');
      unlockBodyScroll();
      return;
    }

    if (siteNav.contains(document.activeElement)) navToggle.focus({ preventScroll: true });
    siteNav.inert = true;
    siteNav.setAttribute('role', 'dialog');
    siteNav.setAttribute('aria-modal', 'true');
    siteNav.setAttribute('aria-hidden', 'true');
    navOverlay.hidden = true;
  };

  syncForViewport();
  desktopNavQuery.addEventListener('change', syncForViewport);
}

const cards = document.querySelectorAll('.fade-in-card');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (cards.length) {
  if (reduceMotion || !('IntersectionObserver' in window)) {
    cards.forEach((card) => card.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -24px 0px'
      }
    );

    cards.forEach((card) => observer.observe(card));
  }
}


const reviewRotator = document.querySelector('.review-rotator');
const reviewCards = reviewRotator ? Array.from(reviewRotator.querySelectorAll('.review-card')) : [];

if (reviewCards.length) {
  const showReview = (nextIndex) => {
    reviewCards.forEach((card, index) => {
      const isActive = index === nextIndex;
      card.classList.toggle('is-active', isActive);
      card.setAttribute('aria-hidden', String(!isActive));
    });
  };

  if (reduceMotion) {
    reviewCards.forEach((card) => card.removeAttribute('aria-hidden'));
  } else {
    let activeReviewIndex = 0;
    showReview(activeReviewIndex);

    window.setInterval(() => {
      activeReviewIndex = (activeReviewIndex + 1) % reviewCards.length;
      showReview(activeReviewIndex);
    }, 5000);
  }
}

const yearNode = document.querySelector('#year');
if (yearNode) {
  yearNode.textContent = new Date().getFullYear();
}

// Keep keyboard and touch targets still. Wrap only the current text, since
// some button labels are refreshed after the page has loaded.
const canPull = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
document.querySelectorAll('a.button, a.button-secondary').forEach((button) => {
  const release = () => {
    button.style.removeProperty('--pull-x');
    button.style.removeProperty('--pull-y');
  };
  button.addEventListener('pointermove', (event) => {
    if (!canPull.matches || event.pointerType !== 'mouse' || button.matches(':disabled')) return;
    if (!button.children.length) {
      const label = document.createElement('span');
      label.className = 'button-label';
      label.append(...button.childNodes);
      button.append(label);
    }
    const box = button.getBoundingClientRect();
    const dx = (event.clientX - box.left) / box.width - 0.5;
    const dy = (event.clientY - box.top) / box.height - 0.5;
    button.style.setProperty('--pull-x', `${dx * 8}px`);
    button.style.setProperty('--pull-y', `${dy * 5}px`);
  });
  button.addEventListener('pointerleave', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('pointerdown', release);
  canPull.addEventListener('change', release);
});
