const figure = document.querySelector('[data-two-point]');

if (figure) {
  const diagram = figure.querySelector('svg');
  const controls = figure.querySelector('.h-controls');
  const slider = controls.querySelector('input');
  const u = figure.querySelector('[data-u]');
  const v = figure.querySelector('[data-v]');
  const dot = figure.querySelector('[data-p]');
  const label = figure.querySelector('[data-p-label]');
  const legs = figure.querySelector('[data-leg]');
  const uLabel = figure.querySelector('[data-u-label]');
  const vLabel = figure.querySelector('[data-v-label]');
  const horizontal = figure.querySelector('[data-horizontal]');
  const vertical = figure.querySelector('[data-vertical]');
  const factor = figure.querySelector('[data-factor]');

  function describeChange(value) {
    if (!value) return '不变';
    return (value > 0 ? '增加 ' : '减少 ') + Math.abs(value);
  }

  function movePoint() {
    const t = Number(slider.value) / 4;
    // U(4, 0) 和 V(0, −2) 在图上的位置。
    const ux = u.cx.baseVal.value, uy = u.cy.baseVal.value;
    const vx = v.cx.baseVal.value, vy = v.cy.baseVal.value;
    const x = ux + t * (vx - ux);
    const y = uy + t * (vy - uy);
    dot.setAttribute('cx', x);
    dot.setAttribute('cy', y);
    legs.setAttribute('d', `M${ux} ${uy} H${x} V${y}`);
    const endpoint = t === 0 || t === 1;
    dot.style.display = endpoint ? 'none' : '';
    label.style.display = endpoint ? 'none' : '';
    uLabel.textContent = t === 0 ? 'P = U(4, 0)' : 'U(4, 0)';
    vLabel.textContent = t === 1 ? 'P = V(0, −2)' : 'V(0, −2)';
    if (!endpoint) {
      HPlotLabels.place(diagram, [{label, candidates: [
        [x - 10, y - 9, 'end'], [x + 9, y + 23, 'start'],
        ...HPlotLabels.around(x, y, 12, 21), ...HPlotLabels.around(x, y, 16, 25)
      ]}]);
    }
    horizontal.textContent = describeChange(-4 * t);
    vertical.textContent = describeChange(-2 * t);
    const signedNumber = String(t).replace('-', '−');
    factor.textContent = signedNumber;
    slider.setAttribute('aria-valuetext', signedNumber + ' 倍');
  }

  movePoint();
  slider.addEventListener('input', movePoint);
  controls.hidden = false;
}
