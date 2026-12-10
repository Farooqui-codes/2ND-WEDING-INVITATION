/**
 * Royal Wedding SaaS Flow (₹299 Self-Serve Editor, UPI QR Checkout & Unique Link Publisher)
 * Strictly uses Font Awesome 6 icons for all UI controls.
 */
(function () {
  'use strict';

  const UPI_ID = '9004920733@nyes';
  const PAYEE_NAME = 'Umair Farooqui';
  const PRICE_INR = 299;
  const OWNER_WHATSAPP = '919004920733';
  const QR_IMAGE_PATH = 'My-Qr.jpeg';
  const PAYMENT_UNDER_PROCESSING = true;
  const PAID_SESSION_KEY = 'royalPaidSession_v1';
  const PUBLISHED_KEY = 'royalLastPublished_v1';

  const RY = window.Royale;
  if (!RY) return;

  const esc = RY.esc;
  const params = new URLSearchParams(location.search);

  function getPaidSession() {
    try {
      const raw = localStorage.getItem(PAID_SESSION_KEY);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      return obj && obj.utr ? obj : null;
    } catch (_) {
      return null;
    }
  }

  function setPaidSession(data) {
    try {
      localStorage.setItem(PAID_SESSION_KEY, JSON.stringify(data));
    } catch (_) {}
  }

  function clearPaidSession() {
    try {
      localStorage.removeItem(PAID_SESSION_KEY);
    } catch (_) {}
  }

  function isUnlockedForEdit() {
    if (window.__ROYAL_ADMIN_UNLOCKED__ === true) return true;
    if (RY.isCustomerInvite && RY.activeEditKey) return true;
    return !!getPaidSession();
  }

  // Compress optional payment screenshot to lean JPEG dataURL
  function compressScreenshot(file) {
    return new Promise((resolve) => {
      if (!file) return resolve('');
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const MAX = 800;
        const scale = Math.min(1, MAX / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve('');
      };
      img.src = url;
    });
  }

  // Convert a data:image/... URL to a Blob and upload via /api/upload if needed
  async function ensureUploadedImages(cfg) {
    if (!RY.uploadUrl) return;
    const uploadDataUrl = async (dataUrl) => {
      try {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        const form = new FormData();
        form.append('image', blob, 'photo.jpg');
        const up = await fetch(RY.uploadUrl, { method: 'POST', body: form });
        if (!up.ok) return dataUrl;
        const json = await up.json();
        return (json && json.url) ? json.url : dataUrl;
      } catch (_) {
        return dataUrl;
      }
    };

    if (cfg.gallery && Array.isArray(cfg.gallery.items)) {
      for (let i = 0; i < cfg.gallery.items.length; i++) {
        const item = cfg.gallery.items[i];
        if (item && typeof item.image === 'string' && item.image.startsWith('data:image/')) {
          item.image = await uploadDataUrl(item.image);
        }
      }
    }
    if (Array.isArray(cfg.ceremonies)) {
      for (let i = 0; i < cfg.ceremonies.length; i++) {
        const c = cfg.ceremonies[i];
        if (c && typeof c.art === 'string' && c.art.startsWith('data:image/')) {
          c.art = await uploadDataUrl(c.art);
        }
      }
    }
  }

  function injectStyles() {
    if (document.getElementById('royalSaasStyles')) return;
    const style = document.createElement('style');
    style.id = 'royalSaasStyles';
    style.textContent = `
      /* Hide floating share bar during edit mode */
      body.is-editing .royal-floating-bar {
        display: none !important;
      }

      /* Top-left Demo Action Cluster (Customize + Admin Dashboard) */
      .royal-top-actions {
        position: fixed;
        top: 16px;
        left: 16px;
        z-index: 95;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        max-width: calc(100vw - 84px);
      }
      .royal-customize-cta,
      .royal-admin-pill {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 10px 16px;
        border-radius: 999px;
        border: 1.5px solid #dfba53;
        background: linear-gradient(135deg, #630b1e 0%, #3d0410 100%);
        color: #faf6ee !important;
        font-family: "Sora", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        font-size: 0.83rem;
        font-weight: 700;
        letter-spacing: 0.03em;
        cursor: pointer;
        text-decoration: none !important;
        box-shadow: 0 8px 24px rgba(61, 4, 16, 0.35), 0 0 12px rgba(223, 186, 83, 0.28);
        transition: transform 0.2s ease, box-shadow 0.2s ease;
        -webkit-tap-highlight-color: transparent;
      }
      .royal-admin-pill {
        background: rgba(61, 4, 16, 0.92);
        padding: 10px 14px;
      }
      .royal-customize-cta i,
      .royal-admin-pill i {
        color: #dfba53;
        font-size: 0.92rem;
      }
      .royal-customize-cta:hover,
      .royal-admin-pill:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 28px rgba(61, 4, 16, 0.45), 0 0 18px rgba(223, 186, 83, 0.48);
      }
      .royal-customize-cta:active,
      .royal-admin-pill:active {
        transform: scale(0.96);
      }
      @media (max-width: 520px) {
        .royal-top-actions {
          top: 12px;
          left: 12px;
          gap: 6px;
        }
        .royal-customize-cta,
        .royal-admin-pill {
          padding: 8px 12px;
          font-size: 0.74rem;
        }
      }

      /* Under Processing Warning Banner */
      .royal-processing-banner {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        text-align: left;
        background: #fef2f2;
        border: 2px solid #dc2626;
        border-radius: 14px;
        padding: 12px 14px;
        margin: 0 0 14px 0;
        color: #991b1b;
      }
      .royal-processing-banner i {
        font-size: 1.25rem;
        color: #dc2626;
        margin-top: 2px;
        flex: none;
      }
      .royal-processing-banner strong {
        display: block;
        font-size: 0.86rem;
        text-transform: uppercase;
        letter-spacing: 0.03em;
        margin-bottom: 3px;
      }
      .royal-processing-banner span {
        display: block;
        font-size: 0.78rem;
        line-height: 1.45;
        color: #7f1d1d;
      }
      .royal-qr-box--locked {
        position: relative;
        overflow: hidden;
      }
      .royal-qr-locked-overlay {
        position: absolute;
        inset: 0;
        background: rgba(250, 246, 238, 0.86);
        backdrop-filter: blur(5px);
        -webkit-backdrop-filter: blur(5px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 18px;
        z-index: 3;
        text-align: center;
      }
      .royal-qr-locked-badge {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 8px 16px;
        border-radius: 999px;
        background: #dc2626;
        color: #ffffff;
        font-size: 0.82rem;
        font-weight: 800;
        letter-spacing: 0.04em;
        margin-bottom: 8px;
        box-shadow: 0 6px 18px rgba(220, 38, 38, 0.3);
      }

      /* Royal SaaS Modal Overlay */
      .royal-saas-modal {
        position: fixed;
        inset: 0;
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: rgba(24, 3, 8, 0.78);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        overflow-y: auto;
      }
      .royal-saas-dialog {
        position: relative;
        width: 100%;
        max-width: 500px;
        max-height: 92vh;
        overflow-y: auto;
        background: #faf6ee;
        border: 2px solid #dfba53;
        border-radius: 22px;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
        color: #2f0810;
        font-family: "Sora", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        padding: 26px 22px 24px;
        text-align: center;
      }
      .royal-saas-close {
        position: absolute;
        top: 12px;
        right: 12px;
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: 1px solid rgba(99, 11, 30, 0.25);
        background: #fff;
        color: #630b1e;
        font-size: 1rem;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .royal-saas-close:hover {
        background: #630b1e;
        color: #faf6ee;
      }
      .royal-saas-badge {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 5px 14px;
        border-radius: 999px;
        background: linear-gradient(135deg, #630b1e, #440613);
        color: #dfba53;
        font-size: 0.78rem;
        font-weight: 700;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        margin-bottom: 10px;
      }
      .royal-saas-title {
        margin: 0 0 6px;
        font-family: "Cormorant Garamond", Georgia, serif;
        font-size: 1.85rem;
        font-weight: 700;
        color: #630b1e;
        line-height: 1.15;
      }
      .royal-saas-sub {
        margin: 0 0 16px;
        font-size: 0.85rem;
        color: #5e3840;
        line-height: 1.45;
      }
      .royal-saas-perks {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        text-align: left;
        background: rgba(223, 186, 83, 0.14);
        border: 1px solid rgba(223, 186, 83, 0.45);
        border-radius: 14px;
        padding: 12px 14px;
        margin-bottom: 16px;
        font-size: 0.76rem;
        color: #460512;
      }
      .royal-saas-perks div {
        display: flex;
        align-items: flex-start;
        gap: 6px;
      }
      .royal-saas-perks i {
        color: #16a34a;
        margin-top: 2px;
        flex: none;
      }
      @media (max-width: 440px) {
        .royal-saas-perks {
          grid-template-columns: 1fr;
        }
      }
      .royal-qr-box {
        background: #ffffff;
        border: 2px solid #dfba53;
        border-radius: 18px;
        padding: 14px;
        margin-bottom: 16px;
        box-shadow: 0 6px 20px rgba(99, 11, 30, 0.08);
      }
      .royal-qr-price {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 1.35rem;
        font-weight: 800;
        color: #630b1e;
        margin-bottom: 8px;
      }
      .royal-qr-img {
        display: block;
        width: min(210px, 68vw);
        height: auto;
        margin: 0 auto 10px;
        border-radius: 12px;
        border: 1px solid #eadcc2;
      }
      .royal-upi-row {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 10px;
      }
      .royal-upi-pill {
        font-family: monospace;
        font-size: 0.84rem;
        font-weight: 700;
        padding: 6px 12px;
        background: #faf6ee;
        border: 1px dashed #b8860b;
        border-radius: 8px;
        color: #460512;
      }
      .royal-copy-sm {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 6px 12px;
        border-radius: 8px;
        border: 1px solid #630b1e;
        background: #630b1e;
        color: #faf6ee;
        font-size: 0.78rem;
        font-weight: 600;
        cursor: pointer;
      }
      .royal-upi-intent {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        width: 100%;
        padding: 10px 14px;
        border-radius: 999px;
        background: linear-gradient(135deg, #15803d, #166534);
        color: #fff !important;
        font-size: 0.86rem;
        font-weight: 700;
        text-decoration: none !important;
        box-shadow: 0 4px 12px rgba(21, 128, 61, 0.28);
      }
      .royal-saas-form {
        text-align: left;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .royal-saas-field label {
        display: block;
        font-size: 0.76rem;
        font-weight: 700;
        color: #630b1e;
        margin-bottom: 4px;
      }
      .royal-saas-field label i {
        color: #b8860b;
        margin-right: 4px;
      }
      .royal-saas-field input[type="text"],
      .royal-saas-field input[type="tel"],
      .royal-saas-field input[type="file"] {
        width: 100%;
        box-sizing: border-box;
        padding: 10px 12px;
        border-radius: 10px;
        border: 1.5px solid #d9c39b;
        background: #fff;
        color: #2f0810;
        font-size: 0.88rem;
        font-family: inherit;
      }
      .royal-saas-field input:focus {
        outline: none;
        border-color: #630b1e;
        box-shadow: 0 0 0 3px rgba(99, 11, 30, 0.12);
      }
      .royal-saas-err {
        display: none;
        padding: 9px 12px;
        border-radius: 10px;
        background: #fef2f2;
        border: 1px solid #fca5a5;
        color: #991b1b;
        font-size: 0.8rem;
        font-weight: 600;
      }
      .royal-saas-submit {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        width: 100%;
        padding: 13px 18px;
        margin-top: 4px;
        border-radius: 999px;
        border: 1.5px solid #dfba53;
        background: linear-gradient(135deg, #630b1e 0%, #440613 100%);
        color: #faf6ee;
        font-size: 0.94rem;
        font-weight: 700;
        cursor: pointer;
        box-shadow: 0 8px 20px rgba(99, 11, 30, 0.28);
      }
      .royal-saas-submit:disabled {
        opacity: 0.65;
        cursor: not-allowed;
      }
      .royal-saas-submit i {
        color: #dfba53;
      }
      .royal-saas-secondary {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        width: 100%;
        padding: 10px 16px;
        border-radius: 999px;
        border: 1px solid #cbb184;
        background: #fff;
        color: #630b1e;
        font-size: 0.85rem;
        font-weight: 600;
        cursor: pointer;
        text-decoration: none !important;
      }
      .royal-link-box {
        display: flex;
        align-items: center;
        gap: 8px;
        background: #fff;
        border: 1.5px solid #dfba53;
        border-radius: 12px;
        padding: 6px 8px;
        margin: 10px 0;
      }
      .royal-link-box input {
        flex: 1;
        border: 0;
        background: transparent;
        font-size: 0.82rem;
        color: #2f0810;
        font-weight: 600;
        outline: none;
        min-width: 0;
      }
      .royal-share-grid {
        display: flex;
        flex-direction: column;
        gap: 10px;
        margin-top: 14px;
      }
      .royal-wa-publish-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        width: 100%;
        padding: 12px 18px;
        border-radius: 999px;
        background: #25D366;
        color: #fff !important;
        font-size: 0.92rem;
        font-weight: 700;
        text-decoration: none !important;
        box-shadow: 0 6px 16px rgba(37, 211, 102, 0.35);
      }
      .ry-wa-edit {
        margin-top: 22px;
        padding-top: 18px;
        border-top: 1px dashed rgba(223, 186, 83, 0.5);
        text-align: left;
        max-width: 440px;
        margin-inline: auto;
      }
      .ry-wa-edit__label {
        display: flex;
        flex-direction: column;
        gap: 8px;
        font-size: 0.82rem;
        font-weight: 600;
        color: #dfba53;
      }
      .ry-wa-edit__input {
        padding: 10px 14px;
        border-radius: 10px;
        border: 1.5px solid #dfba53;
        background: rgba(255, 255, 255, 0.96);
        color: #2f0810;
        font-size: 0.92rem;
        font-weight: 600;
      }
      .royal-blocked-screen {
        position: fixed;
        inset: 0;
        z-index: 9998;
        background: linear-gradient(145deg, #630b1e 0%, #30030c 100%);
        color: #faf6ee;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        text-align: center;
        font-family: "Sora", sans-serif;
      }
      .royal-blocked-card {
        max-width: 440px;
        padding: 32px 24px;
        border: 2px solid #dfba53;
        border-radius: 22px;
        background: rgba(255, 255, 255, 0.06);
      }
      .royal-blocked-card i {
        font-size: 2.5rem;
        color: #dfba53;
        margin-bottom: 14px;
      }
    `;
    document.head.appendChild(style);
  }

  function closeModal() {
    const existing = document.querySelector('.royal-saas-modal');
    if (existing) existing.remove();
  }

  function copyText(text, btn) {
    navigator.clipboard.writeText(text).then(() => {
      if (!btn) return;
      const orig = btn.innerHTML;
      btn.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i> Copied!';
      setTimeout(() => { btn.innerHTML = orig; }, 1800);
    }).catch(() => {});
  }

  function openPaymentModal(options) {
    injectStyles();
    closeModal();
    const opts = options || {};
    const allowClose = opts.allowClose !== false;
    const paidSession = getPaidSession();

    const upiDeepLink =
      'upi://pay?pa=' + encodeURIComponent(UPI_ID) +
      '&pn=' + encodeURIComponent(PAYEE_NAME) +
      '&am=' + PRICE_INR +
      '&cu=INR&tn=' + encodeURIComponent('RoyalWeddingCard299');

    const modal = document.createElement('div');
    modal.className = 'royal-saas-modal';
    modal.innerHTML = `
      <div class="royal-saas-dialog" role="dialog" aria-modal="true" aria-labelledby="royalPayTitle">
        ${allowClose ? '<button type="button" class="royal-saas-close" id="rsCloseBtn" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>' : ''}

        <div class="royal-processing-banner" role="alert">
          <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
          <div>
            <strong>This function is under processing</strong>
            <span>Our payment gateway is not 100% working yet. Please do <b>NOT</b> make any payment or send ₹${PRICE_INR} right now. Public self-checkout will open once setup is complete.</span>
          </div>
        </div>

        <div class="royal-saas-badge"><i class="fa-solid fa-crown"></i> Create Your Own Wedding Card</div>
        <h2 class="royal-saas-title" id="royalPayTitle">Customize &amp; Get Your Link</h2>
        <p class="royal-saas-sub">Preview of the ₹${PRICE_INR}/- self-serve checkout (currently paused while payment gateway setup is in progress).</p>

        <div class="royal-saas-perks">
          <div><i class="fa-solid fa-circle-check"></i><span>Edit Names, Families &amp; Dates</span></div>
          <div><i class="fa-solid fa-circle-check"></i><span>Upload Couple Photos &amp; Music</span></div>
          <div><i class="fa-solid fa-circle-check"></i><span>Edit Venues, Maps &amp; Attire</span></div>
          <div><i class="fa-solid fa-circle-check"></i><span>Your Own Unique Share Link</span></div>
        </div>

        <div id="rsPayFormWrap">
          <div class="royal-qr-box royal-qr-box--locked">
            <div class="royal-qr-locked-overlay">
              <div class="royal-qr-locked-badge">
                <i class="fa-solid fa-clock"></i> UNDER PROCESSING — DO NOT PAY
              </div>
              <p style="margin:0;font-size:0.82rem;font-weight:600;color:#630b1e;max-width:290px;line-height:1.45;">
                Payment gateway is currently being finalized. Please do not scan or transfer money right now.
              </p>
            </div>
            <div class="royal-qr-price"><i class="fa-solid fa-indian-rupee-sign"></i> ${PRICE_INR}/- <span style="font-size:0.78rem;font-weight:600;color:#7c5b22;">(One-Time)</span></div>
            <img class="royal-qr-img" src="${QR_IMAGE_PATH}" alt="UPI QR (Under Processing)" />
            <div class="royal-upi-row">
              <span class="royal-upi-pill">${UPI_ID}</span>
            </div>
          </div>

          <form class="royal-saas-form" id="rsPayForm">
            <div class="royal-saas-err" id="rsErr"></div>
            <button type="submit" class="royal-saas-submit" id="rsSubmitBtn" disabled>
              <i class="fa-solid fa-clock"></i> Under Processing — Payments Disabled
            </button>
          </form>

          <div style="margin-top:14px;padding-top:14px;border-top:1px dashed #d9c39b;">
            <a class="royal-saas-secondary" href="admin.html">
              <i class="fa-solid fa-user-shield"></i> Admin Dashboard (Owner Free Access)
            </a>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const closeBtn = document.getElementById('rsCloseBtn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        closeModal();
        if (RY.mode === 'edit' && !isUnlockedForEdit()) {
          location.href = location.pathname;
        }
      });
    }

    const resumeBtn = document.getElementById('rsResumeBtn');
    if (resumeBtn) {
      resumeBtn.addEventListener('click', () => {
        closeModal();
        if (RY.mode !== 'edit') {
          location.href = location.pathname + '?edit=1';
        }
      });
    }

    const startFreshBtn = document.getElementById('rsStartFreshBtn');
    if (startFreshBtn) {
      startFreshBtn.addEventListener('click', () => {
        clearPaidSession();
        localStorage.removeItem(RY.STORAGE_KEY);
        document.getElementById('rsPayFormWrap').style.display = 'block';
        startFreshBtn.parentElement.parentElement.style.display = 'none';
      });
    }

    const copyBtn = document.getElementById('rsCopyUpi');
    if (copyBtn) copyBtn.addEventListener('click', () => copyText(UPI_ID, copyBtn));

    const form = document.getElementById('rsPayForm');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (PAYMENT_UNDER_PROCESSING) {
          const errEl = document.getElementById('rsErr');
          if (errEl) {
            errEl.textContent = 'Payments are currently disabled while the gateway is under processing.';
            errEl.style.display = 'block';
          }
          return;
        }
        const errEl = document.getElementById('rsErr');
        const submitBtn = document.getElementById('rsSubmitBtn');
        const payerName = document.getElementById('rsName').value.trim();
        const payerPhone = document.getElementById('rsPhone').value.trim();
        const utr = document.getElementById('rsUtr').value.trim();
        const proofFile = document.getElementById('rsProof').files[0];

        errEl.style.display = 'none';

        if (payerName.length < 2) {
          errEl.textContent = 'Please enter your full name.';
          errEl.style.display = 'block';
          return;
        }
        if (payerPhone.replace(/[^0-9]/g, '').length < 10) {
          errEl.textContent = 'Please enter a valid 10-digit WhatsApp number.';
          errEl.style.display = 'block';
          return;
        }
        if (!/^[a-zA-Z0-9]{8,32}$/.test(utr)) {
          errEl.textContent = 'Please enter a valid UPI UTR / Reference number (8-32 digits/letters).';
          errEl.style.display = 'block';
          return;
        }

        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Unlocking Editor...';

        const proofDataUrl = await compressScreenshot(proofFile);
        setPaidSession({
          amount: PRICE_INR,
          payerName,
          payerPhone,
          utr,
          proofDataUrl,
          paidAt: new Date().toISOString(),
        });

        // Pre-fill customer's WhatsApp RSVP number if it's still the demo default
        if (RY.config && RY.config.whatsappRSVP && RY.config.whatsappRSVP.phone === '919876543210') {
          const cleanPhone = payerPhone.replace(/[^0-9]/g, '');
          RY.config.whatsappRSVP.phone = cleanPhone.length === 10 ? '91' + cleanPhone : cleanPhone;
          RY.save();
        }

        closeModal();
        if (RY.mode !== 'edit') {
          location.href = location.pathname + '?edit=1';
        }
      });
    }
  }

  function showPublishedModal(result) {
    injectStyles();
    closeModal();
    const shareUrl = result.url;
    const editUrl = result.url + '&edit=1&editKey=' + encodeURIComponent(result.editToken || '');
    const couple = RY.config.title || ((RY.config.groomName || '') + ' & ' + (RY.config.brideName || ''));

    const waText =
      'بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\n\n' +
      'You are cordially invited to celebrate the wedding ceremonies of *' + couple + '*.\n\n' +
      'Open our Royal Digital Wedding Invitation here:\n' + shareUrl;

    const modal = document.createElement('div');
    modal.className = 'royal-saas-modal';
    modal.innerHTML = `
      <div class="royal-saas-dialog" role="dialog" aria-modal="true">
        <button type="button" class="royal-saas-close" id="rsPubClose" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
        <div class="royal-saas-badge"><i class="fa-solid fa-circle-check"></i> Published Successfully</div>
        <h2 class="royal-saas-title">Your Invitation Link Is Live!</h2>
        <p class="royal-saas-sub">Copy and share this personal link with your family and friends on WhatsApp.</p>

        <div class="royal-link-box">
          <input type="text" readonly id="rsFinalLink" value="${esc(shareUrl)}" />
          <button type="button" class="royal-copy-sm" id="rsCopyFinal"><i class="fa-regular fa-copy"></i> Copy</button>
        </div>

        <div style="text-align:left;background:rgba(223,186,83,0.14);border:1px solid rgba(223,186,83,0.45);border-radius:12px;padding:12px;margin-top:10px;">
          <label for="rsGuestInput" style="display:block;font-size:0.76rem;font-weight:700;color:#630b1e;margin-bottom:6px;">
            <i class="fa-solid fa-user-tag"></i> Greet a Guest by Name (Optional)
          </label>
          <div style="display:flex;gap:6px;">
            <input type="text" id="rsGuestInput" placeholder="e.g. Mr. Sharma & Family" style="flex:1;padding:7px 10px;border-radius:8px;border:1px solid #d9c39b;font-size:0.82rem;" />
            <button type="button" class="royal-copy-sm" id="rsCopyGuest"><i class="fa-regular fa-copy"></i> Copy Link</button>
          </div>
        </div>

        <div class="royal-share-grid">
          <a class="royal-wa-publish-btn" href="https://api.whatsapp.com/send?text=${encodeURIComponent(waText)}" target="_blank" rel="noopener">
            <i class="fa-brands fa-whatsapp"></i> Share Invitation on WhatsApp
          </a>
          <a class="royal-saas-submit" href="${esc(shareUrl)}" style="text-decoration:none;">
            <i class="fa-solid fa-up-right-from-square"></i> Open My Live Invitation
          </a>
        </div>

        ${result.editToken ? `
          <div style="text-align:left;margin-top:14px;padding-top:12px;border-top:1px dashed #d9c39b;">
            <p style="margin:0 0 6px;font-size:0.74rem;font-weight:700;color:#630b1e;">
              <i class="fa-solid fa-key"></i> Secret Re-Edit Link (Keep this private to edit later):
            </p>
            <div class="royal-link-box" style="margin:0;">
              <input type="text" readonly value="${esc(editUrl)}" />
              <button type="button" class="royal-copy-sm" id="rsCopyEdit"><i class="fa-regular fa-copy"></i> Copy</button>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    document.body.appendChild(modal);

    document.getElementById('rsPubClose').addEventListener('click', closeModal);
    const copyFinal = document.getElementById('rsCopyFinal');
    copyFinal.addEventListener('click', () => copyText(shareUrl, copyFinal));

    const copyGuest = document.getElementById('rsCopyGuest');
    copyGuest.addEventListener('click', () => {
      const gName = document.getElementById('rsGuestInput').value.trim();
      const guestUrl = gName ? (shareUrl + '&to=' + encodeURIComponent(gName)) : shareUrl;
      copyText(guestUrl, copyGuest);
    });

    const copyEdit = document.getElementById('rsCopyEdit');
    if (copyEdit) copyEdit.addEventListener('click', () => copyText(editUrl, copyEdit));
  }

  function showErrorModal(title, message) {
    injectStyles();
    closeModal();
    const modal = document.createElement('div');
    modal.className = 'royal-saas-modal';
    modal.innerHTML = `
      <div class="royal-saas-dialog" role="dialog" aria-modal="true">
        <button type="button" class="royal-saas-close" id="rsErrClose" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
        <div class="royal-saas-badge"><i class="fa-solid fa-triangle-exclamation"></i> Action Needed</div>
        <h2 class="royal-saas-title">${esc(title)}</h2>
        <p class="royal-saas-sub">${esc(message)}</p>
        <button type="button" class="royal-saas-submit" id="rsErrOk">
          <i class="fa-solid fa-check"></i> Okay
        </button>
      </div>
    `;
    document.body.appendChild(modal);
    document.getElementById('rsErrClose').addEventListener('click', closeModal);
    document.getElementById('rsErrOk').addEventListener('click', closeModal);
  }

  async function handleFinalize() {
    const isAdminUnlocked = window.__ROYAL_ADMIN_UNLOCKED__ === true;
    const paidSession = getPaidSession();
    if (!isAdminUnlocked && !paidSession && !(RY.isCustomerInvite && RY.activeEditKey)) {
      openPaymentModal({ allowClose: true });
      return;
    }

    injectStyles();
    closeModal();
    const loadingModal = document.createElement('div');
    loadingModal.className = 'royal-saas-modal';
    loadingModal.innerHTML = `
      <div class="royal-saas-dialog" style="max-width:360px;">
        <div style="font-size:2.2rem;color:#630b1e;margin-bottom:12px;">
          <i class="fa-solid fa-spinner fa-spin"></i>
        </div>
        <h2 class="royal-saas-title" style="font-size:1.5rem;">Publishing Your Card...</h2>
        <p class="royal-saas-sub" style="margin:0;">Uploading photos &amp; generating your personal shareable wedding link.</p>
      </div>
    `;
    document.body.appendChild(loadingModal);

    try {
      RY.syncDerived();
      const cfgCopy = JSON.parse(JSON.stringify(RY.config));
      await ensureUploadedImages(cfgCopy);

      const res = await fetch('/api/invites', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config: cfgCopy,
          payment: isAdminUnlocked ? {} : (paidSession || {}),
          adminFree: isAdminUnlocked,
          editInviteId: RY.activeInviteId || '',
          editKey: RY.activeEditKey || '',
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        if (data.error === 'KV_NOT_CONFIGURED') {
          showErrorModal(
            'Cloudflare Storage Setup Pending',
            'The site owner needs to bind the INVITES_KV namespace in Cloudflare Dashboard -> Workers -> Settings -> Bindings (see admin.html for 1-minute steps).'
          );
          return;
        }
        if (res.status === 402) {
          closeModal();
          openPaymentModal({ allowClose: true });
          return;
        }
        showErrorModal('Could Not Publish', data.message || 'Please check your internet connection and try again.');
        return;
      }

      try {
        localStorage.setItem(PUBLISHED_KEY, JSON.stringify(data));
      } catch (_) {}
      showPublishedModal(data);
    } catch (_) {
      showErrorModal('Network Error', 'Unable to connect to the server. Make sure the site is deployed on Cloudflare Workers.');
    }
  }

  function renderBlockedNotice(isDisabled) {
    injectStyles();
    const screen = document.createElement('div');
    screen.className = 'royal-blocked-screen';
    screen.innerHTML = `
      <div class="royal-blocked-card">
        <i class="fa-solid ${isDisabled ? 'fa-pause-circle' : 'fa-envelope-open-text'}"></i>
        <h2 style="font-family:'Cormorant Garamond',serif;font-size:2rem;color:#dfba53;margin:0 0 10px;">
          ${isDisabled ? 'Invitation Currently Paused' : 'Invitation Link Not Found'}
        </h2>
        <p style="font-size:0.9rem;line-height:1.55;margin:0 0 20px;color:rgba(250,246,238,0.88);">
          ${isDisabled
            ? 'This wedding invitation is temporarily paused or awaiting payment verification by the administrator.'
            : 'We could not find an invitation at this link. Want to create your own Royal Wedding Invitation?'}
        </p>
        <a href="/" style="display:inline-flex;align-items:center;gap:8px;padding:11px 22px;border-radius:999px;background:#dfba53;color:#3e0510;font-weight:700;text-decoration:none;">
          <i class="fa-solid fa-crown"></i> View Demo &amp; Create Yours
        </a>
      </div>
    `;
    document.body.appendChild(screen);
  }

  function init() {
    if (window.__ROYAL_INVITE_DISABLED__) {
      renderBlockedNotice(true);
      return;
    }
    if (window.__ROYAL_INVITE_NOT_FOUND__) {
      renderBlockedNotice(false);
      return;
    }

    injectStyles();

    // Protect ?edit=1 unless customer paid ₹299 or has valid re-edit link
    if (RY.mode === 'edit' && !isUnlockedForEdit()) {
      openPaymentModal({ allowClose: true });
      return;
    }

    // Hide Admin footer button on published customer links so wedding guests don't see it
    if (RY.isCustomerInvite) {
      const admFooterBtn = document.getElementById('royalAdminFooterBtn');
      if (admFooterBtn) admFooterBtn.style.display = 'none';
    }

    // Show top-left Demo Action Cluster ("Edit / Make Yours" + "Admin Dashboard") ONLY on the main demo view
    if (RY.mode === 'view' && !RY.isCustomerInvite) {
      const wrap = document.createElement('div');
      wrap.className = 'royal-top-actions';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'royal-customize-cta';
      btn.id = 'royalCustomizeBtn';
      if (window.__ROYAL_ADMIN_UNLOCKED__ === true) {
        btn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i><span>Admin Free Editor</span>';
        btn.addEventListener('click', () => {
          location.href = location.pathname + '?edit=1';
        });
      } else {
        btn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i><span>Edit / Make Yours (₹' + PRICE_INR + ')</span>';
        btn.addEventListener('click', () => openPaymentModal({ allowClose: true }));
      }
      wrap.appendChild(btn);

      const admLink = document.createElement('a');
      admLink.href = 'admin.html';
      admLink.className = 'royal-admin-pill';
      admLink.id = 'royalAdminTopBtn';
      admLink.innerHTML = '<i class="fa-solid fa-user-shield" aria-hidden="true"></i><span>Admin Dashboard</span>';
      wrap.appendChild(admLink);

      document.body.appendChild(wrap);
    }
  }

  window.RoyalSaaS = {
    openPaymentModal,
    handleFinalize,
    getPaidSession,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
