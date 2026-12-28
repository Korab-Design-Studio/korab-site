const timeline = document.querySelector('.timeline-scroll');
if (timeline) {
  const carousel = timeline.closest('.timeline-carousel');
  const previous = carousel.querySelector('.timeline-prev');
  const next = carousel.querySelector('.timeline-next');
  const showLatest = () => { timeline.scrollLeft = timeline.scrollWidth - timeline.clientWidth; };
  const updateArrows = () => {
    const max = timeline.scrollWidth - timeline.clientWidth;
    previous.disabled = timeline.scrollLeft <= 2;
    next.disabled = timeline.scrollLeft >= max - 2;
    carousel.classList.toggle('at-start', previous.disabled);
    carousel.classList.toggle('at-end', next.disabled);
  };
  const move = direction => {
    const cards = timeline.querySelectorAll('li');
    const step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : timeline.clientWidth;
    timeline.scrollBy({
      left: direction * step,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
  };
  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  showLatest();
  updateArrows();
  let dragging = false;
  let startX = 0;
  let startScroll = 0;
  timeline.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    dragging = true;
    startX = event.clientX;
    startScroll = timeline.scrollLeft;
    timeline.setPointerCapture(event.pointerId);
    timeline.classList.add('is-dragging');
  });
  timeline.addEventListener('pointermove', event => {
    if (dragging) timeline.scrollLeft = startScroll - (event.clientX - startX);
  });
  const stopDragging = () => {
    dragging = false;
    timeline.classList.remove('is-dragging');
  };
  timeline.addEventListener('pointerup', stopDragging);
  timeline.addEventListener('pointercancel', stopDragging);
  timeline.addEventListener('lostpointercapture', stopDragging);
  timeline.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step = timeline.clientWidth * .3;
    const left = event.key === 'Home' ? 0 : event.key === 'End' ? timeline.scrollWidth :
      timeline.scrollLeft + (event.key === 'ArrowLeft' ? -step : step);
    timeline.scrollTo({ left, behavior: reduced ? 'auto' : 'smooth' });
  });
  let wasAtEnd = true;
  timeline.addEventListener('scroll', () => {
    wasAtEnd = timeline.scrollWidth - timeline.clientWidth - timeline.scrollLeft < 3;
    updateArrows();
  }, { passive: true });
  new ResizeObserver(() => {
    if (wasAtEnd) showLatest();
    updateArrows();
  }).observe(timeline);
}
