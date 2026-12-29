const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
const header = document.querySelector('.header');
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
  const next = contactForm.querySelector('#contact-next');
  const returnUrl = new URL(location.href);
  returnUrl.searchParams.set('contato', 'enviado');
  returnUrl.hash = 'contato';
  next.value = returnUrl.href;
  if (new URLSearchParams(location.search).get('contato') === 'enviado') {
    contactForm.querySelector('.contact-status').hidden = false;
    returnUrl.searchParams.delete('contato');
    history.replaceState(null, '', returnUrl);
  }
}
function updateHeader() {
  const homeHeader = header?.classList.contains('home-header');
  const visible = homeHeader
    ? document.body.classList.contains('is-diving') || document.body.classList.contains('has-dived')
    : scrollY > 0;
  header?.classList.toggle('scrolled', visible);
  if (homeHeader && nav) {
    const homeLink = nav.querySelector('a[href="#inicio"]');
    const budgetLink = nav.querySelector('a[href="#contato"]');
    const contact = document.querySelector('#contato');
    const atContact = contact && contact.getBoundingClientRect().top <= header.offsetHeight + 24;
    homeLink?.removeAttribute('aria-current');
    budgetLink?.removeAttribute('aria-current');
    (atContact ? budgetLink : homeLink)?.setAttribute('aria-current', atContact ? 'location' : 'page');
  }
  if (!visible && homeHeader && nav?.classList.contains('open')) {
    nav.classList.remove('open');
    menu?.setAttribute('aria-expanded', 'false');
    menu?.setAttribute('aria-label', 'Abrir menu');
  }
}
addEventListener('scroll', updateHeader, { passive: true });
updateHeader();
const heroArt = document.querySelector('.hero-art');
if (heroArt) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const lines = [...heroArt.querySelectorAll('.hero-line')];
  if (!motion.matches && lines.length) {
    const characterDelay = 26;
    const readingPause = 600;
    let nextStart = 300;
    const blocks = lines.map(line => {
      const original = [...line.childNodes];
      const source = document.createElement('span');
      source.className = 'type-source';
      const visible = document.createElement('span');
      visible.setAttribute('aria-hidden', 'true');
      const characters = [];
      original.forEach(node => {
        if (node.nodeType === Node.TEXT_NODE) {
          const output = document.createTextNode('');
          visible.append(output);
          Array.from(node.textContent).forEach(character => characters.push({ output, character }));
        } else {
          visible.append(node.cloneNode(true));
        }
        source.append(node);
      });
      line.append(source, visible);
      const start = nextStart;
      nextStart += characters.length * characterDelay + readingPause;
      return { characters, start, count: 0 };
    });
    const startTime = performance.now();
    let frame = 0;
    function typeLines(now) {
      let finished = true;
      blocks.forEach(block => {
        const count = Math.min(block.characters.length, Math.max(0, Math.floor((now - startTime - block.start) / characterDelay)));
        while (block.count < count) {
          const { output, character } = block.characters[block.count++];
          output.appendData(character);
        }
        if (block.count < block.characters.length) finished = false;
      });
      if (!finished) frame = requestAnimationFrame(typeLines);
      else dispatchEvent(new Event('hero-typing-complete'));
    }
    motion.addEventListener('change', () => {
      if (!motion.matches) return;
      cancelAnimationFrame(frame);
      blocks.forEach(block => {
        while (block.count < block.characters.length) {
          const { output, character } = block.characters[block.count++];
          output.appendData(character);
        }
      });
      dispatchEvent(new Event('hero-typing-complete'));
    });
    frame = requestAnimationFrame(typeLines);
  }
}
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
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = null;
  let target = null;
  let frame = 0;
  let lastTime = 0;
  function paintCursor(point) {
    cursorLabel.style.left = `${point.x}px`;
    cursorLabel.style.top = `${point.y}px`;
  }
  function animateCursor(now) {
    if (!target || !current) { frame = 0; return; }
    const elapsed = Math.min(50, now - lastTime);
    lastTime = now;
    const follow = reducedMotion.matches ? 1 : 1 - Math.exp(-elapsed / 90);
    current.x += (target.x - current.x) * follow;
    current.y += (target.y - current.y) * follow;
    // Keep the native pointer clear even when it moves quickly to the left.
    const clearance = cursorLabel.offsetWidth / 2 + 12;
    if (target.side === 'left') current.x = Math.min(current.x, target.pointerX - clearance);
    else current.x = Math.max(current.x, target.pointerX + clearance);
    paintCursor(current);
    if (Math.hypot(target.x - current.x, target.y - current.y) > .2) {
      frame = requestAnimationFrame(animateCursor);
    } else {
      current = { ...target };
      paintCursor(current);
      frame = 0;
    }
  }
  function followGridPointer(event) {
    if (event.pointerType !== 'mouse') return;
    const bounds = projectGrid.getBoundingClientRect();
    const halfWidth = cursorLabel.offsetWidth / 2;
    const halfHeight = cursorLabel.offsetHeight / 2;
    const pointerX = event.clientX - bounds.left;
    const gap = 18;
    const side = pointerX >= halfWidth * 2 + gap ? 'left' : 'right';
    const x = side === 'left' ? pointerX - gap - halfWidth : pointerX + gap + halfWidth;
    const y = Math.max(halfHeight, Math.min(bounds.height - halfHeight, event.clientY - bounds.top));
    target = { x: Math.max(halfWidth, Math.min(bounds.width - halfWidth, x)), y, side, pointerX };
    if (!current) {
      current = { ...target };
      paintCursor(current);
    }
    cursorLabel.classList.add('visible');
    if (!frame) {
      lastTime = performance.now();
      frame = requestAnimationFrame(animateCursor);
    }
  }
  function hideGridPointer() {
    cancelAnimationFrame(frame);
    frame = 0;
    current = null;
    target = null;
    cursorLabel.classList.remove('visible');
  }
  projectGrid.addEventListener('pointerenter', followGridPointer);
  projectGrid.addEventListener('pointermove', followGridPointer);
  projectGrid.addEventListener('pointerleave', hideGridPointer);
  projectGrid.addEventListener('pointercancel', hideGridPointer);
}
const invite = document.querySelector('.dive-invite');
const homeBrand = document.querySelector('.home-header .header-brand img');
if (heroArt && projects && invite && homeBrand) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const body = document.body;
  const diveDuration = 1500;
  const logo = heroArt.querySelector('img:not(.logo-ripple)');
  body.classList.add('dive-enabled');
  let diving = false;
  let dived = false;
  let touchY = null;
  function showInvite() {
    invite.hidden = false;
    requestAnimationFrame(() => invite.classList.add('ready'));
  }
  if (motion.matches) showInvite();
  else addEventListener('hero-typing-complete', showInvite, { once: true });

  function markDived() {
    diving = false;
    dived = true;
    body.classList.remove('is-diving');
    body.classList.add('has-dived');
    updateHeader();
  }
  function dive() {
    if (diving || dived) return;
    diving = true;
    const from = logo.getBoundingClientRect();
    body.classList.add('is-diving');
    updateHeader();
    const to = homeBrand.getBoundingClientRect();
    const headerTop = header.getBoundingClientRect().top;
    const destination = Math.max(0, projects.getBoundingClientRect().top + scrollY - header.offsetHeight);
    if (motion.matches) {
      scrollTo({ top: destination, behavior: 'instant' });
      markDived();
      return;
    }
    const flyingLogo = logo.cloneNode();
    flyingLogo.className = 'dive-logo';
    flyingLogo.alt = '';
    flyingLogo.setAttribute('aria-hidden', 'true');
    Object.assign(flyingLogo.style, {
      left: `${from.left}px`, top: `${from.top}px`,
      width: `${from.width}px`, height: `${from.height}px`
    });
    body.append(flyingLogo);
    const flight = flyingLogo.animate([
      { transform: 'translate(0,0) scale(1)' },
      { transform: `translate(${to.left - from.left}px,${to.top - headerTop - from.top}px) scale(${to.width / from.width},${to.height / from.height})` }
    ], { duration: diveDuration, easing: 'cubic-bezier(.42,0,.58,1)', fill: 'forwards' });
    const initialScroll = scrollY;
    const start = performance.now();
    function descend(now) {
      const t = Math.min(1, Math.max(0, (now - start) / diveDuration));
      const ease = t * t * (3 - 2 * t);
      scrollTo({ top: initialScroll + (destination - initialScroll) * ease, behavior: 'instant' });
      if (t < 1) requestAnimationFrame(descend);
      else {
        markDived();
        flyingLogo.remove();
        flight.cancel();
      }
    }
    requestAnimationFrame(descend);
  }
  function resetOpening() {
    dived = false;
    body.classList.remove('has-dived', 'is-diving');
    updateHeader();
  }
  invite.addEventListener('click', dive);
  document.querySelectorAll('.home-header a[href="#inicio"]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      if (diving) return;
      scrollTo({ top: 0, behavior: 'instant' });
      resetOpening();
    });
  });
  addEventListener('wheel', event => {
    if (diving) { event.preventDefault(); return; }
    if (!dived && scrollY <= 2 && event.deltaY > 0) {
      event.preventDefault();
      dive();
    }
  }, { passive: false });
  addEventListener('touchstart', event => {
    touchY = !dived && scrollY <= 2 ? event.touches[0].clientY : null;
  }, { passive: true });
  addEventListener('touchmove', event => {
    if (diving) { if (event.cancelable) event.preventDefault(); return; }
    if (touchY !== null && !dived && touchY - event.touches[0].clientY > 8) {
      if (event.cancelable) event.preventDefault();
      touchY = null;
      dive();
    }
  }, { passive: false });
  addEventListener('touchend', () => { touchY = null; }, { passive: true });
  addEventListener('keydown', event => {
    if (!dived && !diving && scrollY <= 2 && ['ArrowDown', 'PageDown', ' '].includes(event.key)
      && !event.target.closest('button, a, input, textarea, select')) {
      event.preventDefault();
      dive();
    }
  });
  addEventListener('scroll', () => {
    if (diving) return;
    if (dived && scrollY <= 1) resetOpening();
    else if (!dived && scrollY > 2) {
      if (scrollY > heroArt.closest('.hero').offsetHeight * .55) markDived();
      else dive();
    }
  }, { passive: true });
  if (scrollY > 2) markDived();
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
  { name: 'Marca', intro: 'Para construir significado e posicionamento', services: ['Consultoria de branding', 'Diagnóstico de marca', 'Identidade verbal', 'Naming'] },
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

