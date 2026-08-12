const screen = document.querySelector("#screen");
const expression = document.querySelector("#expression");
const historyList = document.querySelector("#historyList");
const emptyHistory = document.querySelector("#emptyHistory");
const clearHistoryButton = document.querySelector("#clearHistory");

let current = "0";
let previous = null;
let operator = null;
let replaceCurrent = false;
let history = loadHistory();

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem("simple-calculator-history")) || [];
  } catch {
    return [];
  }
}

function saveHistory() {
  try {
    localStorage.setItem("simple-calculator-history", JSON.stringify(history));
  } catch {
  }
}

function formatNumber(number) {
  if (!Number.isFinite(number)) return "Error";
  return String(Number.parseFloat(number.toPrecision(12)));
}

function updateDisplay() {
  screen.textContent = current;
  expression.textContent = previous !== null && operator
    ? `${formatNumber(previous)} ${operator}`
    : "";
}

function renderHistory() {
  emptyHistory.hidden = history.length > 0;
  clearHistoryButton.hidden = history.length === 0;
  historyList.replaceChildren();

  history.forEach((item) => {
    const row = document.createElement("li");
    const calculation = document.createElement("span");
    const result = document.createElement("strong");

    calculation.textContent = item.calculation;
    result.textContent = `= ${item.result}`;
    row.append(calculation, result);
    historyList.append(row);
  });
}

function inputNumber(number) {
  if (replaceCurrent || current === "Error") {
    current = number;
    replaceCurrent = false;
  } else if (current === "0") {
    current = number;
  } else if (current.length < 12) {
    current += number;
  }
  updateDisplay();
}

function inputDecimal() {
  if (replaceCurrent || current === "Error") {
    current = "0.";
    replaceCurrent = false;
  } else if (!current.includes(".")) {
    current += ".";
  }
  updateDisplay();
}

function clearCalculator() {
  current = "0";
  previous = null;
  operator = null;
  replaceCurrent = false;
  updateDisplay();
}

function deleteDigit() {
  if (replaceCurrent || current === "Error") return;
  current = current.length > 1 ? current.slice(0, -1) : "0";
  updateDisplay();
}

function calculate(left, right, symbol) {
  if (symbol === "+") return left + right;
  if (symbol === "−") return left - right;
  if (symbol === "×") return left * right;
  return right === 0 ? NaN : left / right;
}

function chooseOperator(nextOperator) {
  if (current === "Error") clearCalculator();

  if (previous !== null && operator && !replaceCurrent) {
    const result = calculate(previous, Number(current), operator);
    current = formatNumber(result);
    previous = Number.isFinite(result) ? result : null;
  } else {
    previous = Number(current);
  }

  if (current === "Error") {
    operator = null;
  } else {
    operator = nextOperator;
    replaceCurrent = true;
  }
  updateDisplay();
}

function showResult() {
  if (previous === null || !operator || current === "Error") return;

  const right = Number(current);
  const calculation = `${formatNumber(previous)} ${operator} ${formatNumber(right)}`;
  const result = formatNumber(calculate(previous, right, operator));

  current = result;
  previous = null;
  operator = null;
  replaceCurrent = true;

  history.unshift({ calculation, result });
  saveHistory();
  renderHistory();
  updateDisplay();
}

document.querySelector(".keys").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const { action, value } = button.dataset;
  if (action === "number") inputNumber(value);
  if (action === "decimal") inputDecimal();
  if (action === "operator") chooseOperator(value);
  if (action === "equals") showResult();
  if (action === "clear") clearCalculator();
  if (action === "delete") deleteDigit();
});

clearHistoryButton.addEventListener("click", () => {
  history = [];
  saveHistory();
  renderHistory();
});

window.addEventListener("keydown", (event) => {
  if (/^[0-9]$/.test(event.key)) inputNumber(event.key);
  else if (event.key === ".") inputDecimal();
  else if (event.key === "+") chooseOperator("+");
  else if (event.key === "-") chooseOperator("−");
  else if (event.key === "*") chooseOperator("×");
  else if (event.key === "/") chooseOperator("÷");
  else if (event.key === "Enter" || event.key === "=") showResult();
  else if (event.key === "Backspace") deleteDigit();
  else if (event.key === "Escape") clearCalculator();
  else return;

  event.preventDefault();
});

updateDisplay();
renderHistory();
