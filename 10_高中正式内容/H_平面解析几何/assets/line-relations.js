const comparison = document.querySelector('[data-line-comparison]');

if (comparison) {
  const graph = comparison.querySelector('svg');
  const line = comparison.querySelector('[data-second-track]');
  const interceptPoint = comparison.querySelector('[data-second-dot]');
  const interceptLabel = comparison.querySelector('[data-intercept-label]');
  const fixedPoint = comparison.querySelector('circle:not([data-second-dot])');
  const controls = comparison.querySelector('[role="group"]');
  const buttons = controls.querySelectorAll('[data-intercept]');
  const notes = comparison.querySelectorAll('[data-relation-note]');
  const startY = Number(interceptPoint.getAttribute('cy'));
  const sharedY = Number(fixedPoint.getAttribute('cy'));

  function setIntercept(value) {
    const coincident = value === '1';
    const offset = coincident ? sharedY - startY : 0;
    line.setAttribute('transform', 'translate(0 ' + offset + ')');
    interceptPoint.setAttribute('cy', String(startY + offset));
    interceptLabel.setAttribute('visibility', coincident ? 'hidden' : 'visible');
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.intercept === value));
    }
    for (const note of notes) {
      note.hidden = note.dataset.relationNote !== value;
    }
    graph.setAttribute('aria-label', coincident
      ? '两条斜率为 2 的直线都经过点 A，虚线与实线重合。'
      : '两条斜率为 2 的直线分别经过纵轴上的 1 和负 3，只有实线经过点 A。');
  }

  for (const button of buttons) {
    button.addEventListener('click', () => setIntercept(button.dataset.intercept));
  }
  controls.hidden = false;
}
