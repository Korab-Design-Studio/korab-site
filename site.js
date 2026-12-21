const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
const header = document.querySelector('.header');
function updateHeader() {
  header?.classList.toggle('scrolled', scrollY > 0);
}
addEventListener('scroll', updateHeader, { passive: true });
updateHeader();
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
      line.textContent = service;
      list.append(line);
    });
    panel.append(intro, list);
    windowEl.append(panel);
    return panel;
  });
  const clamp = value => Math.min(1, Math.max(0, value));
  function update() {
    if (motion.matches) {
      panels.forEach(panel => { panel.style.transform = ''; panel.style.opacity = ''; panel.setAttribute('aria-hidden', 'false'); });
      sonar.style.width = '36%';
      sonar.style.transform = 'translate(-50%,-50%)';
      return;
    }
    const rect = section.getBoundingClientRect();
    const headerHeight = header?.offsetHeight || 0;
    const distance = Math.max(1, section.offsetHeight - document.querySelector('.service-stage').offsetHeight);
    const progress = Math.min(3, Math.max(0, (headerHeight - rect.top) / distance * 3));
    const index = Math.min(2, Math.floor(progress));
    const local = progress - index;
    labels.forEach((label, i) => {
      label.classList.toggle('active', i === index);
      label.classList.toggle('inactive', i < index);
    });
    panels.forEach((panel, i) => {
      // Each completed turn starts a downward transition. Cubic easing
      // keeps the text slow at first and accelerates toward the lower edge.
      const entering = i === 0 ? 1 : Math.pow(clamp((progress - i) / .18), 3);
      const exiting = i === 2 ? 0 : Math.pow(clamp((progress - i - 1) / .18), 3);
      const y = i > progress ? -100 : (entering - 1) * 100 + exiting * 100;
      const visible = (i === index || (i === index - 1 && local < .18));
      panel.style.transform = `translateY(${y}%)`;
      panel.style.opacity = visible ? String(i === index ? entering : 1 - exiting) : '0';
      panel.setAttribute('aria-hidden', String(i !== index));
    });
    const transition = index < 2 ? Math.max(0, (local - .88) / .12) : 0;
    sonar.style.width = `${sizes[index] + ((sizes[index + 1] ?? sizes[index]) - sizes[index]) * transition}%`;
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
