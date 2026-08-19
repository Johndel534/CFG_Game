/* =========================================================
   CFG BUILDER — Language Coding Challenge
   Pure vanilla JS game engine + generic CFG membership tester
   ========================================================= */

/* ---------------------- CHALLENGE BANK ---------------------- */
const CHALLENGE_BANK = [
  {
    id: "anbn",
    title: "Balanced Halves",
    alphabet: "{a, b}",
    difficulty: 1,
    valid: ["ab", "aabb", "aaabbb"],
    invalid: ["a", "b", "abb", "aab", "ba", "aba"],
    hint: "Every string is n copies of 'a' followed by exactly n copies of 'b'. Try a recursive rule that wraps a smaller version of itself in a...b.",
    answer: "S -> aSb | ab"
  },
  {
    id: "anbn_e",
    title: "Balanced Halves (or nothing)",
    alphabet: "{a, b}",
    difficulty: 1,
    valid: ["", "ab", "aabb", "aaabbb"],
    invalid: ["a", "ba", "abb", "aab"],
    hint: "Same as a^n b^n, but this time the empty string is also allowed. What base case would let n = 0?",
    answer: "S -> aSb | e"
  },
  {
    id: "palindrome",
    title: "Mirror Words",
    alphabet: "{a, b}",
    difficulty: 2,
    valid: ["", "a", "b", "aa", "bb", "aba", "abba"],
    invalid: ["ab", "aab", "abab", "baa"],
    hint: "Every string reads the same forwards and backwards. Wrap the same letter on both sides of a smaller palindrome.",
    answer: "S -> aSa | bSb | a | b | e"
  },
  {
    id: "evenA",
    title: "Even A Count",
    alphabet: "{a, b}",
    difficulty: 3,
    valid: ["", "bb", "aa", "abab", "baab"],
    invalid: ["a", "aaa", "bab", "ababa"],
    hint: "Track parity! Use two nonterminals: one for 'even a's seen so far' (the start) and one for 'odd a's seen so far'. An 'a' flips which state you're in.",
    answer: "S -> bS | aE | e\nE -> bE | aS"
  },
  {
    id: "startAendB",
    title: "Bookended",
    alphabet: "{a, b}",
    difficulty: 1,
    valid: ["ab", "aab", "abb", "aaabbb", "aabab"],
    invalid: ["ba", "aa", "bb", "b", "a"],
    hint: "The string must begin with 'a' and end with 'b', with absolutely anything (including nothing) in between.",
    answer: "S -> aXb\nX -> aX | bX | e"
  },
  {
    id: "abRepeat",
    title: "AB Repeater",
    alphabet: "{a, b}",
    difficulty: 1,
    valid: ["ab", "abab", "ababab"],
    invalid: ["a", "b", "aab", "ba", "abba"],
    hint: "It's just the block 'ab' repeated one or more times.",
    answer: "S -> abS | ab"
  },
  {
    id: "moreB",
    title: "B Heavy",
    alphabet: "{a, b}",
    difficulty: 3,
    valid: ["b", "bb", "abb", "aabbb"],
    invalid: ["", "a", "ab", "aab", "ba"],
    hint: "Strings are a^n b^m where m is strictly greater than n. Build a matched a...b core, but force at least one extra 'b' inside.",
    answer: "S -> aSb | B\nB -> bB | b"
  },
  {
    id: "brackets",
    title: "Bracket Balancer",
    alphabet: "{ (, ) }",
    difficulty: 3,
    valid: ["", "()", "(())", "()()"],
    invalid: ["(", ")", "()(", "(()"],
    hint: "Balanced parentheses can be empty, or a balanced group next to another balanced sequence: (S)S.",
    answer: "S -> (S)S | e"
  },
  {
    id: "zero_one",
    title: "Digit Twins",
    alphabet: "{0, 1}",
    difficulty: 1,
    valid: ["", "01", "0011", "000111"],
    invalid: ["0", "1", "10", "011"],
    hint: "n zeros followed by n ones, n >= 0.",
    answer: "S -> 0S1 | e"
  },
  {
    id: "sameEnds",
    title: "Matching Bookends",
    alphabet: "{a, b}",
    difficulty: 2,
    valid: ["a", "b", "aa", "bb", "aba", "bab", "abba"],
    invalid: ["ab", "ba", "abb", "baa"],
    hint: "The first and last letters must match, with anything at all in the middle.",
    answer: "S -> aXa | bXb | a | b\nX -> aX | bX | e"
  },
  {
    id: "doubleB",
    title: "Double Trouble",
    alphabet: "{a, b}",
    difficulty: 2,
    valid: ["abb", "aabbbb"],
    invalid: ["ab", "aabbb", "b", "aaabbbbbb".slice(0,7)],
    hint: "For every 'a' you place, you must place exactly two 'b's at the matching position: a^n b^(2n), n >= 1.",
    answer: "S -> aSbb | abb"
  },
  {
    id: "aXnaX",
    title: "Sandwiched Middle",
    alphabet: "{a, b}",
    difficulty: 2,
    valid: ["b", "aba", "abba", "aabbaa"],
    invalid: ["aab", "abab", "aa", "a"],
    hint: "It's a^n, then one-or-more b's, then a^n again — the outer a-counts must match, but the middle needs at least one b.",
    answer: "S -> aSa | B\nB -> bB | b"
  },
  {
    id: "evenLen",
    title: "Pairs Only",
    alphabet: "{a, b}",
    difficulty: 2,
    valid: ["", "aa", "ab", "abab", "baba", "aabb"],
    invalid: ["a", "aaa", "ababa"],
    hint: "The string length must always be even — build it two characters at a time.",
    answer: "S -> XS | e\nX -> aa | ab | ba | bb"
  },
  {
    id: "abcMatch",
    title: "Triple Zone",
    alphabet: "{a, b, c}",
    difficulty: 3,
    valid: ["", "abc", "cc", "aabb", "aabbccc"],
    invalid: ["ba", "bac", "aabc", "acb"],
    hint: "It's a^n b^n first (matched, possibly zero), then any number of trailing c's.",
    answer: "S -> aSb | T\nT -> cT | e"
  },
  {
    id: "oddA",
    title: "Odd A Count",
    alphabet: "{a, b}",
    difficulty: 3,
    valid: ["a", "ba", "ab", "aaa"],
    invalid: ["", "b", "aa", "bb"],
    hint: "Same idea as parity tracking: one nonterminal means 'odd a's so far' (the start), the other means 'even a's so far'.",
    answer: "S -> bS | aE\nE -> bE | aS | e"
  },
  {
    id: "acb",
    title: "Centered C",
    alphabet: "{a, b, c}",
    difficulty: 1,
    valid: ["c", "acb", "aacbb"],
    invalid: ["ab", "cc", "accb", "aacb"],
    hint: "n a's, then a single lonely 'c', then n b's.",
    answer: "S -> aSb | c"
  },
  {
    id: "abOrB",
    title: "A Needs B",
    alphabet: "{a, b}",
    difficulty: 2,
    valid: ["", "b", "ab", "abb", "abab", "bb"],
    invalid: ["a", "aa", "ba", "aab"],
    hint: "Every 'a' must be immediately followed by a 'b'. A lone 'b' is fine on its own though.",
    answer: "S -> abS | bS | e"
  },
  {
    id: "evenAunary",
    title: "Pairs of A",
    alphabet: "{a}",
    difficulty: 1,
    valid: ["", "aa", "aaaa"],
    invalid: ["a", "aaa", "aaaaa"],
    hint: "Only strings made of an even number of a's. Consume two a's at a time.",
    answer: "S -> aaS | e"
  },
  {
    id: "abStar",
    title: "Anything Goes",
    alphabet: "{a, b}",
    difficulty: 1,
    valid: ["", "a", "b", "ab", "bba", "aabb"],
    invalid: [],
    hint: "There are no restrictions at all — every combination of a's and b's is valid, including the empty string.",
    answer: "S -> aS | bS | e"
  },
  {
    id: "aStarb",
    title: "One Final B",
    alphabet: "{a, b}",
    difficulty: 1,
    valid: ["b", "ab", "aab", "aaab"],
    invalid: ["", "a", "ba", "abb"],
    hint: "Any number of a's (including zero), followed by exactly one b at the very end.",
    answer: "S -> aS | b"
  }
];

