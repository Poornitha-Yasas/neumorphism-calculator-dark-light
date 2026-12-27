/* Neumorphism Calculator Dark & Light */

const metaScheme = document.querySelector('meta[name="color-scheme"]');
const themeToggle = document.getElementById('themeToggle');
const themeLabel = document.getElementById('themeLabel');
const displayArea = document.getElementById('displayArea');
const valueEl = document.getElementById('value');
const expressionEl = document.getElementById('expression');
const clearBtn = document.getElementById('clearBtn');
const historyToggle = document.getElementById('historyToggle');
const historyStrip = document.getElementById('historyStrip');
const historyList = document.getElementById('historyList');
const historyCount = document.getElementById('historyCount');
const historyClear = document.getElementById('historyClear');
const opButtons = document.querySelectorAll('.op-btn');
const allButtons = document.querySelectorAll('.buttons button');

const OP_SYMBOLS = { '+': '+', '-': '−', '*': '×', '/': '÷' };
const MAX_DIGITS = 12;
const MAX_HISTORY = 5;

let currentInput = '0';
let previousInput = null;
let operation = null;
let lastOperator = null;
let lastOperand = null;
let shouldResetScreen = false;
let errorState = false;
let expressionText = '';
let history = loadHistory();

function loadHistory() {
  try {
    const raw = localStorage.getItem('calc-history');
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, MAX_HISTORY) : [];
  } catch {
    return [];
  }
}

function saveHistory() {
  try {
    localStorage.setItem('calc-history', JSON.stringify(history));
  } catch {}
}

