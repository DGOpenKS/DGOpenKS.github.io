const diagram = document.getElementById('intersection-figure').querySelector('svg');
const label = document.getElementById('intersection-label');
const control = document.getElementById('probe-x');
const guide = document.getElementById('probe-line');
const first = document.getElementById('probe-first');
const second = document.getElementById('probe-second');
const points = document.getElementById('probe-points');
const values = document.getElementById('probe-values');

function showOrdinates() {
  const x = control.valueAsNumber;
  const y1 = 3 - x;
  const y2 = 2 * x;
  // The equal-scale axes in the diagram have origin (130, 195) and unit 34.
  const plotX = 130 + 34 * x;
  guide.setAttribute('d', `M${plotX} 26V195`);
  first.setAttribute('cx', plotX);
  first.setAttribute('cy', 195 - 34 * y1);
  second.setAttribute('cx', plotX);
  second.setAttribute('cy', 195 - 34 * y2);
  points.setAttribute('visibility', y1 === y2 ? 'hidden' : 'visible');
  HPlotLabels.place(diagram, [{label, candidates: [
    [178, 130, 'start'], [150, 130, 'end'],
    ...HPlotLabels.around(164, 127, 13, 22), ...HPlotLabels.around(164, 127, 18, 26)
  ]}]);
  values.value = y1 === y2
    ? `横坐标 ${x}，两条线的纵坐标都是 ${y1}`
    : `横坐标 ${x}，实线纵坐标 ${y1}，虚线纵坐标 ${y2}`;
}

control.addEventListener('input', showOrdinates);
showOrdinates();
document.getElementById('probe-controls').hidden = false;
