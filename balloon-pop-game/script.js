/**
 * Balloon Pop Learning Game
 * Vanilla JavaScript game loop: spawn balloons, score pops, and end after 60 seconds.
 */
(function () {
  "use strict";

  const GAME_SECONDS = 60;
  const MAX_BALLOONS = 24;
  const COLOR_ORDER = ["red", "blue", "green", "yellow", "purple", "orange"];
  const COLORS = {
    red: { name: "Red", hex: "#e53935" },
    blue: { name: "Blue", hex: "#1e88e5" },
    green: { name: "Green", hex: "#43a047" },
    yellow: { name: "Yellow", hex: "#f6c90e" },
    purple: { name: "Purple", hex: "#8e24aa" },
    orange: { name: "Orange", hex: "#fb8c00" }
  };

  // Score bands drive level, speed, spawn rate, and how many colors appear.
  const LEVELS = [
    { level: 1, minScore: 0, colorCount: 3, minDuration: 8.5, maxDuration: 11, spawnMs: 1500 },
    { level: 2, minScore: 31, colorCount: 4, minDuration: 6.8, maxDuration: 9.2, spawnMs: 1100 },
    { level: 3, minScore: 71, colorCount: 6, minDuration: 5.2, maxDuration: 7.4, spawnMs: 800 },
    { level: 4, minScore: 121, colorCount: 6, minDuration: 4.2, maxDuration: 6.2, spawnMs: 620 },
    { level: 5, minScore: 171, colorCount: 6, minDuration: 3.4, maxDuration: 5.2, spawnMs: 500 }
  ];

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const els = {
    home: document.getElementById("home-screen"),
    game: document.getElementById("game-screen"),
    over: document.getElementById("gameover-screen"),
    startBtn: document.getElementById("start-btn"),
    playAgainBtn: document.getElementById("play-again-btn"),
    soundBtn: document.getElementById("sound-btn"),
    gameArea: document.getElementById("game-area"),
    score: document.getElementById("score-value"),
    level: document.getElementById("level-value"),
    time: document.getElementById("time-value"),
    timeCard: document.querySelector(".stat-card--time"),
    targetName: document.getElementById("target-name"),
    targetSwatch: document.getElementById("target-swatch"),
    feedback: document.getElementById("feedback"),
    levelBanner: document.getElementById("level-banner"),
    timeBar: document.getElementById("time-bar"),
    levelBar: document.getElementById("level-bar"),
    timeProgress: document.getElementById("time-progress"),
    levelProgress: document.getElementById("level-progress"),
    timeProgressLabel: document.getElementById("time-progress-label"),
    levelProgressLabel: document.getElementById("level-progress-label"),
    finalScore: document.getElementById("final-score"),
    finalLevel: document.getElementById("final-level"),
    finalCorrect: document.getElementById("final-correct"),
    finalWrong: document.getElementById("final-wrong"),
    statusLive: document.getElementById("status-live")
  };

  const state = {
    running: false,
    starting: false,
    runId: 0,
    score: 0,
    level: 1,
    timeLeft: GAME_SECONDS,
    targetColor: "red",
    correctPops: 0,
    wrongPops: 0,
    soundOn: false,
    timerId: null,
    spawnId: null,
    timeoutIds: [],
    audioCtx: null
  };

  function randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }

  function getLevelConfigByLevel(level) {
    let config = LEVELS[0];
    for (let i = 0; i < LEVELS.length; i += 1) {
      if (LEVELS[i].level <= level) {
        config = LEVELS[i];
      }
    }
    return config;
  }

  function getLevelConfigByScore(score) {
    let config = LEVELS[0];
    for (let i = 0; i < LEVELS.length; i += 1) {
      if (score >= LEVELS[i].minScore) {
        config = LEVELS[i];
      }
    }
    return config;
  }

  function availableColors(colorCount) {
    return COLOR_ORDER.slice(0, colorCount);
  }

  function pickTargetColor(colors) {
    return colors[Math.floor(Math.random() * colors.length)];
  }

  function later(fn, ms) {
    const id = window.setTimeout(function () {
      state.timeoutIds = state.timeoutIds.filter(function (stored) {
        return stored !== id;
      });
      fn();
    }, ms);
    state.timeoutIds.push(id);
    return id;
  }

  function clearTrackedTimeouts() {
    state.timeoutIds.forEach(function (id) {
      window.clearTimeout(id);
    });
    state.timeoutIds = [];
  }

  function clearTimers() {
    if (state.timerId !== null) {
      window.clearInterval(state.timerId);
      state.timerId = null;
    }
    if (state.spawnId !== null) {
      window.clearInterval(state.spawnId);
      state.spawnId = null;
    }
    clearTrackedTimeouts();
  }

  function showScreen(name) {
    els.home.hidden = name !== "home";
    els.game.hidden = name !== "game";
    els.over.hidden = name !== "over";
    els.home.inert = name !== "home";
    els.game.inert = name !== "game";
    els.over.inert = name !== "over";
    els.home.setAttribute("aria-hidden", name !== "home" ? "true" : "false");
    els.game.setAttribute("aria-hidden", name !== "game" ? "true" : "false");
    els.over.setAttribute("aria-hidden", name !== "over" ? "true" : "false");
  }

  function bump(element) {
    element.classList.remove("is-bump");
    void element.offsetWidth;
    element.classList.add("is-bump");
  }

  function updateProgress() {
    const safeTime = Math.max(0, state.timeLeft);
    const timePct = (safeTime / GAME_SECONDS) * 100;
    els.timeBar.style.width = timePct + "%";
    els.timeProgress.setAttribute("aria-valuenow", String(safeTime));
    els.timeProgressLabel.textContent = safeTime + "s";

    const urgent = safeTime <= 10;
    els.timeBar.classList.toggle("is-urgent", urgent);
    els.timeCard.classList.toggle("is-urgent", urgent);

    const current = getLevelConfigByLevel(state.level);
    const next = getLevelConfigByLevel(state.level + 1);
    const hasNext = next.level !== current.level;

    if (!hasNext) {
      els.levelBar.style.width = "100%";
      els.levelProgressLabel.textContent = "Max";
      els.levelProgress.setAttribute("aria-valuemin", String(current.minScore));
      els.levelProgress.setAttribute("aria-valuemax", String(current.minScore));
      els.levelProgress.setAttribute("aria-valuenow", String(state.score));
      return;
    }

    const span = next.minScore - current.minScore;
    const gained = Math.max(0, Math.min(span, state.score - current.minScore));
    const pct = span > 0 ? (gained / span) * 100 : 100;
    els.levelBar.style.width = pct + "%";
    els.levelProgressLabel.textContent = Math.min(state.score, next.minScore) + " / " + next.minScore;
    els.levelProgress.setAttribute("aria-valuemin", String(current.minScore));
    els.levelProgress.setAttribute("aria-valuemax", String(next.minScore));
    els.levelProgress.setAttribute("aria-valuenow", String(state.score));
  }

  function updateHud() {
    els.score.textContent = String(state.score);
    els.level.textContent = String(state.level);
    els.time.textContent = String(Math.max(0, state.timeLeft));
    updateProgress();
  }

  function setTarget(colorKey) {
    const color = COLORS[colorKey];
    state.targetColor = colorKey;
    els.targetName.textContent = color.name;
    els.targetSwatch.style.background = color.hex;
    els.statusLive.textContent = "Pop the " + color.name + " balloons!";
  }

  function areaPointFromBalloon(balloon) {
    const balloonRect = balloon.getBoundingClientRect();
    const areaRect = els.gameArea.getBoundingClientRect();
    return {
      x: balloonRect.left - areaRect.left + balloonRect.width / 2,
      y: balloonRect.top - areaRect.top + balloonRect.height / 3
    };
  }

  function removeNode(node) {
    if (node && node.parentNode) {
      node.parentNode.removeChild(node);
    }
  }

  function spawnParticles(x, y, colorHex, count) {
    if (prefersReducedMotion) {
      return;
    }

    for (let i = 0; i < count; i += 1) {
      const particle = document.createElement("span");
      particle.className = "particle" + (i % 3 === 0 ? " is-star" : "");
      particle.setAttribute("aria-hidden", "true");
      particle.style.left = x + "px";
      particle.style.top = y + "px";
      particle.style.setProperty("--particle-color", colorHex);
      particle.style.setProperty("--dx", randomBetween(-70, 70) + "px");
      particle.style.setProperty("--dy", randomBetween(-86, 28) + "px");
      particle.addEventListener("animationend", function onParticleEnd(event) {
        if (event.target !== particle) {
          return;
        }
        particle.removeEventListener("animationend", onParticleEnd);
        removeNode(particle);
      });
      els.gameArea.appendChild(particle);
      later(function () {
        removeNode(particle);
      }, 600);
    }
  }

  function showFloatingScore(x, y, text, isGood) {
    const note = document.createElement("p");
    note.className = "float-score " + (isGood ? "is-good" : "is-bad");
    note.setAttribute("aria-hidden", "true");
    note.textContent = text;
    note.style.left = x + "px";
    note.style.top = y + "px";
    note.addEventListener("animationend", function onScoreEnd(event) {
      if (event.target !== note) {
        return;
      }
      note.removeEventListener("animationend", onScoreEnd);
      removeNode(note);
    });
    els.gameArea.appendChild(note);
    later(function () {
      removeNode(note);
    }, 1100);
    els.feedback.textContent = text;
  }

  function spawnConfetti() {
    if (prefersReducedMotion) {
      return;
    }

    const colors = ["#e53935", "#1e88e5", "#43a047", "#f6c90e", "#8e24aa", "#fb8c00", "#ff5d9a"];
    const areaRect = els.gameArea.getBoundingClientRect();
    const width = Math.max(40, areaRect.width);

    for (let i = 0; i < 18; i += 1) {
      const piece = document.createElement("span");
      piece.className = "confetti";
      piece.setAttribute("aria-hidden", "true");
      piece.style.left = randomBetween(8, width - 8) + "px";
      piece.style.top = randomBetween(18, Math.max(40, areaRect.height * 0.45)) + "px";
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = randomBetween(0, 0.18) + "s";
      piece.addEventListener("animationend", function onConfettiEnd(event) {
        if (event.target !== piece) {
          return;
        }
        piece.removeEventListener("animationend", onConfettiEnd);
        removeNode(piece);
      });
      els.gameArea.appendChild(piece);
      later(function () {
        removeNode(piece);
      }, 1400);
    }
  }

  function showLevelBanner(level) {
    els.levelBanner.replaceChildren();
    els.levelBanner.appendChild(document.createTextNode("Level " + level + "! 🌟"));
    const detail = document.createElement("small");
    detail.textContent = "Faster balloons incoming";
    els.levelBanner.appendChild(detail);
    els.levelBanner.classList.remove("is-visible");
    void els.levelBanner.offsetWidth;
    els.levelBanner.classList.add("is-visible");
    later(function () {
      els.levelBanner.classList.remove("is-visible");
    }, 1600);
    spawnConfetti();
  }

  function getAudioContext() {
    if (!state.audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) {
        return null;
      }
      state.audioCtx = new AudioContextClass();
    }
    return state.audioCtx;
  }

  function playTone(frequency, duration, type) {
    if (!state.soundOn) {
      return;
    }
    const ctx = getAudioContext();
    if (!ctx) {
      return;
    }
    if (ctx.state === "suspended") {
      ctx.resume();
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration + 0.02);
  }

  function playPopSound(isCorrect) {
    if (isCorrect) {
      playTone(520, 0.12, "triangle");
      later(function () {
        playTone(740, 0.14, "triangle");
      }, 70);
    } else {
      playTone(180, 0.18, "square");
    }
  }

  function playLevelSound() {
    playTone(392, 0.12, "sine");
    later(function () {
      playTone(523, 0.12, "sine");
    }, 90);
    later(function () {
      playTone(659, 0.16, "sine");
    }, 180);
  }

  function clearPlayfield() {
    while (els.gameArea.firstChild) {
      els.gameArea.removeChild(els.gameArea.firstChild);
    }
  }

  function spawnBalloon() {
    if (!state.running) {
      return;
    }

    const config = getLevelConfigByLevel(state.level);
    const colors = availableColors(config.colorCount);
    // Bias toward the target color so children get more chances to succeed.
    const colorKey = Math.random() < 0.45 ? state.targetColor : colors[Math.floor(Math.random() * colors.length)];
    const color = COLORS[colorKey];
    const duration = randomBetween(config.minDuration, config.maxDuration);
    const areaWidth = els.gameArea.clientWidth || window.innerWidth;
    const maxLeft = areaWidth < 640 ? 68 : 82;
    const left = randomBetween(4, maxLeft);
    const size = areaWidth < 640 ? randomBetween(70, 88) : randomBetween(74, 100);
    const tilt = randomBetween(-8, 8);
    const drift = randomBetween(-18, 18);

    const existing = els.gameArea.querySelectorAll(".balloon");
    if (existing.length >= MAX_BALLOONS) {
      removeNode(existing[0]);
    }

    const balloon = document.createElement("button");
    balloon.type = "button";
    balloon.className = "balloon";
    balloon.dataset.color = colorKey;
    balloon.tabIndex = -1;
    balloon.setAttribute("aria-label", color.name + " balloon");
    balloon.style.left = left + "%";
    balloon.style.setProperty("--balloon-color", color.hex);
    balloon.style.setProperty("--size", size + "px");
    balloon.style.setProperty("--tilt", tilt + "deg");
    balloon.style.setProperty("--drift", drift + "px");
    balloon.style.animationDuration = duration + "s";

    const inner = document.createElement("span");
    inner.className = "balloon-inner";
    inner.setAttribute("aria-hidden", "true");
    inner.innerHTML =
      '<span class="balloon-body">' +
        '<span class="balloon-shine"></span>' +
        '<span class="balloon-knot"></span>' +
      "</span>" +
      '<span class="balloon-string"></span>';
    balloon.appendChild(inner);

    function onBalloonAnimationEnd(event) {
      if (event.target !== balloon) {
        return;
      }
      if (event.animationName === "float-up" || event.animationName === "pop") {
        balloon.removeEventListener("animationend", onBalloonAnimationEnd);
        removeNode(balloon);
      }
    }

    balloon.addEventListener("animationend", onBalloonAnimationEnd);
    els.gameArea.appendChild(balloon);

    // Always remove missed balloons, even if CSS animations are disabled.
    later(function () {
      if (balloon.parentNode && !balloon.classList.contains("is-popping")) {
        removeNode(balloon);
      }
    }, duration * 1000 + 50);
  }

  function restartSpawner() {
    if (state.spawnId !== null) {
      window.clearInterval(state.spawnId);
      state.spawnId = null;
    }
    if (!state.running) {
      return;
    }
    const runId = state.runId;
    const config = getLevelConfigByLevel(state.level);
    spawnBalloon();
    state.spawnId = window.setInterval(function () {
      if (!state.running || state.runId !== runId) {
        return;
      }
      spawnBalloon();
    }, config.spawnMs);
  }

  function applyScore(delta) {
    const previousScore = state.score;
    state.score = Math.max(0, state.score + delta);
    if (state.score !== previousScore) {
      bump(els.score);
    }

    // Levels only go up during a round so a wrong pop cannot drop difficulty.
    const scoredLevel = getLevelConfigByScore(state.score).level;
    if (scoredLevel > state.level) {
      state.level = scoredLevel;
      bump(els.level);
      const colors = availableColors(getLevelConfigByLevel(state.level).colorCount);
      if (colors.indexOf(state.targetColor) === -1) {
        setTarget(pickTargetColor(colors));
      }
      showLevelBanner(state.level);
      playLevelSound();
      restartSpawner();
    }
    updateHud();
  }

  function popBalloon(balloon) {
    if (!state.running || !balloon || balloon.classList.contains("is-popping")) {
      return;
    }
    if (!els.gameArea.contains(balloon)) {
      return;
    }

    const isCorrect = balloon.dataset.color === state.targetColor;
    const point = areaPointFromBalloon(balloon);
    const colorHex = COLORS[balloon.dataset.color].hex;

    balloon.classList.add("is-popping");
    balloon.setAttribute("aria-hidden", "true");
    balloon.tabIndex = -1;
    balloon.disabled = true;
    if (document.activeElement === balloon) {
      els.gameArea.focus();
    }

    spawnParticles(point.x, point.y, colorHex, isCorrect ? 10 : 6);

    if (isCorrect) {
      state.correctPops += 1;
      applyScore(10);
      showFloatingScore(point.x, point.y, "+10 Great!", true);
      playPopSound(true);
    } else {
      state.wrongPops += 1;
      applyScore(-2);
      showFloatingScore(point.x, point.y, "-2 Try Again!", false);
      playPopSound(false);
    }

    later(function () {
      removeNode(balloon);
    }, 320);
  }

  function nearestTargetBalloon() {
    const balloons = els.gameArea.querySelectorAll(".balloon:not(.is-popping)");
    let best = null;
    let bestTop = Infinity;
    balloons.forEach(function (balloon) {
      if (balloon.dataset.color !== state.targetColor) {
        return;
      }
      const top = balloon.getBoundingClientRect().top;
      if (top < bestTop) {
        bestTop = top;
        best = balloon;
      }
    });
    return best;
  }

  function onGameAreaPointer(event) {
    const balloon = event.target.closest(".balloon");
    if (balloon) {
      popBalloon(balloon);
    }
  }

  function onGameAreaKeydown(event) {
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }
    event.preventDefault();
    const targetBalloon = nearestTargetBalloon();
    if (targetBalloon) {
      popBalloon(targetBalloon);
    }
  }

  function tick() {
    if (!state.running) {
      return;
    }
    state.timeLeft = Math.max(0, state.timeLeft - 1);
    updateHud();
    if (state.timeLeft <= 0) {
      endGame();
    }
  }

  function setActionButtonsDisabled(disabled) {
    els.startBtn.disabled = disabled;
    els.playAgainBtn.disabled = disabled;
  }

  function endGame() {
    if (!state.running) {
      return;
    }
    state.running = false;
    clearTimers();
    clearPlayfield();
    els.levelBanner.classList.remove("is-visible");
    els.finalScore.textContent = String(state.score);
    els.finalLevel.textContent = String(state.level);
    els.finalCorrect.textContent = String(state.correctPops);
    els.finalWrong.textContent = String(state.wrongPops);
    showScreen("over");
    setActionButtonsDisabled(false);
    els.playAgainBtn.focus();
    els.statusLive.textContent = "Game over. Your score is " + state.score + ".";
  }

  function resetState() {
    clearTimers();
    clearPlayfield();
    state.running = false;
    state.score = 0;
    state.level = 1;
    state.timeLeft = GAME_SECONDS;
    state.correctPops = 0;
    state.wrongPops = 0;
    els.feedback.textContent = "";
    els.levelBanner.replaceChildren();
    els.levelBanner.classList.remove("is-visible");
    els.score.classList.remove("is-bump");
    els.level.classList.remove("is-bump");
    els.timeBar.classList.remove("is-urgent");
    els.timeCard.classList.remove("is-urgent");
  }

  function startGame() {
    if (state.starting) {
      return;
    }
    state.starting = true;
    setActionButtonsDisabled(true);

    resetState();
    state.runId += 1;
    const runId = state.runId;
    state.running = true;
    setTarget(pickTargetColor(availableColors(getLevelConfigByLevel(1).colorCount)));
    updateHud();
    showScreen("game");
    restartSpawner();
    state.timerId = window.setInterval(function () {
      if (!state.running || state.runId !== runId) {
        return;
      }
      tick();
    }, 1000);

    setActionButtonsDisabled(false);
    state.starting = false;
    els.gameArea.focus();
    els.statusLive.textContent = "Game started. You have 60 seconds. Press Space or Enter to pop the nearest matching balloon.";
  }

  function toggleSound() {
    state.soundOn = !state.soundOn;
    els.soundBtn.setAttribute("aria-pressed", String(state.soundOn));
    els.soundBtn.setAttribute("aria-label", state.soundOn ? "Turn sound off" : "Turn sound on");
    const icon = els.soundBtn.querySelector(".sound-icon");
    const text = els.soundBtn.querySelector(".sound-text");
    icon.textContent = state.soundOn ? "🔊" : "🔇";
    text.textContent = state.soundOn ? "Sound On" : "Sound Off";
    if (state.soundOn) {
      playTone(440, 0.1, "sine");
    }
  }

  function init() {
    els.startBtn.addEventListener("click", startGame);
    els.playAgainBtn.addEventListener("click", startGame);
    els.soundBtn.addEventListener("click", toggleSound);
    els.gameArea.addEventListener("click", onGameAreaPointer);
    els.gameArea.addEventListener("keydown", onGameAreaKeydown);
    showScreen("home");
  }

  init();
})();
