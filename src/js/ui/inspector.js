import { ACCENT_PALETTES, DEFAULT_SEQUENCE_CONFIG } from '../config/defaults.js';

/**
 * Touch-friendly slide-up Sequence Inspector (side drawer on desktop).
 * Lets users customize text copy, color palette, transition pace,
 * film grain, dust atmosphere, and safe-zone guides live.
 */
export function createInspector({ state, onApply, onReset, showToast }) {
  const btnOpen = document.getElementById('btn-customize');
  const btnClose = document.getElementById('btn-close-sheet');
  const sheet = document.getElementById('customize-sheet');
  const scrim = document.getElementById('sheet-scrim');
  const swatchContainer = document.getElementById('accent-swatches');

  const inputTitle1 = document.getElementById('input-title-1');
  const inputTitle2 = document.getElementById('input-title-2');
  const inputSubtitle = document.getElementById('input-subtitle');
  const inputLocation = document.getElementById('input-location');
  const inputQuote1 = document.getElementById('input-quote-1');
  const inputQuote2 = document.getElementById('input-quote-2');
  const inputChapter = document.getElementById('input-chapter');
  const inputCredit = document.getElementById('input-credit');
  const inputPace = document.getElementById('input-pace');
  const valuePace = document.getElementById('value-pace');

  const toggleGrain = document.getElementById('toggle-grain');
  const toggleAtmosphere = document.getElementById('toggle-atmosphere');
  const toggleSafezoneSheet = document.getElementById('toggle-safezone-sheet');

  const btnApply = document.getElementById('btn-apply-config');
  const btnReset = document.getElementById('btn-reset-config');
  const btnCopy = document.getElementById('btn-copy-config');

  let selectedAccentId = state.get().accentId;

  // Build accent swatch buttons once
  swatchContainer.innerHTML = '';
  const swatchButtons = ACCENT_PALETTES.map((palette) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-btn';
    btn.setAttribute('role', 'radio');
    btn.dataset.accentId = palette.id;
    btn.innerHTML = `<span class="swatch-dot" style="background:${palette.hex};"></span><span>${palette.label}</span>`;
    btn.addEventListener('click', () => {
      selectedAccentId = palette.id;
      renderSwatches();
      state.update({ accentId: palette.id });
    });
    swatchContainer.appendChild(btn);
    return btn;
  });

  function renderSwatches() {
    swatchButtons.forEach((btn) => {
      const active = btn.dataset.accentId === selectedAccentId;
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }

  function setSwitchState(el, checked) {
    el.setAttribute('aria-checked', String(Boolean(checked)));
  }

  function populateForm(snapshot) {
    inputTitle1.value = snapshot.titleLine1;
    inputTitle2.value = snapshot.titleLine2;
    inputSubtitle.value = snapshot.subtitle;
    inputLocation.value = snapshot.locationMeta;
    inputQuote1.value = snapshot.quoteLine1;
    inputQuote2.value = snapshot.quoteLine2;
    inputChapter.value = snapshot.chapterLabel;
    inputCredit.value = snapshot.creditLine;
    inputPace.value = String(snapshot.pace);
    valuePace.textContent = `${Number(snapshot.pace).toFixed(2)}×`;
    selectedAccentId = snapshot.accentId;
    renderSwatches();
    setSwitchState(toggleGrain, snapshot.grain);
    setSwitchState(toggleAtmosphere, snapshot.atmosphere);
    setSwitchState(toggleSafezoneSheet, snapshot.safeZone);
  }

  function openSheet() {
    populateForm(state.get());
    sheet.removeAttribute('inert');
    sheet.classList.add('is-open');
    scrim.classList.add('is-open');
    sheet.setAttribute('aria-hidden', 'false');
    btnOpen.setAttribute('aria-expanded', 'true');
  }

  function closeSheet() {
    sheet.classList.remove('is-open');
    scrim.classList.remove('is-open');
    sheet.setAttribute('aria-hidden', 'true');
    sheet.setAttribute('inert', '');
    btnOpen.setAttribute('aria-expanded', 'false');
  }

  btnOpen.addEventListener('click', () => {
    if (sheet.classList.contains('is-open')) {
      closeSheet();
    } else {
      openSheet();
    }
  });
  btnClose.addEventListener('click', closeSheet);
  scrim.addEventListener('click', closeSheet);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && sheet.classList.contains('is-open')) {
      closeSheet();
    }
  });

  inputPace.addEventListener('input', () => {
    const nextPace = parseFloat(inputPace.value) || 1;
    valuePace.textContent = `${nextPace.toFixed(2)}×`;
    state.update({ pace: nextPace });
  });

  toggleGrain.addEventListener('click', () => {
    const next = !state.get().grain;
    setSwitchState(toggleGrain, next);
    state.update({ grain: next });
  });

  toggleAtmosphere.addEventListener('click', () => {
    const next = !state.get().atmosphere;
    setSwitchState(toggleAtmosphere, next);
    state.update({ atmosphere: next });
  });

  toggleSafezoneSheet.addEventListener('click', () => {
    const next = !state.get().safeZone;
    setSwitchState(toggleSafezoneSheet, next);
    state.update({ safeZone: next });
  });

  btnApply.addEventListener('click', () => {
    const patch = {
      titleLine1: inputTitle1.value.trim() || DEFAULT_SEQUENCE_CONFIG.titleLine1,
      titleLine2: inputTitle2.value.trim() || DEFAULT_SEQUENCE_CONFIG.titleLine2,
      subtitle: inputSubtitle.value.trim() || DEFAULT_SEQUENCE_CONFIG.subtitle,
      locationMeta: inputLocation.value.trim() || DEFAULT_SEQUENCE_CONFIG.locationMeta,
      quoteLine1: inputQuote1.value.trim() || DEFAULT_SEQUENCE_CONFIG.quoteLine1,
      quoteLine2: inputQuote2.value.trim() || DEFAULT_SEQUENCE_CONFIG.quoteLine2,
      chapterLabel: inputChapter.value.trim() || DEFAULT_SEQUENCE_CONFIG.chapterLabel,
      creditLine: inputCredit.value.trim() || DEFAULT_SEQUENCE_CONFIG.creditLine,
      accentId: selectedAccentId,
      pace: parseFloat(inputPace.value) || 1,
    };
    onApply(patch);
    closeSheet();
    showToast?.('Sequence updated');
  });

  btnReset.addEventListener('click', () => {
    const resetSnapshot = onReset();
    populateForm(resetSnapshot);
    showToast?.('Reset to default sequence');
  });

  btnCopy.addEventListener('click', async () => {
    const json = JSON.stringify(state.get(), null, 2);
    try {
      await navigator.clipboard.writeText(json);
      showToast?.('Config JSON copied');
    } catch {
      window.prompt('Copy your sequence JSON:', json);
    }
  });

  populateForm(state.get());
  sheet.setAttribute('inert', '');

  return {
    open: openSheet,
    close: closeSheet,
    syncState(snapshot) {
      setSwitchState(toggleGrain, snapshot.grain);
      setSwitchState(toggleAtmosphere, snapshot.atmosphere);
      setSwitchState(toggleSafezoneSheet, snapshot.safeZone);
      selectedAccentId = snapshot.accentId;
      renderSwatches();
    },
  };
}
