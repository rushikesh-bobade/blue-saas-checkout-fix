const form = document.querySelector('#checkout-form');
const result = document.querySelector('#result');
const submitButtons = form ? Array.from(form.querySelectorAll('button[type="submit"]')) : [];

let isSubmitting = false;

function setSubmittingState(submitting) {
  isSubmitting = submitting;
  for (const button of submitButtons) {
    button.disabled = submitting;
  }
}

async function submitCheckout(event) {
  event.preventDefault();

  // Prevent duplicate in-flight POSTs from rapid taps, Enter presses, or viewport switches.
  if (isSubmitting) return;
  if (!form.reportValidity()) return;

  setSubmittingState(true);
  result.textContent = 'Submitting…';

  try {
    const data = Object.fromEntries(new FormData(form));
    const response = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(body.error || 'Submission failed');
    }
    result.textContent = 'Confirmed: ' + body.reference;
    form.reset();
  } catch (error) {
    result.textContent = error.message || 'Submission failed';
  } finally {
    setSubmittingState(false);
  }
}

// Bind one submit listener on the form so desktop, mobile, Enter key, and resized viewports behave identically.
if (form) {
  form.addEventListener('submit', submitCheckout);
}
