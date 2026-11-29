/* Orthographic views of the intersections with x²+y²=z². */
(() => {
  const halfHeight = 1.55;
  const home = { yaw: -2.28, pitch: .32 };
  const turn = 2 * Math.PI;
  const samples = (from, to, count, point) =>
    Array.from({ length: count + 1 }, (_, i) => point(from + (to - from) * i / count));

  const rim = z => samples(0, turn, 64, a => [halfHeight * Math.cos(a), halfHeight * Math.sin(a), z]);
  const rims = [rim(halfHeight), rim(-halfHeight)];
  function inclinedPlane(slope, height, x0, x1, width) {
    return [[x0, -width], [x1, -width], [x1, width], [x0, width]]
      .map(([x, y]) => [x, y, slope * x + height]);
  }

  // A cut z = m x + h on this cone has eccentricity squared 2m²/(1 + m²).
  const ellipseSlope = 3 / Math.sqrt(23); // e = 3/4
  const ellipseHeight = .48;
  const parabolaHeight = .52;
  const parabolaLimit = Math.sqrt(2 * parabolaHeight * halfHeight - parabolaHeight ** 2);
  const verticalOffset = .50;
  const hyperbolaLimit = Math.sqrt(halfHeight ** 2 - verticalOffset ** 2);
  const sections = {
    ellipse: {
      plane: inclinedPlane(ellipseSlope, ellipseHeight, -1.20, 1.35, 1.16),
      curves: [samples(0, turn, 96, a => {
        const z = ellipseHeight / (1 - ellipseSlope * Math.cos(a));
        return [z * Math.cos(a), z * Math.sin(a), z];
      })]
    },
    parabola: {
      plane: inclinedPlane(1, parabolaHeight, -.92, halfHeight - parabolaHeight + .10, 1.38),
      curves: [samples(-parabolaLimit, parabolaLimit, 72, y => {
        const x = (y * y - parabolaHeight ** 2) / (2 * parabolaHeight);
        return [x, y, x + parabolaHeight];
      })]
    },
    hyperbola: {
      plane: [[verticalOffset, -1.63, -1.62], [verticalOffset, 1.63, -1.62],
        [verticalOffset, 1.63, 1.62], [verticalOffset, -1.63, 1.62]],
      curves: [-1, 1].map(sign => samples(-hyperbolaLimit, hyperbolaLimit, 64,
        y => [verticalOffset, y, sign * Math.hypot(verticalOffset, y)]))
    }
  };

  function outline(points) {
    const sorted = [...points].sort(([x1, y1], [x2, y2]) => x1 - x2 || y1 - y2);
    function half(list) {
      const result = [];
      for (const p of list) {
        while (result.length >= 2) {
          const [a, b] = result.slice(-2);
          if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
          result.pop();
        }
        result.push(p);
      }
      return result.slice(0, -1);
    }
    return [...half(sorted), ...half(sorted.reverse())];
  }

  function paths(kind, {yaw, pitch}) {
    const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
    const project = ([x, y, z]) => [
      105 + 47 * (-sy * x + cy * y),
      105 - 47 * (cp * z - sp * (cy * x + sy * y))
    ];
    const path = (points, closed = false) =>
      points.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2)).join(' ') + (closed ? 'Z' : '');
    const base = rims.map(ring => ring.map(project));
    const origin = project([0, 0, 0]);
    const {plane, curves} = sections[kind];
    return {
      surface: base.map(ring => path(outline([origin, ...ring]), true)).join(' '),
      rim: base.map(ring => path(ring, true)).join(' '),
      plane: path(plane.map(project), true),
      cut: curves.map(curve => path(curve.map(project), kind === 'ellipse')).join(' ')
    };
  }

  const host = document.querySelector('[data-cone-comparison]');
  if (!host) return;
  const diagrams = [...host.querySelectorAll('[data-cone]')];
  const view = {...home};
  const update = () => {
    for (const plot of diagrams) {
      const geometry = paths(plot.dataset.cone, view);
      for (const [part, d] of Object.entries(geometry)) {
        plot.querySelector('[data-part="' + part + '"]').setAttribute('d', d);
      }
    }
  };
  const rotate = (dx, dy) => {
    view.yaw += dx;
    view.pitch = Math.max(-.72, Math.min(.72, view.pitch + dy));
    update();
  };
  const restore = () => { Object.assign(view, home); update(); };

  for (const plot of diagrams) {
    let drag = null;
    plot.setAttribute('tabindex', '0');
    plot.setAttribute('aria-describedby', 'cone-instructions');
    plot.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      plot.focus({preventScroll: true});
      drag = {id: event.pointerId, x: event.clientX, y: event.clientY};
      plot.setPointerCapture(event.pointerId);
    });
    plot.addEventListener('pointermove', event => {
      if (!drag || drag.id !== event.pointerId) return;
      rotate((drag.x - event.clientX) * .012, (event.clientY - drag.y) * .009);
      drag.x = event.clientX;
      drag.y = event.clientY;
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      plot.addEventListener(type, () => { drag = null; });
    }
    plot.addEventListener('keydown', event => {
      const steps = {ArrowLeft: [.13, 0], ArrowRight: [-.13, 0], ArrowUp: [0, .10], ArrowDown: [0, -.10]};
      if (event.key === 'Home') restore();
      else if (steps[event.key]) rotate(...steps[event.key]);
      else return;
      event.preventDefault();
    });
  }
  host.querySelector('[data-restore]').addEventListener('click', restore);
  host.querySelector('[data-orbit-controls]').hidden = false;
})();
