/**
 * Happy Kids Learning World
 * Modular vanilla JS: shared shell + four mini-games + rewards/progress.
 */
(function () {
  "use strict";

  const STORAGE_KEY = "happyKidsLearningWorld";
  const GAME_SECONDS = 45;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const LETTERS = [
    { L: "A", l: "a", word: "Apple", emoji: "🍎" },
    { L: "B", l: "b", word: "Ball", emoji: "⚽" },
    { L: "C", l: "c", word: "Cat", emoji: "🐱" },
    { L: "D", l: "d", word: "Dog", emoji: "🐶" },
    { L: "E", l: "e", word: "Elephant", emoji: "🐘" },
    { L: "F", l: "f", word: "Fish", emoji: "🐟" },
    { L: "G", l: "g", word: "Grapes", emoji: "🍇" },
    { L: "H", l: "h", word: "Hat", emoji: "🎩" },
    { L: "I", l: "i", word: "Ice cream", emoji: "🍦" },
    { L: "J", l: "j", word: "Juice", emoji: "🧃" },
    { L: "K", l: "k", word: "Kite", emoji: "🪁" },
    { L: "L", l: "l", word: "Lion", emoji: "🦁" },
    { L: "M", l: "m", word: "Moon", emoji: "🌙" },
    { L: "N", l: "n", word: "Nest", emoji: "🪺" },
    { L: "O", l: "o", word: "Orange", emoji: "🍊" },
    { L: "P", l: "p", word: "Pizza", emoji: "🍕" },
    { L: "Q", l: "q", word: "Queen", emoji: "👑" },
    { L: "R", l: "r", word: "Rainbow", emoji: "🌈" },
    { L: "S", l: "s", word: "Sun", emoji: "☀️" },
    { L: "T", l: "t", word: "Tree", emoji: "🌳" },
    { L: "U", l: "u", word: "Umbrella", emoji: "☂️" },
    { L: "V", l: "v", word: "Violin", emoji: "🎻" },
    { L: "W", l: "w", word: "Whale", emoji: "🐋" },
    { L: "X", l: "x", word: "Xylophone", emoji: "🎹" },
    { L: "Y", l: "y", word: "Yo-yo", emoji: "🪀" },
    { L: "Z", l: "z", word: "Zebra", emoji: "🦓" }
  ];

  const COLOR_ORDER = ["red", "blue", "green", "yellow", "purple", "orange"];
  const COLORS = {
    red: { name: "Red", hex: "#e53935" },
    blue: { name: "Blue", hex: "#1e88e5" },
    green: { name: "Green", hex: "#43a047" },
    yellow: { name: "Yellow", hex: "#f6c90e" },
    purple: { name: "Purple", hex: "#8e24aa" },
    orange: { name: "Orange", hex: "#fb8c00" }
  };

  const BALLOON_LEVELS = [
    { level: 1, minScore: 0, colorCount: 3, minDuration: 10, maxDuration: 13, spawnMs: 1800 },
    { level: 2, minScore: 31, colorCount: 3, minDuration: 8.5, maxDuration: 11, spawnMs: 1400 },
    { level: 3, minScore: 71, colorCount: 4, minDuration: 7.5, maxDuration: 10, spawnMs: 1200 },
    { level: 4, minScore: 121, colorCount: 6, minDuration: 6.5, maxDuration: 9, spawnMs: 1000 }
  ];

  const NUMBER_LEVELS = [
    { level: 1, min: 1, max: 5, label: "1 to 5" },
    { level: 2, min: 1, max: 10, label: "1 to 10" }
  ];

  const REWARD_ITEMS = [
    { id: "rainbowBalloon", name: "Rainbow Balloon", emoji: "🎈", stars: 20 },
    { id: "funnyHat", name: "Funny Hat", emoji: "🎩", stars: 40 },
    { id: "rainbowTheme", name: "Rainbow Theme", emoji: "🌈", stars: 80 },
    { id: "bunnyMascot", name: "Bunny Friend", emoji: "🐰", stars: 120 }
  ];

  const MILESTONES = [20, 40, 80, 120];
  const COUNT_EMOJIS = ["🍎", "⭐", "🎈", "🐟", "🌸", "🍪"];

  const els = {
    body: document.body,
    mascot: document.getElementById("mascot"),
    starCount: document.getElementById("star-count"),
    btnHome: document.getElementById("btn-home"),
    btnBack: document.getElementById("btn-back"),
    btnSound: document.getElementById("btn-sound"),
    btnSettings: document.getElementById("btn-settings"),
    btnExit: document.getElementById("btn-exit"),
    exitModal: document.getElementById("exit-modal"),
    keepPlaying: document.getElementById("keep-playing"),
    exitGame: document.getElementById("exit-game"),
    celebrateModal: document.getElementById("celebrate-modal"),
    celebrateTitle: document.getElementById("celebrate-title"),
    celebrateCopy: document.getElementById("celebrate-copy"),
    celebrateOk: document.getElementById("celebrate-ok"),
    fx: document.getElementById("fx-layer"),
    status: document.getElementById("status-live"),
    settingsSound: document.getElementById("settings-sound"),
    completeAgain: document.getElementById("complete-again"),
    completeHome: document.getElementById("complete-home"),
    completeTitle: document.getElementById("complete-title"),
    completeMessage: document.getElementById("complete-message"),
    completeStars: document.getElementById("complete-stars"),
    balloonField: document.getElementById("balloon-field"),
    balloonTarget: document.getElementById("balloon-target"),
    balloonScore: document.getElementById("balloon-score"),
    balloonLevel: document.getElementById("balloon-level"),
    balloonTime: document.getElementById("balloon-time"),
    balloonLive: document.getElementById("balloon-live"),
    abcTrack: document.getElementById("abc-track"),
    abcStage: document.getElementById("abc-stage"),
    numbersLevel: document.getElementById("numbers-level-label"),
    numbersStage: document.getElementById("numbers-stage"),
    mathLevel: document.getElementById("math-level-label"),
    mathStage: document.getElementById("math-stage"),
    rewardsGrid: document.getElementById("rewards-grid"),
    rewardsStars: document.getElementById("rewards-stars"),
    progressBars: document.getElementById("progress-bars"),
    progressStats: document.getElementById("progress-stats")
  };

  const screens = {
    home: document.getElementById("screen-home"),
    balloon: document.getElementById("screen-balloon"),
    abc: document.getElementById("screen-abc"),
    numbers: document.getElementById("screen-numbers"),
    math: document.getElementById("screen-math"),
    rewards: document.getElementById("screen-rewards"),
    progress: document.getElementById("screen-progress"),
    settings: document.getElementById("screen-settings"),
    complete: document.getElementById("screen-complete")
  };

  const state = {
    screen: "home",
    soundOn: true,
    stars: 0,
    gamesPlayed: 0,
    correctAnswers: 0,
    unlocked: [],
    equipped: { hat: false, theme: false, mascot: "bear", balloon: false },
    seenMilestones: [],
    balloonBest: 0,
    balloonCompletions: 0,
    abcIndex: 0,
    abcLearned: 0,
    numbersLevel: 1,
    numbersSolved: 0,
    mathSolved: 0,
    currentGame: null,
    resumeGame: null,
    roundStars: 0
  };

  let moodTimer = null;

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    const map = attrs || {};
    Object.keys(map).forEach(function (key) {
      if (key === "class") {
        node.className = map[key];
      } else if (key === "text") {
        node.textContent = map[key];
      } else if (key === "html") {
        node.innerHTML = map[key];
      } else if (key.slice(0, 2) === "on") {
        node.addEventListener(key.slice(2).toLowerCase(), map[key]);
      } else {
        node.setAttribute(key, map[key]);
      }
    });
    (children || []).forEach(function (child) {
      if (typeof child === "string") {
        node.appendChild(document.createTextNode(child));
      } else if (child) {
        node.appendChild(child);
      }
    });
    return node;
  }

  function clearNode(node) {
    while (node && node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  /* ---------- persistence ---------- */
  const Storage = {
    load: function () {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          return;
        }
        const data = JSON.parse(raw);
        Object.keys(data).forEach(function (key) {
          if (Object.prototype.hasOwnProperty.call(state, key)) {
            state[key] = data[key];
          }
        });
      } catch (err) {
        /* ignore private-mode storage errors */
      }
    },
    save: function () {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
          soundOn: state.soundOn,
          stars: state.stars,
          gamesPlayed: state.gamesPlayed,
          correctAnswers: state.correctAnswers,
          unlocked: state.unlocked,
          equipped: state.equipped,
          seenMilestones: state.seenMilestones,
          balloonBest: state.balloonBest,
          balloonCompletions: state.balloonCompletions,
          abcIndex: state.abcIndex,
          abcLearned: state.abcLearned,
          numbersLevel: state.numbersLevel,
          numbersSolved: state.numbersSolved,
          mathSolved: state.mathSolved
        }));
      } catch (err) {
        /* ignore */
      }
    }
  };

  /* ---------- audio (modular: put files in SOUND_FILES to replace tones) ---------- */
  const SOUND_FILES = {
    click: "",
    correct: "",
    almost: "",
    pop: "",
    star: "",
    level: "",
    complete: "",
    exit: ""
  };

  const NUMBER_WORDS = [
    "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
    "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"
  ];
  const TENS_WORDS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

  function numberWord(n) {
    const value = Math.round(Number(n));
    if (value < 20) {
      return NUMBER_WORDS[value] || String(value);
    }
    if (value < 100) {
      const tens = Math.floor(value / 10);
      const ones = value % 10;
      return TENS_WORDS[tens] + (ones ? "-" + NUMBER_WORDS[ones] : "");
    }
    return String(value);
  }

  const Sound = {
    ready: false,
    ctx: null,
    voice: null,
    speakTimer: null,
    lastPlayed: {},
    minGap: {
      click: 90,
      correct: 320,
      almost: 280,
      pop: 160,
      star: 220,
      level: 700,
      complete: 900,
      exit: 500
    },

    unlock: function () {
      this.ready = true;
      const ctx = this.getCtx();
      if (ctx && ctx.state === "suspended") {
        ctx.resume();
      }
      if (window.speechSynthesis) {
        window.speechSynthesis.getVoices();
      }
    },

    getCtx: function () {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) {
        return null;
      }
      if (!this.ctx) {
        this.ctx = new Ctx();
      }
      return this.ctx;
    },

    enabled: function () {
      return state.soundOn && this.ready;
    },

    canPlay: function (kind) {
      const now = Date.now();
      const gap = this.minGap[kind] || 200;
      if (now - (this.lastPlayed[kind] || 0) < gap) {
        return false;
      }
      if (kind === "click") {
        const busy = now - Math.max(
          this.lastPlayed.complete || 0,
          this.lastPlayed.level || 0,
          this.lastPlayed.exit || 0
        );
        if (busy < 400) {
          return false;
        }
      }
      if (kind === "star" && now - (this.lastPlayed.correct || 0) < 240) {
        return false;
      }
      this.lastPlayed[kind] = now;
      return true;
    },

    beep: function (freq, dur, type, delay, vol) {
      const ctx = this.getCtx();
      if (!ctx) {
        return;
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + (delay || 0);
      osc.type = type || "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(vol || 0.08, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    },

    synth: function (kind) {
      if (kind === "click") {
        this.beep(640, 0.06, "triangle", 0, 0.05);
      } else if (kind === "correct") {
        this.beep(523, 0.09, "triangle", 0, 0.08);
        this.beep(659, 0.11, "triangle", 0.08, 0.08);
      } else if (kind === "almost") {
        this.beep(392, 0.1, "sine", 0, 0.05);
        this.beep(349, 0.12, "sine", 0.09, 0.04);
      } else if (kind === "pop") {
        this.beep(720, 0.05, "triangle", 0, 0.07);
        this.beep(420, 0.08, "sine", 0.04, 0.05);
      } else if (kind === "star") {
        this.beep(988, 0.07, "sine", 0, 0.05);
        this.beep(1318, 0.09, "sine", 0.06, 0.04);
      } else if (kind === "level") {
        this.beep(392, 0.08, "sine", 0, 0.07);
        this.beep(523, 0.08, "sine", 0.08, 0.07);
        this.beep(659, 0.12, "sine", 0.16, 0.07);
      } else if (kind === "complete") {
        this.beep(523, 0.09, "triangle", 0, 0.07);
        this.beep(659, 0.09, "triangle", 0.09, 0.07);
        this.beep(784, 0.12, "triangle", 0.18, 0.07);
      } else if (kind === "exit") {
        this.beep(523, 0.1, "sine", 0, 0.05);
        this.beep(440, 0.14, "sine", 0.1, 0.04);
      }
    },

    playFile: function (kind) {
      const src = SOUND_FILES[kind];
      if (!src) {
        return false;
      }
      try {
        const tag = new window.Audio(src);
        tag.volume = 0.45;
        const playPromise = tag.play();
        if (playPromise && playPromise.catch) {
          playPromise.catch(function () {});
        }
        return true;
      } catch (err) {
        return false;
      }
    },

    play: function (kind) {
      if (!this.enabled() || !this.canPlay(kind)) {
        return;
      }
      if (this.playFile(kind)) {
        return;
      }
      this.synth(kind);
    },

    chooseVoice: function () {
      if (!window.speechSynthesis) {
        return null;
      }
      const voices = window.speechSynthesis.getVoices() || [];
      const english = voices.filter(function (voice) {
        return /^en(-|_)/i.test(voice.lang) || voice.lang.toLowerCase() === "en";
      });
      const friendly = english.filter(function (voice) {
        return /female|child|samantha|zira|google us|google uk/i.test(voice.name);
      });
      return friendly[0] || english[0] || voices[0] || null;
    },

    stopVoice: function () {
      if (this.speakTimer) {
        window.clearTimeout(this.speakTimer);
        this.speakTimer = null;
      }
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    },

    speak: function (text, delayMs) {
      if (!this.enabled() || !text || !window.speechSynthesis) {
        return;
      }
      const wait = delayMs || 0;
      const self = this;
      this.stopVoice();
      this.speakTimer = window.setTimeout(function () {
        self.speakTimer = null;
        if (!self.enabled()) {
          return;
        }
        const line = new window.SpeechSynthesisUtterance(text);
        line.rate = 0.9;
        line.pitch = 1.15;
        line.volume = 0.9;
        self.voice = self.chooseVoice();
        if (self.voice) {
          line.voice = self.voice;
          line.lang = self.voice.lang;
        } else {
          line.lang = "en-US";
        }
        window.speechSynthesis.speak(line);
      }, wait);
    },

    speakLetter: function (letter, word) {
      this.speak(letter + ". " + word + "!", 160);
    },

    speakNumber: function (n) {
      this.speak(numberWord(n) + "!", 160);
    },

    stop: function () {
      this.stopVoice();
    }
  };

  if (window.speechSynthesis) {
    window.speechSynthesis.addEventListener("voiceschanged", function () {
      Sound.voice = Sound.chooseVoice();
    });
  }

  /* ---------- mascot / stars / fx ---------- */
  const Mascot = {
    setMood: function (mood) {
      els.mascot.dataset.mood = mood || "idle";
      if (moodTimer) {
        window.clearTimeout(moodTimer);
      }
      if (mood && mood !== "idle") {
        moodTimer = window.setTimeout(function () {
          els.mascot.dataset.mood = "idle";
        }, 1400);
      }
    },
    applyLook: function () {
      els.mascot.dataset.kind = state.equipped.mascot === "bunny" ? "bunny" : "bear";
      els.mascot.classList.toggle("has-hat", Boolean(state.equipped.hat));
      els.body.classList.toggle("theme-rainbow", Boolean(state.equipped.theme));
    }
  };

  function confettiBurst() {
    if (prefersReducedMotion) {
      return;
    }
    const colors = ["#e53935", "#1e88e5", "#43a047", "#f6c90e", "#8e24aa", "#ff8fb7"];
    for (let i = 0; i < 18; i += 1) {
      const piece = el("span", { class: "confetti" });
      piece.style.left = rand(8, 92) + "vw";
      piece.style.top = rand(10, 40) + "vh";
      piece.style.background = colors[i % colors.length];
      piece.addEventListener("animationend", function () {
        if (piece.parentNode) {
          piece.parentNode.removeChild(piece);
        }
      });
      els.fx.appendChild(piece);
    }
  }

  function maybeUnlockRewards() {
    REWARD_ITEMS.forEach(function (item) {
      if (state.stars >= item.stars && state.unlocked.indexOf(item.id) === -1) {
        state.unlocked.push(item.id);
      }
    });
    MILESTONES.forEach(function (mark) {
      if (state.stars >= mark && state.seenMilestones.indexOf(mark) === -1) {
        state.seenMilestones.push(mark);
        showCelebrate(mark);
      }
    });
  }

  function addStars(amount) {
    state.stars += amount;
    state.roundStars += amount;
    state.correctAnswers += 1;
    Sound.play("star");
    maybeUnlockRewards();
    Storage.save();
    updateChrome();
  }

  function showCelebrate(mark) {
    const names = {
      20: "Rainbow Balloon!",
      40: "Funny Hat!",
      80: "Rainbow World!",
      120: "Bunny friend!"
    };
    els.celebrateTitle.textContent = "⭐ " + mark + " Stars!";
    els.celebrateCopy.textContent = names[mark] || "AMAZING!";
    els.celebrateModal.hidden = false;
    Mascot.setMood("complete");
    Sound.play("complete");
    confettiBurst();
  }

  function updateChrome() {
    if (els.starCount) {
      els.starCount.textContent = String(state.stars);
    }
    if (els.btnSound) {
      const icon = els.btnSound.querySelector(".sound-icon");
      const label = els.btnSound.querySelector(".sound-label");
      if (icon) {
        icon.textContent = state.soundOn ? "🔊" : "🔇";
      }
      if (label) {
        label.textContent = state.soundOn ? "Sound ON" : "Sound OFF";
      }
      els.btnSound.setAttribute("aria-pressed", String(state.soundOn));
      els.btnSound.setAttribute("aria-label", state.soundOn ? "Sound on" : "Sound off");
    }
    if (els.settingsSound) {
      els.settingsSound.textContent = state.soundOn ? "🔊 Sound ON" : "🔇 Sound OFF";
    }
    Mascot.applyLook();
  }

  /* ---------- navigation / exit ---------- */
  const games = {};

  function isPlayScreen(name) {
    return name === "balloon" || name === "abc" || name === "numbers" || name === "math";
  }

  function showScreen(name) {
    Object.keys(screens).forEach(function (key) {
      screens[key].hidden = key !== name;
    });
    state.screen = name;
    els.body.dataset.screen = name === "complete" ? "home" : name;
    const playing = isPlayScreen(name);
    els.btnHome.hidden = name === "home";
    els.btnBack.hidden = name === "home";
    els.btnSettings.hidden = playing;
    els.btnExit.hidden = !playing;
    els.exitModal.hidden = true;
  }

  function goHome() {
    Sound.stop();
    if (state.currentGame && games[state.currentGame]) {
      games[state.currentGame].stop();
    }
    state.currentGame = null;
    state.resumeGame = null;
    Mascot.setMood("idle");
    showScreen("home");
  }

  function startGame(name) {
    Sound.stop();
    if (state.currentGame && games[state.currentGame]) {
      games[state.currentGame].stop();
    }
    state.currentGame = name;
    state.roundStars = 0;
    state.gamesPlayed += 1;
    Storage.save();
    showScreen(name);
    games[name].start();
    Mascot.setMood("idle");
  }

  function askExit() {
    if (!state.currentGame) {
      goHome();
      return;
    }
    if (games[state.currentGame].pause) {
      games[state.currentGame].pause();
    }
    els.exitModal.hidden = false;
    els.keepPlaying.focus();
  }

  function keepPlaying() {
    els.exitModal.hidden = true;
    if (state.currentGame && games[state.currentGame].resume) {
      games[state.currentGame].resume();
    }
  }

  function confirmExit() {
    els.exitModal.hidden = true;
    Sound.play("exit");
    Storage.save();
    goHome();
    els.status.textContent = "Back home. Your stars are saved.";
  }

  function showComplete(title, message) {
    if (state.currentGame && games[state.currentGame]) {
      games[state.currentGame].stop();
    }
    state.resumeGame = state.currentGame;
    state.currentGame = null;
    els.completeTitle.textContent = title || "Great Job! 🎉";
    els.completeMessage.textContent = message || "You did so well!";
    els.completeStars.textContent = "⭐ " + state.roundStars + " stars this play";
    Mascot.setMood("complete");
    Sound.play("complete");
    confettiBurst();
    showScreen("complete");
  }

  /* ---------- balloon pop ---------- */
  games.balloon = (function () {
    const local = {
      running: false,
      paused: false,
      runId: 0,
      score: 0,
      level: 1,
      timeLeft: GAME_SECONDS,
      target: "red",
      timerId: null,
      spawnId: null,
      timeouts: []
    };

    function later(fn, ms) {
      const id = window.setTimeout(function () {
        local.timeouts = local.timeouts.filter(function (item) { return item !== id; });
        fn();
      }, ms);
      local.timeouts.push(id);
    }

    function clearTimers() {
      if (local.timerId) {
        window.clearInterval(local.timerId);
        local.timerId = null;
      }
      if (local.spawnId) {
        window.clearInterval(local.spawnId);
        local.spawnId = null;
      }
      local.timeouts.forEach(function (id) { window.clearTimeout(id); });
      local.timeouts = [];
    }

    function config() {
      let found = BALLOON_LEVELS[0];
      BALLOON_LEVELS.forEach(function (item) {
        if (local.score >= item.minScore) {
          found = item;
        }
      });
      return BALLOON_LEVELS.filter(function (item) { return item.level === local.level; })[0] || found;
    }

    function setTarget() {
      const colors = COLOR_ORDER.slice(0, config().colorCount);
      local.target = pick(colors);
      const color = COLORS[local.target];
      els.balloonTarget.textContent = "Pop the " + color.name + " balloons!";
      Sound.speak("Pop the " + color.name + " balloons!", 200);
    }

    function hud() {
      els.balloonScore.textContent = String(local.score);
      els.balloonLevel.textContent = String(local.level);
      els.balloonTime.textContent = String(local.timeLeft);
    }

    function spawn() {
      if (!local.running || local.paused) {
        return;
      }
      const cfg = config();
      const colors = COLOR_ORDER.slice(0, cfg.colorCount);
      const key = Math.random() < 0.45 ? local.target : pick(colors);
      const color = COLORS[key];
      const duration = rand(cfg.minDuration, cfg.maxDuration);
      const balloon = el("button", {
        class: "balloon",
        type: "button",
        "aria-label": color.name + " balloon"
      });
      balloon.tabIndex = -1;
      balloon.dataset.color = key;
      balloon.style.left = rand(4, 78) + "%";
      balloon.style.setProperty("--balloon-color", color.hex);
      balloon.style.setProperty("--size", rand(92, 120) + "px");
      balloon.style.setProperty("--tilt", rand(-8, 8) + "deg");
      balloon.style.setProperty("--drift", rand(-16, 16) + "px");
      balloon.style.animationDuration = duration + "s";
      const inner = document.createElement("span");
      inner.className = "balloon-inner";
      inner.setAttribute("aria-hidden", "true");
      inner.innerHTML = '<span class="balloon-body"><span class="balloon-shine"></span><span class="balloon-knot"></span></span><span class="balloon-string"></span>';
      balloon.appendChild(inner);
      balloon.addEventListener("animationend", function (event) {
        if (event.target === balloon && event.animationName === "float-up") {
          if (balloon.parentNode) {
            balloon.parentNode.removeChild(balloon);
          }
        }
      });
      const existing = els.balloonField.querySelectorAll(".balloon");
      if (existing.length >= 22) {
        existing[0].remove();
      }
      els.balloonField.appendChild(balloon);
      later(function () {
        if (balloon.parentNode && !balloon.classList.contains("is-popping")) {
          balloon.parentNode.removeChild(balloon);
        }
      }, duration * 1000 + 40);
    }

    function startSpawner() {
      if (local.spawnId) {
        window.clearInterval(local.spawnId);
      }
      const runId = local.runId;
      spawn();
      local.spawnId = window.setInterval(function () {
        if (!local.running || local.paused || local.runId !== runId) {
          return;
        }
        spawn();
      }, config().spawnMs);
    }

    function pop(balloon) {
      if (!local.running || local.paused || balloon.classList.contains("is-popping")) {
        return;
      }
      const good = balloon.dataset.color === local.target;
      const rect = balloon.getBoundingClientRect();
      const field = els.balloonField.getBoundingClientRect();
      const x = rect.left - field.left + rect.width / 2;
      const y = rect.top - field.top;
      balloon.classList.add("is-popping");
      balloon.disabled = true;

      if (!prefersReducedMotion) {
        for (let i = 0; i < 8; i += 1) {
          const p = el("span", { class: "particle" });
          p.style.left = x + "px";
          p.style.top = y + "px";
          p.style.setProperty("--particle-color", COLORS[balloon.dataset.color].hex);
          p.style.setProperty("--dx", rand(-70, 70) + "px");
          p.style.setProperty("--dy", rand(-80, 20) + "px");
          p.addEventListener("animationend", function () { p.remove(); });
          els.balloonField.appendChild(p);
          later(function () { p.remove(); }, 600);
        }
      }

      const note = el("p", { class: "float-score " + (good ? "is-good" : "is-ok"), text: good ? "🎉 Great Job!" : "😊 Almost! Try Again!" });
      note.style.left = x + "px";
      note.style.top = y + "px";
      note.addEventListener("animationend", function () { note.remove(); });
      els.balloonField.appendChild(note);
      later(function () { note.remove(); }, 1000);

      if (good) {
        local.score += 10;
        addStars(10);
        Mascot.setMood("correct");
        Sound.play("pop");
        els.balloonLive.textContent = "Great job!";
        const nextLevel = BALLOON_LEVELS.filter(function (item) {
          return local.score >= item.minScore;
        }).pop().level;
        if (nextLevel > local.level) {
          local.level = nextLevel;
          setTarget();
          Mascot.setMood("levelup");
          Sound.play("level");
          startSpawner();
        }
      } else {
        local.score = Math.max(0, local.score - 2);
        Mascot.setMood("almost");
        Sound.play("almost");
        els.balloonLive.textContent = "Almost! Try again!";
      }
      hud();
      later(function () { balloon.remove(); }, 300);
    }

    function tick() {
      if (!local.running || local.paused) {
        return;
      }
      local.timeLeft = Math.max(0, local.timeLeft - 1);
      hud();
      if (local.timeLeft <= 0) {
        local.running = false;
        clearTimers();
        clearNode(els.balloonField);
        state.balloonBest = Math.max(state.balloonBest, local.score);
        state.balloonCompletions += 1;
        Storage.save();
        showComplete("Great Job! 🎉", "You popped so many colorful balloons!");
      }
    }

    function onFieldClick(event) {
      const balloon = event.target.closest(".balloon");
      if (balloon) {
        pop(balloon);
      }
    }

    function onFieldKey(event) {
      if (event.key !== " " && event.key !== "Enter") {
        return;
      }
      event.preventDefault();
      const list = els.balloonField.querySelectorAll(".balloon:not(.is-popping)");
      let best = null;
      let bestTop = Infinity;
      list.forEach(function (balloon) {
        if (balloon.dataset.color !== local.target) {
          return;
        }
        const top = balloon.getBoundingClientRect().top;
        if (top < bestTop) {
          bestTop = top;
          best = balloon;
        }
      });
      if (best) {
        pop(best);
      }
    }

    els.balloonField.addEventListener("click", onFieldClick);
    els.balloonField.addEventListener("keydown", onFieldKey);

    return {
      start: function () {
        clearTimers();
        clearNode(els.balloonField);
        local.running = true;
        local.paused = false;
        local.runId += 1;
        local.score = 0;
        local.level = 1;
        local.timeLeft = GAME_SECONDS;
        els.balloonField.classList.remove("is-paused");
        setTarget();
        hud();
        startSpawner();
        const runId = local.runId;
        local.timerId = window.setInterval(function () {
          if (local.runId !== runId) {
            return;
          }
          tick();
        }, 1000);
        els.balloonField.focus();
      },
      pause: function () {
        local.paused = true;
        els.balloonField.classList.add("is-paused");
      },
      resume: function () {
        local.paused = false;
        els.balloonField.classList.remove("is-paused");
      },
      stop: function () {
        local.running = false;
        local.paused = false;
        clearTimers();
        clearNode(els.balloonField);
        els.balloonField.classList.remove("is-paused");
      }
    };
  })();

  /* ---------- ABC Adventure ---------- */
  games.abc = (function () {
    let locked = false;
    let paused = false;
    let active = false;
    let waitId = null;

    function clearWait() {
      if (waitId) {
        window.clearTimeout(waitId);
        waitId = null;
      }
    }

    function afterCorrect(fn) {
      clearWait();
      waitId = window.setTimeout(function () {
        waitId = null;
        if (active && !paused) {
          fn();
        }
      }, 700);
    }

    function track() {
      clearNode(els.abcTrack);
      LETTERS.forEach(function (item, index) {
        const pip = el("span", {
          class: "letter-pip" + (index < state.abcLearned ? " is-done" : "") + (index === state.abcIndex ? " is-now" : ""),
          text: item.L
        });
        els.abcTrack.appendChild(pip);
      });
    }

    function renderLesson() {
      const item = LETTERS[state.abcIndex];
      locked = false;
      clearNode(els.abcStage);
      els.abcStage.appendChild(el("p", { class: "big-letter", text: item.L }));
      els.abcStage.appendChild(el("p", { class: "example-emoji", text: item.emoji }));
      els.abcStage.appendChild(el("p", { class: "phrase", text: item.L + " is for " + item.word }));
      els.abcStage.appendChild(el("button", {
        class: "speak-btn",
        type: "button",
        "aria-label": "Hear letter",
        text: "🔊 Hear",
        onclick: function () {
          if (paused) {
            return;
          }
          Sound.unlock();
          Sound.speakLetter(item.L, item.word);
        }
      }));
      els.abcStage.appendChild(el("button", {
        class: "choice-btn choice-btn--go",
        type: "button",
        text: "Next ▶️",
        onclick: function () {
          if (paused) {
            return;
          }
          Sound.play("click");
          quizOrAdvance();
        }
      }));
      Sound.speakLetter(item.L, item.word);
    }

    function choicesFor(correct, pool, count) {
      const options = [correct];
      const need = count || 2;
      while (options.length < need) {
        const extra = pick(pool);
        if (options.indexOf(extra) === -1) {
          options.push(extra);
        }
      }
      return shuffle(options);
    }

    function ask(question, answer, labels, onRight) {
      locked = false;
      Sound.stopVoice();
      clearNode(els.abcStage);
      els.abcStage.appendChild(el("p", { class: "phrase", text: question }));
      const row = el("div", { class: "choice-row" });
      labels.forEach(function (label) {
        row.appendChild(el("button", {
          class: "choice-btn" + (String(label).length > 1 ? " choice-btn--pic" : ""),
          type: "button",
          text: label,
          onclick: function () {
            if (paused || locked) {
              return;
            }
            if (label === answer) {
              locked = true;
              addStars(10);
              Mascot.setMood("correct");
              Sound.play("correct");
              els.abcStage.appendChild(el("p", { class: "phrase", text: "🎉 Great Job!" }));
              afterCorrect(onRight);
            } else {
              Mascot.setMood("almost");
              Sound.play("almost");
              els.abcStage.appendChild(el("p", { class: "phrase", text: "😊 Almost! Try Again!" }));
            }
          }
        }));
      });
      els.abcStage.appendChild(row);
    }

    function quizOrAdvance() {
      const item = LETTERS[state.abcIndex];
      const mode = state.abcIndex % 2;
      if (mode === 1) {
        const pictures = LETTERS.map(function (entry) { return entry.emoji; });
        ask("Find " + item.word + "  " + item.L, item.emoji, choicesFor(item.emoji, pictures, 2), advance);
        Sound.speak("Find " + item.word + "!", 180);
      } else {
        const others = LETTERS.map(function (entry) { return entry.L; });
        ask("Tap  " + item.emoji, item.L, choicesFor(item.L, others, 2), advance);
        Sound.speak("Tap " + item.L + "!", 180);
      }
    }

    function advance() {
      state.abcLearned = Math.max(state.abcLearned, state.abcIndex + 1);
      if (state.abcIndex >= LETTERS.length - 1) {
        state.abcIndex = 0;
        Storage.save();
        showComplete("You learned the ABCs! 🥳", "From A to Z - wonderful work!");
        return;
      }
      state.abcIndex += 1;
      Storage.save();
      track();
      renderLesson();
    }

    return {
      start: function () {
        active = true;
        paused = false;
        track();
        renderLesson();
      },
      pause: function () { paused = true; },
      resume: function () { paused = false; },
      stop: function () {
        active = false;
        paused = false;
        clearWait();
        clearNode(els.abcStage);
      }
    };
  })();

  /* ---------- Number Fun ---------- */
  games.numbers = (function () {
    let paused = false;
    let locked = false;
    let streak = 0;
    let active = false;
    let waitId = null;

    function clearWait() {
      if (waitId) {
        window.clearTimeout(waitId);
        waitId = null;
      }
    }

    function levelCfg() {
      return NUMBER_LEVELS[clamp(state.numbersLevel, 1, 2) - 1];
    }

    function rangeNum() {
      const cfg = levelCfg();
      return Math.floor(rand(cfg.min, cfg.max + 1));
    }

    function nearby(n) {
      const cfg = levelCfg();
      const options = [n];
      let offset = 1;
      while (options.length < 2 && offset < 20) {
        const up = n + offset;
        const down = n - offset;
        if (up >= cfg.min && up <= cfg.max && options.indexOf(up) === -1) {
          options.push(up);
        }
        if (options.length < 2 && down >= cfg.min && down <= cfg.max && options.indexOf(down) === -1) {
          options.push(down);
        }
        offset += 1;
      }
      return shuffle(options);
    }

    function finishRight() {
      streak += 1;
      state.numbersSolved += 1;
      if (streak >= 4 && state.numbersLevel < 2) {
        state.numbersLevel += 1;
        streak = 0;
        Mascot.setMood("levelup");
        Sound.play("level");
      }
      Storage.save();
      clearWait();
      waitId = window.setTimeout(function () {
        waitId = null;
        if (active && !paused) {
          nextActivity();
        }
      }, 650);
    }

    function bindChoices(correct, values, formatter) {
      const row = el("div", { class: "choice-row" });
      values.forEach(function (value) {
        row.appendChild(el("button", {
          class: "choice-btn",
          type: "button",
          text: formatter ? formatter(value) : String(value),
          onclick: function () {
            if (paused || locked) {
              return;
            }
            if (value === correct) {
              locked = true;
              addStars(10);
              Mascot.setMood("correct");
              Sound.play("correct");
              els.numbersStage.appendChild(el("p", { class: "phrase", text: "🎉 Great Job!" }));
              finishRight();
            } else {
              Mascot.setMood("almost");
              Sound.play("almost");
              els.numbersStage.appendChild(el("p", { class: "phrase", text: "😊 Almost! Try Again!" }));
            }
          }
        }));
      });
      return row;
    }

    function activityRead() {
      const n = rangeNum();
      els.numbersStage.appendChild(el("p", { class: "soft-label", text: "What number is this?" }));
      els.numbersStage.appendChild(el("p", { class: "big-number", text: "⭐ " + n + " ⭐" }));
      els.numbersStage.appendChild(el("button", {
        class: "speak-btn",
        type: "button",
        text: "🔊 Hear",
        onclick: function () {
          Sound.unlock();
          Sound.speakNumber(n);
        }
      }));
      els.numbersStage.appendChild(bindChoices(n, nearby(n)));
      Sound.speakNumber(n);
    }

    function activityTap() {
      const n = rangeNum();
      const cfg = levelCfg();
      const pool = [n];
      while (pool.length < 4) {
        const extra = Math.floor(rand(cfg.min, cfg.max + 1));
        if (pool.indexOf(extra) === -1) {
          pool.push(extra);
        }
      }
      els.numbersStage.appendChild(el("p", { class: "phrase", text: "Tap number " + n }));
      Sound.speak("Tap number " + numberWord(n) + "!", 160);
      const grid = el("div", { class: "tap-grid" });
      shuffle(pool).forEach(function (value) {
        grid.appendChild(el("button", {
          class: "choice-btn",
          type: "button",
          text: String(value),
          onclick: function () {
            if (paused || locked) {
              return;
            }
            if (value === n) {
              locked = true;
              addStars(10);
              Mascot.setMood("correct");
              Sound.play("correct");
              finishRight();
            } else {
              Mascot.setMood("almost");
              Sound.play("almost");
            }
          }
        }));
      });
      els.numbersStage.appendChild(grid);
    }

    function activityCount() {
      const n = Math.floor(rand(1, Math.min(levelCfg().max, 5) + 1));
      const emoji = pick(COUNT_EMOJIS);
      els.numbersStage.appendChild(el("p", { class: "soft-label", text: "How many?" }));
      const row = el("div", { class: "count-row" });
      for (let i = 0; i < n; i += 1) {
        row.appendChild(document.createTextNode(emoji + " "));
      }
      els.numbersStage.appendChild(row);
      els.numbersStage.appendChild(bindChoices(n, nearby(n)));
      Sound.speak("How many?", 160);
    }

    function nextActivity() {
      locked = false;
      clearNode(els.numbersStage);
      els.numbersLevel.textContent = levelCfg().label;
      const kind = Math.floor(Math.random() * 3);
      if (kind === 0) {
        activityRead();
      } else if (kind === 1) {
        activityTap();
      } else {
        activityCount();
      }
    }

    return {
      start: function () {
        active = true;
        paused = false;
        streak = 0;
        nextActivity();
      },
      pause: function () { paused = true; },
      resume: function () { paused = false; },
      stop: function () {
        active = false;
        paused = false;
        clearWait();
        clearNode(els.numbersStage);
      }
    };
  })();

  /* ---------- Little Math ---------- */
  games.math = (function () {
    let paused = false;
    let locked = false;
    let active = false;
    let waitId = null;

    function clearWait() {
      if (waitId) {
        window.clearTimeout(waitId);
        waitId = null;
      }
    }

    function skill() {
      if (state.mathSolved >= 12) {
        return "compare";
      }
      if (state.mathSolved >= 6) {
        return "subtract";
      }
      return "add";
    }

    function labels() {
      return {
        add: "Let's add!",
        subtract: "Take away!",
        compare: "Which has more?"
      }[skill()];
    }

    function pics(n, emoji) {
      const mark = emoji || "🍎";
      let text = "";
      for (let i = 0; i < n; i += 1) {
        text += mark;
      }
      return text || "0";
    }

    function twoAround(answer, min, max) {
      const set = [answer];
      let offset = 1;
      while (set.length < 2 && offset < 8) {
        const extra = clamp(answer + (Math.random() < 0.5 ? offset : -offset), min, max);
        if (set.indexOf(extra) === -1) {
          set.push(extra);
        }
        offset += 1;
      }
      return shuffle(set);
    }

    function ask(pictureHtml, answer, optionValues, usePictures, spoken) {
      locked = false;
      clearNode(els.mathStage);
      els.mathLevel.textContent = labels();
      els.mathStage.appendChild(el("p", { class: "pic-math", text: pictureHtml }));
      const row = el("div", { class: "choice-row" });
      optionValues.forEach(function (value) {
        row.appendChild(el("button", {
          class: "choice-btn" + (usePictures ? " choice-btn--pic" : ""),
          type: "button",
          text: usePictures ? pics(value) : String(value),
          onclick: function () {
            if (paused || locked) {
              return;
            }
            if (value === answer) {
              locked = true;
              addStars(10);
              state.mathSolved += 1;
              Storage.save();
              Mascot.setMood("correct");
              Sound.play("correct");
              Sound.speak(spoken, 280);
              els.mathStage.appendChild(el("p", { class: "phrase", text: "🎉 Yay!" }));
              clearWait();
              waitId = window.setTimeout(function () {
                waitId = null;
                if (active && !paused) {
                  nextQuestion();
                }
              }, 700);
            } else {
              Mascot.setMood("almost");
              Sound.play("almost");
              els.mathStage.appendChild(el("p", { class: "phrase", text: "😊 Try again!" }));
            }
          }
        }));
      });
      els.mathStage.appendChild(row);
    }

    function nextQuestion() {
      const kind = skill();
      if (kind === "add") {
        const a = Math.floor(rand(1, 4));
        const b = Math.floor(rand(1, 4));
        ask(pics(a) + " + " + pics(b) + " = ?", a + b, twoAround(a + b, 1, 7), true,
          numberWord(a) + " plus " + numberWord(b) + " equals " + numberWord(a + b) + "!");
      } else if (kind === "subtract") {
        const a = Math.floor(rand(2, 6));
        const b = Math.floor(rand(1, a));
        ask(pics(a) + " − " + pics(b) + " = ?", a - b, twoAround(a - b, 0, 5), true,
          numberWord(a) + " take away " + numberWord(b) + " equals " + numberWord(a - b) + "!");
      } else {
        const a = Math.floor(rand(1, 5));
        let b = Math.floor(rand(1, 5));
        if (a === b) {
          b = a === 4 ? 2 : a + 1;
        }
        const more = Math.max(a, b);
        ask(pics(a, "⭐") + "    " + pics(b, "⭐"), more, [a, b], true,
          numberWord(more) + " is more!");
      }
    }

    return {
      start: function () {
        active = true;
        paused = false;
        nextQuestion();
      },
      pause: function () { paused = true; },
      resume: function () { paused = false; },
      stop: function () {
        active = false;
        paused = false;
        clearWait();
        clearNode(els.mathStage);
      }
    };
  })();

  /* ---------- rewards & progress ---------- */
  function renderRewards() {
    els.rewardsStars.textContent = "⭐ " + state.stars + " Stars";
    clearNode(els.rewardsGrid);
    REWARD_ITEMS.forEach(function (item) {
      const unlocked = state.unlocked.indexOf(item.id) !== -1;
      const equipped =
        (item.id === "funnyHat" && state.equipped.hat) ||
        (item.id === "rainbowTheme" && state.equipped.theme) ||
        (item.id === "bunnyMascot" && state.equipped.mascot === "bunny") ||
        (item.id === "rainbowBalloon" && unlocked && state.equipped.balloon);
      const card = el("button", {
        class: "reward-card" + (unlocked ? "" : " is-locked") + (equipped ? " is-on" : ""),
        type: "button",
        onclick: function () {
          if (!unlocked) {
            return;
          }
          Sound.play("click");
          if (item.id === "funnyHat") {
            state.equipped.hat = !state.equipped.hat;
          } else if (item.id === "rainbowTheme") {
            state.equipped.theme = !state.equipped.theme;
          } else if (item.id === "bunnyMascot") {
            state.equipped.mascot = state.equipped.mascot === "bunny" ? "bear" : "bunny";
          } else if (item.id === "rainbowBalloon") {
            state.equipped.balloon = !state.equipped.balloon;
          }
          Storage.save();
          Mascot.applyLook();
          renderRewards();
        }
      });
      card.appendChild(el("p", { class: "example-emoji", text: item.emoji }));
      card.appendChild(el("p", { text: item.name }));
      card.appendChild(el("p", { class: "soft-label", text: unlocked ? (equipped ? "Wearing it!" : "Tap to wear") : "Get " + item.stars + " stars" }));
      els.rewardsGrid.appendChild(card);
    });
  }

  function pct(value) {
    return clamp(Math.round(value), 0, 100);
  }

  function renderProgress() {
    const rows = [
      { name: "ABCs", value: pct((state.abcLearned / 26) * 100) },
      { name: "Count", value: pct((state.numbersSolved / 12) * 100) },
      { name: "Plus", value: pct((state.mathSolved / 12) * 100) },
      { name: "Colors", value: pct(state.balloonCompletions * 50 + Math.min(state.balloonBest, 50)) }
    ];
    clearNode(els.progressBars);
    rows.forEach(function (row) {
      const wrap = el("div", { class: "progress-row" });
      wrap.appendChild(el("strong", { text: row.name + "  " + row.value + "%" }));
      const bar = el("div", { class: "bar" });
      bar.appendChild(el("span"));
      wrap.appendChild(bar);
      els.progressBars.appendChild(wrap);
      window.requestAnimationFrame(function () {
        bar.firstChild.style.width = row.value + "%";
      });
    });
    const mathLevel = state.mathSolved >= 12 ? 3 : state.mathSolved >= 6 ? 2 : 1;
    clearNode(els.progressStats);
    [
      ["Total Stars", "⭐ " + state.stars],
      ["Games Played", String(state.gamesPlayed)],
      ["Correct Answers", String(state.correctAnswers)],
      ["Current Level", String(Math.max(state.numbersLevel, mathLevel))]
    ].forEach(function (pair) {
      const li = el("li");
      li.appendChild(el("span", { text: pair[0] }));
      li.appendChild(el("strong", { text: pair[1] }));
      els.progressStats.appendChild(li);
    });
  }

  function toggleSound() {
    Sound.unlock();
    state.soundOn = !state.soundOn;
    if (!state.soundOn) {
      Sound.stop();
    }
    Storage.save();
    updateChrome();
    Sound.play("click");
  }

  function onClick(node, handler) {
    if (node) {
      node.addEventListener("click", handler);
    }
  }

  function init() {
    Storage.load();
    maybeUnlockRewards();
    updateChrome();
    showScreen("home");
    document.addEventListener("pointerdown", function () {
      Sound.unlock();
    }, { once: true });

    document.querySelectorAll("[data-go]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        Sound.play("click");
        const dest = btn.getAttribute("data-go");
        if (isPlayScreen(dest)) {
          startGame(dest);
        } else if (dest === "rewards") {
          showScreen("rewards");
          renderRewards();
        } else if (dest === "progress") {
          showScreen("progress");
          renderProgress();
        }
      });
    });

    onClick(els.btnHome, function () {
      Sound.play("click");
      if (isPlayScreen(state.screen)) {
        askExit();
      } else {
        goHome();
      }
    });
    onClick(els.btnBack, function () {
      Sound.play("click");
      if (isPlayScreen(state.screen)) {
        askExit();
      } else {
        goHome();
      }
    });
    onClick(els.btnExit, function () {
      Sound.play("click");
      askExit();
    });
    onClick(els.keepPlaying, function () {
      Sound.play("click");
      keepPlaying();
    });
    onClick(els.exitGame, function () {
      Sound.play("click");
      confirmExit();
    });
    onClick(els.btnSound, toggleSound);
    onClick(els.settingsSound, toggleSound);
    onClick(els.btnSettings, function () {
      Sound.play("click");
      showScreen("settings");
    });
    onClick(els.celebrateOk, function () {
      els.celebrateModal.hidden = true;
      Sound.play("click");
    });
    onClick(els.completeHome, function () {
      Sound.play("click");
      goHome();
    });
    onClick(els.completeAgain, function () {
      Sound.play("click");
      if (state.resumeGame) {
        startGame(state.resumeGame);
      } else {
        goHome();
      }
    });
  }

  init();
})();