/* ---------------------- CFG PARSER / TESTER ---------------------- */

function isNonTerminal(sym) {
  return /^[A-Z]$/.test(sym);
}

function tokenizeAlt(raw) {
  const t = raw.trim();
  if (t === "" || t === "\u03B5" || t.toLowerCase() === "eps" || t.toLowerCase() === "e") return [];
  return t.split("").filter(ch => ch !== " ");
}

function parseGrammar(text) {
  const lines = text.split("\n");
  const grammar = {};
  for (let rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (!line.includes("->")) {
      return { error: `Line "${line}" is missing "->". Format: S -> aSb | ab` };
    }
    const arrowIdx = line.indexOf("->");
    const lhs = line.slice(0, arrowIdx).trim();
    const rhs = line.slice(arrowIdx + 2).trim();
    if (!/^[A-Z]$/.test(lhs)) {
      return { error: `"${lhs}" is not a valid nonterminal. Use a single uppercase letter (S, A, B...).` };
    }
    const alts = rhs.split("|").map(tokenizeAlt);
    if (!grammar[lhs]) grammar[lhs] = [];
    for (const a of alts) grammar[lhs].push(a);
  }
  if (!grammar["S"]) {
    return { error: `Your grammar must define a start symbol "S".` };
  }
  return { grammar };
}

