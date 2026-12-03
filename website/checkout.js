const form = document.querySelector('#checkout-form');
const result = document.querySelector('#result');
const desktopButton = document.querySelector('#desktop-submit');
async function submitCheckout(event) {
  event.preventDefault();
  if (!form.reportValidity()) return;
  desktopButton.disabled = true;
  result.textContent = 'Submitting…';
  try {
    const data = Object.fromEntries(new FormData(form));
    const response = await fetch('/api/checkout', {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(data)
    });
    const body = await response.json();
    if (!response.ok) throw new Error(body.error || 'Submission failed');
    result.textContent = 'Confirmed: ' + body.reference;
    form.reset();
    console.log('Checkout complete', body.reference);
  } catch (error) {
    result.textContent = error.message;
  } finally {
    desktopButton.disabled = false;
  }
}
if (window.innerWidth <= 640) {
  document.querySelector('#mobile-checkout-submit').addEventListener('click', submitCheckout);
} else {
  form.addEventListener('submit', submitCheckout);
}