/* Theme management respecting system preference + manual override */
function getEffectiveScheme() {
  if (metaScheme.content === 'dark' || metaScheme.content === 'light') {
    return metaScheme.content;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function syncThemeUI() {
  const isDark = getEffectiveScheme() === 'dark';
  themeToggle.checked = isDark;
  themeToggle.setAttribute('aria-checked', String(isDark));
  themeLabel.textContent = isDark ? 'Dark' : 'Light';
}

themeToggle.addEventListener('change', () => {
  const target = themeToggle.checked ? 'dark' : 'light';
  const system = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  try {
    if (target === system) {
      localStorage.removeItem('calc-color-scheme');
      metaScheme.content = 'light dark';
    } else {
      localStorage.setItem('calc-color-scheme', target);
      metaScheme.content = target;
    }
  } catch {
    metaScheme.content = target;
  }
  syncThemeUI();
});

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncThemeUI);
window.addEventListener('storage', (e) => {
  if (e.key === 'calc-color-scheme') {
    metaScheme.content = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'light dark';
    syncThemeUI();
  }
});

/* Formatting helpers */
function formatNumber(raw) {
  if (raw === '' || raw == null) return '0';
  if (raw === '-') return '−0';
  if (raw === 'Error' || raw.startsWith('Cannot')) return raw;

  const num = Number(raw);
  if (!Number.isFinite(num)) return 'Overflow';

  const abs = Math.abs(num);
  const str = String(raw);

  // Preserve trailing dot or trailing zeros during active typing
  if (!shouldResetScreen && (str.endsWith('.') || (str.includes('.') && str.endsWith('0')))) {
    const [intPart, decPart] = str.split('.');
    const formattedInt = formatIntPart(intPart);
    return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
  }

  if (abs !== 0 && (abs >= 1e12 || abs < 1e-8)) {
    return num.toExponential(6).replace(/\.?0+e/, 'e');
  }

  const normalized = cleanPrecision(num).toString();
  const [intPart, decPart] = normalized.split('.');
  const formattedInt = formatIntPart(intPart);
  return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
}

function formatIntPart(intStr) {
  const neg = intStr.startsWith('-');
  const digits = neg ? intStr.slice(1) : intStr;
  const withCommas = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return neg ? `−${withCommas}` : withCommas;
}

function cleanPrecision(num) {
  if (!Number.isFinite(num)) return num;
  const rounded = Number(num.toPrecision(12));
  return Object.is(rounded, -0) ? 0 : rounded;
}

function compute(a, b, op) {
  const x = Number(a);
  const y = Number(b);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return { error: 'Error' };

  let result;
  switch (op) {
    case '+': result = x + y; break;
    case '-': result = x - y; break;
    case '*': result = x * y; break;
    case '/':
      if (y === 0) return { error: 'Cannot divide by 0' };
      result = x / y;
      break;
    default:
      return { value: y };
  }

  if (!Number.isFinite(result)) return { error: 'Overflow' };
  return { value: cleanPrecision(result) };
}

/* UI Rendering */
function updateDisplay() {
  displayArea.classList.toggle('has-error', errorState);
  const displayText = errorState ? currentInput : formatNumber(currentInput);
  valueEl.textContent = displayText;

  valueEl.classList.remove('is-med', 'is-small');
  if (!errorState) {
    const len = displayText.length;
    if (len > 14) valueEl.classList.add('is-small');
    else if (len > 10) valueEl.classList.add('is-med');
  }

  if (operation && previousInput !== null && !errorState) {
    expressionEl.textContent = `${formatNumber(previousInput)} ${OP_SYMBOLS[operation]}`;
  } else {
    expressionEl.textContent = expressionText;
  }

  const isDirty = errorState || currentInput !== '0' || previousInput !== null || expressionText !== '';
  clearBtn.textContent = isDirty ? 'C' : 'AC';
  clearBtn.setAttribute('aria-label', isDirty ? 'Clear' : 'All Clear');

  opButtons.forEach((btn) => {
    const active = operation !== null && shouldResetScreen && btn.dataset.action === operation;
    btn.classList.toggle('is-selected', active);
  });

  valueEl.scrollLeft = valueEl.scrollWidth;
}

function renderHistory() {
  historyCount.textContent = String(history.length);
  historyList.innerHTML = '';

  if (history.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'history-empty';
    empty.textContent = 'No calculations yet';
    historyList.appendChild(empty);
    return;
  }

  history.forEach((entry) => {
    const li = document.createElement('li');
    li.className = 'history-item';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.title = 'Use result';

    const exprSpan = document.createElement('span');
    exprSpan.textContent = entry.expr;
    const resStrong = document.createElement('strong');
    resStrong.textContent = formatNumber(entry.result);

    btn.append(exprSpan, resStrong);
    btn.addEventListener('click', () => {
      currentInput = String(entry.result);
      errorState = false;
      shouldResetScreen = true;
      expressionText = `${entry.expr} =`;
      updateDisplay();
    });
    li.appendChild(btn);
    historyList.appendChild(li);
  });
}

function pushHistory(expr, result) {
  history.unshift({ expr, result: String(result) });
  if (history.length > MAX_HISTORY) history.pop();
  saveHistory();
  renderHistory();
}

/* Input handling */
function clearAll() {
  currentInput = '0';
  previousInput = null;
  operation = null;
  lastOperator = null;
  lastOperand = null;
  shouldResetScreen = false;
  errorState = false;
  expressionText = '';
}

function setError(message) {
  currentInput = message;
  previousInput = null;
  operation = null;
  lastOperator = null;
  lastOperand = null;
  shouldResetScreen = true;
  errorState = true;
  expressionText = '';
}

function handleAction(action) {
  if (action === 'clear') {
    clearAll();
    updateDisplay();
    return;
  }

  if (errorState && !/^[0-9.]$/.test(action)) {
    if (action === 'backspace') clearAll();
    updateDisplay();
    return;
  }

  if (action === 'backspace') {
    if (shouldResetScreen) {
      currentInput = '0';
      shouldResetScreen = false;
    } else if (currentInput.length <= 1 || (currentInput.length === 2 && currentInput.startsWith('-'))) {
      currentInput = '0';
    } else {
      currentInput = currentInput.slice(0, -1);
    }
  } else if (action === 'negate') {
    if (currentInput !== '0' && currentInput !== '') {
      const toggled = currentInput.startsWith('-') ? currentInput.slice(1) : `-${currentInput}`;
      currentInput = toggled === '-0' ? '0' : toggled;
    }
  } else if (action === '%') {
    const num = Number(currentInput);
    if (Number.isFinite(num)) {
      if (previousInput !== null && (operation === '+' || operation === '-')) {
        currentInput = String(cleanPrecision((Number(previousInput) * num) / 100));
      } else {
        currentInput = String(cleanPrecision(num / 100));
      }
      shouldResetScreen = true;
    }
  } else if (action in OP_SYMBOLS) {
    if (previousInput !== null && operation && !shouldResetScreen) {
      const expr = `${formatNumber(previousInput)} ${OP_SYMBOLS[operation]} ${formatNumber(currentInput)}`;
      const res = compute(previousInput, currentInput, operation);
      if (res.error) {
        setError(res.error);
        updateDisplay();
        return;
      }
      pushHistory(expr, res.value);
      currentInput = String(res.value);
    }
    previousInput = currentInput;
    operation = action;
    lastOperator = null;
    lastOperand = null;
    shouldResetScreen = true;
    expressionText = '';
  } else if (action === '=') {
    if (operation !== null && previousInput !== null) {
      const right = currentInput;
      const expr = `${formatNumber(previousInput)} ${OP_SYMBOLS[operation]} ${formatNumber(right)}`;
      const res = compute(previousInput, right, operation);
      if (res.error) {
        setError(res.error);
        updateDisplay();
        return;
      }
      lastOperator = operation;
      lastOperand = right;
      currentInput = String(res.value);
      expressionText = `${expr} =`;
      pushHistory(expr, res.value);
      previousInput = null;
      operation = null;
      shouldResetScreen = true;
    } else if (lastOperator && lastOperand !== null) {
      const expr = `${formatNumber(currentInput)} ${OP_SYMBOLS[lastOperator]} ${formatNumber(lastOperand)}`;
      const res = compute(currentInput, lastOperand, lastOperator);
      if (res.error) {
        setError(res.error);
        updateDisplay();
        return;
      }
      currentInput = String(res.value);
      expressionText = `${expr} =`;
      pushHistory(expr, res.value);
      shouldResetScreen = true;
    }
  } else if (/^[0-9.]$/.test(action)) {
    if (errorState || shouldResetScreen) {
      currentInput = action === '.' ? '0.' : action;
      errorState = false;
      shouldResetScreen = false;
      if (operation === null) expressionText = '';
    } else {
      if (action === '.' && currentInput.includes('.')) return;
      const digitsOnly = currentInput.replace(/[-.]/g, '');
      if (action !== '.' && digitsOnly.length >= MAX_DIGITS) return;
      currentInput = currentInput === '0' && action !== '.' ? action : currentInput + action;
    }
  }

  updateDisplay();
}

/* Events */
allButtons.forEach((btn) => {
  btn.addEventListener('click', () => handleAction(btn.dataset.action));
});

historyToggle.addEventListener('click', () => {
  const expanded = historyToggle.getAttribute('aria-expanded') === 'true';
  historyToggle.setAttribute('aria-expanded', String(!expanded));
  historyStrip.hidden = expanded;
});

historyClear.addEventListener('click', () => {
  history = [];
  saveHistory();
  renderHistory();
});

const KEY_TO_ACTION = {
  '0': '0', '1': '1', '2': '2', '3': '3', '4': '4',
  '5': '5', '6': '6', '7': '7', '8': '8', '9': '9',
  '.': '.', ',': '.',
  '+': '+', '-': '-', '*': '*', 'x': '*', 'X': '*', '/': '/',
  'Enter': '=', '=': '=',
  'Backspace': 'backspace',
  'Delete': 'clear',
  'Escape': 'clear',
  'c': 'clear', 'C': 'clear',
  '%': '%',
};

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const action = KEY_TO_ACTION[e.key];
  if (!action) return;

  e.preventDefault();
  handleAction(action);

  const btn = document.querySelector(`.buttons button[data-action="${action}"]`);
  if (btn) {
    btn.classList.add('is-active');
    window.setTimeout(() => btn.classList.remove('is-active'), 130);
  }
});

syncThemeUI();
renderHistory();
updateDisplay();