function matchSeq(seq, str, pos, grammar, memo, budget) {
  budget.n--;
  if (budget.n <= 0) return [];
  if (seq.length === 0) return [{ newPos: pos, trees: [] }];
  const first = seq[0];
  const rest = seq.slice(1);
  const firstResults = matchSymbol(first, str, pos, grammar, memo, budget);
  const out = [];
  for (const fr of firstResults) {
    const restResults = matchSeq(rest, str, fr.newPos, grammar, memo, budget);
    for (const rr of restResults) {
      out.push({ newPos: rr.newPos, trees: [fr.tree, ...rr.trees] });
      if (out.length > 150) return out;
    }
    if (out.length > 150) return out;
  }
  return out;
}

function matchSymbol(sym, str, pos, grammar, memo, budget) {
  const key = sym + "|" + pos;
  if (memo.has(key)) return memo.get(key);
  if (!isNonTerminal(sym)) {
    const results = (str[pos] === sym) ? [{ newPos: pos + 1, tree: { symbol: sym, leaf: true } }] : [];
    memo.set(key, results);
    return results;
  }
  memo.set(key, []); // guard against left recursion
  const prods = grammar[sym] || [];
  const results = [];
  for (const prod of prods) {
    if (budget.n <= 0) break;
    const seqResults = matchSeq(prod, str, pos, grammar, memo, budget);
    for (const r of seqResults) {
      results.push({ newPos: r.newPos, tree: { symbol: sym, children: r.trees } });
    }
  }
  memo.set(key, results);
  return results;
}

function acceptString(grammar, str) {
  const memo = new Map();
  const budget = { n: 20000 };
  const results = matchSymbol("S", str, 0, grammar, memo, budget);
  const full = results.filter(r => r.newPos === str.length);
  return full.length ? full[0].tree : null;
}

function testGrammar(grammar, validList, invalidList) {
  const failedValid = [];
  const failedInvalid = [];
  for (const v of validList) {
    if (!acceptString(grammar, v)) failedValid.push(v);
  }
  for (const iv of invalidList) {
    if (acceptString(grammar, iv)) failedInvalid.push(iv);
  }
  return { pass: failedValid.length === 0 && failedInvalid.length === 0, failedValid, failedInvalid };
}

/* ---------------------- DERIVATION + TREE ---------------------- */

function formToString(form) {
  const s = form.map(f => f.symbol).join("");
  return s === "" ? "\u03B5" : s;
}

function getDerivationSteps(tree) {
  const steps = [];
  let form = [{ symbol: tree.symbol, node: tree }];
  steps.push(formToString(form));
  let guard = 0;
  while (form.some(f => f.node && !f.node.leaf) && guard < 200) {
    guard++;
    const idx = form.findIndex(f => f.node && !f.node.leaf);
    const node = form[idx].node;
    const children = (node.children || []).map(c => ({ symbol: c.symbol, node: c }));
    form = [...form.slice(0, idx), ...children, ...form.slice(idx + 1)];
    steps.push(formToString(form));
  }
  return steps;
}

function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function renderTreeHTML(node) {
  const label = escapeHtml(node.symbol);
  if (node.leaf) {
    return `<div class="tree-node leaf"><div class="node-label">${label}</div></div>`;
  }
  if (!node.children || node.children.length === 0) {
    return `<div class="tree-node"><div class="node-label">${label}</div>
      <div class="tree-children"><div class="tree-node leaf"><div class="node-label">\u03B5</div></div></div></div>`;
  }
  const childrenHtml = node.children.map(renderTreeHTML).join("");
  return `<div class="tree-node"><div class="node-label">${label}</div><div class="tree-children">${childrenHtml}</div></div>`;
}

