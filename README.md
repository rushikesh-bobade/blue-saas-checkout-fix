# Blue SaaS — Subscription Checkout Contact Form Fix

Fixes mobile checkout form submission failure, duplicate in-flight submission risk, viewport resize regression, and debug console output in `website/checkout.js`.

## Root Cause Summary
1. **Invalid Selector (`checkout.js:27`):** On mobile viewports (`<= 640px`), `checkout.js` queried `#mobile-checkout-submit`, which does not exist in `website/index.html` (actual ID: `#mobile-submit`). This threw `Uncaught TypeError: Cannot read properties of null (reading 'addEventListener')` and caused mobile taps to perform a native `GET` page reload instead of `POST /api/checkout`.
2. **Load-Time Viewport Branching (`checkout.js:26-30`):** Checking `window.innerWidth <= 640` only once on load broke form submission when resizing between mobile and desktop without reloading.
3. **Unprotected Mobile Button & Missing In-Flight Lock (`checkout.js:3, 7, 23`):** Only `#desktop-submit` was disabled during submission, leaving `#mobile-submit` active under slow networks.
4. **Debug Console Log (`checkout.js:19`):** `console.log('Checkout complete', body.reference)` was left in production code.

## Applied Fix (`website/checkout.js`)
- Bound a single `submit` event listener directly to `#checkout-form` so desktop clicks, mobile taps, `Enter` key submission, native constraint validation, and viewport resizes share one path.
- Added `isSubmitting` guard and `setSubmittingState()` locking all `button[type="submit"]` buttons in `#checkout-form` during in-flight requests and unlocking them in `finally`.
- Added safe JSON error parsing fallback and removed all `console.log` statements.

## Setup & Run Locally
Requires **Python 3.9+** (no external packages needed).

```bash
python server.py
```

Then open [http://127.0.0.1:8765](http://127.0.0.1:8765) in your browser (do not open `website/index.html` via `file://`). Stop the server with `Ctrl+C`.

## Test Fixtures
Use only the supplied fictional test contacts in `TEST_CONTACTS.txt`:
- **Valid submission:** `Avery Rao` | `avery@example.test` | `Cedar Studio` | consent checked
- **Simulated 503 retry flow:** `Avery Rao` | `retry@example.test` | `Cedar Studio` | consent checked

## Verification Status
- **Chromium `147.0.7727.15` (Playwright `1.59.0`):** `T01`–`T12` passed across `320x568`, `390x844`, `768x1024`, and `1440x900` viewports.
- **Microsoft Edge `158.0.4370.45` (Playwright `1.59.0`):** `T01`–`T12` passed across `320x568`, `390x844`, `768x1024`, and `1440x900` viewports.
- **Mozilla Firefox `161.0`:** Verified via automated Marionette (`500px` Windows minimum inner window width under `<= 640px` mobile breakpoint, `768x1024`, `1440x900`) and manual testing in desktop + Responsive Design Mode (`390x844`).
- **Outstanding / Untested:** Apple Safari (iOS / macOS — no Apple device or authorized cloud browser service available).
