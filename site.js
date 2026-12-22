const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
const header = document.querySelector('.header');
function updateHeader() {
  header?.classList.toggle('scrolled', scrollY > 0);
  if (scrollY <= 0 && header?.classList.contains('home-header') && nav?.classList.contains('open')) {
    nav.classList.remove('open');
    menu?.setAttribute('aria-expanded', 'false');
    menu?.setAttribute('aria-label', 'Abrir menu');
  }
}
addEventListener('scroll', updateHeader, { passive: true });
updateHeader();
const heroArt = document.querySelector('.hero-art');
if (heroArt && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const baseLogo = heroArt.querySelector('img:not(.logo-ripple)');
  const rippleLogo = heroArt.querySelector('.logo-ripple');
  let points = [];
  let animation = 0;
  let lastPoint = null;
  function drawRipples(now) {
    points = points.filter(point => now - point.time < 850);
    if (!points.length) {
      baseLogo.style.removeProperty('--base-mask');
      rippleLogo.style.removeProperty('--ripple-mask');
      animation = 0;
      return;
    }
    const baseMasks = [];
    const rippleMasks = [];
    points.forEach(point => {
      const age = Math.max(0, (now - point.time) / 850);
      const strength = Math.pow(1 - age, 1.4);
      const radius = 35 + age * 75;
      const at = `circle ${radius}px at ${point.x}px ${point.y}px`;
      baseMasks.push(`radial-gradient(${at}, rgba(0,0,0,${1 - strength}) 0%, rgba(0,0,0,${1 - strength}) 25%, #000 100%)`);
      rippleMasks.push(`radial-gradient(${at}, rgba(0,0,0,${strength}) 0%, rgba(0,0,0,${strength}) 25%, transparent 100%)`);
    });
    baseLogo.style.setProperty('--base-mask', baseMasks.join(','));
    rippleLogo.style.setProperty('--ripple-mask', rippleMasks.join(','));
    animation = requestAnimationFrame(drawRipples);
  }
  heroArt.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' && event.buttons === 0) return;
    const bounds = baseLogo.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    if (x < 0 || y < 0 || x > bounds.width || y > bounds.height) return;
    if (lastPoint && Math.hypot(x - lastPoint.x, y - lastPoint.y) < 9 && performance.now() - lastPoint.time < 100) return;
    lastPoint = { x, y, time: performance.now() };
    points.push(lastPoint);
    if (points.length > 8) points.shift();
    if (!animation) animation = requestAnimationFrame(drawRipples);
  }, { passive: true });
  heroArt.addEventListener('pointerleave', () => { lastPoint = null; });
}
const projects = document.querySelector('.projects');
const projectGrid = document.querySelector('.project-grid');
if (projectGrid && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const cursorLabel = document.createElement('span');
  cursorLabel.className = 'project-cursor-label';
  cursorLabel.textContent = 'Ver projeto';
  cursorLabel.setAttribute('aria-hidden', 'true');
  projectGrid.append(cursorLabel);
  projectGrid.classList.add('has-project-cursor');
  function followGridPointer(event) {
    if (event.pointerType !== 'mouse') return;
    const bounds = projectGrid.getBoundingClientRect();
    const halfWidth = cursorLabel.offsetWidth / 2;
    const halfHeight = cursorLabel.offsetHeight / 2;
    const x = Math.max(halfWidth, Math.min(bounds.width - halfWidth, event.clientX - bounds.left));
    const y = Math.max(halfHeight, Math.min(bounds.height - halfHeight, event.clientY - bounds.top));
    cursorLabel.style.left = `${x}px`;
    cursorLabel.style.top = `${y}px`;
    cursorLabel.classList.add('visible');
  }
  projectGrid.addEventListener('pointerenter', followGridPointer);
  projectGrid.addEventListener('pointermove', followGridPointer);
  projectGrid.addEventListener('pointerleave', () => cursorLabel.classList.remove('visible'));
  projectGrid.addEventListener('pointercancel', () => cursorLabel.classList.remove('visible'));
}
if (projects && projectGrid) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!reducedMotion.matches) {
    let previousScroll = scrollY;
    let revealed = false;
    // A restored position below the banner should remain immediately visible.
    if (projects.getBoundingClientRect().top > 0) {
      projectGrid.classList.add('awaiting-reveal');
    } else {
      revealed = true;
    }
    function onProjectScroll() {
      const currentScroll = scrollY;
      const movingDown = currentScroll > previousScroll;
      previousScroll = currentScroll;
      if (revealed || !movingDown) return;
      if (projects.getBoundingClientRect().top < innerHeight * .72) {
        revealed = true;
        projectGrid.classList.remove('awaiting-reveal');
        removeEventListener('scroll', onProjectScroll);
      }
    }
    if (!revealed) addEventListener('scroll', onProjectScroll, { passive: true });
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) {
        revealed = true;
        projectGrid.classList.remove('awaiting-reveal');
        removeEventListener('scroll', onProjectScroll);
      }
    });
  }
}
menu?.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  nav.classList.toggle('open', open);
});
nav?.addEventListener('click', event => {
  if (event.target.closest('a') && menu) {
    menu.setAttribute('aria-expanded', 'false');
    nav.classList.remove('open');
  }
});

