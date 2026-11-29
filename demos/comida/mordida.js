(() => {
  const scene = document.querySelector('.burger-build');
  if (!scene) return;
  const stage = scene.querySelector('.burger-build-sticky');
  const canvas = scene.querySelector('canvas');
  const context = canvas.getContext('2d');
  const poster = scene.querySelector('.film-poster');
  const stories = [...scene.querySelectorAll('[data-story]')];
  const tabs = [...scene.querySelectorAll('[data-promo-step]')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const frames = new Array(96);
  let progress = 0, queued = false, active = -1, started = false, lastFrame = -1;
  const clamp = n => Math.max(0, Math.min(1, n));
  function paint() {
    if (motion.matches) return;
    const wanted = Math.round(progress * 95);
    let frame = wanted;
    if (!frames[frame]) {
      frame = frames.reduce((best, img, index) => img && (best < 0 || Math.abs(index-wanted) < Math.abs(best-wanted)) ? index : best, -1);
    }
    if (frame < 0 || frame === lastFrame || !context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(frames[frame], 0, 0);
    lastFrame = frame;
    canvas.hidden = false;
    poster.hidden = true;
    canvas.dataset.frame = frame;
  }
  async function loadFrames() {
    if (started || motion.matches) return;
    started = true;
    // Prioritize evenly spaced frames, then fill the gaps with bounded concurrency.
    const priority = [...new Set([0, 24, 48, 72, 95, ...Array.from({length:96}, (_,i)=>i)])];
    async function worker() {
      while (priority.length) {
        const index = priority.shift();
        const img = new Image();
        img.src = `../assets/mordida-scroll/${String(index).padStart(3,'0')}.webp`;
        try { await img.decode(); frames[index] = img; paint(); } catch { /* Keep the poster or nearest decoded frame. */ }
      }
    }
    await Promise.all(Array.from({length:4}, worker));
  }
  function update() {
    queued = false;
    progress = clamp(-scene.getBoundingClientRect().top / Math.max(1, scene.offsetHeight-stage.offsetHeight));
    const next = Math.min(3, Math.floor(progress * 4));
    if (next !== active || motion.matches) {
      active = next;
      stories.forEach((story,i) => { story.hidden = !motion.matches && i !== active; });
      tabs.forEach((tab,i) => tab.setAttribute('aria-pressed', String(i === active)));
      stage.dataset.chapter = active;
    }
    stage.style.setProperty('--progress', progress);
    paint();
  }
  function schedule() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  tabs.forEach((tab,i) => tab.addEventListener('click', () => {
    const range = scene.offsetHeight-stage.offsetHeight;
    window.scrollTo({top:window.scrollY+scene.getBoundingClientRect().top+range*(i/4+.035),behavior:motion.matches?'instant':'smooth'});
  }));
  motion.addEventListener('change', () => {
    canvas.hidden = motion.matches; poster.hidden = !motion.matches && lastFrame >= 0;
    active = -1; loadFrames(); update();
  });
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry=>entry.isIntersecting)) { loadFrames(); observer.disconnect(); }
  }, {rootMargin:'600px'});
  observer.observe(scene);
  document.documentElement.classList.add('mordida-ready');
  update();
})();
