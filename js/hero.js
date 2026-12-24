/* hero.js: the slot picker inside the phone preview */

(function () {
  const picker = document.getElementById('slot-picker');
  const confirmButton = document.getElementById('slot-confirm');
  const status = document.getElementById('slot-status');

  // With native radio buttons the browser handles keyboard and selection for us
  function selectedSlot() {
    return picker.querySelector('input:checked');
  }

  function update() {
    confirmButton.textContent = `Confirm ${selectedSlot().value}`;
    status.textContent = '';
    Scene.setHour(Number(selectedSlot().dataset.hour));
  }

  picker.addEventListener('change', update);

  confirmButton.addEventListener('click', () => {
    status.textContent = `Drop booked for ${selectedSlot().value}`;
    Scene.deliver();
  });

  update();
})();
