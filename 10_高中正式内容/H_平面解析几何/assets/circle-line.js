const figure = document.getElementById('circle-line-figure');
const slider = figure.querySelector('input');
const line = figure.querySelector('#height-line');
const normal = figure.querySelector('#circle-normal');
const footLabel = figure.querySelector('#circle-foot-label');
const originLabel = figure.querySelector('#circle-origin-label');
const left = figure.querySelector('#circle-hit-left');
const right = figure.querySelector('#circle-hit-right');
const originX = 180;
const originY = 139;
const unit = 69;
const svg = figure.querySelector('svg');
const {around, place} = window.HPlotLabels;
const ticks = [
  {label: svg.querySelector('[data-label="one"]'), candidates: [[264, 170, 'middle'], ...around(originX + unit, originY, 12, 38), ...around(originX + unit, originY, 25, 48)]},
  {label: svg.querySelector('[data-label="minus-one"]'), candidates: [[84, 170, 'middle'], ...around(originX - unit, originY, 12, 38), ...around(originX - unit, originY, 25, 48)]}
];

// O and H sit on the same vertical axis. Try the nearest open quadrant first;
// at small separations, a wider ring also clears the two strokes and the circle.
const alternateBaselines = [];
for (const gap of [9, 15, 22, 30, 39]) {
  for (let extra = 0; extra <= 48; extra += 8) {
    for (const offset of [-9 - extra, 29 + extra]) {
      alternateBaselines.push(
        [originX + gap, originY + offset, 'start'],
        [originX - gap, originY + offset, 'end']
      );
    }
  }
}
const originPositions = [
  [167, 176, 'end'], ...around(originX, originY, 14, 40),
  ...around(originX, originY, 24, 48), ...alternateBaselines
];
const footPositions = [
  ...around(originX, originY, 12, 35), ...around(originX, originY, 22, 47),
  ...around(originX, originY, 30, 54), ...alternateBaselines
];

function updateIntersection() {
  const h = slider.valueAsNumber;
  const y = originY - h * unit;
  const square = 1 - h * h;
  const throughOrigin = h === 0;
  line.setAttribute('transform', `translate(0 ${-h * unit})`);
  normal.setAttribute('d', `M${originX} ${originY}V${y}`);
  footLabel.style.fill = throughOrigin ? 'var(--ink)' : 'var(--amber)';

  // At tangency both roots give the foot, so draw that point only once.
  if (square >= 0) {
    const halfChord = unit * Math.sqrt(square);
    left.setAttribute('cx', originX - halfChord);
    left.setAttribute('cy', y);
    right.setAttribute('cx', originX + halfChord);
    right.setAttribute('cy', y);
  }
  left.setAttribute('visibility', square > 0 ? 'visible' : 'hidden');
  right.setAttribute('visibility', square > 0 ? 'visible' : 'hidden');
  place(svg, [
    {label: originLabel, candidates: originPositions},
    {label: footLabel, candidates: [[189, originY + (h >= 0 ? 34 : -10), 'start'], ...footPositions]},
    ...ticks
  ]);
  const relation = square > 0 ? '相交，有两个公共点'
    : square === 0 ? '相切，只有一个公共点' : '相离，没有公共点';
  const state = `${String(h).replace('-', '−')}，${relation}${throughOrigin ? '，垂足 H 与圆心 O 重合' : ''}`;
  figure.querySelector('output').value = state;
  figure.querySelector('title').textContent = `直线高度为 ${state}。`;
}

slider.addEventListener('input', updateIntersection);
updateIntersection();
figure.querySelector('.h-controls').hidden = false;