/* ---------------------- GAME STATE ---------------------- */

const TOTAL_QUESTIONS = 15;

let state = {
  pool: [],
  index: 0,
  lives: 3,
  score: 0,
  streak: 0,
  bestStreak: 0,
  hintsUsed: 0,
  correctCount: 0,
  hintUsedThisQ: false,
  history: []
};

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickChallenges() {
  const shuffled = shuffle(CHALLENGE_BANK);
  const chosen = shuffled.slice(0, TOTAL_QUESTIONS);
  // sort loosely by difficulty so the game ramps up: easy -> hard, with light shuffling within tiers
  const tiers = [1, 2, 3].map(d => shuffle(chosen.filter(c => c.difficulty === d)));
  return [...tiers[0], ...tiers[1], ...tiers[2]];
}

/* ---------------------- DOM REFS ---------------------- */

const screens = {
  menu: document.getElementById("screen-menu"),
  howto: document.getElementById("screen-howto"),
  game: document.getElementById("screen-game"),
  final: document.getElementById("screen-final"),
  review: document.getElementById("screen-review")
};

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove("active"));
  screens[name].classList.add("active");
}

const el = id => document.getElementById(id);

/* ---------------------- RENDERING ---------------------- */

function renderHUD() {
  el("hud-lives").textContent = "❤️".repeat(Math.max(state.lives, 0)) || "💀";
  el("hud-score").textContent = "⭐ " + state.score;
  el("hud-streak").textContent = "🔥 " + state.streak;
  el("hud-progress").textContent = `Question ${state.index + 1} / ${TOTAL_QUESTIONS}`;
  el("progress-bar").style.width = ((state.index) / TOTAL_QUESTIONS * 100) + "%";

  const diff = state.pool[state.index] ? state.pool[state.index].difficulty : 1;
  const badge = el("hud-difficulty");
  if (diff === 1) { badge.className = "diff-badge diff-green"; badge.textContent = "🟢 EASY"; }
  else if (diff === 2) { badge.className = "diff-badge diff-yellow"; badge.textContent = "🟡 MEDIUM"; }
  else { badge.className = "diff-badge diff-red"; badge.textContent = "🔴 HARD"; }
}

function renderChallenge() {
  const c = state.pool[state.index];
  el("challenge-title").textContent = `Challenge #${state.index + 1}: ${c.title}`;
  el("alphabet-tag").textContent = c.alphabet;

  const vList = el("valid-list");
  vList.innerHTML = "";
  c.valid.forEach(s => {
    const chip = document.createElement("span");
    chip.className = "chip" + (s === "" ? " empty" : "");
    chip.textContent = s === "" ? "ε (empty)" : s;
    vList.appendChild(chip);
  });

  const ivList = el("invalid-list");
  ivList.innerHTML = "";
  if (c.invalid.length === 0) {
    const chip = document.createElement("span");
    chip.className = "chip empty";
    chip.textContent = "— none, anything else is fine —";
    ivList.appendChild(chip);
  } else {
    c.invalid.forEach(s => {
      const chip = document.createElement("span");
      chip.className = "chip" + (s === "" ? " empty" : "");
      chip.textContent = s === "" ? "ε (empty)" : s;
      ivList.appendChild(chip);
    });
  }

  el("cfg-input").value = "";
  el("feedback-box").className = "feedback-box hidden";
  el("hint-box").className = "hint-box hidden";
  el("hint-box").textContent = "";
  el("btn-hint").disabled = false;
  state.hintUsedThisQ = false;

  el("reveal-panel").classList.add("hidden");
  el("wrong-panel").classList.add("hidden");
  document.querySelector(".game-main").classList.remove("hidden");

  renderHUD();
}

function showToast(msg) {
  const t = el("toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.add("hidden"), 1800);
}

function spawnConfetti() {
  const colors = ["#7c5cff", "#34e0a1", "#ffc857", "#ff5f7e", "#5a9dff"];
  for (let i = 0; i < 40; i++) {
    const d = document.createElement("div");
    d.className = "confetti";
    d.style.left = Math.random() * 100 + "vw";
    d.style.background = colors[Math.floor(Math.random() * colors.length)];
    d.style.animationDuration = (1.5 + Math.random() * 1.5) + "s";
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 3200);
  }
}

