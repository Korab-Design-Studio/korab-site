const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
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
  const list = document.querySelector('#service-list');
  const intro = document.querySelector('#service-intro');
  const sonar = document.querySelector('.sonar');
  const labels = [...document.querySelectorAll('.radar-label')];
  const sizes = [36, 67, 98];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = -1;
  function show(index) {
    if (index === current) return;
    current = index;
    intro.textContent = stages[index].intro;
    list.replaceChildren(...stages[index].services.map(service => {
      const line = document.createElement('div');
      line.textContent = service;
      return line;
    }));
    labels.forEach((label, i) => {
      label.classList.toggle('active', i === index);
      label.classList.toggle('inactive', i < index);
    });
  }
  function update() {
    if (motion.matches) {
      if (current !== 3) {
        current = 3;
        intro.textContent = 'Design · Marca · Mercado';
        list.replaceChildren(...stages.map(stage => {
          const group = document.createElement('p');
          group.textContent = `${stage.name} — ${stage.services.join(' · ')}`;
          return group;
        }));
      }
      sonar.style.width = '36%';
      sonar.style.transform = 'translate(-50%,-50%)';
      return;
    }
    const rect = section.getBoundingClientRect();
    const distance = Math.max(1, section.offsetHeight - document.querySelector('.service-stage').offsetHeight);
    const progress = Math.min(3, Math.max(0, -rect.top / distance * 3));
    const index = Math.min(2, Math.floor(progress));
    const local = progress - index;
    show(index);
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
  motion.addEventListener('change', () => { current = -1; schedule(); });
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
