const figure = document.querySelector('[data-parallel-distance]');

if (figure) {
  const diagram = figure.querySelector('svg');
  const originLabel = diagram.querySelector('[data-distance-origin]');
  const pLabel = diagram.querySelector('[data-point-p-label]');
  const hLabel = diagram.querySelector('[data-point-h-label]');
  const controls = figure.querySelector('.h-controls');
  const slider = controls.querySelector('input');
  const segment = figure.querySelector('[data-normal-segment]');
  const unit = 37;

  function moveAlongLine() {
    const x = slider.valueAsNumber;
    // Both lines have slope 2. SVG's vertical axis points down.
    segment.setAttribute('transform', `translate(${unit * x} ${-2 * unit * x})`);
    const pCandidates = [
      x > .15 ? [159, 127, 'start'] : [126, 121, 'end'],
      [149, 156, 'start'], [159, 127, 'start'], [122, 126, 'end'],
      ...HPlotLabels.around(141, 126, 12, 22),
      ...HPlotLabels.around(141, 126, 18, 25)
    ];
    const hCandidates = [
      [218, 153, 'start'], [209, 182, 'start'], [216, 180, 'start'], [220, 163, 'start'],
      ...HPlotLabels.around(200.2, 155.6, 12, 22),
      ...HPlotLabels.around(200.2, 155.6, 18, 25)
    ];
    HPlotLabels.place(diagram, [
      {label: originLabel, candidates: [
        [130, 184, 'end'], [154, 152, 'start'],
        ...HPlotLabels.around(141, 163, 12, 22), ...HPlotLabels.around(141, 163, 18, 25)
      ]},
      {label: pLabel, candidates: pCandidates},
      {label: hLabel, candidates: hCandidates}
    ]);
  }

  slider.addEventListener('input', moveAlongLine);
  moveAlongLine();
  controls.hidden = false;
}