/* ---------------------- GAME FLOW ---------------------- */

function startGame() {
  state = {
    pool: pickChallenges(),
    index: 0,
    lives: 3,
    score: 0,
    streak: 0,
    bestStreak: 0,
    hintsUsed: 0,
    correctCount: 0,
    hintUsedThisQ: false,
    history: []
  };
  showScreen("game");
  renderChallenge();
}

function checkCFG() {
  const c = state.pool[state.index];
  const text = el("cfg-input").value;
  const parsed = parseGrammar(text);
  const fb = el("feedback-box");

  if (parsed.error) {
    fb.className = "feedback-box bad";
    fb.textContent = "⚠ " + parsed.error;
    return;
  }

  const result = testGrammar(parsed.grammar, c.valid, c.invalid);

  if (result.pass) {
    handleCorrect(c, parsed.grammar, text);
  } else {
    handleWrong(c, result, text);
  }
}

function handleCorrect(c, grammar, userText) {
  fbFlashOK();
  state.score += c.difficulty * 100 + state.streak * 10;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  state.correctCount += 1;
  el("hud-streak").classList.add("streak-pulse");
  setTimeout(() => el("hud-streak").classList.remove("streak-pulse"), 500);

  state.history.push({
    title: c.title, correct: true, userGrammar: userText, answer: c.answer,
    valid: c.valid, invalid: c.invalid
  });

  // build derivation + tree from one example valid string (prefer the longest for a richer tree)
  const sample = c.valid.slice().sort((a, b) => b.length - a.length)[0] ?? "";
  const tree = acceptString(grammar, sample);

  document.querySelector(".game-main").classList.add("hidden");
  const reveal = el("reveal-panel");
  reveal.classList.remove("hidden");

  const dBox = el("derivation-box");
  dBox.innerHTML = "";
  if (tree) {
    const steps = getDerivationSteps(tree);
    steps.forEach((step, i) => {
      const line = document.createElement("div");
      line.className = "derivation-step";
      line.style.animationDelay = (i * 0.12) + "s";
      line.textContent = (i === 0 ? "" : "⇒ ") + step;
      dBox.appendChild(line);
    });
    el("tree-box").innerHTML = renderTreeHTML(tree);
  } else {
    dBox.textContent = "(empty language example)";
    el("tree-box").innerHTML = "";
  }

  spawnConfetti();
  showToast("🎉 Correct! +" + (c.difficulty * 100 + (state.streak - 1) * 10) + " points");
  renderHUD();
}

function fbFlashOK() {
  const fb = el("feedback-box");
  fb.className = "feedback-box ok";
  fb.textContent = "✅ Your CFG matches every valid and invalid example!";
}

function handleWrong(c, result, userText) {
  state.lives -= 1;
  state.streak = 0;
  document.body.classList.add("shake");
  setTimeout(() => document.body.classList.remove("shake"), 400);

  const fb = el("feedback-box");
  fb.className = "feedback-box bad";
  fb.textContent = "❌ Your CFG doesn't quite match yet.";

  document.querySelector(".game-main").classList.add("hidden");
  const wrongPanel = el("wrong-panel");
  wrongPanel.classList.remove("hidden");

  let explanation = "";
  if (result.failedValid.length) {
    explanation += "Your grammar REJECTS these valid strings:\n  " +
      result.failedValid.map(s => s === "" ? "ε" : s).join(", ") + "\n\n";
  }
  if (result.failedInvalid.length) {
    explanation += "Your grammar ACCEPTS these invalid strings:\n  " +
      result.failedInvalid.map(s => s === "" ? "ε" : s).join(", ") + "\n";
  }
  el("wrong-explanation").textContent = explanation.trim();

  renderHUD();

  if (state.lives <= 0) {
    state.history.push({
      title: c.title, correct: false, userGrammar: userText, answer: c.answer,
      valid: c.valid, invalid: c.invalid
    });
    setTimeout(endGame, 900);
  }
}

function retry() {
  el("wrong-panel").classList.add("hidden");
  document.querySelector(".game-main").classList.remove("hidden");
  el("feedback-box").className = "feedback-box hidden";
}