/* Video previews for mouse, keyboard and touch scrolling. */
const previewMotion = matchMedia('(prefers-reduced-motion: reduce)');
const touchPreview = matchMedia('(hover: none) and (pointer: coarse)');
const previews = [];
document.querySelectorAll('.project-link').forEach(link => {
  const video = link.querySelector('.project-video');
  if (!video) return;
  let hovered = false, focused = false, inTouchView = false;
  const stop = () => {
    link.classList.remove('is-playing');
    video.pause();
    if (video.readyState > 0) video.currentTime = 0;
  };
  const sync = () => {
    const active = hovered || focused || (touchPreview.matches && inTouchView);
    if (previewMotion.matches || document.hidden || !active) { stop(); return; }
    video.muted = true;
    const play = video.play();
    if (play) play.catch(() => link.classList.remove('is-playing'));
  };
  video.addEventListener('playing', () => {
    if (!previewMotion.matches && !document.hidden && (hovered || focused || (touchPreview.matches && inTouchView))) link.classList.add('is-playing');
    else stop();
  });
  link.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') { hovered = true; sync(); }
  });
  link.addEventListener('pointerleave', () => { hovered = false; sync(); });
  link.addEventListener('focus', () => { focused = link.matches(':focus-visible'); sync(); });
  link.addEventListener('blur', () => { focused = false; sync(); });
  document.addEventListener('visibilitychange', sync);
  previewMotion.addEventListener('change', sync);
  previews.push({link, setTouch(active) {
    if (inTouchView !== active) { inTouchView = active; sync(); }
  }});
});
let previewFrame = 0;
function updateTouchPreview() {
  previewFrame = 0;
  const center = innerHeight / 2;
  let best = null, distance = Infinity;
  if (touchPreview.matches && !previewMotion.matches && !document.hidden) {
    previews.forEach(item => {
      const r = item.link.getBoundingClientRect();
      const visible = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
      const d = Math.abs((r.top + r.bottom) / 2 - center);
      if (visible >= r.height * .45 && d < distance) { best = item; distance = d; }
    });
  }
  previews.forEach(item => item.setTouch(item === best));
}
function scheduleTouchPreview() {
  if (!previewFrame) previewFrame = requestAnimationFrame(updateTouchPreview);
}
addEventListener('scroll', scheduleTouchPreview, {passive:true});
addEventListener('resize', scheduleTouchPreview);
touchPreview.addEventListener('change', scheduleTouchPreview);
previewMotion.addEventListener('change', scheduleTouchPreview);
document.addEventListener('visibilitychange', scheduleTouchPreview);
scheduleTouchPreview();
