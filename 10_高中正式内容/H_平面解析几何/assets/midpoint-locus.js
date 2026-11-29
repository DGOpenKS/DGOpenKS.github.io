(() => {
  const slider = document.getElementById('sample-angle');
  const diagram = slider.closest('figure');
  const line = diagram.querySelector('#ap');
  const status = diagram.querySelector('#motion-status');
  const locus = diagram.querySelector('#parent-locus');
  const handle = diagram.querySelector('#point-handle');
  const hitArea = diagram.querySelector('#drag-target');
  const centerX = locus.cx.baseVal.value;
  const centerY = locus.cy.baseVal.value;
  const radius = locus.r.baseVal.value;
  const startX = line.x1.baseVal.value;
  const startY = line.y1.baseVal.value;
  const pointP = diagram.querySelector('#point-p');
  const pointM = diagram.querySelector('#point-m');
  const nameP = diagram.querySelector('#label-p');
  const nameM = diagram.querySelector('#label-m');
  const nameB = diagram.querySelector('#label-b');
  const bx = (startX + centerX + radius) / 2;
  let pointer = null;

  function placePoint(point, x, y, excluded) {
    point.setAttribute('cx', x);
    point.setAttribute('cy', y);
    point.setAttribute('fill', excluded ? 'var(--h-plot-paper)' : point.getAttribute('stroke'));
  }

  function draw() {
    const degrees = slider.valueAsNumber;
    const angle = degrees * Math.PI / 180;
    const px = centerX + radius * Math.cos(angle);
    const py = centerY - radius * Math.sin(angle);
    const excluded = degrees % 180 === 0;
    line.setAttribute('x2', px);
    line.setAttribute('y2', py);
    hitArea.setAttribute('cx', px);
    hitArea.setAttribute('cy', py);
    const mx = (startX + px) / 2, my = (startY + py) / 2;
    placePoint(pointP, px, py, excluded);
    placePoint(pointM, mx, my, excluded);
    const placeAbove = py <= centerY;
    const upper = placeAbove ? -8 : 19;
    HPlotLabels.place(locus.ownerSVGElement, [
      {label: nameB, candidates: [[bx + 7, startY + 20, 'start'], ...HPlotLabels.around(bx, startY)]},
      {label: nameP, candidates: [[px + 8, py + upper, 'start'], ...HPlotLabels.around(px, py)]},
      {label: nameM, candidates: [
        [mx - 8, my + upper, 'end'], ...HPlotLabels.around(mx, my),
        [mx - 17, my + 7, 'end'], [mx + 17, my + 7, 'start'],
        [mx, my + 30, 'middle'], [mx, my - 17, 'middle']
      ]}
    ]);
    const message = excluded ? '三点共线，这个中点要去掉。' : '三点构成三角形，这个中点可以取到。';
    status.textContent = message;
    slider.setAttribute('aria-valuetext', degrees + ' 度。' + message);
  }

  handle.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || pointer !== null) return;
    pointer = event.pointerId;
    handle.setPointerCapture(pointer);
    event.preventDefault();
  });
  handle.addEventListener('pointermove', event => {
    if (pointer !== event.pointerId) return;
    const matrix = locus.getScreenCTM();
    if (!matrix) return;
    const local = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const dx = local.x - centerX;
    const dy = centerY - local.y;
    if (Math.hypot(dx, dy) < 1) return;
    slider.value = (Math.round(Math.atan2(dy, dx) * 180 / Math.PI) + 360) % 360;
    draw();
  });
  handle.addEventListener('lostpointercapture', () => { pointer = null; });
  slider.addEventListener('input', draw);
  draw();
  document.getElementById('motion-controls').hidden = false;
})();
