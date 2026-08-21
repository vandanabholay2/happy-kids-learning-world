(() => {
  "use strict";

  const STORAGE_KEY = "happyKidsLearningWorldV2";
  const GAME_SECONDS = 45;
  const STAR_GAIN = 10;
  const WRONG_PENALTY = 2;
  const DAILY_STARS = 20;

  const COLORS = [
    { id: "red", name: "Red", hex: "#ef5350" },
    { id: "blue", name: "Blue", hex: "#42a5f5" },
    { id: "green", name: "Green", hex: "#66bb6a" },
    { id: "yellow", name: "Yellow", hex: "#fdd835" },
    { id: "purple", name: "Purple", hex: "#ab47bc" },
    { id: "orange", name: "Orange", hex: "#ffa726" }
  ];

  const ABC = [
    ["A", "🍎", "Apple"], ["B", "🎈", "Ball"], ["C", "🐱", "Cat"], ["D", "🐶", "Dog"],
    ["E", "🐘", "Elephant"], ["F", "🐟", "Fish"], ["G", "🍇", "Grapes"], ["H", "🎩", "Hat"],
    ["I", "🍦", "Ice cream"], ["J", "🧃", "Juice"], ["K", "🪁", "Kite"], ["L", "🦁", "Lion"],
    ["M", "🌙", "Moon"], ["N", "🪺", "Nest"], ["O", "🍊", "Orange"], ["P", "🐧", "Penguin"],
    ["Q", "👑", "Queen"], ["R", "🌈", "Rainbow"], ["S", "☀️", "Sun"], ["T", "🐯", "Tiger"],
    ["U", "☂️", "Umbrella"], ["V", "🎻", "Violin"], ["W", "🍉", "Watermelon"], ["X", "📦", "Box"],
    ["Y", "🟡", "Yellow"], ["Z", "🦓", "Zebra"]
  ];

  const WORD_LEVELS = [
    { label: "Level 1 · 2 letters", words: [
      { w: "AT", emoji: "👉", sentence: "Look at me." },
      { w: "IN", emoji: "📥", sentence: "The toy is in the box." },
      { w: "ON", emoji: "🔛", sentence: "The cat is on the mat." },
      { w: "UP", emoji: "⬆️", sentence: "The balloon goes up." }
    ]},
    { label: "Level 2 · 3 letters", words: [
      { w: "CAT", emoji: "🐱", sentence: "The cat is happy." },
      { w: "DOG", emoji: "🐶", sentence: "The dog can run." },
      { w: "SUN", emoji: "☀️", sentence: "The sun is bright." },
      { w: "BAT", emoji: "🦇", sentence: "A bat can fly." },
      { w: "HAT", emoji: "🎩", sentence: "I have a hat." },
      { w: "BUS", emoji: "🚌", sentence: "The bus is yellow." },
      { w: "PEN", emoji: "🖊️", sentence: "I draw with a pen." },
      { w: "CUP", emoji: "☕", sentence: "The cup is full." }
    ]},
    { label: "Level 3 · 4 letters", words: [
      { w: "FISH", emoji: "🐟", sentence: "The fish can swim." },
      { w: "TREE", emoji: "🌳", sentence: "The tree is tall." },
      { w: "BOOK", emoji: "📘", sentence: "I like this book." },
      { w: "BALL", emoji: "⚽", sentence: "Kick the ball." },
      { w: "MOON", emoji: "🌙", sentence: "The moon is round." },
      { w: "FROG", emoji: "🐸", sentence: "The frog can jump." }
    ]},
    { label: "Level 4 · longer words", words: [
      { w: "APPLE", emoji: "🍎", sentence: "I eat an apple." },
      { w: "HOUSE", emoji: "🏠", sentence: "This is my house." },
      { w: "WATER", emoji: "💧", sentence: "Please drink water." },
      { w: "TIGER", emoji: "🐯", sentence: "The tiger is big." },
      { w: "SCHOOL", emoji: "🏫", sentence: "We go to school." }
    ]}
  ];

  const ANIMALS = [
    { id: "dog", name: "Dog", emoji: "🐶" },
    { id: "cat", name: "Cat", emoji: "🐱" },
    { id: "cow", name: "Cow", emoji: "🐮" },
    { id: "lion", name: "Lion", emoji: "🦁" },
    { id: "elephant", name: "Elephant", emoji: "🐘" },
    { id: "tiger", name: "Tiger", emoji: "🐯" }
  ];

  const MEMORY_FACES = ["🍎", "🐶", "🔤", "🔢", "🎈", "⭐", "🐱", "🌈"];

  const THEMES = [
    { id: "rainbow", name: "Rainbow World", emoji: "🌈", cost: 0 },
    { id: "ocean", name: "Ocean World", emoji: "🌊", cost: 40 },
    { id: "space", name: "Space World", emoji: "🚀", cost: 80 },
    { id: "dino", name: "Dinosaur World", emoji: "🦖", cost: 120 },
    { id: "fairy", name: "Fairy World", emoji: "🧚", cost: 160 }
  ];

  const BADGES = [
    { id: "first", name: "First Game", emoji: "🌟", test: (s) => s.gamesPlayed >= 1 },
    { id: "abc", name: "ABC Explorer", emoji: "🔤", test: (s) => s.progress.abc >= 10 },
    { id: "words", name: "Word Master", emoji: "🧩", test: (s) => s.progress.words >= 8 },
    { id: "numbers", name: "Number Star", emoji: "🔢", test: (s) => s.progress.numbers >= 8 },
    { id: "math", name: "Math Hero", emoji: "➕", test: (s) => s.progress.math >= 8 },
    { id: "balloon", name: "Balloon Master", emoji: "🎈", test: (s) => s.progress.colors >= 8 },
    { id: "memory", name: "Memory Master", emoji: "🧠", test: (s) => s.progress.memory >= 3 },
    { id: "animals", name: "Animal Expert", emoji: "🐶", test: (s) => s.progress.animals >= 6 },
    { id: "super", name: "Super Learner", emoji: "🏆", test: (s) => s.stars >= 200 || s.correct >= 40 }
  ];

  const PRIZES = [
    { id: "rainbowBalloon", name: "Rainbow Balloon", emoji: "🎈", cost: 20 },
    { id: "hat", name: "Party Hat", emoji: "🎩", cost: 40 },
    { id: "bunny", name: "Bunny Friend", emoji: "🐰", cost: 80 },
    { id: "crown", name: "Star Crown", emoji: "👑", cost: 140 }
  ];

  const YES = ["Amazing!", "Great Job!", "Fantastic!", "You're doing great!"];
  const ALMOST = ["Almost!", "Try again!", "You can do it!"];

  const $ = (id) => document.getElementById(id);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const today = () => new Date().toISOString().slice(0, 10);

  const defaultState = () => ({
    stars: 0,
    soundOn: true,
    theme: "rainbow",
    unlockedThemes: ["rainbow"],
    badges: {},
    prizes: {},
    dailyDate: "",
    gamesPlayed: 0,
    correct: 0,
    progress: { colors: 0, abc: 0, words: 0, numbers: 0, math: 0, memory: 0, animals: 0 }
  });

  const Storage = {
    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return defaultState();
        return { ...defaultState(), ...JSON.parse(raw), progress: { ...defaultState().progress, ...(JSON.parse(raw).progress || {}) } };
      } catch {
        return defaultState();
      }
    },
    save(state) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  };

  let state = Storage.load();
  let currentGame = null;
  let resumeGame = null;
  let completeReplay = null;
  const timeouts = new Set();
  const intervals = new Set();

  function later(fn, ms) {
    const id = window.setTimeout(() => {
      timeouts.delete(id);
      fn();
    }, ms);
    timeouts.add(id);
    return id;
  }

  function every(fn, ms) {
    const id = window.setInterval(fn, ms);
    intervals.add(id);
    return id;
  }

  function clearAllTimers() {
    timeouts.forEach((id) => window.clearTimeout(id));
    intervals.forEach((id) => window.clearInterval(id));
    timeouts.clear();
    intervals.clear();
  }

  const Sound = {
    ctx: null,
    unlocked: false,
    last: {},
    files: {},
    unlock() {
      if (this.unlocked) return;
      this.unlocked = true;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        this.ctx = new Ctx();
        if (this.ctx.state === "suspended") this.ctx.resume();
      }
    },
    canPlay(name, gap) {
      const now = Date.now();
      if (this.last[name] && now - this.last[name] < gap) return false;
      this.last[name] = now;
      return true;
    },
    tone(freq, dur, type, vol) {
      if (!state.soundOn || !this.ctx) return;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type || "sine";
      o.frequency.value = freq;
      g.gain.setValueAtTime(vol || 0.08, this.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
      o.connect(g);
      g.connect(this.ctx.destination);
      o.start();
      o.stop(this.ctx.currentTime + dur);
    },
    play(name) {
      if (!state.soundOn || !this.unlocked) return;
      if (!this.canPlay(name, 80)) return;
      if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
      const map = {
        click: () => this.tone(720, 0.08, "triangle", 0.05),
        correct: () => { this.tone(523, 0.12, "sine", 0.08); later(() => this.tone(659, 0.12, "sine", 0.08), 90); later(() => this.tone(784, 0.18, "sine", 0.08), 180); },
        wrong: () => this.tone(280, 0.16, "triangle", 0.05),
        pop: () => this.tone(420 + Math.random() * 80, 0.1, "square", 0.04),
        star: () => this.tone(880, 0.12, "sine", 0.06),
        level: () => { this.tone(392, 0.12); later(() => this.tone(523, 0.12), 120); later(() => this.tone(659, 0.2), 240); },
        celebrate: () => { this.tone(523, 0.1); later(() => this.tone(659, 0.1), 90); later(() => this.tone(784, 0.1), 180); later(() => this.tone(1046, 0.22), 270); },
        complete: () => { this.tone(392, 0.14); later(() => this.tone(523, 0.14), 140); later(() => this.tone(659, 0.14), 280); later(() => this.tone(784, 0.28), 420); },
        exit: () => this.tone(360, 0.12, "sine", 0.04)
      };
      if (map[name]) map[name]();
    },
    animal(id) {
      if (!state.soundOn || !this.unlocked || !this.ctx) return;
      const seq = {
        dog: [[180, 0.16, "sawtooth"], [140, 0.2, "sawtooth"]],
        cat: [[740, 0.18, "sine"], [520, 0.22, "sine"]],
        cow: [[110, 0.35, "sawtooth"], [90, 0.3, "sawtooth"]],
        lion: [[90, 0.28, "sawtooth"], [70, 0.32, "sawtooth"]],
        elephant: [[320, 0.18, "triangle"], [160, 0.4, "triangle"]],
        tiger: [[120, 0.2, "sawtooth"], [80, 0.28, "sawtooth"]]
      }[id] || [[240, 0.2, "sine"]];
      seq.forEach((t, i) => later(() => this.tone(t[0], t[1], t[2], 0.07), i * 180));
    },
    speak(text) {
      if (!state.soundOn || !this.unlocked || !window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.9;
      u.pitch = 1.15;
      window.speechSynthesis.speak(u);
    },
    speakLetter(letter, word) {
      this.speak(`${letter}. ${word}!`);
    },
    speakNumber(n) {
      this.speak(String(n));
    },
    speakWord(word) {
      this.speak(`${word.split("").join(". ")}. ${word}!`);
    },
    speakMath(a, op, b, ans) {
      const ops = { "+": "plus", "-": "minus", "x": "times" };
      this.speak(`${a} ${ops[op] || "plus"} ${b} equals ${ans}!`);
    },
    speakAnimal(name) {
      this.speak(`This is a ${name}.`);
    },
    stop() {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    }
  };

  function setMascot(mood) {
    $("mascot").dataset.mood = mood || "idle";
    if (mood && mood !== "idle") later(() => { $("mascot").dataset.mood = "idle"; }, 1400);
  }

  function live(text) {
    $("status-live").textContent = text;
  }

  function save() {
    Storage.save(state);
    $("star-count").textContent = String(state.stars);
    document.body.dataset.theme = state.theme;
    refreshBadges();
  }

  function addStars(n) {
    state.stars += n;
    save();
    Sound.play("star");
  }

  function markCorrect(skill) {
    state.correct += 1;
    state.progress[skill] = (state.progress[skill] || 0) + 1;
    addStars(STAR_GAIN);
    refreshBadges();
    save();
  }

  function refreshBadges() {
    BADGES.forEach((b) => {
      if (!state.badges[b.id] && b.test(state)) state.badges[b.id] = true;
    });
  }

  function confetti() {
    const layer = $("fx-layer");
    for (let i = 0; i < 24; i += 1) {
      const el = document.createElement("span");
      el.className = "confetti";
      el.style.left = `${10 + Math.random() * 80}%`;
      el.style.top = `${8 + Math.random() * 20}%`;
      el.style.background = pick(["#ef5350", "#42a5f5", "#66bb6a", "#fdd835", "#ab47bc", "#ffa726"]);
      el.style.transform = `rotate(${Math.random() * 180}deg)`;
      layer.appendChild(el);
      later(() => el.remove(), 1200);
    }
  }

  function sparkle(x, y, color) {
    for (let i = 0; i < 8; i += 1) {
      const p = document.createElement("span");
      p.className = "particle";
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      p.style.setProperty("--particle-color", color);
      p.style.setProperty("--dx", `${(Math.random() - 0.5) * 70}px`);
      p.style.setProperty("--dy", `${(Math.random() - 0.5) * 70}px`);
      $("fx-layer").appendChild(p);
      later(() => p.remove(), 600);
    }
  }

  function showScreen(id) {
    document.querySelectorAll(".screen").forEach((el) => {
      el.hidden = el.id !== `screen-${id}`;
    });
    document.body.dataset.screen = id;
    const playing = !["home", "world", "rewards", "progress", "themes", "complete"].includes(id);
    $("btn-exit").hidden = !playing;
    $("btn-home").hidden = id === "home";
    $("btn-back").hidden = id === "home" || playing;
    $("mascot-line").textContent = "Hi! Let's learn something fun!";
  }

  function stopCurrent() {
    clearAllTimers();
    Sound.stop();
    if (currentGame && typeof currentGame.stop === "function") currentGame.stop();
    currentGame = null;
    resumeGame = null;
    $("balloon-field").innerHTML = "";
    $("balloon-field").classList.remove("is-paused");
  }

  function goHome() {
    stopCurrent();
    showScreen("home");
    renderHome();
  }

  function openGame(name) {
    stopCurrent();
    state.gamesPlayed += 1;
    refreshBadges();
    save();
    const map = { balloon: Balloon, abc: Abc, words: Words, numbers: Numbers, math: MathGame, memory: Memory, animals: Animals };
    currentGame = map[name];
    showScreen(name);
    currentGame.start();
  }

  function openHub(name) {
    stopCurrent();
    showScreen(name);
    if (name === "rewards") renderRewards();
    if (name === "progress") renderProgress();
    if (name === "themes") renderThemes();
    if (name === "world") { /* map is static */ }
  }

  function showComplete(title, message, replay) {
    stopCurrent();
    showScreen("complete");
    $("complete-title").textContent = title;
    $("complete-message").textContent = message;
    $("complete-stars").textContent = `⭐ ${state.stars} Stars`;
    completeReplay = replay;
    setMascot("complete");
    Sound.play("complete");
    confetti();
  }

  function praise(ok) {
    const text = ok ? pick(YES) : pick(ALMOST);
    live(ok ? `🎉 ${text}` : `😊 ${text}`);
    setMascot(ok ? "correct" : "idle");
    Sound.play(ok ? "correct" : "wrong");
    if (ok) confetti();
    return text;
  }

  const Balloon = {
    runId: 0,
    score: 0,
    level: 1,
    time: GAME_SECONDS,
    target: COLORS[0],
    paused: false,
    start() {
      this.runId += 1;
      this.score = 0;
      this.level = 1;
      this.time = GAME_SECONDS;
      this.paused = false;
      this.pickTarget();
      this.render();
      this.tick();
      this.spawn();
    },
    pause() { this.paused = true; $("balloon-field").classList.add("is-paused"); },
    resume() { this.paused = false; $("balloon-field").classList.remove("is-paused"); },
    stop() { $("balloon-field").innerHTML = ""; },
    colorsForLevel() { return COLORS.slice(0, this.level === 1 ? 3 : this.level === 2 ? 4 : 6); },
    pickTarget() { this.target = pick(this.colorsForLevel()); },
    render() {
      $("balloon-target").textContent = `POP THE ${this.target.name.toUpperCase()} BALLOONS!`;
      $("balloon-score").textContent = String(this.score);
      $("balloon-level").textContent = String(this.level);
      $("balloon-time").textContent = String(this.time);
    },
    nextLevel() {
      const next = this.score >= 80 ? 3 : this.score >= 40 ? 2 : 1;
      if (next > this.level) {
        this.level = next;
        setMascot("levelup");
        Sound.play("level");
        live("🎉 LEVEL COMPLETE!");
        this.pickTarget();
      }
    },
    tick() {
      const id = this.runId;
      every(() => {
        if (this.paused || id !== this.runId) return;
        this.time -= 1;
        $("balloon-time").textContent = String(this.time);
        if (this.time <= 0) {
          showComplete("You did it!", "Wonderful balloon popping!", () => openGame("balloon"));
        }
      }, 1000);
    },
    spawn() {
      const id = this.runId;
      const loop = () => {
        if (id !== this.runId) return;
        if (!this.paused) this.makeBalloon();
        later(loop, this.level === 1 ? 1100 : this.level === 2 ? 900 : 750);
      };
      loop();
    },
    makeBalloon() {
      const color = pick(this.colorsForLevel());
      const size = 64 + Math.random() * 42;
      const left = 6 + Math.random() * 78;
      const speed = 7 + Math.random() * 6 - this.level * 0.4;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "balloon";
      btn.setAttribute("aria-label", `${color.name} balloon`);
      btn.style.left = `${left}%`;
      btn.style.setProperty("--size", `${size}px`);
      btn.style.setProperty("--balloon-color", color.hex);
      btn.style.setProperty("--tilt", `${(Math.random() * 10 - 5).toFixed(1)}deg`);
      btn.style.setProperty("--drift", `${(Math.random() * 40 - 20).toFixed(1)}px`);
      btn.style.animationDuration = `${speed}s`;
      btn.innerHTML = `<span class="balloon-inner"><span class="balloon-body"><span class="balloon-shine"></span><span class="balloon-knot"></span></span><span class="balloon-string"></span></span>`;
      btn.addEventListener("click", (e) => this.pop(e, btn, color));
      $("balloon-field").appendChild(btn);
      later(() => { if (btn.parentNode) btn.remove(); }, speed * 1000 + 80);
    },
    pop(e, btn, color) {
      if (this.paused || btn.classList.contains("is-popping")) return;
      btn.classList.add("is-popping");
      Sound.play("pop");
      const rect = btn.getBoundingClientRect();
      sparkle(rect.left + rect.width / 2, rect.top + 20, color.hex);
      const ok = color.id === this.target.id;
      const label = document.createElement("p");
      label.className = `float-score ${ok ? "is-good" : "is-ok"}`;
      label.textContent = ok ? "+10 ⭐" : "Almost!";
      label.style.left = `${rect.left + rect.width / 2}px`;
      label.style.top = `${rect.top}px`;
      $("fx-layer").appendChild(label);
      later(() => label.remove(), 950);
      if (ok) {
        this.score += 10;
        markCorrect("colors");
        praise(true);
        this.nextLevel();
        if (Math.random() < 0.35) this.pickTarget();
      } else {
        this.score = Math.max(0, this.score - WRONG_PENALTY);
        praise(false);
      }
      this.render();
      later(() => btn.remove(), 280);
    }
  };

  const Abc = {
    index: 0,
    start() { this.index = 0; this.show(); },
    pause() {},
    resume() {},
    stop() { $("abc-stage").innerHTML = ""; },
    show() {
      const [letter, emoji, word] = ABC[this.index];
      $("abc-track").innerHTML = ABC.map((_, i) => `<span class="letter-pip${i < this.index ? " is-done" : i === this.index ? " is-now" : ""}">${ABC[i][0]}</span>`).join("");
      if (this.index % 3 === 2) this.quiz(letter, emoji, word);
      else this.lesson(letter, emoji, word);
    },
    lesson(letter, emoji, word) {
      $("abc-stage").innerHTML = `
        <p class="big-letter">${letter} <span aria-hidden="true">→</span> ${letter.toLowerCase()}</p>
        <p class="example-emoji">${emoji}</p>
        <p class="phrase">${letter} is for ${word}!</p>
        <button class="speak-btn" type="button" data-act="hear">🔊 Hear it</button>
        <div class="choice-row">
          <button class="choice-btn choice-btn--go" type="button" data-act="next">NEXT →</button>
        </div>`;
      $("abc-stage").onclick = (e) => {
        const act = e.target.closest("[data-act]")?.dataset.act;
        if (act === "hear") Sound.speakLetter(letter, word);
        if (act === "next") {
          state.progress.abc = Math.max(state.progress.abc || 0, this.index + 1);
          save();
          this.advance();
        }
      };
    },
    quiz(letter, emoji, word) {
      const others = shuffle(ABC.filter((x) => x[0] !== letter)).slice(0, 2);
      const choices = shuffle([[letter, true], [others[0][0], false], [others[1][0], false]]);
      $("abc-stage").innerHTML = `
        <p class="example-emoji">${emoji}</p>
        <p class="phrase">Which letter starts ${word}?</p>
        <div class="choice-row">
          ${choices.map((c) => `<button class="choice-btn" type="button" data-ok="${c[1]}">${c[0]}</button>`).join("")}
        </div>`;
      $("abc-stage").onclick = (e) => {
        const btn = e.target.closest("[data-ok]");
        if (!btn) return;
        if (btn.dataset.ok === "true") {
          praise(true);
          markCorrect("abc");
          Sound.speakLetter(letter, word);
          later(() => this.advance(), 700);
        } else praise(false);
      };
    },
    advance() {
      markCorrect("abc");
      this.index += 1;
      if (this.index >= ABC.length) showComplete("You did it!", "You learned the alphabet!", () => openGame("abc"));
      else this.show();
    }
  };

  const Words = {
    level: 0,
    round: 0,
    selected: [],
    current: null,
    mode: "build",
    start() {
      this.level = 0;
      this.round = 0;
      this.next();
    },
    pause() {},
    resume() {},
    stop() { $("words-stage").innerHTML = ""; },
    next() {
      const pack = WORD_LEVELS[this.level];
      $("words-level-label").textContent = pack.label;
      this.current = pick(pack.words);
      this.selected = [];
      const modes = ["build", "choose", "missing", "unscramble", "case"];
      this.mode = modes[this.round % modes.length];
      this.render();
    },
    render() {
      const item = this.current;
      const word = item.w;
      if (this.mode === "choose") {
        const others = shuffle(WORD_LEVELS[this.level].words.filter((w) => w.w !== word)).slice(0, 2);
        const opts = shuffle([word, others[0].w, others[1] ? others[1].w : "SUN"]);
        $("words-stage").innerHTML = `
          <p class="example-emoji">${item.emoji}</p>
          <p class="phrase">What word is this?</p>
          <div class="choice-row">${opts.map((o) => `<button class="choice-btn" type="button" data-word="${o}">${o}</button>`).join("")}</div>`;
        $("words-stage").onclick = (e) => {
          const btn = e.target.closest("[data-word]");
          if (!btn) return;
          this.finish(btn.dataset.word === word);
        };
        return;
      }
      if (this.mode === "missing") {
        const i = Math.floor(Math.random() * word.length);
        const shown = word.split("").map((ch, idx) => (idx === i ? "_" : ch)).join(" ");
        const extra = shuffle("AEIOUBSTNR".replace(word[i], "").split("")).slice(0, 2);
        const opts = shuffle([word[i], extra[0], extra[1]]);
        $("words-stage").innerHTML = `
          <p class="example-emoji">${item.emoji}</p>
          <p class="phrase">${shown}</p>
          <p class="soft-label">Tap the missing letter</p>
          <div class="choice-row">${opts.map((o) => `<button class="choice-btn" type="button" data-ch="${o}">${o}</button>`).join("")}</div>`;
        $("words-stage").onclick = (e) => {
          const btn = e.target.closest("[data-ch]");
          if (!btn) return;
          this.finish(btn.dataset.ch === word[i]);
        };
        return;
      }
      if (this.mode === "case") {
        $("words-stage").innerHTML = `
          <p class="phrase">${word}</p>
          <p class="soft-label">Find the matching lowercase word</p>
          <div class="choice-row">
            ${shuffle([word.toLowerCase(), word.toLowerCase().split("").reverse().join(""), word.slice(0, 1).toLowerCase() + word.slice(1)]).map((o) => `<button class="choice-btn" type="button" data-w="${o}">${o}</button>`).join("")}
          </div>`;
        $("words-stage").onclick = (e) => {
          const btn = e.target.closest("[data-w]");
          if (!btn) return;
          this.finish(btn.dataset.w === word.toLowerCase());
        };
        return;
      }
      const letters = shuffle(word.split(""));
      this.drawBuild(item, letters);
    },
    drawBuild(item, letters) {
      const word = item.w;
      $("words-stage").innerHTML = `
        <p class="example-emoji">${item.emoji}</p>
        <p class="phrase">What word is this?</p>
        <div class="slots">${word.split("").map((_, i) => `<span class="slot" data-i="${i}">${this.selected[i] || "_"}</span>`).join("")}</div>
        <div class="tile-row">${letters.map((ch, i) => `<button class="tile${this.selected.includes(ch) && this.selected.indexOf(ch) !== this.selected.lastIndexOf(ch) ? "" : ""}" type="button" data-i="${i}" data-ch="${ch}">${ch}</button>`).join("")}</div>
        <div class="choice-row" style="margin-top:14px">
          <button class="choice-btn" type="button" data-act="clear">Clear</button>
          <button class="choice-btn choice-btn--go" type="button" data-act="check">Check Word</button>
        </div>`;
      const used = [];
      $("words-stage").onclick = (e) => {
        const tile = e.target.closest(".tile");
        const act = e.target.closest("[data-act]")?.dataset.act;
        if (tile && this.selected.length < word.length && !used.includes(tile.dataset.i)) {
          this.selected.push(tile.dataset.ch);
          used.push(tile.dataset.i);
          tile.classList.add("is-used");
          this.updateSlots(word);
        }
        if (act === "clear") { this.selected = []; this.drawBuild(item, letters); }
        if (act === "check") this.finish(this.selected.join("") === word);
      };
    },
    updateSlots(word) {
      [...$("words-stage").querySelectorAll(".slot")].forEach((el, i) => {
        el.textContent = this.selected[i] || "_";
      });
    },
    finish(ok) {
      const item = this.current;
      if (!ok) { praise(false); return; }
      praise(true);
      markCorrect("words");
      Sound.speakWord(item.w);
      $("words-stage").innerHTML = `
        <p class="example-emoji">${item.emoji}</p>
        <p class="phrase">${item.w}</p>
        <p class="soft-label">${item.w[0]} is for ${item.w[0] + item.w.slice(1).toLowerCase()}</p>
        <p class="soft-label">${item.sentence}</p>
        <p class="big-stars">⭐ +10</p>
        <button class="choice-btn choice-btn--go" type="button">NEXT →</button>`;
      $("words-stage").onclick = () => {
        this.round += 1;
        if (this.round % 5 === 0 && this.level < WORD_LEVELS.length - 1) this.level += 1;
        if (this.round >= 10) showComplete("You did it!", "You made so many words!", () => openGame("words"));
        else this.next();
      };
    }
  };

  const Numbers = {
    band: 0,
    round: 0,
    bands: [[1, 10], [11, 20], [21, 50], [51, 100]],
    start() { this.band = 0; this.round = 0; this.next(); },
    pause() {},
    resume() {},
    stop() { $("numbers-stage").innerHTML = ""; },
    next() {
      const [min, max] = this.bands[this.band];
      $("numbers-level-label").textContent = `${min} to ${max}`;
      const n = min + Math.floor(Math.random() * (max - min + 1));
      const kind = this.round % 3;
      if (kind === 0) this.whatNumber(n, min, max);
      else if (kind === 1 && n <= 10) this.count(n);
      else this.tap(n, min, max);
    },
    choices(n, min, max) {
      const set = new Set([n]);
      while (set.size < 3) set.add(clamp(n + pick([-2, -1, 1, 2, 3]), min, max));
      return shuffle([...set]);
    },
    whatNumber(n, min, max) {
      $("numbers-stage").innerHTML = `
        <p class="soft-label">What number is this?</p>
        <p class="big-number">⭐ ${n} ⭐</p>
        <button class="speak-btn" type="button" data-act="hear">🔊 Hear it</button>
        <div class="choice-row">${this.choices(n, min, max).map((c) => `<button class="choice-btn" type="button" data-n="${c}">${c}</button>`).join("")}</div>`;
      $("numbers-stage").onclick = (e) => {
        if (e.target.closest("[data-act=hear]")) Sound.speakNumber(n);
        const btn = e.target.closest("[data-n]");
        if (btn) this.finish(Number(btn.dataset.n) === n, n);
      };
    },
    count(n) {
      const fruit = pick(["🍎", "⭐", "🎈"]);
      $("numbers-stage").innerHTML = `
        <p class="count-row">${fruit.repeat(n)}</p>
        <p class="phrase">How many?</p>
        <div class="choice-row">${this.choices(n, 1, 10).map((c) => `<button class="choice-btn" type="button" data-n="${c}">${c}</button>`).join("")}</div>`;
      $("numbers-stage").onclick = (e) => {
        const btn = e.target.closest("[data-n]");
        if (btn) this.finish(Number(btn.dataset.n) === n, n);
      };
    },
    tap(n, min, max) {
      const opts = this.choices(n, min, max);
      while (opts.length < 6) opts.push(clamp(min + Math.floor(Math.random() * (max - min + 1)), min, max));
      $("numbers-stage").innerHTML = `
        <p class="phrase">Tap number ${n}</p>
        <div class="choice-row">${shuffle(opts).slice(0, 6).map((c) => `<button class="choice-btn" type="button" data-n="${c}">${c}</button>`).join("")}</div>`;
      $("numbers-stage").onclick = (e) => {
        const btn = e.target.closest("[data-n]");
        if (btn) this.finish(Number(btn.dataset.n) === n, n);
      };
    },
    finish(ok, n) {
      if (!ok) { praise(false); return; }
      praise(true);
      markCorrect("numbers");
      Sound.speakNumber(n);
      this.round += 1;
      if (this.round % 4 === 0 && this.band < 3) this.band += 1;
      if (this.round >= 12) showComplete("You did it!", "You counted so well!", () => openGame("numbers"));
      else later(() => this.next(), 500);
    }
  };

  const MathGame = {
    round: 0,
    start() { this.round = 0; this.next(); },
    pause() {},
    resume() {},
    stop() { $("math-stage").innerHTML = ""; },
    next() {
      const r = this.round;
      if (r < 4) this.add();
      else if (r < 7) this.sub();
      else if (r < 9) this.missing();
      else if (r < 11) this.compare();
      else this.mult();
    },
    ask(html, check, onExtra) {
      $("math-stage").innerHTML = html;
      $("math-stage").onclick = (e) => {
        if (onExtra) onExtra(e);
        const btn = e.target.closest("[data-n]");
        if (!btn) return;
        if (check(Number(btn.dataset.n))) {
          praise(true);
          markCorrect("math");
          this.round += 1;
          if (this.round >= 12) showComplete("You did it!", "You are a math hero!", () => openGame("math"));
          else later(() => this.next(), 600);
        } else praise(false);
      };
    },
    pics(n, emoji) { return emoji.repeat(n); },
    add() {
      const a = 1 + Math.floor(Math.random() * (this.round < 2 ? 3 : 6));
      const b = 1 + Math.floor(Math.random() * 4);
      const ans = a + b;
      $("math-level-label").textContent = "Let's add!";
      const opts = shuffle([ans, ans + 1, Math.max(1, ans - 1)]);
      this.ask(`
        <p class="pic-math">${this.pics(a, "🍎")} + ${this.pics(b, "⭐")}</p>
        <p class="phrase">${a} + ${b} = ?</p>
        <button class="speak-btn" type="button" data-act="hear">🔊 Hear it</button>
        <div class="choice-row">${opts.map((o) => `<button class="choice-btn" type="button" data-n="${o}">${o}</button>`).join("")}</div>`,
      (n) => n === ans,
      (e) => { if (e.target.closest("[data-act=hear]")) Sound.speakMath(a, "+", b, ans); });
    },
    sub() {
      const a = 3 + Math.floor(Math.random() * 6);
      const b = 1 + Math.floor(Math.random() * Math.min(4, a));
      const ans = a - b;
      $("math-level-label").textContent = "Let's take away!";
      this.ask(`<p class="phrase">${a} − ${b} = ?</p><div class="choice-row">${shuffle([ans, ans + 1, Math.max(0, ans - 1)]).map((o) => `<button class="choice-btn" type="button" data-n="${o}">${o}</button>`).join("")}</div>`, (n) => n === ans);
    },
    missing() {
      const a = 2 + Math.floor(Math.random() * 5);
      const b = 1 + Math.floor(Math.random() * 5);
      const ans = a + b;
      $("math-level-label").textContent = "Find the missing number!";
      this.ask(`<p class="phrase">${a} + ? = ${ans}</p><div class="choice-row">${shuffle([b, b + 1, Math.max(1, b - 1)]).map((o) => `<button class="choice-btn" type="button" data-n="${o}">${o}</button>`).join("")}</div>`, (n) => n === b);
    },
    compare() {
      const a = 1 + Math.floor(Math.random() * 9);
      let b = 1 + Math.floor(Math.random() * 9);
      if (b === a) b += 1;
      const bigger = Math.max(a, b);
      $("math-level-label").textContent = "Which is more?";
      this.ask(`<p class="phrase">${a} or ${b}?</p><p class="soft-label">Tap the bigger number</p><div class="choice-row"><button class="choice-btn" type="button" data-n="${a}">${a}</button><button class="choice-btn" type="button" data-n="${b}">${b}</button></div>`, (n) => n === bigger);
    },
    mult() {
      const a = 1 + Math.floor(Math.random() * 4);
      const b = 2 + Math.floor(Math.random() * 3);
      const ans = a * b;
      $("math-level-label").textContent = "Little times!";
      this.ask(`<p class="phrase">${a} × ${b} = ?</p><div class="choice-row">${shuffle([ans, ans + a, Math.max(1, ans - b)]).map((o) => `<button class="choice-btn" type="button" data-n="${o}">${o}</button>`).join("")}</div>`, (n) => n === ans);
    }
  };

  const Memory = {
    flipped: [],
    locked: false,
    matches: 0,
    start() {
      this.flipped = [];
      this.locked = false;
      this.matches = 0;
      const faces = shuffle(MEMORY_FACES.slice(0, 6));
      const cards = shuffle(faces.concat(faces)).map((face, i) => ({ id: i, face, match: false, up: false }));
      this.cards = cards;
      this.draw();
    },
    pause() { this.locked = true; },
    resume() { this.locked = false; },
    stop() { $("memory-grid").innerHTML = ""; },
    draw() {
      $("memory-status").textContent = `Find the pairs!  ${this.matches}/6`;
      $("memory-grid").innerHTML = this.cards.map((c, i) => `<button class="mem-card${c.up || c.match ? " is-up" : ""}${c.match ? " is-match" : ""}" type="button" data-i="${i}" aria-label="${c.up || c.match ? c.face : "hidden card"}">${c.up || c.match ? c.face : "❓"}</button>`).join("");
      $("memory-grid").onclick = (e) => {
        const btn = e.target.closest("[data-i]");
        if (!btn || this.locked) return;
        this.flip(Number(btn.dataset.i));
      };
    },
    flip(i) {
      const card = this.cards[i];
      if (card.up || card.match) return;
      card.up = true;
      this.flipped.push(i);
      this.draw();
      Sound.play("click");
      if (this.flipped.length === 2) {
        const [a, b] = this.flipped;
        if (this.cards[a].face === this.cards[b].face) {
          this.cards[a].match = this.cards[b].match = true;
          this.matches += 1;
          this.flipped = [];
          praise(true);
          markCorrect("memory");
          if (this.matches === 6) later(() => showComplete("You did it!", "Wonderful memory!", () => openGame("memory")), 700);
        } else {
          this.locked = true;
          praise(false);
          later(() => {
            this.cards[a].up = this.cards[b].up = false;
            this.flipped = [];
            this.locked = false;
            this.draw();
          }, 800);
        }
      }
    }
  };

  const Animals = {
    round: 0,
    start() { this.round = 0; this.next(); },
    pause() {},
    resume() {},
    stop() { $("animals-stage").innerHTML = ""; },
    next() {
      const animal = pick(ANIMALS);
      const others = shuffle(ANIMALS.filter((a) => a.id !== animal.id)).slice(0, 2);
      const opts = shuffle([animal, ...others]);
      $("animals-stage").innerHTML = `
        <p class="phrase">Which animal makes this sound?</p>
        <button class="speak-btn" type="button" data-act="sound">🔊 Play sound</button>
        <div class="choice-row">${opts.map((a) => `<button class="choice-btn" type="button" data-id="${a.id}">${a.emoji}<br><span style="font-size:0.9rem">${a.name}</span></button>`).join("")}</div>`;
      Sound.animal(animal.id);
      $("animals-stage").onclick = (e) => {
        if (e.target.closest("[data-act=sound]")) Sound.animal(animal.id);
        const btn = e.target.closest("[data-id]");
        if (!btn) return;
        if (btn.dataset.id === animal.id) {
          praise(true);
          markCorrect("animals");
          Sound.speakAnimal(animal.name);
          $("animals-stage").innerHTML = `<p class="example-emoji">${animal.emoji}</p><p class="phrase">That's a ${animal.name.toUpperCase()}!</p><button class="choice-btn choice-btn--go" type="button">NEXT →</button>`;
          $("animals-stage").onclick = () => {
            this.round += 1;
            if (this.round >= 8) showComplete("You did it!", "You know so many animals!", () => openGame("animals"));
            else this.next();
          };
        } else praise(false);
      };
    }
  };

  function renderHome() {
    $("star-count").textContent = String(state.stars);
    $("daily-btn").hidden = state.dailyDate === today();
    document.body.dataset.theme = state.theme;
    $("btn-sound").setAttribute("aria-pressed", String(state.soundOn));
    $("btn-sound").querySelector(".sound-icon").textContent = state.soundOn ? "🔊" : "🔇";
    $("btn-sound").querySelector(".sound-label").textContent = state.soundOn ? "Sound ON" : "Sound OFF";
  }

  function renderRewards() {
    $("rewards-stars").textContent = `⭐ ${state.stars} Stars`;
    $("badge-grid").innerHTML = BADGES.map((b) => {
      const on = !!state.badges[b.id];
      return `<article class="reward-card${on ? "" : " is-locked"}"><div>${b.emoji}</div><div>${b.name}</div><div class="soft-label">${on ? "You earned it!" : "Keep playing!"}</div></article>`;
    }).join("");
    $("prize-grid").innerHTML = PRIZES.map((p) => {
      const on = !!state.prizes[p.id];
      return `<button class="reward-card${on ? " is-on" : state.stars < p.cost ? " is-locked" : ""}" type="button" data-prize="${p.id}"><div>${p.emoji}</div><div>${p.name}</div><div class="soft-label">${on ? "Yours!" : `⭐ ${p.cost}`}</div></button>`;
    }).join("");
    $("prize-grid").onclick = (e) => {
      const btn = e.target.closest("[data-prize]");
      if (!btn) return;
      const prize = PRIZES.find((p) => p.id === btn.dataset.prize);
      if (state.prizes[prize.id] || state.stars < prize.cost) return;
      state.prizes[prize.id] = true;
      save();
      Sound.play("celebrate");
      confetti();
      renderRewards();
    };
  }

  function renderProgress() {
    const skills = [
      ["ABC", "abc", 26],
      ["Words", "words", 10],
      ["Numbers", "numbers", 12],
      ["Math", "math", 12],
      ["Colors", "colors", 10],
      ["Memory", "memory", 6],
      ["Animals", "animals", 8]
    ];
    $("progress-bars").innerHTML = skills.map(([name, key, max]) => {
      const pct = clamp(Math.round(((state.progress[key] || 0) / max) * 100), 0, 100);
      return `<div class="progress-row"><strong>${name}</strong> ${pct}%<div class="bar"><span style="width:${pct}%"></span></div></div>`;
    }).join("");
    $("progress-stats").innerHTML = `
      <li><span>⭐ Total Stars</span><span>${state.stars}</span></li>
      <li><span>🎮 Games Played</span><span>${state.gamesPlayed}</span></li>
      <li><span>✅ Correct Answers</span><span>${state.correct}</span></li>
      <li><span>🏆 Current Level</span><span>${1 + Math.floor(state.stars / 50)}</span></li>`;
  }

  function renderThemes() {
    $("theme-grid").innerHTML = THEMES.map((t) => {
      const unlocked = state.unlockedThemes.includes(t.id);
      const on = state.theme === t.id;
      return `<button class="reward-card${on ? " is-on" : unlocked ? "" : " is-locked"}" type="button" data-theme="${t.id}"><div>${t.emoji}</div><div>${t.name}</div><div class="soft-label">${unlocked ? (on ? "Using now" : "Tap to use") : `Unlock ⭐ ${t.cost}`}</div></button>`;
    }).join("");
    $("theme-grid").onclick = (e) => {
      const btn = e.target.closest("[data-theme]");
      if (!btn) return;
      const theme = THEMES.find((t) => t.id === btn.dataset.theme);
      if (state.unlockedThemes.includes(theme.id)) {
        state.theme = theme.id;
        save();
        renderThemes();
        return;
      }
      if (state.stars >= theme.cost) {
        state.unlockedThemes.push(theme.id);
        state.theme = theme.id;
        save();
        Sound.play("celebrate");
        confetti();
        renderThemes();
      } else live("Play more to earn stars for this world!");
    };
  }

  function openExit() {
    if (!currentGame) return;
    if (typeof currentGame.pause === "function") currentGame.pause();
    $("exit-modal").hidden = false;
  }

  function keepPlaying() {
    $("exit-modal").hidden = true;
    if (currentGame && typeof currentGame.resume === "function") currentGame.resume();
  }

  function exitGame() {
    $("exit-modal").hidden = true;
    Sound.play("exit");
    save();
    goHome();
  }

  function collectDaily() {
    if (state.dailyDate === today()) return;
    state.dailyDate = today();
    addStars(DAILY_STARS);
    $("daily-modal").hidden = true;
    $("daily-btn").hidden = true;
    Sound.play("celebrate");
    confetti();
    live("🎁 You collected today's surprise!");
  }

  function bindOnce() {
    document.addEventListener("pointerdown", () => Sound.unlock(), { once: true });
    document.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => {
        Sound.play("click");
        const go = btn.dataset.go;
        if (["balloon", "abc", "words", "numbers", "math", "memory", "animals"].includes(go)) openGame(go);
        else openHub(go);
      });
    });
    $("btn-home").addEventListener("click", () => { Sound.play("click"); if (currentGame) openExit(); else goHome(); });
    $("btn-back").addEventListener("click", () => { Sound.play("click"); goHome(); });
    $("btn-exit").addEventListener("click", () => { Sound.play("click"); openExit(); });
    $("keep-playing").addEventListener("click", keepPlaying);
    $("exit-game").addEventListener("click", exitGame);
    $("complete-home").addEventListener("click", goHome);
    $("complete-again").addEventListener("click", () => { if (completeReplay) completeReplay(); });
    $("daily-btn").addEventListener("click", () => { $("daily-modal").hidden = false; });
    $("daily-collect").addEventListener("click", collectDaily);
    $("btn-sound").addEventListener("click", () => {
      state.soundOn = !state.soundOn;
      if (!state.soundOn) Sound.stop();
      save();
      renderHome();
    });
    $("balloon-field").addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      const balloons = [...$("balloon-field").querySelectorAll(".balloon:not(.is-popping)")];
      const target = balloons.find((b) => (b.getAttribute("aria-label") || "").toLowerCase().startsWith(Balloon.target.name.toLowerCase()));
      if (target) target.click();
    });
  }

  function init() {
    refreshBadges();
    bindOnce();
    renderHome();
    showScreen("home");
  }

  init();
})();
