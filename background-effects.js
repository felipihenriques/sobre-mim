/* Lightweight constellation field for the portfolio hero. */
(() => {
  'use strict';

  const canvas = document.querySelector('#hero-constellations');
  const visual = canvas?.closest('.hero-visual');
  const context = canvas?.getContext('2d', { alpha: true });
  if (!canvas || !visual || !context) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const dots = [];
  let width = 0;
  let height = 0;
  let frame = 0;
  let visible = true;
  let pointerX = 0;
  let pointerY = 0;
  const started = performance.now();

  const clusters = [
    { x: .16, y: .29, points: [[0,.12],[.2,.06],[.36,-.2],[.48,-.44],[.6,-.2],[.8,.06],[1,.12],[.56,.35],[.34,.35],[.2,.12],[.8,.12],[.56,.65],[.34,.65]], edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[2,7],[4,7],[7,8],[8,1],[0,8],[8,9],[9,10],[10,5],[8,11],[11,12],[12,8]] },
    { x: .69, y: .16, points: [[0,0],[.18,.15],[.34,.3],[.18,.45],[0,.6],[.66,0],[.48,.15],[.32,.3],[.48,.45],[.66,.6],[.5,-.15],[.5,.75]], edges: [[0,1],[1,2],[2,3],[3,4],[5,6],[6,7],[7,8],[8,9],[10,2],[11,7]] },
    { x: .48, y: .51, points: [[0,0],[.15,-.14],[.34,-.18],[.52,-.1],[.65,.03],[.64,.23],[.51,.36],[.3,.4],[.1,.3],[-.04,.18],[.17,.04],[.35,.03],[.5,.13],[.32,.2],[.15,.24],[.49,.3]], edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,0],[0,10],[10,11],[11,12],[12,5],[10,13],[13,14],[14,8],[13,15],[15,6],[11,13]] },
    { x: .84, y: .51, points: [[0,0],[.2,0],[.42,.04],[.62,.04],[.82,.04],[.06,.2],[-.08,.42],[.28,.42],[.48,.22],[.36,.44],[.58,.44],[.76,.22],[.68,.44]], edges: [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[5,7],[7,6],[8,9],[9,10],[10,11],[11,12],[12,10],[9,12]] },
    { x: .2, y: .81, points: [[-.18,-.05],[.45,-.35],[.18,.05],[.03,.46],[.08,.11],[.45,-.35],[.12,.17],[.03,.46]], edges: [[0,1],[1,2],[2,3],[3,0],[0,4],[4,2],[4,5],[4,6],[6,7]] },
    { x: .72, y: .81, points: [[0,-.36],[.14,-.25],[.32,-.22],[.4,-.04],[.35,.13],[.22,.26],[.02,.32],[-.18,.25],[-.32,.1],[-.36,-.1],[-.22,-.26],[-.06,-.34],[.02,-.13],[.16,-.09],[.2,.08],[.04,.18],[-.12,.09],[-.13,-.08]], edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,0],[12,13],[13,14],[14,15],[15,16],[16,17],[17,12],[0,12],[3,13],[6,15],[9,17]] }
  ];

  function resize() {
    const bounds = visual.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    const scale = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    context.setTransform(scale, 0, 0, scale, 0, 0);
    dots.length = 0;
    const count = Math.min(62, Math.round(width * height / 4700));
    for (let i = 0; i < count; i++) {
      dots.push({ x: Math.random(), y: Math.random(), phase: Math.random() * Math.PI * 2, speed: .15 + Math.random() * .3 });
    }
    render(performance.now());
  }

  function drawCluster(cluster, time) {
    const drift = Math.sin(time * .00042 + cluster.x * 9) * 5;
    const ox = width * cluster.x + pointerX * 8;
    const oy = height * cluster.y + pointerY * 6 + drift;
    const sx = Math.min(width, height) * .42;
    const pts = cluster.points.map(([x, y], i) => ({
      x: ox + x * sx,
      y: oy + y * sx,
      phase: i * .7 + cluster.x * 8
    }));
    const pulse = .6 + (Math.sin(time * .001 + cluster.y * 8) + 1) * .2;
    context.lineWidth = 0.75;
    context.strokeStyle = `rgba(194, 207, 230, ${.12 * pulse})`;
    context.beginPath();
    for (const [a, b] of cluster.edges) {
      if (!pts[a] || !pts[b]) continue;
      context.moveTo(pts[a].x, pts[a].y);
      context.lineTo(pts[b].x, pts[b].y);
    }
    context.stroke();
    for (const point of pts) {
      const glow = .28 + (Math.sin(time * .002 + point.phase) + 1) * .25;
      context.beginPath();
      context.fillStyle = `rgba(225, 233, 248, ${glow * pulse})`;
      context.arc(point.x, point.y, 1.1 + glow, 0, Math.PI * 2);
      context.fill();
    }
  }

  function render(time) {
    frame = 0;
    context.clearRect(0, 0, width, height);
    const elapsed = (time - started) * .000018;
    const positions = dots.map(dot => ({
      x: ((dot.x + elapsed * dot.speed) % 1) * width,
      y: dot.y * height + Math.sin(time * .0004 + dot.phase) * 3,
      alpha: .12 + (Math.sin(time * .001 + dot.phase) + 1) * .12
    }));
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const dx = positions[i].x - positions[j].x;
        const dy = positions[i].y - positions[j].y;
        const distance = Math.hypot(dx, dy);
        if (distance > 82) continue;
        context.strokeStyle = `rgba(161, 177, 203, ${(1 - distance / 82) * .11})`;
        context.lineWidth = .55;
        context.beginPath();
        context.moveTo(positions[i].x, positions[i].y);
        context.lineTo(positions[j].x, positions[j].y);
        context.stroke();
      }
      context.beginPath();
      context.fillStyle = `rgba(225, 232, 244, ${positions[i].alpha})`;
      context.arc(positions[i].x, positions[i].y, 1, 0, Math.PI * 2);
      context.fill();
    }
    clusters.forEach(cluster => drawCluster(cluster, time));
    if (!reducedMotion.matches && visible && !document.hidden && !document.body.classList.contains('reduced-motion')) {
      frame = requestAnimationFrame(render);
    }
  }

  function refresh() {
    if (!frame && visible && !document.hidden && !reducedMotion.matches && !document.body.classList.contains('reduced-motion')) {
      frame = requestAnimationFrame(render);
    } else if (!visible || document.hidden || reducedMotion.matches || document.body.classList.contains('reduced-motion')) {
      cancelAnimationFrame(frame);
      frame = 0;
      render(performance.now());
    }
  }

  visual.addEventListener('pointermove', event => {
    const bounds = visual.getBoundingClientRect();
    pointerX = (event.clientX - bounds.left) / bounds.width - .5;
    pointerY = (event.clientY - bounds.top) / bounds.height - .5;
  }, { passive: true });
  visual.addEventListener('pointerleave', () => { pointerX = 0; pointerY = 0; }, { passive: true });
  document.addEventListener('visibilitychange', refresh);
  reducedMotion.addEventListener?.('change', refresh);
  new MutationObserver(refresh).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(visual);
  else window.addEventListener('resize', resize, { passive: true });
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => {
    visible = entries.some(entry => entry.isIntersecting);
    refresh();
  }).observe(visual);
  resize();
  refresh();
})();
