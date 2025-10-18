(function(){
  const stage = document.getElementById('stage');
  const orb = document.getElementById('orb');
  const portals = Array.from(stage.querySelectorAll('.portal'));

  const pageMap = {
    about: 'pages/about.html',
    work: 'pages/work.html',
    blog: 'pages/blog.html',
    contact: 'pages/contact.html'
  };

  let isDragging = false;
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  let posX = 0;
  let posY = 0;
  let stageRect, orbRect;
  let activePortal = null;

  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }

  function layout(centerIfUnmoved = false) {
    stageRect = stage.getBoundingClientRect();
    orbRect = orb.getBoundingClientRect();
    const orbW = orb.offsetWidth;
    const orbH = orb.offsetHeight;

    if (centerIfUnmoved || (!posX && !posY)) {
      posX = (stage.clientWidth - orbW) / 2;
      posY = (stage.clientHeight - orbH) / 2;
    } else {
      posX = clamp(posX, 0, stage.clientWidth - orbW);
      posY = clamp(posY, 0, stage.clientHeight - orbH);
    }
    applyPosition();
    updateProximity();
  }

  function applyPosition() {
    orb.style.setProperty('--x', posX + 'px');
    orb.style.setProperty('--y', posY + 'px');
  }

  function distance(ax, ay, bx, by) {
    const dx = ax - bx; const dy = ay - by; return Math.hypot(dx, dy);
  }

  function getPortalCenter(el) {
    const r = el.getBoundingClientRect();
    const cx = r.left - stageRect.left + r.width / 2;
    const cy = r.top - stageRect.top + r.height / 2;
    return { cx, cy, r };
  }

  function updateProximity() {
    const orbCenterX = posX + orb.offsetWidth / 2;
    const orbCenterY = posY + orb.offsetHeight / 2;

    let nearest = null;
    let nearestDist = Infinity;

    for (const p of portals) {
      const { cx, cy, r } = getPortalCenter(p);
      const d = distance(orbCenterX, orbCenterY, cx, cy);
      const portalRadius = r.width / 2;
      const threshold = portalRadius + orb.offsetWidth * 0.28;
      const isNear = d <= threshold;
      p.setAttribute('data-active', String(isNear));
      if (isNear && d < nearestDist) { nearestDist = d; nearest = p; }
    }
    activePortal = nearest;
  }

  function navigateActive() {
    if (!activePortal) return;
    const page = activePortal.getAttribute('data-page');
    const href = pageMap[page];
    if (href) window.location.href = href;
  }

  function onPointerDown(e) {
    isDragging = true;
    orb.classList.add('is-dragging');
    orb.setPointerCapture(e.pointerId);
    stageRect = stage.getBoundingClientRect();
    const orbR = orb.getBoundingClientRect();
    dragOffsetX = e.clientX - orbR.left;
    dragOffsetY = e.clientY - orbR.top;
  }

  function onPointerMove(e) {
    if (!isDragging) return;
    const orbW = orb.offsetWidth;
    const orbH = orb.offsetHeight;
    const x = e.clientX - stageRect.left - dragOffsetX;
    const y = e.clientY - stageRect.top - dragOffsetY;
    posX = clamp(x, 0, stage.clientWidth - orbW);
    posY = clamp(y, 0, stage.clientHeight - orbH);
    applyPosition();
    updateProximity();
  }

  function onPointerUp() {
    if (!isDragging) return;
    isDragging = false;
    orb.classList.remove('is-dragging');
    navigateActive();
  }

  function onKeyDown(e) {
    const step = 28;
    const orbW = orb.offsetWidth;
    const orbH = orb.offsetHeight;
    const maxX = stage.clientWidth - orbW;
    const maxY = stage.clientHeight - orbH;

    switch (e.key) {
      case 'ArrowLeft': posX = clamp(posX - step, 0, maxX); e.preventDefault(); break;
      case 'ArrowRight': posX = clamp(posX + step, 0, maxX); e.preventDefault(); break;
      case 'ArrowUp': posY = clamp(posY - step, 0, maxY); e.preventDefault(); break;
      case 'ArrowDown': posY = clamp(posY + step, 0, maxY); e.preventDefault(); break;
      case 'Enter': case ' ': navigateActive(); e.preventDefault(); return;
      case '1': case 'Digit1': window.location.href = pageMap.about; return;
      case '2': case 'Digit2': window.location.href = pageMap.work; return;
      case '3': case 'Digit3': window.location.href = pageMap.blog; return;
      case '4': case 'Digit4': window.location.href = pageMap.contact; return;
      default: return;
    }
    applyPosition();
    updateProximity();
  }

  // Wire events
  orb.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  orb.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', () => layout(false));

  // Initial center
  window.addEventListener('DOMContentLoaded', () => {
    layout(true);
    orb.focus({ preventScroll: true });
  });
})();
