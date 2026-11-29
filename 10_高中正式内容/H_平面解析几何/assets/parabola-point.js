const figure = document.querySelector('[data-parabola-example]');

if (figure) {
  const controls = figure.querySelector('.h-controls');
  const slider = controls.querySelector('input');
  const ordinate = controls.querySelector('[data-ordinate]');
  const distance = figure.querySelector('[data-length]');
  const focusSegment = figure.querySelector('[data-mf]');
  const normalSegment = figure.querySelector('[data-mh]');
  const point = figure.querySelector('[data-m]');
  const foot = figure.querySelector('[data-h]');
  const pointName = figure.querySelector('[data-m-name]');
  const footName = figure.querySelector('[data-h-name]');
  const rightAngle = figure.querySelector('[data-square]');
  const focusX = focusSegment.x1.baseVal.value;
  const axisY = focusSegment.y1.baseVal.value;
  const directrixX = normalSegment.x1.baseVal.value;
  const originX = (focusX + directrixX) / 2;
  const unit = (focusX - directrixX) / 4;

  function placePoint() {
    const y = slider.valueAsNumber;
    const x = y * y / 8;
    const svgX = originX + x * unit;
    const svgY = axisY - y * unit;

    point.setAttribute('cx', svgX);
    point.setAttribute('cy', svgY);
    foot.setAttribute('cy', svgY);
    focusSegment.setAttribute('x2', svgX);
    focusSegment.setAttribute('y2', svgY);
    normalSegment.setAttribute('x2', svgX);
    normalSegment.setAttribute('y1', svgY);
    normalSegment.setAttribute('y2', svgY);
    rightAngle.setAttribute('d', 'M' + directrixX + ' ' + (svgY + 8) + ' h8 v-8');
    HPlotLabels.place(point.ownerSVGElement, [
      {label: footName, candidates: [[directrixX - 8, svgY + 4, 'end'], ...HPlotLabels.around(directrixX, svgY)]},
      {label: pointName, candidates: [[svgX + 10, svgY + 5, 'start'], ...HPlotLabels.around(svgX, svgY)]}
    ]);
    ordinate.value = String(y);
    distance.value = String(x + 2);
  }

  slider.addEventListener('input', placePoint);
  placePoint();
  controls.hidden = false;
}