const stages = [
  { name: 'Design', intro: 'Para expressar visualmente', services: ['Identidade visual', 'Design embalagens', 'Fontes sob medida', 'Redesign marcas'] },
  { name: 'Marca', intro: 'Para construir significado e posicionamento', services: ['Branding', 'Pesquisa qualitativa', 'Identidade verbal', 'Naming'] },
  { name: 'Mercado', intro: 'Para compreender e orientar negócios', services: ['Plano de marketing', 'Segmentação de mercado', 'Pesquisa concorrentes', 'Portfólio de produtos'] }
];
const section = document.querySelector('.services');
if (section) {
  const windowEl = document.querySelector('#service-window');
  const sonar = document.querySelector('.sonar');
  const labels = [...document.querySelectorAll('.radar-label')];
  const sizes = [36, 67, 98];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const panels = stages.map(stage => {
    const panel = document.createElement('div');
    panel.className = 'service-panel';
    const intro = document.createElement('p');
    intro.className = 'eyebrow';
    intro.textContent = stage.intro;
    const list = document.createElement('div');
    list.className = 'service-list';
    stage.services.forEach(service => {
      const line = document.createElement('div');
      const link = document.createElement('a');
      const slug = service.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, '-');
      link.href = `servicos/#${slug}`;
      link.textContent = service;
      link.tabIndex = -1;
      line.append(link);
      list.append(line);
    });
    panel.append(intro, list);
    windowEl.append(panel);
    return panel;
  });
  let active = -1;
  let width = sizes[0];
  let positions = [0, -100, -100];
  let opacity = [1, 0, 0];
  let transition = null;
  let frame = 0;
  function paint() {
    sonar.style.width = `${width}%`;
    panels.forEach((panel, i) => {
      panel.style.transform = `translateY(${positions[i]}%)`;
      panel.style.opacity = String(opacity[i]);
    });
  }
  function selectStage(index) {
    if (index === active) return;
    const initial = active === -1;
    active = index;
    labels.forEach((label, i) => {
      label.classList.toggle('active', i === index);
      label.classList.toggle('inactive', i < index);
    });
    panels.forEach((panel, i) => {
      panel.setAttribute('aria-hidden', String(i !== index));
      panel.querySelectorAll('a').forEach(link => { link.tabIndex = i === index ? 0 : -1; });
    });
    cancelAnimationFrame(frame);
    const targetPositions = panels.map((_, i) => i === index ? 0 : i < index ? 100 : -100);
    const targetOpacity = panels.map((_, i) => Number(i === index));
    if (initial) {
      width = sizes[index];
      positions = targetPositions;
      opacity = targetOpacity;
      paint();
      return;
    }
    transition = {
      start: performance.now(), width, positions: [...positions], opacity: [...opacity]
    };
    function animate(now) {
      const t = Math.min(1, (now - transition.start) / 450);
      const ease = t * t * t;
      width = transition.width + (sizes[index] - transition.width) * ease;
      positions = transition.positions.map((v, i) => v + (targetPositions[i] - v) * ease);
      opacity = transition.opacity.map((v, i) => v + (targetOpacity[i] - v) * ease);
      paint();
      if (t < 1) frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  }
  function update() {
    if (motion.matches) {
      cancelAnimationFrame(frame);
      active = -1;
      panels.forEach(panel => {
        panel.style.transform = ''; panel.style.opacity = ''; panel.setAttribute('aria-hidden', 'false');
        panel.querySelectorAll('a').forEach(link => { link.tabIndex = 0; });
      });
      sonar.style.width = '36%';
      sonar.style.transform = 'translate(-50%,-50%)';
      return;
    }
    const rect = section.getBoundingClientRect();
    const headerHeight = header?.offsetHeight || 0;
    const distance = Math.max(1, section.offsetHeight - document.querySelector('.service-stage').offsetHeight);
    const progress = Math.min(3, Math.max(0, (headerHeight - rect.top) / distance * 3));
    const index = Math.min(2, Math.floor(progress));
    selectStage(index);
    sonar.style.transform = `translate(-50%,-50%) rotate(${progress * 360}deg)`;
  }
  let pending = false;
  function schedule() {
    if (!pending) requestAnimationFrame(() => { pending = false; update(); });
    pending = true;
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  motion.addEventListener('change', schedule);
  let idleTimer;
  function resetRadarIdle() {
    section.classList.remove('radar-idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => section.classList.add('radar-idle'), 500);
  }
  ['scroll', 'pointermove', 'pointerdown', 'keydown', 'touchstart'].forEach(event =>
    addEventListener(event, resetRadarIdle, { passive: true }));
  resetRadarIdle();
  update();
}

const rows = document.querySelector('#client-rows');
if (rows) {
  for (let row = 0; row < 3; row++) {
    const wrapper = document.createElement('div');
    wrapper.className = 'client-row';
    const track = document.createElement('div');
    track.className = 'client-track';
    for (let repeat = 0; repeat < 2; repeat++) {
      for (let n = 1; n <= 10; n++) {
        const logo = document.createElement('img');
        logo.src = `assets/client-logo-${row * 10 + n}.svg`;
        logo.alt = repeat ? '' : `Cliente KORAB ${row * 10 + n}`;
        logo.loading = 'lazy';
        track.append(logo);
      }
    }
    wrapper.append(track);
    rows.append(wrapper);
  }
}
