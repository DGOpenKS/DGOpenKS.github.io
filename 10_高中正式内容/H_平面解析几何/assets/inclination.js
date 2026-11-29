const figure = document.getElementById('angle-figure');

if (figure) {
  const control = figure.querySelector('#h-inclination');
  const controls = figure.querySelector('[data-angle-controls]');
  const output = figure.querySelector('[data-angle-value]');
  const line = figure.querySelector('[data-angle-line]');
  const sector = figure.querySelector('[data-angle-sector]');
  const arc = figure.querySelector('[data-angle-arc]');
  const symbol = figure.querySelector('[data-angle-symbol]');
  const origin = figure.querySelector('[data-angle-origin]');
  const caption = figure.querySelector('[data-angle-caption]');
  const description = figure.querySelector('#angle-desc');

  // SVG coordinates point downward. The angle is measured counterclockwise in the plane.
  function pointAt(radius, radians) {
    return [200 + radius * Math.cos(radians), 132 - radius * Math.sin(radians)];
  }

  function setAngle() {
    const degrees = control.valueAsNumber;
    const radians = degrees * Math.PI / 180;
    // Trim the line to the plotting rectangle, leaving the axis labels in the margins.
    const sideLimit = 178 / Math.abs(Math.cos(radians));
    const sine = Math.sin(radians);
    const start = pointAt(-Math.min(sideLimit, 98 / sine), radians);
    const end = pointAt(Math.min(sideLimit, 112 / sine), radians);
    line.setAttribute('d', 'M' + start.join(' ') + 'L' + end.join(' '));

    const arcEnd = pointAt(48, radians).join(' ');
    const arcPath = 'M248 132A48 48 0 0 0 ' + arcEnd;
    arc.setAttribute('d', degrees === 0 ? '' : arcPath);
    sector.setAttribute('d', degrees === 0 ? '' : 'M200 132L248 132A48 48 0 0 0 ' + arcEnd + 'Z');

    const [labelX, labelY] = pointAt(35, radians / 2);
    symbol.setAttribute('x', Math.max(labelX, 212));
    // A narrow sector leaves less space below the sloping side.
    symbol.setAttribute('y', labelY + (degrees < 42 ? 7 : 5));
    symbol.setAttribute('visibility', degrees < 35 ? 'hidden' : 'visible');
    origin.setAttribute('x', degrees > 90 ? 178 : 209);

    let direction;
    if (degrees === 0) {
      direction = '直线水平';
    } else if (degrees < 90) {
      direction = '直线向右上方倾斜';
    } else if (degrees === 90) {
      direction = '直线竖直';
    } else {
      direction = '直线向右下方倾斜';
    }
    output.value = degrees + '°';
    control.setAttribute('aria-valuetext', degrees + ' 度，' + direction);
    caption.textContent = '从原点沿横轴正方向逆时针转过 ' + degrees + '°，' + direction + '。';
    description.textContent = caption.textContent;
  }

  control.addEventListener('input', setAngle);
  figure.querySelector('[data-angle-reset]').addEventListener('click', () => {
    control.value = control.defaultValue;
    setAngle();
  });
  setAngle();
  controls.hidden = false;
}
