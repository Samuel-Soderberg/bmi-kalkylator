'use strict';

const MIN_BMI = 12;
const MAX_BMI = 45;
const MIN_REASONABLE_WEIGHT = 20;
const MAX_REASONABLE_WEIGHT = 350;
const MIN_REASONABLE_HEIGHT = 100;
const MAX_REASONABLE_HEIGHT = 250;
const GAUGE_CX = 160;
const GAUGE_CY = 154;
const GAUGE_RADIUS = 124;
const SEGMENT_GAP_DEG = 1.4;

const CATEGORIES = [
  { id: 'undervikt',  label: 'Undervikt',       color: '#3B82F6', min: MIN_BMI, max: 18.5 },
  { id: 'normalvikt', label: 'Normalvikt',      color: '#22C55E', min: 18.5,    max: 25.0 },
  { id: 'overvikt',   label: 'Övervikt',        color: '#F59E0B', min: 25.0,    max: 30.0 },
  { id: 'fetma1',     label: 'Obesitas klass I',   color: '#F97316', min: 30.0,    max: 35.0 },
  { id: 'fetma2',     label: 'Obesitas klass II',  color: '#EF4444', min: 35.0,    max: 40.0 },
  { id: 'fetma3',     label: 'Obesitas klass III', color: '#991B1B', min: 40.0,    max: MAX_BMI }
];

/**
 * Parses a localized decimal input (supports both "." and ",") into a positive finite number.
 * Returns null for empty, zero, negative, or malformed inputs.
 */
function parsePositiveDecimal(raw) {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const normalized = trimmed.replace(',', '.');
  if (!/^\d+(?:\.\d+)?$/.test(normalized)) return null;

  const value = Number(normalized);
  if (!Number.isFinite(value) || value <= 0) return null;
  return value;
}

/**
 * Calculates BMI from weight (kg) and height (cm).
 */
function calculateBmi(weightKg, heightCm) {
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}

/**
 * Checks whether weight (kg) and height (cm) fall within reasonable human ranges.
 */
function isReasonableWeight(weightKg) {
  return weightKg >= MIN_REASONABLE_WEIGHT && weightKg <= MAX_REASONABLE_WEIGHT;
}

function isReasonableHeight(heightCm) {
  return heightCm >= MIN_REASONABLE_HEIGHT && heightCm <= MAX_REASONABLE_HEIGHT;
}

/**
 * Evaluates weight (kg) and height (cm) for unreasonable values and whether swapping fixes them.
 * Returns null if both values are reasonable, otherwise { message, canSwap }.
 */
function getValueWarning(weightKg, heightCm) {
  const weightOk = isReasonableWeight(weightKg);
  const heightOk = isReasonableHeight(heightCm);

  if (weightOk && heightOk) {
    return null;
  }

  const swappedOk = isReasonableWeight(heightCm) && isReasonableHeight(weightKg);
  if (swappedOk) {
    return {
      message: 'Ovanliga värden – de ser rimliga ut om de byter plats.',
      canSwap: true
    };
  }

  if (!weightOk && !heightOk) {
    return {
      message: 'Ovanliga värden. Kontrollera att du angett vikt i kg och längd i cm.',
      canSwap: false
    };
  }

  if (!weightOk) {
    return {
      message: 'Ovanlig vikt. Kontrollera att du angett vikten i kg.',
      canSwap: false
    };
  }

  return {
    message: 'Ovanlig längd. Kontrollera att du angett längden i cm.',
    canSwap: false
  };
}

/**
 * Maps a BMI value to an angle in degrees between -90 (left) and +90 (right).
 */
function bmiToAngle(bmi) {
  const clamped = Math.min(Math.max(bmi, MIN_BMI), MAX_BMI);
  const ratio = (clamped - MIN_BMI) / (MAX_BMI - MIN_BMI);
  return -90 + ratio * 180;
}

/**
 * Returns the Swedish/WHO category for a rounded 1-decimal BMI value.
 */
function getCategory(roundedBmi) {
  if (roundedBmi < 18.5) return CATEGORIES[0];
  if (roundedBmi < 25.0) return CATEGORIES[1];
  if (roundedBmi < 30.0) return CATEGORIES[2];
  if (roundedBmi < 35.0) return CATEGORIES[3];
  if (roundedBmi < 40.0) return CATEGORIES[4];
  return CATEGORIES[5];
}

/**
 * Formats a rounded BMI number using a Swedish decimal comma with 1 decimal place.
 */
function formatSwedishBmi(roundedBmi) {
  return roundedBmi.toFixed(1).replace('.', ',');
}

/**
 * Converts a gauge angle (-90..+90 where 0 is top center) to SVG coordinates.
 */
function polarToCartesian(cx, cy, radius, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad)
  };
}

/**
 * Builds an SVG arc path from startAngle to endAngle.
 */
