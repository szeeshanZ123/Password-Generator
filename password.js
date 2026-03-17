// ====== Element references ======
const passwordOutput = document.getElementById("passwordOutput");
const copyBtn = document.getElementById("copyBtn");
const lengthInput = document.getElementById("lengthInput");
const lowercaseCb = document.getElementById("lowercase");
const uppercaseCb = document.getElementById("uppercase");
const numbersCb = document.getElementById("numbers");
const symbolsCb = document.getElementById("symbols");
const generateBtn = document.getElementById("generateBtn");
const clearBtn = document.getElementById("clearBtn");
const strengthText = document.getElementById("strengthText");
const strengthFill = document.querySelector("#strengthBar .fill");

// ====== Character generator helpers ======
const lowerChars = "abcdefghijklmnopqrstuvwxyz";
const upperChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const numberChars = "0123456789";
const symbolChars = "!@#$%^&*()-_=+[]{};:,.<>/?";

// returns a random character from a string
function randChar(str) {
  return str[Math.floor(Math.random() * str.length)];
}

// Fisher-Yates shuffle for arrays
function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ====== Core password generation ======
function generatePassword() {
  const length = parseInt(lengthInput.value, 10);
  const useLower = lowercaseCb.checked;
  const useUpper = uppercaseCb.checked;
  const useNumber = numbersCb.checked;
  const useSymbol = symbolsCb.checked;

  // validate at least one type selected
  if (!useLower && !useUpper && !useNumber && !useSymbol) {
    alert("Please select at least one character type.");
    return "";
  }

  // ensure length is within allowed bounds
  const minLen = 4,
    maxLen = 64;
  const finalLen = Math.max(
    minLen,
    Math.min(maxLen, isNaN(length) ? 16 : length)
  );

  const selectedPools = [];
  if (useLower) selectedPools.push(lowerChars);
  if (useUpper) selectedPools.push(upperChars);
  if (useNumber) selectedPools.push(numberChars);
  if (useSymbol) selectedPools.push(symbolChars);

  // Guarantee at least one char from each selected type
  const guaranteed = selectedPools.map((pool) => randChar(pool));

  // Fill the rest randomly from combined pool
  const combined = selectedPools.join("");
  const remainingCount = finalLen - guaranteed.length;
  const resultChars = [...guaranteed];
  for (let i = 0; i < remainingCount; i++) {
    resultChars.push(randChar(combined));
  }

  // Shuffle to avoid predictable guaranteed-first pattern
  const password = shuffleArray(resultChars).join("");
  return password;
}

// ====== Strength estimator (simple heuristic) ======
function estimateStrength(pw) {
  if (!pw) return { score: 0, label: "-" };

  let score = 0;
  if (pw.length >= 8) score += 1;
  if (pw.length >= 12) score += 1;
  if (/[A-Z]/.test(pw)) score += 1;
  if (/[a-z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  // normalize to 0-100
  const max = 6;
  const percent = Math.min(100, Math.round((score / max) * 100));
  let label = "Weak";
  if (percent >= 80) label = "Strong";
  else if (percent >= 50) label = "Medium";
  return { score: percent, label };
}

// ====== UI: generate, copy, clear ======
generateBtn.addEventListener("click", () => {
  const pw = generatePassword();
  passwordOutput.value = pw;
  const strength = estimateStrength(pw);
  strengthText.textContent = `Strength: ${strength.label}`;
  strengthFill.style.width = `${strength.score}%`;
  if (strength.score >= 80) strengthFill.style.background = "var(--good)";
  else if (strength.score >= 50) strengthFill.style.background = "var(--warn)";
  else strengthFill.style.background = "var(--bad)";
});

copyBtn.addEventListener("click", async () => {
  const text = passwordOutput.value;
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    copyBtn.textContent = "Copied!";
    setTimeout(() => (copyBtn.textContent = "Copy"), 1200);
  } catch (err) {
    alert("Copy failed. Select and press Ctrl+C.");
  }
});

clearBtn.addEventListener("click", () => {
  passwordOutput.value = "";
  strengthText.textContent = "Strength: -";
  strengthFill.style.width = "0%";
});

// allow Enter key to generate
lengthInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") generateBtn.click();
});
