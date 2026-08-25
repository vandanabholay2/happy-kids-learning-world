(function (root) {
  "use strict";

  function isWhole(n) {
    return typeof n === "number" && Number.isFinite(n) && Math.abs(n - Math.round(n)) < 1e-9;
  }

  function toInt(n) {
    if (!isWhole(n)) throw new Error("not-whole");
    return Math.round(n);
  }

  function tokenize(input) {
    if (typeof input !== "string" || input.length === 0 || input.length > 80) {
      throw new Error("bad-input");
    }
    const s = input
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/−/g, "-")
      .replace(/\bof\b/gi, "*")
      .replace(/\s+/g, "");
    if (!/^[0-9+\-*/%().]+$/.test(s)) throw new Error("unsafe");
    const tokens = [];
    let i = 0;
    while (i < s.length) {
      const c = s.charAt(i);
      if ((c >= "0" && c <= "9") || c === ".") {
        let j = i;
        let dots = 0;
        while (j < s.length) {
          const d = s.charAt(j);
          if (d === ".") dots += 1;
          if ((d >= "0" && d <= "9") || d === ".") j += 1;
          else break;
        }
        if (dots > 1) throw new Error("num");
        const n = Number(s.slice(i, j));
        if (!Number.isFinite(n)) throw new Error("num");
        tokens.push({ t: "num", v: n });
        i = j;
      } else if ("+-*/%()".indexOf(c) !== -1) {
        tokens.push({ t: c });
        i += 1;
      } else {
        throw new Error("char");
      }
    }
    if (!tokens.length) throw new Error("empty");
    return tokens;
  }

  function evaluate(input) {
    const tokens = tokenize(input);
    let i = 0;

    function peek() {
      return tokens[i] || null;
    }

    function eat(kind) {
      const tok = peek();
      if (!tok || tok.t !== kind) throw new Error("syntax");
      i += 1;
      return tok;
    }

    function parseExpression() {
      let value = parseTerm();
      while (peek() && (peek().t === "+" || peek().t === "-")) {
        const op = peek().t;
        i += 1;
        const right = parseTerm();
        value = op === "+" ? value + right : value - right;
      }
      return value;
    }

    function parseTerm() {
      let value = parseFactor();
      while (peek() && (peek().t === "*" || peek().t === "/")) {
        const op = peek().t;
        i += 1;
        const right = parseFactor();
        if (op === "/") {
          if (right === 0) throw new Error("div0");
          value = value / right;
        } else {
          value = value * right;
        }
      }
      return value;
    }

    function parseFactor() {
      const tok = peek();
      if (!tok) throw new Error("eof");
      if (tok.t === "-") {
        i += 1;
        return -parseFactor();
      }
      if (tok.t === "+") {
        i += 1;
        return parseFactor();
      }
      if (tok.t === "(") {
        i += 1;
        const value = parseExpression();
        eat(")");
        return applyPercent(value);
      }
      if (tok.t === "num") {
        i += 1;
        return applyPercent(tok.v);
      }
      throw new Error("factor");
    }

    function applyPercent(value) {
      if (peek() && peek().t === "%") {
        i += 1;
        return value / 100;
      }
      return value;
    }

    const result = parseExpression();
    if (i !== tokens.length) throw new Error("trailing");
    if (!Number.isFinite(result)) throw new Error("nan");
    return result;
  }

  function randInt(min, max, rng) {
    return min + Math.floor(rng() * (max - min + 1));
  }

  function pick(arr, rng) {
    return arr[Math.floor(rng() * arr.length)];
  }

  function shuffle(arr, rng) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function makeChoices(answer, extra, rng) {
    const set = {};
    const list = [];
    function add(n) {
      if (!isWhole(n) || n < 0) return;
      const v = Math.round(n);
      if (set[v]) return;
      set[v] = true;
      list.push(v);
    }
    add(answer);
    (extra || []).forEach(add);
    let bump = 1;
    while (list.length < 3 && bump < 12) {
      add(answer + bump);
      if (list.length < 3) add(answer - bump);
      bump += 1;
    }
    if (list.length < 3) add(answer + 10);
    return shuffle(list.slice(0, 3), rng);
  }

  function question(parts) {
    const answer = toInt(evaluate(parts.source));
    return {
      level: parts.level,
      difficulty: parts.difficulty,
      kind: parts.kind,
      expression: parts.expression,
      source: parts.source,
      prompt: parts.prompt || (parts.expression + " = ?"),
      answer: answer,
      choices: makeChoices(answer, parts.distractors, parts.rng),
      visual: parts.visual || "",
      hint: parts.hint || "",
      speak: parts.speak || parts.expression.replace(/×/g, " times ").replace(/÷/g, " divided by ").replace(/\+/g, " plus ").replace(/−/g, " minus ")
    };
  }

  function visualCount(n, emoji) {
    if (n < 1 || n > 12) return "";
    let out = "";
    for (let i = 0; i < n; i += 1) out += emoji;
    return out;
  }

  function addQuestion(difficulty, rng) {
    const max = difficulty === "advanced" ? 10 : difficulty === "intermediate" ? 8 : 5;
    const a = randInt(1, max, rng);
    const b = randInt(1, max, rng);
    return question({
      rng: rng,
      level: 1,
      difficulty: difficulty,
      kind: "add",
      expression: a + " + " + b,
      source: a + "+" + b,
      visual: visualCount(a, "🍎") + " + " + visualCount(b, "⭐"),
      hint: "Count them all together.",
      speak: a + " plus " + b,
      distractors: [a + b + 1, Math.abs(a - b), a + b - 1]
    });
  }

  function subQuestion(difficulty, rng) {
    const max = difficulty === "beginner" ? 10 : 20;
    const a = randInt(2, max, rng);
    const b = randInt(1, a, rng);
    return question({
      rng: rng,
      level: 2,
      difficulty: difficulty,
      kind: "sub",
      expression: a + " − " + b,
      source: a + "-" + b,
      visual: visualCount(Math.min(a, 12), "🎈") + " minus " + b,
      hint: "Take away " + b + ".",
      speak: a + " minus " + b,
      distractors: [a + b, a - b + 1, Math.max(0, a - b - 1)]
    });
  }

  function mulQuestion(difficulty, rng) {
    const max = difficulty === "advanced" ? 10 : difficulty === "intermediate" ? 8 : 5;
    const a = randInt(1, max, rng);
    const b = randInt(1, max, rng);
    let visual = "";
    if (a <= 5 && b <= 5) {
      const rows = [];
      for (let i = 0; i < a; i += 1) rows.push(visualCount(b, "⭐"));
      visual = rows.join("  ");
    }
    return question({
      rng: rng,
      level: 3,
      difficulty: difficulty,
      kind: "mul",
      expression: a + " × " + b,
      source: a + "*" + b,
      visual: visual,
      hint: a + " groups of " + b + ".",
      speak: a + " times " + b,
      distractors: [a + b, a * b + a, Math.abs(a * (b - 1))]
    });
  }

  function divQuestion(difficulty, rng) {
    const qMax = difficulty === "advanced" ? 12 : difficulty === "intermediate" ? 10 : 5;
    const bMax = difficulty === "beginner" ? 5 : 10;
    const b = randInt(2, bMax, rng);
    const q = randInt(1, qMax, rng);
    const a = b * q;
    return question({
      rng: rng,
      level: 4,
      difficulty: difficulty,
      kind: "div",
      expression: a + " ÷ " + b,
      source: a + "/" + b,
      visual: visualCount(Math.min(a, 12), "🍎") + " in groups of " + b,
      hint: "How many groups of " + b + " fit in " + a + "?",
      speak: a + " divided by " + b,
      distractors: [a - b, q + 1, Math.max(1, q - 1), b]
    });
  }

  function percentQuestion(difficulty, rng) {
    const percents = difficulty === "advanced" ? [10, 25, 50, 75, 100] : difficulty === "intermediate" ? [25, 50, 100] : [50, 100];
    const p = pick(percents, rng);
    const bases = {
      10: [10, 20, 30, 40, 50, 80, 100],
      25: [4, 8, 12, 16, 20, 24, 40, 80, 100],
      50: [2, 4, 6, 8, 10, 12, 16, 20, 40, 80, 100],
      75: [4, 8, 12, 16, 20, 40, 80],
      100: [3, 5, 7, 8, 10, 12]
    };
    const n = pick(bases[p], rng);
    const source = p + "%*" + n;
    return question({
      rng: rng,
      level: 5,
      difficulty: difficulty,
      kind: "percent",
      expression: p + "% of " + n,
      source: source,
      prompt: p + "% of " + n + " = ?",
      visual: p === 50 ? "Half of " + visualCount(Math.min(n, 10), "⭐") : p === 100 ? "All of " + visualCount(Math.min(n, 10), "⭐") : p + " out of 100",
      hint: p === 50 ? "Half means divide by 2." : p === 100 ? "100% means all of it." : p === 25 ? "A quarter means divide by 4." : "10% means one tenth.",
      speak: p + " percent of " + n,
      distractors: [n, p, n - 1]
    });
  }

  function mixedQuestion(difficulty, rng) {
    const patterns = difficulty === "beginner"
      ? ["a+b*c", "a*b+c"]
      : difficulty === "intermediate"
        ? ["a+b*c", "a*b+c", "a-b*c", "a*b-c"]
        : ["a+b*c", "a*b+c", "a-b*c", "a/b+c", "a+b/c"];
    for (let tries = 0; tries < 30; tries += 1) {
      const kind = pick(patterns, rng);
      let a;
      let b;
      let c;
      let expression;
      let source;
      let distractors;
      if (kind === "a+b*c") {
        a = randInt(1, 8, rng);
        b = randInt(2, 5, rng);
        c = randInt(2, 5, rng);
        expression = a + " + " + b + " × " + c;
        source = a + "+" + b + "*" + c;
        distractors = [(a + b) * c, a + b + c];
      } else if (kind === "a*b+c") {
        a = randInt(2, 6, rng);
        b = randInt(2, 5, rng);
        c = randInt(1, 8, rng);
        expression = a + " × " + b + " + " + c;
        source = a + "*" + b + "+" + c;
        distractors = [a * (b + c), a + b + c];
      } else if (kind === "a-b*c") {
        b = randInt(2, 4, rng);
        c = randInt(2, 4, rng);
        a = b * c + randInt(1, 8, rng);
        expression = a + " − " + b + " × " + c;
        source = a + "-" + b + "*" + c;
        distractors = [(a - b) * c, a - b - c];
      } else if (kind === "a*b-c") {
        a = randInt(2, 6, rng);
        b = randInt(2, 6, rng);
        c = randInt(1, Math.max(1, a * b - 1), rng);
        expression = a + " × " + b + " − " + c;
        source = a + "*" + b + "-" + c;
        distractors = [a * (b - c), a + b - c];
      } else if (kind === "a/b+c") {
        b = randInt(2, 5, rng);
        const q = randInt(2, 8, rng);
        a = b * q;
        c = randInt(1, 8, rng);
        expression = a + " ÷ " + b + " + " + c;
        source = a + "/" + b + "+" + c;
        distractors = [a / (b + c), a + b + c];
      } else {
        c = randInt(2, 5, rng);
        const qq = randInt(2, 6, rng);
        b = c * qq;
        a = randInt(1, 8, rng);
        expression = a + " + " + b + " ÷ " + c;
        source = a + "+" + b + "/" + c;
        distractors = [(a + b) / c, a + b + c];
      }
      const value = evaluate(source);
      if (isWhole(value) && value >= 0) {
        return question({
          rng: rng,
          level: 6,
          difficulty: difficulty,
          kind: "mixed",
          expression: expression,
          source: source,
          hint: "Do × and ÷ before + and −.",
          speak: expression.replace(/×/g, " times ").replace(/÷/g, " divided by ").replace(/−/g, " minus ").replace(/\+/g, " plus "),
          distractors: distractors
        });
      }
    }
    return question({
      rng: rng,
      level: 6,
      difficulty: difficulty,
      kind: "mixed",
      expression: "5 + 3 × 2",
      source: "5+3*2",
      hint: "Do × before +.",
      speak: "5 plus 3 times 2",
      distractors: [16, 10]
    });
  }

  function parenQuestion(difficulty, rng) {
    const patterns = difficulty === "beginner"
      ? ["(a+b)*c"]
      : difficulty === "intermediate"
        ? ["(a+b)*c", "a+(b*c)", "a*(b+c)"]
        : ["(a+b)*c", "a+(b*c)", "a*(b+c)", "(a-b)*c"];
    for (let tries = 0; tries < 30; tries += 1) {
      const kind = pick(patterns, rng);
      let a;
      let b;
      let c;
      let expression;
      let source;
      let distractors;
      if (kind === "(a+b)*c") {
        a = randInt(1, 6, rng);
        b = randInt(1, 6, rng);
        c = randInt(2, 5, rng);
        expression = "(" + a + " + " + b + ") × " + c;
        source = "(" + a + "+" + b + ")*" + c;
        distractors = [a + b * c, a + b + c];
      } else if (kind === "a+(b*c)") {
        a = randInt(1, 8, rng);
        b = randInt(2, 5, rng);
        c = randInt(2, 5, rng);
        expression = a + " + (" + b + " × " + c + ")";
        source = a + "+(" + b + "*" + c + ")";
        distractors = [(a + b) * c, a + b + c];
      } else if (kind === "a*(b+c)") {
        a = randInt(2, 5, rng);
        b = randInt(1, 6, rng);
        c = randInt(1, 6, rng);
        expression = a + " × (" + b + " + " + c + ")";
        source = a + "*(" + b + "+" + c + ")";
        distractors = [a * b + c, a + b + c];
      } else {
        c = randInt(2, 5, rng);
        b = randInt(1, 6, rng);
        a = b + randInt(1, 8, rng);
        expression = "(" + a + " − " + b + ") × " + c;
        source = "(" + a + "-" + b + ")*" + c;
        distractors = [a - b * c, a - b + c];
      }
      const value = evaluate(source);
      if (isWhole(value) && value >= 0) {
        return question({
          rng: rng,
          level: 7,
          difficulty: difficulty,
          kind: "paren",
          expression: expression,
          source: source,
          hint: "Do the work inside ( ) first.",
          speak: expression.replace(/×/g, " times ").replace(/÷/g, " divided by ").replace(/−/g, " minus ").replace(/\+/g, " plus "),
          distractors: distractors
        });
      }
    }
    return question({
      rng: rng,
      level: 7,
      difficulty: difficulty,
      kind: "paren",
      expression: "(5 + 3) × 2",
      source: "(5+3)*2",
      hint: "Do the work inside ( ) first.",
      speak: "open parenthesis 5 plus 3 close parenthesis times 2",
      distractors: [11, 10]
    });
  }

  const LEVELS = [
    { id: 1, name: "Addition", emoji: "➕", blurb: "Put numbers together.", ops: "+" },
    { id: 2, name: "Subtraction", emoji: "➖", blurb: "Take some away.", ops: "−" },
    { id: 3, name: "Multiplication", emoji: "✖️", blurb: "Equal groups.", ops: "×" },
    { id: 4, name: "Division", emoji: "➗", blurb: "Share into groups.", ops: "÷" },
    { id: 5, name: "Percentages", emoji: "%", blurb: "Parts of 100.", ops: "%" },
    { id: 6, name: "Mixed Operations", emoji: "🧮", blurb: "× and ÷ before + and −.", ops: "+ − × ÷" },
    { id: 7, name: "Parentheses", emoji: "( )", blurb: "Do ( ) first.", ops: "( )" }
  ];

  const LEARN = {
    1: [
      { title: "Adding is putting together", body: "If you have 2 apples and 3 more, you have 5.", example: "2 + 3 = 5", visual: "🍎🍎 + 🍎🍎🍎" },
      { title: "The plus sign", body: "The + sign means add. Start with the first number, then count on.", example: "4 + 1 = 5", visual: "⭐⭐⭐⭐ + ⭐" },
      { title: "Try this", body: "Help the bear count. 6 + 4 makes 10.", example: "6 + 4 = 10", visual: "🎈🎈🎈🎈🎈🎈 + 🎈🎈🎈🎈" }
    ],
    2: [
      { title: "Taking away", body: "Subtraction means some go away. 5 take away 2 is 3.", example: "5 − 2 = 3", visual: "🎈🎈🎈🎈🎈 minus 2" },
      { title: "The minus sign", body: "The − sign means subtract. The first number should be bigger for now.", example: "9 − 4 = 5", visual: "" },
      { title: "Try this", body: "Start at 8. Count back 3. You land on 5.", example: "8 − 3 = 5", visual: "" }
    ],
    3: [
      { title: "Equal groups", body: "3 × 2 means 3 groups of 2. That is 6.", example: "3 × 2 = 6", visual: "⭐⭐  ⭐⭐  ⭐⭐" },
      { title: "Times tables", body: "Skip count to multiply. 4 × 5 is 5, 10, 15, 20.", example: "4 × 5 = 20", visual: "" },
      { title: "Try this", body: "2 groups of 4 stars make 8.", example: "2 × 4 = 8", visual: "⭐⭐⭐⭐  ⭐⭐⭐⭐" }
    ],
    4: [
      { title: "Sharing equally", body: "6 ÷ 2 means share 6 into 2 equal groups. Each group has 3.", example: "6 ÷ 2 = 3", visual: "🍎🍎🍎  🍎🍎🍎" },
      { title: "Whole answers", body: "We only use shares that come out even. No leftover pieces yet.", example: "12 ÷ 3 = 4", visual: "" },
      { title: "Try this", body: "10 cookies for 5 friends is 2 each.", example: "10 ÷ 5 = 2", visual: "" }
    ],
    5: [
      { title: "Percent means per 100", body: "50% means 50 out of 100, which is half.", example: "50% of 8 = 4", visual: "⭐⭐⭐⭐  (half of 8)" },
      { title: "Friendly percents", body: "100% is all of it. 25% is a quarter. 10% is one tenth.", example: "100% of 7 = 7", visual: "" },
      { title: "Try this", body: "Half of 10 is 5.", example: "50% of 10 = 5", visual: "⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐" }
    ],
    6: [
      { title: "Do × and ÷ first", body: "In 5 + 3 × 2, multiply first: 3 × 2 = 6, then 5 + 6 = 11.", example: "5 + 3 × 2 = 11", visual: "" },
      { title: "Not left to right always", body: "If you add first you get 16, but that is not the math rule.", example: "5 + 3 × 2 is not 16", visual: "" },
      { title: "Try this", body: "2 × 4 + 1. Times first: 8 + 1 = 9.", example: "2 × 4 + 1 = 9", visual: "" }
    ],
    7: [
      { title: "Parentheses first", body: "(5 + 3) × 2 means add first, then multiply. 8 × 2 = 16.", example: "(5 + 3) × 2 = 16", visual: "" },
      { title: "The ( ) change the order", body: "5 + (3 × 2) is 5 + 6 = 11. Different ( ) can change the answer.", example: "5 + (3 × 2) = 11", visual: "" },
      { title: "Try this", body: "Do inside the ( ) first, then the rest.", example: "(4 + 1) × 3 = 15", visual: "" }
    ]
  };

  function generateQuestion(options) {
    const opts = options || {};
    const level = Math.max(1, Math.min(7, opts.level || 1));
    const difficulty = opts.difficulty === "intermediate" || opts.difficulty === "advanced" ? opts.difficulty : "beginner";
    const rng = typeof opts.rng === "function" ? opts.rng : Math.random;
    const recent = opts.recent || [];
    const makers = {
      1: addQuestion,
      2: subQuestion,
      3: mulQuestion,
      4: divQuestion,
      5: percentQuestion,
      6: mixedQuestion,
      7: parenQuestion
    };
    let last = null;
    for (let i = 0; i < 24; i += 1) {
      const q = makers[level](difficulty, rng);
      if (q.answer !== q.choices[0] && q.choices.indexOf(q.answer) === -1) continue;
      if (q.choices.indexOf(q.answer) === -1) continue;
      if (evaluate(q.source) !== q.answer && toInt(evaluate(q.source)) !== q.answer) continue;
      if (recent.indexOf(q.expression) !== -1) {
        last = q;
        continue;
      }
      return q;
    }
    return last || makers[level](difficulty, rng);
  }

  function difficultyFromStreak(streak) {
    if (streak >= 6) return "advanced";
    if (streak >= 3) return "intermediate";
    return "beginner";
  }

  const api = {
    LEVELS: LEVELS,
    LEARN: LEARN,
    tokenize: tokenize,
    evaluate: evaluate,
    isWhole: isWhole,
    generateQuestion: generateQuestion,
    difficultyFromStreak: difficultyFromStreak,
    makeChoices: makeChoices
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.MathAdventure = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