function showAnswer() {
  const c = state.pool[state.index];
  el("cfg-input").value = c.answer;
  const parsed = parseGrammar(c.answer);
  state.history.push({
    title: c.title, correct: false, userGrammar: "(revealed answer)", answer: c.answer,
    valid: c.valid, invalid: c.invalid
  });
  el("wrong-panel").classList.add("hidden");
  document.querySelector(".game-main").classList.remove("hidden");

  document.querySelector(".game-main").classList.add("hidden");
  const reveal = el("reveal-panel");
  reveal.classList.remove("hidden");

  const sample = c.valid.slice().sort((a, b) => b.length - a.length)[0] ?? "";
  const tree = parsed.grammar ? acceptString(parsed.grammar, sample) : null;
  const dBox = el("derivation-box");
  dBox.innerHTML = "";
  if (tree) {
    const steps = getDerivationSteps(tree);
    steps.forEach((step, i) => {
      const line = document.createElement("div");
      line.className = "derivation-step";
      line.style.animationDelay = (i * 0.12) + "s";
      line.textContent = (i === 0 ? "" : "⇒ ") + step;
      dBox.appendChild(line);
    });
    el("tree-box").innerHTML = renderTreeHTML(tree);
  }
}

function nextChallenge() {
  state.index += 1;
  if (state.index >= TOTAL_QUESTIONS || state.lives <= 0) {
    endGame();
  } else {
    renderChallenge();
  }
}

function useHint() {
  if (state.hintUsedThisQ) return;
  const c = state.pool[state.index];
  el("hint-box").textContent = "💡 " + c.hint;
  el("hint-box").classList.remove("hidden");
  el("btn-hint").disabled = true;
  state.hintUsedThisQ = true;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 5);
  renderHUD();
}

function getRank(score) {
  if (score >= 1600) return { emoji: "🏆", title: "Grammar Grandmaster" };
  if (score >= 1200) return { emoji: "🥇", title: "Syntax Sorcerer" };
  if (score >= 800) return { emoji: "🥈", title: "Parser Pro" };
  if (score >= 400) return { emoji: "🥉", title: "Rule Rookie" };
  return { emoji: "🌱", title: "Grammar Novice" };
}

function endGame() {
  showScreen("final");
  const rank = getRank(state.score);
  el("final-rank-emoji").textContent = rank.emoji;
  el("final-rank-title").textContent = rank.title;
  el("final-score-line").textContent = `Score: ${state.score}`;
  el("final-correct").textContent = `${state.correctCount} / ${state.history.length}`;
  el("final-hints").textContent = state.hintsUsed;
  el("final-bestStreak").textContent = state.bestStreak;
  if (state.correctCount >= Math.ceil(TOTAL_QUESTIONS * 0.6)) spawnConfetti();
}

function renderReview() {
  const list = el("review-list");
  list.innerHTML = "";
  state.history.forEach((h, i) => {
    const item = document.createElement("div");
    item.className = "review-item " + (h.correct ? "correct" : "incorrect");
    item.innerHTML = `
      <h4>${h.correct ? "✅" : "❌"} #${i + 1}: ${escapeHtml(h.title)}</h4>
      <div>Valid: ${h.valid.map(s => escapeHtml(s === "" ? "ε" : s)).join(", ") || "—"}</div>
      <div>Invalid: ${h.invalid.map(s => escapeHtml(s === "" ? "ε" : s)).join(", ") || "—"}</div>
      <div class="answer-line">Sample answer: ${escapeHtml(h.answer.replace(/\n/g, "  |  "))}</div>
    `;
    list.appendChild(item);
  });
}

/* ---------------------- EVENT WIRING ---------------------- */

el("btn-start").addEventListener("click", startGame);
el("btn-howto").addEventListener("click", () => showScreen("howto"));
el("btn-howto-back").addEventListener("click", () => showScreen("menu"));

el("btn-check").addEventListener("click", checkCFG);
el("btn-clear").addEventListener("click", () => { el("cfg-input").value = ""; });
el("btn-hint").addEventListener("click", useHint);
el("btn-next").addEventListener("click", nextChallenge);
el("btn-retry").addEventListener("click", retry);
el("btn-showanswer").addEventListener("click", showAnswer);

el("btn-review").addEventListener("click", () => { renderReview(); showScreen("review"); });
el("btn-playagain").addEventListener("click", startGame);
el("btn-review-back").addEventListener("click", () => showScreen("final"));
