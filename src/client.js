import { add, multiply, isEven } from "./lib/index.js";

function updateCalculation() {
  const aInput = document.getElementById("num-a");
  const bInput = document.getElementById("num-b");
  const output = document.getElementById("calc-output");
  if (!aInput || !bInput || !output) {
    return;
  }

  const a = Number(aInput.value);
  const b = Number(bInput.value);
  const sum = add(a, b);
  const product = multiply(a, b);
  const evenLabel = Number.isInteger(sum) ? (isEven(sum) ? "even" : "odd") : "non-integer";

  output.textContent = `add(${a}, ${b}) = ${sum} (${evenLabel}), multiply(${a}, ${b}) = ${product}`;
}

const button = document.getElementById("calc-btn");
if (button) {
  button.addEventListener("click", updateCalculation);
  updateCalculation();
}
