const figure = document.getElementById('locus-figure');
const svg = figure.querySelector('svg');
const slider = figure.querySelector('input');
const point = figure.querySelector('#locus-point');
const vector = figure.querySelector('#locus-vector');
const label = figure.querySelector('#locus-label');
const output = figure.querySelector('output');
const fixedALabel = figure.querySelector('#locus-a text');
const originLabel = figure.querySelector('#locus-origin');
const negativeTick = figure.querySelector('#locus-low-tick');
const fixedB = figure.querySelector('#locus-b');
const [ax, ay] = [158, 174];
const unit = 34;

function update() {
  const t = slider.valueAsNumber;
  const px = ax + unit * t;
  const py = ay - unit * 2 * t;
  point.setAttribute('transform', 'translate(' + px + ' ' + py + ')');
  vector.setAttribute('d', 'M' + ax + ' ' + ay + 'L' + px + ' ' + py);
  vector.style.display = t === 0 ? 'none' : '';
  label.textContent = t === 0 ? 'P = A' : t === 1 ? 'P = B' : 'P';
  fixedALabel.style.visibility = t === 0 ? 'hidden' : '';
  fixedB.style.visibility = t === 1 ? 'hidden' : '';
  HPlotLabels.place(svg, [
    {label: originLabel, candidates: [[145, 225, 'end'], [166, 227, 'start'], [146, 199, 'end']]},
    {label: negativeTick, candidates: [[124, 225, 'middle'], [124, 198, 'middle'], [120, 225, 'end']]},
    {label, candidates: [
      t < 0 ? [-15, -14, 'end'] : [10, 2, 'start'],
      ...HPlotLabels.around(0, 0, 9, 17), ...HPlotLabels.around(0, 0, 15, 22)
    ]}
  ]);
  const format = n => String(n).replace('-', '−');
  output.value = format(t) + '，纵坐标 ' + format(2 * t + 1);
  slider.setAttribute('aria-valuetext', '横坐标 ' + t + '，纵坐标 ' + (2 * t + 1));
}
slider.addEventListener('input', update);
const handle = point.querySelector('circle');
handle.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  handle.setPointerCapture(event.pointerId);
});
handle.addEventListener('pointermove', event => {
  if (!handle.hasPointerCapture(event.pointerId)) return;
  const screen = svg.getScreenCTM();
  if (!screen) return;
  const cursor = new DOMPoint(event.clientX, event.clientY).matrixTransform(screen.inverse());
  // Project the pointer onto the drawing of the direction vector (1, 2).
  const t = ((cursor.x - ax) - 2 * (cursor.y - ay)) / (5 * unit);
  slider.value = String(Math.round(t * 4) / 4);
  update();
});
update();
figure.querySelector('.h-controls').hidden = false;
