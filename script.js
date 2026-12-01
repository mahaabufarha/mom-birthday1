const intro = document.getElementById('intro');
const openGift = document.getElementById('openGift');
const envelope = document.getElementById('envelope');
const main = document.getElementById('giftContent');
const falling = document.getElementById('fallingLayer');

function createPetals(count = 24) {
  for (let i = 0; i < count; i++) {
    const petal = document.createElement('span');
    petal.className = 'fall-petal';
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.setProperty('--duration', `${9 + Math.random() * 9}s`);
    petal.style.setProperty('--delay', `${-Math.random() * 16}s`);
    petal.style.setProperty('--sway', `${Math.random() * 150 - 75}px`);
    petal.style.setProperty('--rotation', `${Math.random() * 360}deg`);
    petal.style.opacity = (0.55 + Math.random() * 0.4).toFixed(2);
    falling.appendChild(petal);
  }
}
createPetals();

// Reveal each scene's contents only as that part of the page reaches the screen.
function prepareScrollReveals() {
  const groups = [
    ['.birthday-card', '.rose-one', '.rose-two'],
    ['.section-heading', '.calendar-image'],
    ['.memories-heading', '.memory-frame:nth-child(1)', '.memory-frame:nth-child(2)', '.memory-frame:nth-child(3)', '.memory-frame:nth-child(4)'],
    ['.middle-card'],
    ['.final-image-wrap']
  ];

  const revealItems = [];
  groups.forEach((selectors, groupIndex) => {
    const scene = main.children[groupIndex];
    if (!scene) return;
    selectors.forEach(selector => {
      scene.querySelectorAll(selector).forEach(element => revealItems.push({ element, groupIndex }));
    });
  });

  revealItems.forEach(({ element }, index) => {
    element.classList.add('scroll-reveal');
    // A short stagger within each scene makes the design appear in a gentle sequence.
    const scene = element.closest('.scene');
    const siblings = scene ? [...scene.querySelectorAll('.scroll-reveal')] : [];
    const localIndex = siblings.indexOf(element);
    element.style.setProperty('--reveal-delay', `${Math.max(0, localIndex) * 190}ms`);
  });

  if (!('IntersectionObserver' in window)) {
    revealItems.forEach(({ element }) => element.classList.add('is-revealed'));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });

  revealItems.forEach(({ element }) => observer.observe(element));
}

let autoScrollFrame = null;
let autoScrollActive = false;
function stopGentleAutoScroll() {
  autoScrollActive = false;
  if (autoScrollFrame !== null) cancelAnimationFrame(autoScrollFrame);
  autoScrollFrame = null;
  document.documentElement.classList.remove('auto-scrolling');
}

function startGentleAutoScroll() {
  stopGentleAutoScroll();
  const startY = window.scrollY;
  const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const distance = maxY - startY;
  if (distance < 20) return;

  // Disable CSS smooth scrolling while the animation controls the page position.
  document.documentElement.classList.add('auto-scrolling');
  const pixelsPerSecond = 48;
  const duration = Math.max(45000, (distance / pixelsPerSecond) * 1000);
  const startTime = performance.now();
  autoScrollActive = true;

  function step(now) {
    if (!autoScrollActive) return;
    const progress = Math.min(1, (now - startTime) / duration);
    const nextY = startY + distance * progress;
    window.scrollTo({ top: nextY, left: 0, behavior: 'instant' });
    if (progress < 1) {
      autoScrollFrame = requestAnimationFrame(step);
    } else {
      stopGentleAutoScroll();
    }
  }
  autoScrollFrame = requestAnimationFrame(step);
}

openGift.addEventListener('click', event => {
  event.stopPropagation();
  if (intro.classList.contains('opening')) return;
  intro.classList.add('opening');
  envelope.classList.add('open');

  window.setTimeout(() => {
    intro.remove();
    main.hidden = false;
    document.body.style.background = '#4b0718';
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    prepareScrollReveals();
    // Start immediately after the gift opens; no extra click or swipe is needed.
    requestAnimationFrame(() => requestAnimationFrame(startGentleAutoScroll));
  }, 1900);
});

// If the viewer chooses to scroll manually, hand control back to them.
['wheel', 'touchstart', 'keydown'].forEach(type => {
  window.addEventListener(type, stopGentleAutoScroll, { passive: true });
});
