/* demo.js: the resident app demo.

   The whole page follows one loop:
     1. `state` holds every parcel and booked drop
     2. an event (click, submit) changes `state`
     3. save() stores it, then render() redraws the page from it
   The page is never edited directly, so it can't disagree with the data. */

(function () {
  const STORAGE_KEY = 'dropwala.demo';
  const HOUR = 60 * 60 * 1000;
  const FREE_HOURS = 48;
  const SLOT_HOURS = [18, 19, 20, 21]; // 6, 7, 8 and 9 PM

  const SAMPLE_PARCELS = [
    ['Flipkart', 'Medium box'],
    ['Nykaa', 'Small packet'],
    ['Ajio', 'Soft packet'],
    ['Blue Dart', 'Document envelope'],
    ['Meesho', 'Soft packet'],
    ['Delhivery', 'Large box'],
  ];

  const $ = (id) => document.getElementById(id);
  let state = load();

  /* ---------- Data ---------- */

  function newParcel(courier, detail, hoursAgo) {
    return {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Math.random()),
      courier,
      detail,
      receivedAt: Date.now() - hoursAgo * HOUR,
      status: 'desk', // 'desk' -> 'booked' -> 'delivered'
    };
  }

  function freshState() {
    return {
      parcels: [
        newParcel('Amazon', 'Small box', 3),
        newParcel('Amazon', 'Large box', 3),
        newParcel('Myntra', 'Soft packet', 26),
      ],
      drops: [],
    };
  }

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || freshState();
    } catch {
      return freshState(); // storage is blocked or the saved text is damaged
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // The demo still works without storage, it just forgets on reload
    }
  }

  function withStatus(status) {
    return state.parcels.filter((parcel) => parcel.status === status);
  }

  /* ---------- Dates and slots ---------- */

  function isSameDay(a, b) {
    return new Date(a).toDateString() === new Date(b).toDateString();
  }

  function dayName(time) {
    if (isSameDay(time, Date.now())) return 'Today';
    if (isSameDay(time, Date.now() + 24 * HOUR)) return 'Tomorrow';
    if (isSameDay(time, Date.now() - 24 * HOUR)) return 'Yesterday';
    return new Date(time).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  }

  function clock(time) {
    return new Date(time)
      .toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true })
      .toUpperCase();
  }

  function slotLabel(time) {
    const hour = new Date(time).getHours() - 12;
    return `${dayName(time)}, ${hour}–${hour}:30 PM`;
  }

  // The next start time for each slot: today, or tomorrow if it has already passed
  function upcomingSlots() {
    return SLOT_HOURS.map((hour) => {
      const start = new Date();
      start.setHours(hour, 0, 0, 0);
      if (start <= new Date()) start.setDate(start.getDate() + 1);
      return start.getTime();
    }).sort((a, b) => a - b);
  }

  function holdingText(parcel) {
    const hoursLeft = Math.ceil(FREE_HOURS - (Date.now() - parcel.receivedAt) / HOUR);
    if (hoursLeft <= 0) return 'Free holding ended';
    return `Free for ${hoursLeft} more ${hoursLeft === 1 ? 'hour' : 'hours'}`;
  }

  /* ---------- Drawing the page ---------- */

  // Small helper: el('p', 'empty', 'Hello') makes <p class="empty">Hello</p>
  function el(tag, className, ...children) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.append(...children);
    return element;
  }

  function parcelText(parcel, note) {
    return el('span', '', el('b', '', parcel.courier), el('span', '', `${parcel.detail}. ${note}`));
  }

  function renderDesk() {
    const parcels = withStatus('desk');
    $('desk-count').textContent = parcels.length || '';
    $('booking').hidden = parcels.length === 0;

    if (!parcels.length) {
      $('desk-list').replaceChildren(
        el('li', 'empty', 'Nothing waiting. Use "Simulate a courier" to bring in a parcel.')
      );
      return;
    }

    $('desk-list').replaceChildren(
      ...parcels.map((parcel) => {
        const checkbox = el('input');
        checkbox.type = 'checkbox';
        checkbox.name = 'parcel';
        checkbox.value = parcel.id;
        checkbox.checked = true;
        const received = el('time', '', `${dayName(parcel.receivedAt)}, ${clock(parcel.receivedAt)}`);
        return el('li', '', el('label', 'parcel-row', checkbox, parcelText(parcel, holdingText(parcel)), received));
      })
    );
  }

  function renderSlots() {
    $('slots').replaceChildren(
      ...upcomingSlots().map((time, index) => {
        const radio = el('input', 'visually-hidden');
        radio.type = 'radio';
        radio.name = 'slot';
        radio.value = time;
        radio.checked = index === 0;
        return el('label', 'slot-choice', radio, el('span', '', slotLabel(time)));
      })
    );
  }

  function renderDrop(drop) {
    const parcels = state.parcels.filter((parcel) => drop.parcelIds.includes(parcel.id));
    const names = parcels.map((parcel) => `${parcel.courier} (${parcel.detail.toLowerCase()})`);

    const otp = el('div', 'otp', ...[...drop.otp].map((digit) => el('span', '', digit)));
    otp.setAttribute('role', 'img');
    otp.setAttribute('aria-label', `OTP ${[...drop.otp].join(' ')}`);

    const input = el('input');
    input.id = `otp-${drop.id}`;
    input.inputMode = 'numeric';
    input.maxLength = 4;
    input.autocomplete = 'off';
    const label = el('label', '', 'Delivery partner enters your OTP here');
    label.htmlFor = input.id;

    const error = el('p', 'drop-error');
    error.setAttribute('role', 'alert');

    const button = el('button', 'button', 'Hand over');
    const form = el('form', '', label, el('div', 'drop-entry', input, button), error);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (input.value.trim() === drop.otp) {
        completeDrop(drop);
      } else {
        error.textContent = "That OTP doesn't match, so the parcels stay locked";
        input.select();
      }
    });

    const cancel = el('button', 'link-button', 'Cancel this drop');
    cancel.type = 'button';
    cancel.addEventListener('click', () => cancelDrop(drop));

    return el('article', 'drop', el('h3', '', slotLabel(drop.slot)), el('p', '', names.join(', ')), otp, form, cancel);
  }

  function renderDrops() {
    $('drop-list').replaceChildren(
      ...(state.drops.length
        ? state.drops.map(renderDrop)
        : [el('p', 'empty', 'Pick a slot and your OTP will appear here.')])
    );
  }

  function renderHistory() {
    const parcels = withStatus('delivered').sort((a, b) => b.deliveredAt - a.deliveredAt);
    $('history-list').className = 'parcel-list parcel-list--plain';
    $('history-list').replaceChildren(
      ...(parcels.length
        ? parcels.map((parcel) =>
            el(
              'li',
              'parcel-row',
              parcelText(parcel, 'Handed over with OTP'),
              el('time', '', `${dayName(parcel.deliveredAt)}, ${clock(parcel.deliveredAt)}`)
            )
          )
        : [el('li', 'empty', 'No deliveries yet.')])
    );
  }

  function render() {
    renderDesk();
    renderSlots();
    renderDrops();
    renderHistory();
  }

  /* ---------- Actions: change the state, then redraw ---------- */

  function commit(message) {
    save();
    render();
    $('message').textContent = message;
  }

  function parcelWord(count) {
    return count === 1 ? '1 parcel' : `${count} parcels`;
  }

  function bookDrop(parcelIds, slot) {
    state.parcels.forEach((parcel) => {
      if (parcelIds.includes(parcel.id)) parcel.status = 'booked';
    });
    // A real app would create the OTP on its server, never in the browser
    const otp = String(Math.floor(1000 + Math.random() * 9000));
    state.drops.push({ id: Date.now(), slot, otp, parcelIds });
    commit(`${parcelWord(parcelIds.length)} booked for ${slotLabel(slot)}`);
  }

  function finishDrop(drop, changes) {
    state.parcels.forEach((parcel) => {
      if (drop.parcelIds.includes(parcel.id)) Object.assign(parcel, changes);
    });
    state.drops = state.drops.filter((other) => other !== drop);
  }

  function completeDrop(drop) {
    finishDrop(drop, { status: 'delivered', deliveredAt: Date.now() });
    commit(`OTP matched. ${parcelWord(drop.parcelIds.length)} handed over.`);
  }

  function cancelDrop(drop) {
    finishDrop(drop, { status: 'desk' });
    commit('Drop cancelled. Your parcels are back at the desk.');
  }

  $('booking-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(event.target);
    const parcelIds = data.getAll('parcel');
    const slot = Number(data.get('slot'));

    if (!parcelIds.length) {
      $('message').textContent = 'Tick at least one parcel to book a drop.';
    } else if (slot <= Date.now()) {
      // The page was left open until this slot started
      renderSlots();
      $('message').textContent = 'That slot has just passed. Pick another one.';
    } else {
      bookDrop(parcelIds, slot);
    }
  });

  $('add-parcel').addEventListener('click', () => {
    const [courier, detail] = SAMPLE_PARCELS[state.parcels.length % SAMPLE_PARCELS.length];
    state.parcels.unshift(newParcel(courier, detail, 0));
    commit(`${courier} just left a parcel at the desk`);
  });

  $('reset-demo').addEventListener('click', () => {
    state = freshState();
    commit('Demo reset');
  });

  render();
})();