function describeArc(cx, cy, radius, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, radius, startAngle);
  const end = polarToCartesian(cx, cy, radius, endAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

function initApp() {
  const weightInput = document.getElementById('weight');
  const heightInput = document.getElementById('height');
  const gaugeSection = document.getElementById('gauge-section');
  const gaugeSvg = document.getElementById('bmi-gauge');
  const segmentsGroup = document.getElementById('gauge-segments');
  const needleGroup = document.getElementById('gauge-needle');
  const bmiValueEl = document.getElementById('bmi-value');
  const bmiCategoryEl = document.getElementById('bmi-category');
  const warningBannerEl = document.getElementById('value-warning');
  const warningTextEl = document.getElementById('warning-text');
  const swapBtnEl = document.getElementById('swap-btn');

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const segmentPaths = new Map();

  // Render the 6 color-coded arc segments along the 180° semicircle.
  CATEGORIES.forEach((cat, index) => {
    const rawStart = bmiToAngle(cat.min);
    const rawEnd = bmiToAngle(cat.max);
    const startAngle = index === 0 ? rawStart : rawStart + SEGMENT_GAP_DEG / 2;
    const endAngle = index === CATEGORIES.length - 1 ? rawEnd : rawEnd - SEGMENT_GAP_DEG / 2;

    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', describeArc(GAUGE_CX, GAUGE_CY, GAUGE_RADIUS, startAngle, endAngle));
    path.setAttribute('stroke', cat.color);
    path.setAttribute('class', 'gauge-segment');
    path.dataset.category = cat.id;

    segmentsGroup.appendChild(path);
    segmentPaths.set(cat.id, path);
  });

  function setNeutralState() {
    gaugeSection.dataset.state = 'empty';
    bmiValueEl.textContent = '–';
    bmiCategoryEl.hidden = true;
    bmiCategoryEl.textContent = '';
    delete bmiCategoryEl.dataset.category;
    gaugeSvg.setAttribute('aria-label', 'BMI-mätare: inget värde beräknat');
    warningBannerEl.hidden = true;
    swapBtnEl.hidden = true;
    warningTextEl.textContent = '';

    segmentPaths.forEach((path) => path.classList.remove('is-active'));
  }

  function update() {
    const weight = parsePositiveDecimal(weightInput.value);
    const height = parsePositiveDecimal(heightInput.value);

    if (weight === null || height === null) {
      setNeutralState();
      return;
    }

    const rawBmi = calculateBmi(weight, height);
    if (!Number.isFinite(rawBmi) || rawBmi <= 0) {
      setNeutralState();
      return;
    }

    const roundedBmi = Math.round(rawBmi * 10) / 10;
    const category = getCategory(roundedBmi);
    const formattedBmi = formatSwedishBmi(roundedBmi);
    const angle = bmiToAngle(rawBmi);

    gaugeSection.dataset.state = 'active';
    needleGroup.style.transform = `rotate(${angle.toFixed(2)}deg)`;
    bmiValueEl.textContent = formattedBmi;

    bmiCategoryEl.textContent = category.label;
    bmiCategoryEl.dataset.category = category.id;
    bmiCategoryEl.hidden = false;

    gaugeSvg.setAttribute('aria-label', `BMI ${formattedBmi}, ${category.label}`);

    segmentPaths.forEach((path, id) => {
      const isActive = id === category.id;
      path.classList.toggle('is-active', isActive);
      if (isActive) {
        segmentsGroup.appendChild(path);
      }
    });

    const warning = getValueWarning(weight, height);
    if (warning) {
      warningTextEl.textContent = warning.message;
      swapBtnEl.hidden = !warning.canSwap;
      warningBannerEl.hidden = false;
    } else {
      warningBannerEl.hidden = true;
      swapBtnEl.hidden = true;
      warningTextEl.textContent = '';
    }
  }

  swapBtnEl.addEventListener('click', () => {
    const prevWeight = weightInput.value;
    weightInput.value = heightInput.value;
    heightInput.value = prevWeight;
    update();
  });

  weightInput.addEventListener('input', update);
  heightInput.addEventListener('input', update);

  // Move to the next field when pressing Enter.
  weightInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      heightInput.focus();
      heightInput.select();
    }
  });

  heightInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      heightInput.blur();
    }
  });

  // Auto-focus and enter into the first field when typing anywhere on the page.
  document.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key.length !== 1) return;

    const active = document.activeElement;
    if (active === weightInput || active === heightInput) return;

    if (/[\d.,]/.test(event.key)) {
      weightInput.focus();
    }
  });

  // Prevent accidental form submission on Enter.
  weightInput.form.addEventListener('submit', (event) => event.preventDefault());

  // Run once on load in case the browser restored previous input values.
  update();
}

if (typeof document !== 'undefined') {
  initApp();
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    parsePositiveDecimal,
    calculateBmi,
    bmiToAngle,
    getCategory,
    formatSwedishBmi,
    isReasonableWeight,
    isReasonableHeight,
    getValueWarning,
    CATEGORIES,
    MIN_BMI,
    MAX_BMI
  };
}
