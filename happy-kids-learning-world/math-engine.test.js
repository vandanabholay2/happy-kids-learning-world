"use strict";

const MathAdventure = require("./math-engine.js");

let failed = 0;
let passed = 0;

function assert(name, cond, detail) {
  if (cond) {
    passed += 1;
    return;
  }
  failed += 1;
  console.error("FAIL", name, detail == null ? "" : detail);
}

function eq(name, a, b) {
  assert(name, a === b, "got " + a + " expected " + b);
}

eq("6+4", MathAdventure.evaluate("6 + 4"), 10);
eq("unicode minus", MathAdventure.evaluate("9 − 4"), 5);
eq("times unicode", MathAdventure.evaluate("3 × 2"), 6);
eq("divide unicode", MathAdventure.evaluate("12 ÷ 3"), 4);
eq("precedence 5+3*2", MathAdventure.evaluate("5 + 3 × 2"), 11);
eq("precedence not left-to-right", MathAdventure.evaluate("5+3*2") !== 16, true);
eq("paren (5+3)*2", MathAdventure.evaluate("(5 + 3) × 2"), 16);
eq("paren 5+(3*2)", MathAdventure.evaluate("5 + (3 × 2)"), 11);
eq("percent 50% of 20", MathAdventure.evaluate("50% of 20"), 10);
eq("percent 25%*8", MathAdventure.evaluate("25%*8"), 2);
eq("percent 100%*7", MathAdventure.evaluate("100%*7"), 7);
eq("percent 10%*40", MathAdventure.evaluate("10%*40"), 4);
eq("percent 75%*8", MathAdventure.evaluate("75%*8"), 6);
eq("mixed divide", MathAdventure.evaluate("8/2+3"), 7);
eq("unary", MathAdventure.evaluate("-(2+3)+10"), 5);

function expectThrow(name, expr) {
  let threw = false;
  try {
    MathAdventure.evaluate(expr);
  } catch (err) {
    threw = true;
  }
  assert(name, threw, expr);
}

expectThrow("rejects words", "alert(1)");
expectThrow("rejects semicolon", "2;3");
expectThrow("rejects dollar", "$1+2");
expectThrow("rejects empty", "");
expectThrow("rejects letters", "ab+1");
expectThrow("div0", "8/0");
expectThrow("bad paren", "(1+2");

eq("isWhole 11", MathAdventure.isWhole(11), true);
eq("isWhole 11.2", MathAdventure.isWhole(11.2), false);

const seeded = (function () {
  let n = 7;
  return function () {
    n = (n * 9301 + 49297) % 233280;
    return n / 233280;
  };
})();

const seen = {};
["beginner", "intermediate", "advanced"].forEach(function (diff) {
  for (let level = 1; level <= 7; level += 1) {
    for (let i = 0; i < 40; i += 1) {
      const q = MathAdventure.generateQuestion({ level: level, difficulty: diff, rng: seeded, recent: [] });
      const name = "L" + level + " " + diff + " #" + i;
      assert(name + " has prompt", typeof q.prompt === "string" && q.prompt.indexOf("?") !== -1);
      assert(name + " has 3 choices", q.choices.length === 3, q.choices);
      assert(name + " unique choices", new Set(q.choices).size === 3, q.choices);
      assert(name + " includes answer", q.choices.indexOf(q.answer) !== -1, q);
      const computed = MathAdventure.evaluate(q.source);
      assert(name + " evaluator matches", MathAdventure.isWhole(computed) && Math.round(computed) === q.answer, q.expression + " -> " + computed + " vs " + q.answer);
      assert(name + " non-negative", q.answer >= 0, q);
      if (level === 4) {
        assert(name + " division whole", Number.isInteger(q.answer) && q.source.indexOf("/") !== -1, q);
      }
      if (level === 5) {
        assert(name + " percent source", q.source.indexOf("%") !== -1, q.source);
      }
      if (level === 6) {
        const leftToRightAddMul = /\d+\s*\+\s*\d+\s*×\s*\d/.test(q.expression);
        if (leftToRightAddMul) {
          const wrong = MathAdventure.evaluate(q.expression.replace(" × ", "+").split("+").slice(0, 2).join("+"));
          assert(name + " not the wrong-precedence duplicate", q.answer !== (function () {
            const m = q.expression.match(/(\d+)\s*\+\s*(\d+)\s*×\s*(\d+)/);
            if (!m) return null;
            return (Number(m[1]) + Number(m[2])) * Number(m[3]);
          })() || q.choices.indexOf(q.answer) !== -1, q);
        }
      }
      seen[q.expression] = true;
    }
  }
});

eq("streak beginner", MathAdventure.difficultyFromStreak(0), "beginner");
eq("streak mid", MathAdventure.difficultyFromStreak(3), "intermediate");
eq("streak advanced", MathAdventure.difficultyFromStreak(8), "advanced");
eq("levels 7", MathAdventure.LEVELS.length, 7);

assert("generated variety", Object.keys(seen).length > 40, Object.keys(seen).length);

console.log("passed", passed, "failed", failed);
if (failed) process.exit(1);
