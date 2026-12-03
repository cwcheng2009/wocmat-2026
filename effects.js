(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const field = document.querySelector('.hero-art');
  const hero = document.querySelector('.hero');
  const progress = document.createElement('div');
  progress.className = 'reading-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);
  const glow = document.createElement('div');
  glow.className = 'pointer-glow';
  glow.setAttribute('aria-hidden', 'true');
  document.body.append(glow);
  let raf = 0, pointerX = 0, pointerY = 0;
  function move(event) {
    if (reduce.matches) return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (!raf) raf = requestAnimationFrame(() => {
      glow.style.transform = `translate(${pointerX}px,${pointerY}px)`;
      glow.classList.add('active');
      if (hero && field) {
        const r = hero.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, (pointerX-r.left)/r.width*2-1));
        const y = Math.max(-1, Math.min(1, (pointerY-r.top)/r.height*2-1));
        field.style.translate = `${x*16}px ${y*12}px`;
      }
      raf = 0;
    });
  }
  document.addEventListener('pointermove', move, {passive:true});
  document.addEventListener('pointerleave', () => {
    glow.classList.remove('active');
    if (field) field.style.translate = '0px 0px';
  });
  document.addEventListener('pointerdown', event => {
    if (reduce.matches || event.button > 0) return;
    const ripple = document.createElement('span');
    ripple.className = 'touch-resonance';
    ripple.setAttribute('aria-hidden','true');
    ripple.style.left = `${event.clientX}px`;
    ripple.style.top = `${event.clientY}px`;
    document.body.append(ripple);
    ripple.addEventListener('animationend', () => ripple.remove(), {once:true});
  }, {passive:true});
  function scrollProgress() {
    const total = root.scrollHeight-innerHeight;
    progress.style.transform = `scaleX(${total > 0 ? Math.min(1,scrollY/total) : 0})`;
  }
  addEventListener('scroll',scrollProgress,{passive:true});
  addEventListener('resize',scrollProgress,{passive:true});
  scrollProgress();
  if ('IntersectionObserver' in window && !reduce.matches) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    }, {threshold:.06});
    document.querySelectorAll('.section-head,.concert,.notes,.bio,.poster-feature').forEach(el => {
      el.classList.add('reveal');
      observer.observe(el);
    });
  }
  reduce.addEventListener('change', () => {
    if (reduce.matches) {
      document.querySelectorAll('.reveal').forEach(el => el.classList.add('in-view'));
      glow.classList.remove('active');
      if (field) field.style.translate = '0px 0px';
    }
  });
})();
