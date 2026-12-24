/* calculator.js: compares the two pricing plans */

(function () {
  // Prices in rupees. Change them here if the plans change.
  const SLOT_MIN = 15;
  const SLOT_MAX = 19;
  const PLAN_PER_FLAT = 29;

  const flatsInput = document.getElementById('flats');
  const dropsInput = document.getElementById('drops');

  // Indian number format: 1,00,000 instead of 100,000
  const rupees = (amount) => '₹' + amount.toLocaleString('en-IN');

  function verdictText(drops, low, high) {
    const times = drops === 1 ? '1 drop' : `${drops} drops`;
    if (low > PLAN_PER_FLAT) {
      return `At ${times} a month, the society plan saves each flat ${rupees(low - PLAN_PER_FLAT)}–${rupees(high - PLAN_PER_FLAT)}.`;
    }
    return `At ${times} a month, paying per slot is cheaper by ${rupees(PLAN_PER_FLAT - high)}–${rupees(PLAN_PER_FLAT - low)} per flat.`;
  }

  function update() {
    const flats = Number(flatsInput.value);
    const drops = Number(dropsInput.value);
    const low = drops * SLOT_MIN;
    const high = drops * SLOT_MAX;

    document.getElementById('flats-value').textContent = flats.toLocaleString('en-IN');
    document.getElementById('drops-value').textContent = drops;
    // firstChild is the price text; the <span> after it stays untouched
    document.getElementById('slot-cost').firstChild.textContent = `${rupees(low)}–${rupees(high)} `;
    document.getElementById('plan-total').textContent = `${rupees(flats * PLAN_PER_FLAT)} a month`;
    document.getElementById('verdict').textContent = verdictText(drops, low, high);
  }

  document.getElementById('calculator').addEventListener('input', update);
  update();
})();
