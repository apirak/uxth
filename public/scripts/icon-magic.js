(() => {
  const ids = ['size', 'count', 'gap', 'rotation', 'background-depth', 'origin-x', 'origin-y', 'duration', 'ease-in', 'ease-out', 'confetti-size'];
  const field = document.querySelector('#icon-field');
  const particleField = document.querySelector('#magic-particles');
  const icons = [...document.querySelectorAll('.hero-decor svg')].map(svg => svg.cloneNode(true));
  for (const icon of window.extraMaterialIcons) {
    const svg = new DOMParser().parseFromString(icon.svg, 'image/svg+xml').documentElement;
    icons.push(svg);
  }
  const colors = ['#7652dc', '#48a4d8', '#32c89b', '#ca298a', '#db7413', '#2f71bd', '#69bd30', '#d63c42'];
  const outputs = document.querySelector('#settings');
  let seed = 2138333723;
  let animationFrame = null;
  let stopAnimation = () => {};
  const value = key => Number(document.getElementById(key).value);
  const randomSeed = () => { seed = Math.floor(Math.random() * 4294967296); };
  function render() {
    const options = Object.fromEntries(ids.map(key => [key, value(key)]));
    const mobile = window.matchMedia('(max-width: 700px)').matches;
    if (mobile) options.size = 48;
    ids.forEach(key => { const unit = key === 'rotation' ? '°' : key === 'count' ? '' : key === 'duration' ? ' s' : ['origin-x', 'origin-y', 'ease-in', 'ease-out'].includes(key) ? '%' : ' px'; document.getElementById(`${key}-value`).textContent = key === 'duration' ? `${Math.round(options[key] * 1000)} ms` : `${options[key]}${unit}`; });
    let state = seed >>> 0;
    const random = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
    stopAnimation();
    field.replaceChildren();
    particleField.replaceChildren();
    const pageWidth = document.documentElement.clientWidth;
    const imageBox = document.querySelector('.hero img').getBoundingClientRect();
    const imageTop = imageBox.top + window.scrollY;
    const imageMiddle = imageTop + imageBox.height / 2;
    const imageBottom = imageTop + imageBox.height;
    const pageHeight = Math.min(document.body.scrollHeight, Math.max(options['background-depth'], imageBottom));
    field.style.height = `${pageHeight}px`;
    particleField.style.height = `${pageHeight}px`;
    const placed = [];
    const fragment = document.createDocumentFragment();
    const particleFragment = document.createDocumentFragment();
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
      const particles = Array.from({length: 7}, (_, index) => {
        const particle = icons[(placed.length * 3 + index * 7) % icons.length].cloneNode(true);
        particle.setAttribute('aria-hidden', 'true');
        particle.setAttribute('viewBox', '0 0 24 24');
        const color = colors[(placed.length + index * 2) % colors.length];
        particle.style.cssText = `position:absolute;left:0;top:0;width:${options['confetti-size']}px;height:${options['confetti-size']}px;color:${color};fill:currentColor;opacity:0;pointer-events:none`;
        particleFragment.appendChild(particle);
        // Fixed variations per piece keep each burst lively without allocating per frame.
        const hash = (placed.length * 37 + index * 73) % 101;
        return {el: particle, angleOffset: (index - 3) * 0.19 + (hash / 100 - 0.5) * 0.16,
          distance: 60 + hash * 0.9, duration: 500 + ((hash * 7) % 500),
          delay: (hash * 3) % 100, spin: (hash % 2 ? 1 : -1) * (100 + hash * 2)};
      });
      animated.push({el, cx, cy, bounds, angle, particles});
      fragment.appendChild(el);
    }
    field.appendChild(fragment);
    particleField.appendChild(particleFragment);
    // One moving layout: region controls visibility, not the slot positions.
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && animated.length) {
      const originX = imageBox.left + imageBox.width * options['origin-x'] / 100;
      const originY = imageTop + imageBox.height * options['origin-y'] / 100;
      // Sample the actual transparent PNG silhouette to locate where an icon exits.
      const heroImage = document.querySelector('.hero img');
      let alpha = null, alphaWidth = 256, alphaHeight = 0;
      try {
        const canvas = document.createElement('canvas');
        alphaHeight = Math.max(1, Math.round(alphaWidth * heroImage.naturalHeight / heroImage.naturalWidth));
        canvas.width = alphaWidth; canvas.height = alphaHeight;
        const context = canvas.getContext('2d', {willReadFrequently: true});
        context.drawImage(heroImage, 0, 0, alphaWidth, alphaHeight);
        alpha = context.getImageData(0, 0, alphaWidth, alphaHeight).data;
      } catch (_) { /* A local file can block canvas access; use its artwork bounds. */ }
      const insideArtwork = (x, y) => {
        const u = (x - imageBox.left) / imageBox.width;
        const v = (y - imageTop) / imageBox.height;
        if (u < 0 || u >= 1 || v < 0 || v >= 1) return false;
        if (!alpha) return u > 0.05 && u < 0.95 && v > 0.24 && v < 0.84;
        return alpha[(Math.floor(v * alphaHeight) * alphaWidth + Math.floor(u * alphaWidth)) * 4 + 3] > 40;
      };
      const emergenceDuration = options.duration * 1000;
      const speed = 22;
      const y1 = (1 - options['ease-in'] / 100) / 3;
      const y2 = 2 / 3 + options['ease-out'] / 300;
      const ease = t => 3 * (1-t) * (1-t) * t * y1 + 3 * (1-t) * t * t * y2 + t*t*t;
      const texts = [...document.querySelectorAll('.hero-copy h1, .hero-copy h2, .hero-copy p, .hero-copy .eyebrow, .nav a')].flatMap(node => {
        const range = document.createRange(); range.selectNodeContents(node);
        const rects = node.matches('.nav a') ? [node.getBoundingClientRect()] : [...range.getClientRects()];
        return rects.filter(rect => rect.width && rect.height).map(rect => ({left: rect.left, right: rect.right, top: rect.top + window.scrollY, bottom: rect.bottom + window.scrollY}));
      });
      const opacityAt = (x, y, bounds) => {
        let alpha = 1;
        for (const rect of texts) {
          const dx = Math.max(0, rect.left - (x + bounds / 2), (x - bounds / 2) - rect.right);
          const dy = Math.max(0, rect.top - (y + bounds / 2), (y - bounds / 2) - rect.bottom);
          alpha = Math.min(alpha, Math.hypot(dx, dy) / 80);
        }
        return Math.max(0, Math.min(1, alpha));
      };
      let start = performance.now();
      for (const item of animated) {
        item.wasBelow = item.cy >= imageMiddle;
        // On first load, icons in both visible zones emerge together.
        item.emergingSince = item.wasBelow ? null : start;
        item.insideArtwork = insideArtwork(originX, originY);
        item.burstAt = null;
        item.burstDone = false;
        item.initialEmergence = !item.wasBelow;
        // Per-icon variation so the opening burst feels loose, not lockstep.
        item.delay = item.initialEmergence ? random() * 450 : 0;
        item.pace = 0.75 + random() * 0.5;
        item.twist = (random() * 2 - 1) * 30;
        item.el.style.opacity = '0';
      }
      let lastDraw = 0, lively = true;
      const tick = now => {
        animationFrame = requestAnimationFrame(tick);
        // shortcut: idle drift is only 22px/s, so ~30fps looks the same; full rate only while icons emerge or burst.
        if (!lively && now - lastDraw < 32) return;
        lastDraw = now; lively = false;
        const travelled = speed * (now - start) / 1000;
        for (const item of animated) {
          const {el, cx, cy, bounds, angle, particles} = item;
          const y = -margin + (((cy + margin - travelled) % distance + distance) % distance);
          if (y >= imageMiddle) {
            if (!item.wasBelow) {
              el.style.opacity = '0';
              for (const particle of particles) particle.el.style.opacity = '0';
              item.burstAt = null;
            }
            item.wasBelow = true;
            item.emergingSince = null;
            continue;
          }
          if (item.wasBelow) {
            item.wasBelow = false;
            item.emergingSince = now;
            item.insideArtwork = insideArtwork(originX, originY);
            item.burstDone = false;
            item.initialEmergence = false;
            item.delay = 0;
          }
          let x = cx, displayY = y, alpha = 1, progress = null, spin = 0;
          if (item.emergingSince !== null) {
            progress = Math.max(0, Math.min(1, (now - item.emergingSince - item.delay) / (emergenceDuration * item.pace)));
            const amount = ease(progress);
            spin = item.twist * (1 - amount);
            x = originX + (cx - originX) * amount;
            displayY = originY + (y - originY) * amount;
            alpha = progress;
            const inside = insideArtwork(x, displayY);
            if (!item.initialEmergence && !item.burstDone && item.insideArtwork && !inside) {
              item.burstAt = now;
              item.burstX = x; item.burstY = displayY;
              item.burstDirection = Math.atan2(displayY - originY, x - originX);
              item.burstDone = true;
            }
            item.insideArtwork = inside;
            if (progress >= 1) item.emergingSince = null; else lively = true;
          }
          el.style.transform = `translate(${x - cx}px, ${displayY - cy}px) rotate(${angle + spin}deg)`;
          const textOpacity = opacityAt(x, displayY, bounds);
          el.style.opacity = String(Math.min(alpha, textOpacity));
          if (item.burstAt === null) continue;
          let burstActive = false;
          for (let i = 0; i < particles.length; i++) {
            const piece = particles[i], particle = piece.el;
            const age = (now - item.burstAt - piece.delay) / piece.duration;
            if (age < 0) { burstActive = true; continue; }
            if (age >= 1) {
              if (particle.style.opacity !== '0') particle.style.opacity = '0';
              continue;
            }
            burstActive = true;
            const theta = item.burstDirection + piece.angleOffset;
            const radius = piece.distance * (1 - (1 - age) * (1 - age));
            const px = item.burstX + Math.cos(theta) * radius;
            const py = item.burstY + Math.sin(theta) * radius;
            particle.style.transform = `translate(${px}px, ${py}px) rotate(${angle + age * piece.spin}deg)`;
            particle.style.opacity = String((1 - age) * opacityAt(px, py, 0));
          }
          if (!burstActive) item.burstAt = null; else lively = true;
        }
      };
      animationFrame = requestAnimationFrame(tick);
      let visible = true;
      let pausedAt = null;
      const syncAnimation = () => {
        const shouldRun = visible && !document.hidden;
        if (!shouldRun && animationFrame !== null) {
          cancelAnimationFrame(animationFrame);
          animationFrame = null;
          pausedAt = performance.now();
        } else if (shouldRun && animationFrame === null) {
          const pausedDuration = pausedAt === null ? 0 : performance.now() - pausedAt;
          start += pausedDuration;
          for (const item of animated) {
            if (item.emergingSince !== null) item.emergingSince += pausedDuration;
            if (item.burstAt !== null) item.burstAt += pausedDuration;
          }
          pausedAt = null;
          animationFrame = requestAnimationFrame(tick);
        }
      };
      const observer = new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        syncAnimation();
      });
      observer.observe(field);
      document.addEventListener('visibilitychange', syncAnimation);
      syncAnimation();
      stopAnimation = () => {
        if (animationFrame !== null) cancelAnimationFrame(animationFrame);
        animationFrame = null;
        observer.disconnect();
        document.removeEventListener('visibilitychange', syncAnimation);
      };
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
  let lastWidth = document.documentElement.clientWidth;
  // Mobile address bar show/hide fires resize with only a height change; skip those.
  window.addEventListener('resize', () => {
    const width = document.documentElement.clientWidth;
    if (width === lastWidth) return;
    lastWidth = width;
    clearTimeout(resizeTimer); resizeTimer = setTimeout(render, 150);
  });
  window.addEventListener('load', render);
  document.fonts?.ready.then(render);
  render();
})();
