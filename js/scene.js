/* scene.js: the apartment tower behind the phone.
   Other files use it through window.Scene. */

window.Scene = (function () {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const FLOOR_HEIGHT = 52;
  const GROUND = 720;
  const hero = document.getElementById('hero');
  const parcel = document.getElementById('parcel');
  const windows = []; // { element, litFrom } for every normal window
  let homeWindow;
  let trip; // the parcel animation that is currently running

  // SVG elements need createElementNS instead of createElement
  function draw(parent, tag, attributes) {
    const element = document.createElementNS(SVG_NS, tag);
    for (const name in attributes) element.setAttribute(name, attributes[name]);
    parent.append(element);
    return element;
  }

  // Looks random, but gives the same building on every visit
  function scatter(floor, column) {
    return (floor * 7 + column * 13 + floor * column * 5) % 11;
  }

  function addWindow(parent, x, y, seed) {
    const element = draw(parent, 'rect', { class: 'window', x, y, width: 30, height: 24 });
    if (seed % 4 === 1) element.classList.add('is-cool');
    // seed 0-2 lights at 6 PM, 3-4 at 7, 5-6 at 8, 7-8 at 9, 9-10 stays dark
    const litFrom = seed <= 2 ? 6 : seed <= 8 ? 7 + Math.floor((seed - 3) / 2) : Infinity;
    windows.push({ element, litFrom });
  }

  function buildTowers() {
    const front = document.getElementById('windows');
    const columns = [944, 988, 1032, 1112, 1156, 1200];

    for (let floor = 1; floor <= 10; floor++) {
      const y = GROUND - floor * FLOOR_HEIGHT;
      columns.forEach((x, column) => {
        if (floor === 8 && x === 1112) {
          homeWindow = draw(front, 'rect', { class: 'window is-home', x, y, width: 30, height: 24 });
          return;
        }
        addWindow(front, x, y, scatter(floor, column));
        draw(front, 'path', {
          class: 'balcony',
          fill: 'none',
          d: `M${x - 3} ${y + 30}h36M${x - 3} ${y + 20}h36M${x + 3} ${y + 20}v10M${x + 15} ${y + 20}v10M${x + 27} ${y + 20}v10`,
        });
      });
    }

    const back = document.getElementById('windows-back');
    for (let row = 0; row < 9; row++) {
      for (let column = 0; column < 7; column++) {
        addWindow(back, 1318 + column * 52, 262 + row * 50, scatter(row + 3, column + 2));
      }
    }
  }

  function setHour(hour) {
    if (trip) trip.cancel();
    hero.dataset.hour = hour; // home.css changes the sky from this attribute
    homeWindow.classList.remove('is-delivered');
    windows.forEach(({ element, litFrom }) => {
      element.classList.toggle('is-lit', hour >= litFrom);
    });
  }

  // Desk -> lift -> floor 8 -> flat 804, then the light comes on
  async function deliver() {
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (trip) trip.cancel();
    homeWindow.classList.remove('is-delivered');

    trip = parcel.animate(
      [
        { transform: 'translate(0, 0)', offset: 0 },
        { transform: 'translate(194px, 0)', offset: 0.3 },
        { transform: 'translate(194px, -374px)', offset: 0.85 },
        { transform: 'translate(236px, -374px)', offset: 1 },
      ],
      { duration: reducedMotion ? 0 : 1800, easing: 'ease-in-out', fill: 'forwards' }
    );

    try {
      await trip.finished;
      homeWindow.classList.add('is-delivered');
    } catch {
      // The visitor picked another slot mid-way, so this trip was cancelled
    }
  }

  buildTowers();
  setHour(6);

  return { setHour, deliver };
})();
