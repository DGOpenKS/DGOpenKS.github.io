/* Place moving labels beside the object, using the geometry currently on screen. */
window.HPlotLabels = (() => {
  const samples = new WeakMap();
  const layouts = new WeakMap();
  const observer = new ResizeObserver(records => {
    for (const {target, contentRect} of records) {
      const layout = layouts.get(target);
      if (layout && contentRect.width && Math.abs(contentRect.width - layout.width) > 0.25) {
        place(target, layout.entries);
      }
    }
  });
  const attributes = {
    path: ['d'], circle: ['cx', 'cy', 'r'], ellipse: ['cx', 'cy', 'rx', 'ry'],
    line: ['x1', 'y1', 'x2', 'y2'], rect: ['x', 'y', 'width', 'height', 'rx', 'ry'],
    polygon: ['points'], polyline: ['points']
  };

  function curvePoints(shape) {
    const key = attributes[shape.localName].map(a => shape.getAttribute(a)).join('|');
    const previous = samples.get(shape);
    if (previous && previous.key === key) return previous.points;
    const length = shape.getTotalLength();
    const count = Math.max(1, Math.ceil(length / 2));
    const points = [];
    for (let i = 0; i <= count; ++i) points.push(shape.getPointAtLength(i * length / count));
    samples.set(shape, {key, points});
    return points;
  }

  function visible(el) {
    return !el.closest('defs, [hidden]') && el.getClientRects().length &&
      getComputedStyle(el).visibility === 'visible' && getComputedStyle(el).display !== 'none';
  }

  function shapesIn(svg) {
    const obstacles = [];
    for (const shape of svg.querySelectorAll(Object.keys(attributes).join(','))) {
      if (shape.matches('.h-grid-lines') || !visible(shape)) continue;
      const style = getComputedStyle(shape);
      const hasStroke = !['none', 'transparent', 'rgba(0, 0, 0, 0)'].includes(style.stroke);
      const dot = shape.localName === 'circle' && shape.r.baseVal.value <= 8;
      if (!hasStroke && (!dot || ['none', 'transparent', 'rgba(0, 0, 0, 0)'].includes(style.fill))) continue;
      const rect = shape.getBoundingClientRect();
      const m = shape.getScreenCTM();
      const scale = Math.hypot(m.a, m.b);
      const pen = hasStroke ? parseFloat(style.strokeWidth) : 0;
      const pad = 1.8 + (style.vectorEffect === 'non-scaling-stroke' ? pen : pen * scale) / 2;
      const points = dot ? null : curvePoints(shape).map(p => ({
        x: m.a * p.x + m.c * p.y + m.e,
        y: m.b * p.x + m.d * p.y + m.f
      }));
      obstacles.push({rect, pad, points});
    }
    return obstacles;
  }

  function crosses(a, b, pad) {
    return a.left <= b.right + pad && a.right >= b.left - pad &&
      a.top <= b.bottom + pad && a.bottom >= b.top - pad;
  }

  function penalty(rect, bounds, text, geometry) {
    let score = (Math.max(0, bounds.left + 1 - rect.left) + Math.max(0, rect.right - bounds.right + 1) +
      Math.max(0, bounds.top + 1 - rect.top) + Math.max(0, rect.bottom - bounds.bottom + 1)) * 100;
    for (const other of text) if (crosses(rect, other, 1.5)) score += 100;
    for (const {rect: area, points, pad} of geometry) {
      if (!crosses(rect, area, pad)) continue;
      if (!points) {
        const cx = (area.left + area.right) / 2, cy = (area.top + area.bottom) / 2;
        const dx = Math.max(rect.left - cx, cx - rect.right, 0) / (area.width / 2 + pad);
        const dy = Math.max(rect.top - cy, cy - rect.bottom, 0) / (area.height / 2 + pad);
        if (dx * dx + dy * dy <= 1) score += 70;
        continue;
      }
      for (const {x, y} of points) {
        if (x >= rect.left - pad && x <= rect.right + pad &&
            y >= rect.top - pad && y <= rect.bottom + pad) score += 1;
      }
    }
    return score;
  }

  // Candidates are absolute text baselines [x, y, textAnchor] in the label's own group.
  function place(svg, entries) {
    if (!svg) return;
    const bounds = svg.getBoundingClientRect();
    if (!bounds.width) return;
    if (!layouts.has(svg)) observer.observe(svg);
    layouts.set(svg, {entries, width: bounds.width});
    const moving = new Set(entries.map(item => item.label));
    const others = [...svg.querySelectorAll('text, foreignObject')].filter(t => !moving.has(t) && visible(t))
      .map(t => t.getBoundingClientRect());
    const geometry = shapesIn(svg);
    for (const {label, candidates} of entries) {
      if (!visible(label) || !candidates.length) continue;
      const m = label.getScreenCTM();
      const base = label.getBoundingClientRect();
      const oldX = label.x.baseVal.getItem(0).value;
      const oldY = label.y.baseVal.getItem(0).value;
      const oldAnchor = getComputedStyle(label).textAnchor;
      const width = label.getComputedTextLength();
      const offset = a => a === 'end' ? width : a === 'middle' ? width / 2 : 0;
      let best;
      for (const [x, y, anchor = oldAnchor] of candidates) {
        const dx = x - oldX + offset(oldAnchor) - offset(anchor);
        const dy = y - oldY;
        const sx = m.a * dx + m.c * dy, sy = m.b * dx + m.d * dy;
        const rect = {left: base.left + sx, right: base.right + sx, top: base.top + sy, bottom: base.bottom + sy};
        const score = penalty(rect, bounds, others, geometry);
        if (!best || score < best.score) best = {x, y, anchor, rect, score};
        if (!score) break;
      }
      label.setAttribute('x', best.x);
      label.setAttribute('y', best.y);
      label.setAttribute('text-anchor', best.anchor);
      others.push(best.rect);
    }
  }

  // gap and rise are in local SVG units. Positive y points down from the point.
  function around(x, y, gap = 7, rise = 14) {
    const positions = [];
    for (const space of [0, 5]) {
      const g = gap + space, r = rise + space;
      positions.push(
        [x + g, y - g, 'start'], [x + g, y + r, 'start'],
        [x - g, y - g, 'end'], [x - g, y + r, 'end'],
        [x + g + 1, y + rise / 3, 'start'], [x - g - 1, y + rise / 3, 'end'],
        [x, y - g - 1, 'middle'], [x, y + r + g / 2, 'middle']
      );
    }
    return positions;
  }

  return {place, around};
})();
