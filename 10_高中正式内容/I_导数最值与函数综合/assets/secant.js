(() => {
  const intervals = [0.8, 0.4, 0.2, 0.1, 0.04, 0.02];
  const height = t => 10 + 5 * t - 5 * t * t;
  const baseHeight = height(1);
  // Both figures map seconds to 165 SVG units and metres to 13 SVG units.
  const x = t => 48 + 165 * t;
  const y = h => 223 - 13 * h;
  const rounded = n => Number(n.toFixed(2));
  const point = (xx, yy) => [rounded(xx), rounded(yy)].join(' ');
  const decimal = n => String(Number(n.toFixed(5)));
  const format = n => decimal(n).replace('-', '−');

  function state(dt) {
    const t = 1 + dt;
    const h = height(t);
    const dh = h - baseHeight;
    return {t, h, dt, dh, slope: dh / dt};
  }

  function label(xx, yy, content, cssClass, anchor = 'middle') {
    return '<text x="' + rounded(xx) + '" y="' + rounded(yy) + '" text-anchor="' + anchor +
      '" class="' + cssClass + '">' + content + '</text>';
  }

  // Short arrows keep their true endpoints even when the two times almost coincide.
  function arrow(xx, yy, xx2, yy2, cssClass) {
    const dx = xx2 - xx, dy = yy2 - yy;
    const length = Math.hypot(dx, dy);
    if (length < 0.01) return '';
    const ux = dx / length, uy = dy / length;
    const head = Math.min(7.5, length * 0.45);
    const tipX = xx + dx * .76, tipY = yy + dy * .76;
    const bx = tipX - ux * head, by = tipY - uy * head;
    const tip = 'M' + point(bx - uy * head * .4, by + ux * head * .4) +
      'L' + point(tipX, tipY) + 'L' + point(bx + uy * head * .4, by - ux * head * .4);
    return '<g class="' + cssClass + '"><path class="increment-shaft" d="M' +
      point(xx, yy) + 'L' + point(xx2, yy2) + '"/><path class="increment-tip" d="' + tip + 'Z"/></g>';
  }

  function markers(ax, ay, bx, by, radius = 4) {
    return '<circle class="secant-fixed" cx="' + rounded(ax) + '" cy="' + rounded(ay) + '" r="' + radius + '"/>' +
      '<path class="secant-moving" d="M' + point(bx, by - radius - 1) + 'l' +
      (radius + 1) + ' ' + (radius + 1) + 'l-' + (radius + 1) + ' ' + (radius + 1) +
      'l-' + (radius + 1) + ' -' + (radius + 1) + 'Z"/>';
  }

  // Enlarge the actual displacement by one common factor on both screen axes.
  function inset(s) {
    const right = s.dt > 0;
    const dx = right ? 50 : -50;
    const dy = -13 * s.dh * 50 / (165 * Math.abs(s.dt));
    const ax = right ? 89 : 139, ay = right ? 177 : 198;
    const bx = ax + dx, by = ay + dy;
    return '<g class="secant-detail"><rect x="59" y="143" width="125" height="73" rx="5"/>' +
      label(69, 160, '局部放大', 'secant-inset-title', 'start') +
      '<path class="secant-line" d="M' + point(ax, ay) + 'L' + point(bx, by) + '"/>' +
      arrow(ax, ay, bx, ay, 'secant-time') + arrow(bx, ay, bx, by, 'secant-height') +
      label((ax + bx) / 2, ay + (right ? -4 : 14), 'Δt', 'secant-time-text') +
      label(bx + (right ? 16 : -15), (ay + by) / 2 + 5, 'Δh', 'secant-height-text') +
      markers(ax, ay, bx, by, 2.6) +
      label(ax + (right ? -12 : 11), ay + 2, 'A', 'secant-point-text') +
      label(bx + (right ? -1 : 11), by + (right ? 14 : 0), 'B', 'secant-point-text secant-b-text') + '</g>';
  }

  function geometry(s) {
    const ax = x(1), ay = y(baseHeight), bx = x(s.t), by = y(s.h);
    const right = s.dt > 0;
    const zoom = Math.abs(s.dt) <= .2;
    // The complete secant is clipped at the same coordinate frame as the curve.
    const lineEnd = t => point(x(t), y(baseHeight + s.slope * (t - 1)));
    let paths = '<g clip-path="url(#approach-frame)"><path class="secant-line" d="M' +
      lineEnd(0) + 'L' + lineEnd(2.08) + '"/></g>';
    paths += arrow(ax, ay, bx, ay, 'secant-time') + arrow(bx, ay, bx, by, 'secant-height');
    if (!zoom) {
      paths += label((ax + bx) / 2, ay + (right ? -7 : 19), 'Δt', 'secant-time-text');
      paths += label(bx + (right ? 15 : -15), (ay + by) / 2 + 4,
        'Δh', 'secant-height-text');
    }
    paths += markers(ax, ay, bx, by);
    const aLabelX = ax + (right ? -14 : 14);
    const aLabelY = ay + (right ? 18 : 21);
    const ordinaryRight = right && !zoom;
    const bLabelX = bx + (ordinaryRight || !right ? -13 : 13);
    // The vertical increment label sits to the right of the falling point.
    // Keep B on its lower side for ordinary intervals and above the point for close pairs.
    const bLabelY = by + (ordinaryRight ? 19 : -12);
    paths += label(aLabelX, aLabelY, 'A', 'secant-point-text') +
      label(bLabelX, bLabelY, 'B', 'secant-point-text secant-b-text');
    return paths + (zoom ? inset(s) : '');
  }

  function description(s) {
    return '固定点 A 的坐标为 (1, ' + format(baseHeight) + ')，点 B 的坐标为 (' + format(s.t) + ', ' +
      format(s.h) + ')。横向时间改变量为 ' + format(s.dt) + ' 秒，纵向高度改变量为 ' +
      format(s.dh) + ' 米，割线斜率为 ' + format(s.slope) + ' 米每秒。';
  }

  const figure = document.querySelector('[data-secants="approach"]');
  if (!figure) return;
  const control = figure.querySelector('[data-interval]');
  const sides = Array.from(figure.querySelectorAll('[data-side]'));
  const readout = figure.querySelector('[data-rate-readout]');
  const typesetValues = new Map();
  let visibleValue;
  let sign = 1;

  function draw() {
    const magnitude = intervals[Number(control.value)];
    const s = state(sign * magnitude);
    figure.querySelector('[data-geometry]').innerHTML = geometry(s);
    figure.querySelector('[data-description]').textContent = description(s);
    figure.querySelector('[data-point-b]').textContent = 'B(' + format(s.t) + ', ' + format(s.h) + ')';
    figure.querySelector('[data-dh]').textContent = format(s.dh);
    figure.querySelector('[data-dt]').textContent = format(s.dt);
    figure.querySelector('[data-k]').textContent = format(s.slope);
    figure.querySelector('[data-interval-output]').textContent = format(magnitude) + ' 秒';
    readout.setAttribute('aria-label', description(s));
    if (visibleValue) {
      const nextValue = typesetValues.get(s.dt);
      visibleValue.replaceWith(nextValue);
      visibleValue = nextValue;
    }
    control.setAttribute('aria-valuetext', format(magnitude) + ' 秒');
    for (const side of sides) side.setAttribute('aria-pressed', String(Number(side.dataset.side) === sign));
  }

  for (const side of sides) {
    side.addEventListener('click', () => { sign = Number(side.dataset.side); draw(); });
  }
  control.addEventListener('input', draw);
  figure.querySelector('[data-reset]').addEventListener('click', () => {
    sign = 1;
    control.value = control.defaultValue;
    draw();
  });
  // Keep the signed fractions readable while the same MathJax used in the text loads.
  window.MathJax?.startup?.promise?.then(() => {
    const math = window.MathJax;
    const typeset = tex => math.tex2chtml(tex, {display: false});
    const ratio = typeset(String.raw`\displaystyle k_{AB}=\frac{\Delta h}{\Delta t}`);
    for (const magnitude of intervals) {
      for (const dt of [-magnitude, magnitude]) {
        const {dh, slope} = state(dt);
        const tex = String.raw`\displaystyle {}=\frac{${decimal(dh)}\,\mathrm{m}}{${decimal(dt)}\,\mathrm{s}}=${decimal(slope)}\ \mathrm{m/s}`;
        typesetValues.set(dt, typeset(tex));
      }
    }
    // CHTML only emits styles for glyphs encountered during typesetting.
    // The interactive values introduce digits that may be absent from the article text.
    math.startup.document.clear().updateDocument();
    visibleValue = typesetValues.get(sign * intervals[Number(control.value)]);
    readout.append(ratio, visibleValue);
    readout.classList.add('is-typeset');
  }).catch(() => {
    // The native MathML readout remains linked to the two points.
  });
  draw();
  figure.querySelector('[data-secant-controls]').hidden = false;
})();
