const figure = document.querySelector('[data-circle-parameter]');

if (figure) {
  const controls = figure.querySelector('.h-controls');
  const slider = controls.querySelector('input');
  const value = controls.querySelector('output');
  const description = figure.querySelector('[data-description]');
  const circle = figure.querySelector('[data-radius-circle]');
  const radiusLine = figure.querySelector('[data-radius-line]');
  const center = figure.querySelector('[data-center-mark]');
  const centerX = circle.cx.baseVal.value;
  const centerY = circle.cy.baseVal.value;
  const unit = 35;
  const svg = figure.querySelector('svg');
  const {around, place} = window.HPlotLabels;
  const readout = (name, pointX, pointY, preferred) => ({
    label: svg.querySelector('[data-label="' + name + '"]'),
    candidates: [preferred, ...around(pointX, pointY, 8, 19), ...around(pointX, pointY, 14, 25), ...around(pointX, pointY, 22, 32)]
  });
  const labels = [
    readout('origin', centerX - unit, centerY - 2 * unit, [134, 76, 'end']),
    readout('one', centerX, centerY - 2 * unit, [177, 76, 'middle']),
    readout('minus-two', centerX - unit, centerY, [134, 159, 'end']),
    {label: center.querySelector('text'), candidates: [[186, 174, 'start'], ...around(centerX, centerY, 8, 19), ...around(centerX, centerY, 13, 25), ...around(centerX, centerY, 24, 33)]}
  ];

  function updateCircle() {
    const m = slider.valueAsNumber;
    const squaredRadius = 5 - m;
    value.value = m;
    circle.setAttribute('visibility', squaredRadius > 0 ? 'visible' : 'hidden');
    radiusLine.setAttribute('visibility', squaredRadius > 0 ? 'visible' : 'hidden');
    center.setAttribute('visibility', squaredRadius >= 0 ? 'visible' : 'hidden');

    if (squaredRadius > 0) {
      const radius = Math.sqrt(squaredRadius);
      const length = unit * radius;
      circle.setAttribute('r', length);
      radiusLine.setAttribute('d', `M${centerX} ${centerY} l${0.8 * length} ${-0.6 * length}`);
      const result = Number.isInteger(radius) ? `圆的半径为 ${radius}` : '满足方程的点组成圆';
      description.textContent = `距离平方为 ${squaredRadius}，${result}。`;
    } else if (squaredRadius === 0) {
      description.textContent = '距离平方等于零，只有标出的点满足方程。';
    } else {
      description.textContent = `右边等于 ${squaredRadius.toString().replace('-', '−')}。距离平方不能为负，图中没有满足方程的点。`;
    }
    place(svg, labels);
    slider.setAttribute('aria-valuetext', `${m}，${description.textContent}`);
  }

  slider.addEventListener('input', updateCircle);
  updateCircle();
  controls.hidden = false;
}
