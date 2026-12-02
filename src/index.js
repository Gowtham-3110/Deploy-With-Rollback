/**
 * Adds two numbers.
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
export function add(a, b) {
  if (typeof a !== "number" || typeof b !== "number") {
    throw new TypeError("Both arguments must be numbers");
  }
  return a + b;
}

/**
 * Subtracts b from a.
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
export function subtract(a, b) {
  if (typeof a !== "number" || typeof b !== "number") {
    throw new TypeError("Both arguments must be numbers");
  }
  return a - b;
}

/**
 * Multiplies two numbers.
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
export function multiply(a, b) {
  if (typeof a !== "number" || typeof b !== "number") {
    throw new TypeError("Both arguments must be numbers");
  }
  return a * b;
}

/**
 * Returns true if the integer is even.
 * @param {number} n
 * @returns {boolean}
 */
export function isEven(n) {
  if (!Number.isInteger(n)) {
    throw new TypeError("Argument must be an integer");
  }
  return n % 2 === 0;
}

/**
 * Builds the release metadata payload embedded into the static deployment artefact.
 * @param {object} options
 * @param {string} options.name
 * @param {string} options.version
 * @param {string} options.commitSha
 * @param {string} options.builtAt
 * @param {string} [options.releaseNote]
 * @returns {object}
 */
export function buildVersionPayload({
  name,
  version,
  commitSha,
  builtAt,
  releaseNote = "Automated main-branch deployment",
}) {
  if (!name || !version || !commitSha || !builtAt) {
    throw new TypeError("name, version, commitSha, and builtAt are required");
  }
  const normalizedSha = String(commitSha).trim();
  return {
    name: String(name),
    version: String(version),
    commitSha: normalizedSha,
    shortSha: normalizedSha.slice(0, 7),
    releaseTag: `deploy-${normalizedSha.slice(0, 7)}`,
    builtAt: String(builtAt),
    releaseNote: String(releaseNote),
  };
}
