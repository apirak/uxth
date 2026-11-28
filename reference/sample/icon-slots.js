(() => {
  const ids = ['size', 'count', 'gap', 'rotation', 'clearance-top', 'clearance-bottom', 'clearance-left', 'clearance-right', 'text-clearance', 'background-depth', 'origin-x', 'origin-y', 'duration', 'ease-in', 'ease-out'];
  const field = document.querySelector('#icon-field');
  const icons = [...document.querySelectorAll('.hero-decor svg')].map(svg => svg.cloneNode(true));
  for (const icon of window.extraMaterialIcons) {
    const svg = new DOMParser().parseFromString(icon.svg, 'image/svg+xml').documentElement;
    icons.push(svg);
  }
  const colors = ['#7652dc', '#48a4d8', '#32c89b', '#ca298a', '#db7413', '#2f71bd', '#69bd30', '#d63c42'];
  const outputs = document.querySelector('#settings');
  let seed = 2138333723;
  const value = key => Number(document.getElementById(key).value);
  const randomSeed = () => { seed = Math.floor(Math.random() * 4294967296); };
  function render() {
    const options = Object.fromEntries(ids.map(key => [key, value(key)]));
    const mobile = window.matchMedia('(max-width: 700px)').matches;
    if (mobile) options.size = 48;
    ids.forEach(key => { const unit = key === 'rotation' ? '°' : key === 'count' ? '' : key === 'duration' ? ' s' : ['origin-x', 'origin-y', 'ease-in', 'ease-out'].includes(key) ? '%' : ' px'; document.getElementById(`${key}-value`).textContent = key === 'duration' ? `${Math.round(options[key] * 1000)} ms` : `${options[key]}${unit}`; });
    let state = seed >>> 0;
    const random = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
    field.replaceChildren();
    const pageWidth = document.documentElement.clientWidth;
    const pageHeight = Math.min(document.body.scrollHeight, options['background-depth']);
    field.style.height = `${pageHeight}px`;
    const headNodes = document.querySelectorAll('.hero-copy h1, .hero-copy h2');
    const blocked = [...headNodes].map(node => {
      const box = node.getBoundingClientRect();
      return {left: box.left - options['clearance-left'], right: box.right + options['clearance-right'], top: box.top + window.scrollY - options['clearance-top'], bottom: box.bottom + window.scrollY + options['clearance-bottom']};
    });
    // Protect visible text and button areas across the page, using each line's bounds.
    const textNodes = document.querySelectorAll('header a, .event-copy, .prototype-label, main h1, main h2, main h3, main p, main .eyebrow, main a, main .explore-item > span:not(.icon), footer strong, footer p');
    for (const node of textNodes) {
      if (node.matches('.hero-copy h1, .hero-copy h2')) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const rects = node.matches('a.button') ? [node.getBoundingClientRect()] : [...range.getClientRects()];
      for (const rect of rects) {
        if (!rect.width || !rect.height) continue;
        const pad = options['text-clearance'];
        blocked.push({left: rect.left - pad, right: rect.right + pad, top: rect.top + window.scrollY - pad, bottom: rect.bottom + window.scrollY + pad});
      }
    }
    const intersects = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    const placed = [];
    const fragment = document.createDocumentFragment();
    const animated = [];
    // Random candidates are distributed across the page, then rejected if they
    // are too close to another icon, including across the loop boundary.
    const pitch = Math.max(24, options.size + options.gap);
    const columns = Math.max(1, Math.floor(pageWidth / pitch));
    const margin = options.size * 1.2 * Math.SQRT2 / 2;
    const distance = pageHeight + margin * 2;
    const rows = Math.max(1, Math.floor(distance / pitch));
    const cells = Array.from({length: columns * rows}, (_, i) => i);
    let queue = [];
    const maxAttempts = Math.max(1000, options.count * 180);
    for (let attempt = 0; attempt < maxAttempts && placed.length < options.count; attempt++) {
      if (!queue.length) {
        queue = cells.slice();
        for (let i = queue.length - 1; i > 0; i--) {
          const j = Math.floor(random() * (i + 1));
          [queue[i], queue[j]] = [queue[j], queue[i]];
        }
      }
      const cell = queue.pop();
      const size = mobile ? options.size : options.size * (0.8 + random() * 0.4);
      const angle = (random() * 2 - 1) * options.rotation;
      const rad = angle * Math.PI / 180;
      const bounds = size * (Math.abs(Math.cos(rad)) + Math.abs(Math.sin(rad)));
      if (bounds > pageWidth || bounds > pageHeight) continue;
      const cx = Math.max(bounds / 2, Math.min(pageWidth - bounds / 2, (cell % columns + 0.15 + random() * 0.7) * pageWidth / columns));
      const cy = -margin + (Math.floor(cell / columns) + 0.15 + random() * 0.7) * distance / rows;
      const tooClose = placed.some(other => {
        const x = Math.abs(cx - other.cx);
        const dy = Math.abs(cy - other.cy);
        const y = Math.min(dy, distance - dy);
        const separation = Math.max(0, (bounds + other.bounds) / 2 + options.gap);
        return x < separation && y < separation;
      });
      if (tooClose) continue;
      placed.push({cx, cy, bounds});
      const el = icons[Math.floor(random() * icons.length)].cloneNode(true);
      el.setAttribute('viewBox', '0 0 24 24');
      el.setAttribute('class', 'background-icon');
      el.style.cssText = `width:${size}px;height:${size}px;left:${cx - size / 2}px;top:${cy - size / 2}px;color:${colors[Math.floor(random() * colors.length)]};transform:rotate(${angle}deg)`;
      animated.push({el, cx, cy, bounds, angle});
      fragment.appendChild(el);
    }
    field.appendChild(fragment);
    // Reserve the full layout first; the icons then converge on their moving slots.
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && animated.length) {
      const image = document.querySelector('.hero img').getBoundingClientRect();
      const originX = image.left + image.width * options['origin-x'] / 100;
      const originY = image.top + window.scrollY + image.height * options['origin-y'] / 100;
      const emergence = options.duration * 1000;
      const speed = 22;
      const duration = distance / speed * 1000;
      const epoch = performance.now();
      const y1 = (1 - options['ease-in'] / 100) / 3;
      const y2 = 2 / 3 + options['ease-out'] / 300;
      const easing = `cubic-bezier(0.333333, ${y1}, 0.666667, ${y2})`;
      const texts = [...document.querySelectorAll('.hero-copy h1, .hero-copy h2, .hero-copy p, .hero-copy .eyebrow, .nav a')].flatMap(node => {
        const range = document.createRange(); range.selectNodeContents(node);
        const rects = node.matches('.nav a') ? [node.getBoundingClientRect()] : [...range.getClientRects()];
        return rects.filter(rect => rect.width && rect.height).map(rect => ({left: rect.left, right: rect.right, top: rect.top + window.scrollY, bottom: rect.bottom + window.scrollY}));
      });
      const positionAt = (cy, ms) => -margin + (((cy + margin - speed * ms / 1000) % distance + distance) % distance);
      const opacityAt = (x, y, bounds) => {
        let alpha = 1;
        for (const rect of texts) {
          const dx = Math.max(0, rect.left - (x + bounds / 2), (x - bounds / 2) - rect.right);
          const dy = Math.max(0, rect.top - (y + bounds / 2), (y - bounds / 2) - rect.bottom);
          alpha = Math.min(alpha, Math.hypot(dx, dy) / 80);
        }
        return Math.max(0, Math.min(1, alpha));
      };
      animated.forEach(({el, cx, cy, bounds, angle}, index) => {
        const stagger = 900 * index / animated.length;
        const targetY = positionAt(cy, stagger + emergence);
        const transform = (x, y) => `translate(${x - cx}px, ${y - cy}px) rotate(${angle}deg)`;
        const entry = el.animate([
          {transform: transform(originX, originY), opacity: 0},
          {transform: transform(cx, targetY), opacity: opacityAt(cx, targetY, bounds)}
        ], {duration: emergence, delay: stagger, fill: 'both', easing});
        entry.onfinish = () => {
          if (!el.isConnected) return;
          const elapsed = performance.now() - epoch;
          const phase = ((pageHeight + margin - cy + speed * elapsed / 1000) % distance + distance) % distance;
          const join = Math.min(0.9, emergence / duration);
          const joinY = pageHeight + margin - distance * join;
          const movement = el.animate([
            {offset: 0, transform: transform(originX, originY), easing},
            {offset: join, transform: transform(cx, joinY)},
            {offset: 1, transform: transform(cx, -margin)}
          ], {duration, iterations: Infinity, easing: 'linear'});
          const samples = [];
          for (let i = 0; i <= 200; i++) {
            const t = i / 200;
            const u = Math.min(1, t / join);
            const eased = 3 * (1-u) * (1-u) * u * y1 + 3 * (1-u) * u * u * y2 + u * u * u;
            const x = t < join ? originX + (cx - originX) * eased : cx;
            const y = t < join ? originY + (joinY - originY) * eased : pageHeight + margin - distance * t;
            samples.push(Math.min(t / Math.max(0.001, join * 0.25), opacityAt(x, y, bounds)));
          }
          const frames = samples.flatMap((opacity, i) => {
            if (i > 0 && i < 200 && Math.abs(samples[i - 1] - 2 * opacity + samples[i + 1]) < 0.0001) return [];
            return [{offset: i / 200, opacity}];
          });
          const visibility = el.animate(frames, {duration, iterations: Infinity, easing: 'linear'});
          movement.currentTime = duration * phase / distance;
          visibility.currentTime = movement.currentTime;
          entry.cancel();
        };
      });
    }

    document.querySelector('#placement-status').textContent = `วางได้ ${placed.length} จาก ${options.count} ไอคอน${placed.length < options.count ? ' — ลดขนาดหรือระยะห่างเพื่อเพิ่มจำนวน' : ''}`;
    outputs.value = JSON.stringify({...options, seed, viewportWidth: pageWidth, placed: placed.length}, null, 2);
  }
  ids.forEach(id => document.getElementById(id).addEventListener('input', () => { randomSeed(); render(); }));
  document.querySelector('#shuffle').addEventListener('click', () => { randomSeed(); render(); });
  document.querySelector('#copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(outputs.value); document.querySelector('#copy-status').textContent = 'คัดลอกแล้ว'; }
    catch { outputs.focus(); outputs.select(); document.querySelector('#copy-status').textContent = 'เลือกค่าแล้ว กดคัดลอกได้เลย'; }
  });
  let resizeTimer;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(render, 150); });
  window.addEventListener('load', render);
  document.fonts?.ready.then(render);
  render();
})();
