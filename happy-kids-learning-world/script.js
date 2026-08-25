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
    { label: "Level 1 - 2 letters", words: [
      { w: "AT", emoji: "👉", sentence: "Look at me." },
      { w: "IN", emoji: "📥", sentence: "The toy is in the box." },
      { w: "ON", emoji: "🔛", sentence: "The cat is on the mat." },
      { w: "UP", emoji: "⬆️", sentence: "The balloon goes up." }
    ]},
    { label: "Level 2 - 3 letters", words: [
      { w: "CAT", emoji: "🐱", sentence: "The cat is happy." },
      { w: "DOG", emoji: "🐶", sentence: "The dog can run." },
      { w: "SUN", emoji: "☀️", sentence: "The sun is bright." },
      { w: "BAT", emoji: "🦇", sentence: "A bat can fly." },
      { w: "HAT", emoji: "🎩", sentence: "I have a hat." },
      { w: "BUS", emoji: "🚌", sentence: "The bus is yellow." },
      { w: "PEN", emoji: "🖊️", sentence: "I draw with a pen." },
      { w: "CUP", emoji: "☕", sentence: "The cup is full." }
    ]},
    { label: "Level 3 - 4 letters", words: [
      { w: "FISH", emoji: "🐟", sentence: "The fish can swim." },
      { w: "TREE", emoji: "🌳", sentence: "The tree is tall." },
      { w: "BOOK", emoji: "📘", sentence: "I like this book." },
      { w: "BALL", emoji: "⚽", sentence: "Kick the ball." },
      { w: "MOON", emoji: "🌙", sentence: "The moon is round." },
      { w: "FROG", emoji: "🐸", sentence: "The frog can jump." }
    ]},
    { label: "Level 4 - longer words", words: [
      { w: "APPLE", emoji: "🍎", sentence: "I eat an apple." },
      { w: "HOUSE", emoji: "🏠", sentence: "This is my house." },
      { w: "WATER", emoji: "💧", sentence: "Please drink water." },
      { w: "TIGER", emoji: "🐯", sentence: "The tiger is big." },
      { w: "SCHOOL", emoji: "🏫", sentence: "We go to school." }
    ]}
  ];

  const ANIMALS = [
    { id: "dog", name: "Dog", emoji: "🐶", fact: "Dogs bark." },
    { id: "cat", name: "Cat", emoji: "🐱", fact: "Cats meow." },
    { id: "cow", name: "Cow", emoji: "🐮", fact: "Cows moo." },
    { id: "lion", name: "Lion", emoji: "🦁", fact: "Lions roar." },
    { id: "elephant", name: "Elephant", emoji: "🐘", fact: "Elephants trumpet." },
    { id: "horse", name: "Horse", emoji: "🐴", fact: "Horses neigh." },
    { id: "monkey", name: "Monkey", emoji: "🐵", fact: "Monkeys chatter." },
    { id: "duck", name: "Duck", emoji: "🦆", fact: "Ducks quack." },
    { id: "chicken", name: "Chicken", emoji: "🐔", fact: "Chickens cluck." },
    { id: "sheep", name: "Sheep", emoji: "🐑", fact: "Sheep bleat." },
    { id: "goat", name: "Goat", emoji: "🐐", fact: "Goats bleat." },
    { id: "frog", name: "Frog", emoji: "🐸", fact: "Frogs croak." },
    { id: "bird", name: "Bird", emoji: "🐦", fact: "Birds chirp." },
    { id: "tiger", name: "Tiger", emoji: "🐯", fact: "Tigers roar." },
    { id: "wolf", name: "Wolf", emoji: "🐺", fact: "Wolves howl." },
    { id: "parrot", name: "Parrot", emoji: "🦜", fact: "Parrots can chat." },
    { id: "owl", name: "Owl", emoji: "🦉", fact: "Owls hoot at night." },
    { id: "bear", name: "Bear", emoji: "🐻", fact: "Bears are big and strong." },
    { id: "zebra", name: "Zebra", emoji: "🦓", fact: "Zebras have stripes." },
    { id: "giraffe", name: "Giraffe", emoji: "🦒", fact: "Giraffes have long necks." },
    { id: "rhino", name: "Rhino", emoji: "🦏", fact: "Rhinos are very strong." }
  ];

  const MEMORY_FACES = ["🍎", "🐶", "🔤", "🔢", "🎈", "⭐", "🐱", "🌈"];

  const THEMES = [
    { id: "rainbow", name: "Rainbow World", emoji: "🌈", cost: 0 },
    { id: "ocean", name: "Ocean World", emoji: "🌊", cost: 40 },
    { id: "space", name: "Space World", emoji: "🚀", cost: 80 },
    { id: "dino", name: "Dinosaur World", emoji: "🦖", cost: 120 },
    { id: "jungle", name: "Jungle World", emoji: "🌳", cost: 140 },
    { id: "fairy", name: "Fairy World", emoji: "🏰", cost: 160 }
  ];

  const BADGES = [
    { id: "first", name: "First Game", emoji: "🌟", test: (s) => s.gamesPlayed >= 1 },
    { id: "abc", name: "ABC Explorer", emoji: "🔤", test: (s) => s.progress.abc >= 10 },
    { id: "words", name: "Word Master", emoji: "🧩", test: (s) => s.progress.words >= 8 },
    { id: "numbers", name: "Number Star", emoji: "🔢", test: (s) => s.progress.numbers >= 8 },
    { id: "math", name: "Math Hero", emoji: "➕", test: (s) => s.progress.math >= 12 },
    { id: "balloon", name: "Balloon Master", emoji: "🎈", test: (s) => s.progress.colors >= 8 },
    { id: "memory", name: "Memory Master", emoji: "🧠", test: (s) => s.progress.memory >= 3 },
    { id: "animals", name: "Animal Expert", emoji: "🐶", test: (s) => s.progress.animals >= 8 },
    { id: "super", name: "Super Learner", emoji: "🏆", test: (s) => s.stars >= 200 || s.correct >= 40 },
    { id: "numbers100", name: "Number Champion", emoji: "💯", premium: true, test: (s) => s.progress.numbers >= 20 },
    { id: "memoryPro", name: "Memory Champion", emoji: "💫", premium: true, test: (s) => s.progress.memory >= 8 },
    { id: "mathPro", name: "Math Adventure Hero", emoji: "🧮", premium: true, test: (s) => s.progress.math >= 24 },
    { id: "colorArtist", name: "Color Artist", emoji: "🎨", premium: true, test: (s) => s.progress.colors >= 16 },
    { id: "spaceExplorer", name: "Space Explorer", emoji: "🚀", premium: true, test: (s) => s.theme === "space" },
    { id: "dinoExplorer", name: "Dinosaur Explorer", emoji: "🦖", premium: true, test: (s) => s.theme === "dino" }
  ];

  const PRIZES = [
    { id: "rainbowBalloon", name: "Rainbow Balloon", emoji: "🎈", cost: 20 },
    { id: "hat", name: "Party Hat", emoji: "🎩", cost: 40 },
    { id: "bunny", name: "Bunny Friend", emoji: "🐰", cost: 80 },
    { id: "crown", name: "Star Crown", emoji: "👑", cost: 140 },
    { id: "backpack", name: "Backpack", emoji: "🎒", cost: 100 },
    { id: "glasses", name: "Cool Glasses", emoji: "🕶️", cost: 160, premium: true },
    { id: "rainbowWorld", name: "Rainbow Cape", emoji: "🌈", cost: 180, premium: true },
    { id: "spaceRocket", name: "Space Rocket", emoji: "🚀", cost: 220, premium: true }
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

  function wordPacks() {
    if (window.HappyKidsWords && window.HappyKidsWords.length) return window.HappyKidsWords;
    return WORD_LEVELS;
  }

  function htmlChoices(values, dataAttr) {
    return values.map(function (value) {
      return '<button class="choice-btn" type="button" data-' + dataAttr + '="' + value + '">' + value + "</button>";
    }).join("");
  }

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
    mathUnlocked: 1,
    mathStreak: 0,
    mathUnlockProgress: 0,
    progress: { colors: 0, abc: 0, words: 0, numbers: 0, math: 0, memory: 0, animals: 0 }
  });

  const Storage = {
    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return defaultState();
        const parsed = JSON.parse(raw);
        const next = defaultState();
        const progress = defaultState().progress;
        const savedProgress = parsed.progress || {};
        Object.keys(parsed).forEach(function (key) {
          if (key !== "progress") next[key] = parsed[key];
        });
        Object.keys(progress).forEach(function (key) {
          if (savedProgress[key] !== undefined) progress[key] = savedProgress[key];
        });
        next.progress = progress;
        if (!(next.mathUnlocked >= 1 && next.mathUnlocked <= 7)) next.mathUnlocked = 1;
        if (!(next.mathStreak >= 0)) next.mathStreak = 0;
        if (!(next.mathUnlockProgress >= 0)) next.mathUnlockProgress = 0;
        return next;
      } catch (err) {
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
  let premiumStatus = "loading";
  let premiumReason = "";
  let playProduct = null;
  let purchaseInFlight = false;
  let premiumCheckBusy = false;
  let gateA = 7;
  let gateB = 8;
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

  function premiumConfig() {
    return window.HappyKidsConfig || {
      PRODUCT_ID: "happy_kids_premium",
      DEV_MOCK_BILLING: false,
      FREE: {
        balloonMaxLevel: 2,
        numbersMax: 20,
        mathMaxLevel: 2,
        memoryPairs: 4,
        animalIds: ["dog", "cat", "cow", "duck", "chicken", "sheep", "bird", "frog"],
        themeIds: ["rainbow"],
        fullyPremiumGames: ["words"]
      }
    };
  }

  function billingApi() {
    return window.HappyKidsBilling;
  }

  function adsApi() {
    return window.HappyKidsAds;
  }

  function analyticsApi() {
    return window.HappyKidsAnalytics;
  }

  function syncAds() {
    const api = adsApi();
    if (!api) return;
    try {
      if (typeof api.syncPremium === "function") api.syncPremium();
    } catch (err) {}
  }

  function isPremiumUser() {
    return premiumStatus === "premium";
  }

  function applyPremiumThemeGuard() {
    const freeThemes = (premiumConfig().FREE && premiumConfig().FREE.themeIds) || ["rainbow"];
    if (!isPremiumUser() && freeThemes.indexOf(state.theme) === -1) {
      state.theme = "rainbow";
      document.body.dataset.theme = "rainbow";
    }
  }

  async function checkPremiumStatus() {
    if (premiumCheckBusy) return premiumStatus;
    premiumCheckBusy = true;
    try {
      const api = billingApi();
      if (api && typeof api.peekCachedStatus === "function") {
        const cached = api.peekCachedStatus();
        if (cached && cached.owned) {
          premiumStatus = "premium";
          applyPremiumThemeGuard();
        } else if (premiumStatus === "loading") {
          premiumStatus = "free";
        }
      }
      if (!api) {
        premiumStatus = isPremiumUser() ? "premium" : "free";
        premiumReason = "unavailable";
        applyPremiumThemeGuard();
        renderHome();
        syncAds();
        return premiumStatus;
      }
      try {
        const result = await api.checkPremiumStatus();
        premiumStatus = result.status || "free";
        premiumReason = result.reason || "";
        if (result.owned) premiumStatus = "premium";
        else if (premiumStatus !== "premium" && premiumStatus !== "free" && premiumStatus !== "error") {
          premiumStatus = "free";
        }
      } catch (err) {
        if (!isPremiumUser()) {
          premiumStatus = "free";
          premiumReason = "error";
        }
      }
      applyPremiumThemeGuard();
      renderHome();
      syncAds();
      return premiumStatus;
    } finally {
      premiumCheckBusy = false;
    }
  }

  function purchaseMessage(reason) {
    if (reason === "cancelled") return "Purchase cancelled.";
    if (reason === "pending") return "Your purchase is being processed.";
    if (reason === "failed") return "Unable to complete the purchase. Please try again.";
    if (reason === "already_owned") return "Premium is already unlocked!";
    if (reason === "not_found") return "No previous Premium purchase was found.";
    if (reason === "product_not_found") return "Premium is not available to buy yet.";
    if (reason === "offline") return "Please check your mobile data or Wi-Fi and try again. Free games still work!";
    if (reason === "unavailable") return "Google Play needs a stronger internet connection. Free games still work!";
    return "Something went wrong. Please try again.";
  }

  function handlePurchaseError(reason) {
    premiumReason = reason || "error";
    const message = purchaseMessage(reason);
    live(message);
    if (reason === "cancelled" || reason === "pending") {
      if (premiumStatus !== "premium") premiumStatus = "free";
      renderPremiumScreen();
      return;
    }
    if (reason === "failed") {
      if (premiumStatus !== "premium") premiumStatus = "free";
    } else if (premiumStatus !== "premium") {
      premiumStatus = (reason === "not_found" || reason === "offline") ? "free" : "error";
    }
    renderParent();
    renderPremiumScreen();
  }

  function unlockPremium(options) {
    const alreadyPremium = isPremiumUser();
    premiumStatus = "premium";
    premiumReason = options && options.restored ? "restored" : "purchased";
    applyPremiumThemeGuard();
    renderHome();
    renderParent();
    renderPremiumScreen();
    if (adsApi() && typeof adsApi().removeAdsForPremiumUser === "function") {
      adsApi().removeAdsForPremiumUser();
    }
    if (analyticsApi() && typeof analyticsApi().premiumPurchaseCompleted === "function") {
      analyticsApi().premiumPurchaseCompleted();
    }
    if (alreadyPremium || (options && options.silent)) {
      if (options && options.restored) live("Premium restored successfully! 🎉");
      return;
    }
    showScreen("premium-unlocked");
    setMascot("complete");
    Sound.play("celebrate");
    confetti();
    live(options && options.restored ? "Premium restored successfully! 🎉" : "Premium Unlocked! More adventures are ready!");
  }

  function applyPurchaseUpdate(data) {
    if (!data) return;
    if (data.owned) {
      const celebrate = purchaseInFlight && !isPremiumUser();
      unlockPremium({ silent: !celebrate });
      purchaseInFlight = false;
      return;
    }
    if (data.pending) {
      premiumStatus = "free";
      premiumReason = "pending";
      live("Your purchase is being processed.");
      renderPremiumScreen();
    }
  }

  async function loadPlayProduct() {
    const api = billingApi();
    if (!api || typeof api.queryPremiumProduct !== "function") return;
    try {
      const product = await api.queryPremiumProduct();
      if (product && product.price) playProduct = product;
      else if (product && product.reason) playProduct = product;
    } catch (err) {
      playProduct = { available: false, reason: "unavailable" };
    }
    renderPremiumScreen();
  }

  async function startPremiumPurchase() {
    if (isPremiumUser()) {
      live("Premium is already unlocked!");
      renderPremiumScreen();
      return;
    }
    const api = billingApi();
    if (!api) {
      handlePurchaseError("unavailable");
      return;
    }
    purchaseInFlight = true;
    const result = await api.startPremiumPurchase();
    purchaseInFlight = false;
    if (result && result.owned) {
      unlockPremium({ silent: false, restored: result.reason === "already_owned" });
      if (result.reason === "already_owned") live("Premium is already unlocked!");
      return;
    }
    handlePurchaseError(result && result.reason ? result.reason : "failed");
  }

  async function restorePurchases() {
    const api = billingApi();
    if (!api) {
      handlePurchaseError("unavailable");
      return;
    }
    const result = await api.restorePurchases();
    premiumReason = result.reason || "";
    if (result && result.owned) {
      unlockPremium({ restored: true });
      return;
    }
    if (result && (result.reason === "unavailable" || result.reason === "offline" || result.status === "error")) {
      handlePurchaseError(result.reason === "offline" ? "offline" : "unavailable");
      return;
    }
    premiumStatus = "free";
    live("No previous Premium purchase was found.");
    renderParent();
    renderPremiumScreen();
  }

  function canPlayGame(name) {
    const locked = (premiumConfig().FREE && premiumConfig().FREE.fullyPremiumGames) || ["words"];
    return isPremiumUser() || locked.indexOf(name) === -1;
  }

  function balloonMaxLevel() {
    return isPremiumUser() ? 3 : ((premiumConfig().FREE && premiumConfig().FREE.balloonMaxLevel) || 2);
  }

  function numbersMaxBand() {
    return isPremiumUser() ? 3 : 1;
  }

  function mathPremiumMax() {
    return isPremiumUser() ? 7 : ((premiumConfig().FREE && premiumConfig().FREE.mathMaxLevel) || 2);
  }

  function memoryPairCount() {
    return isPremiumUser() ? 8 : ((premiumConfig().FREE && premiumConfig().FREE.memoryPairs) || 4);
  }

  function availableAnimals() {
    if (isPremiumUser()) return ANIMALS;
    const ids = (premiumConfig().FREE && premiumConfig().FREE.animalIds) || [];
    return ANIMALS.filter(function (a) { return ids.indexOf(a.id) !== -1; });
  }

  function showLocked(kind) {
    stopCurrent();
    if (kind === "world") {
      $("locked-title").textContent = "Premium Adventure";
      $("locked-body").textContent = "This activity is included with Happy Kids Premium.";
    } else {
      $("locked-title").textContent = "Premium Adventure";
      $("locked-body").textContent = "This activity is included with Happy Kids Premium.";
    }
    showScreen("locked");
    setMascot("idle");
  }

  function openParentGate() {
    stopCurrent();
    gateA = 4 + Math.floor(Math.random() * 6);
    gateB = 4 + Math.floor(Math.random() * 6);
    $("gate-question").textContent = gateA + " + " + gateB + " = ?";
    $("gate-answer").value = "";
    $("gate-feedback").textContent = "";
    showScreen("parent-gate");
    later(function () { $("gate-answer").focus(); }, 50);
  }

  function submitGate() {
    const n = Number($("gate-answer").value);
    if (n === gateA + gateB) {
      renderParent();
      showScreen("parent");
      return;
    }
    $("gate-feedback").textContent = "Almost! Try again.";
    $("gate-answer").value = "";
    $("gate-answer").focus();
  }

  function overallProgressPct() {
    const skills = ["abc", "words", "numbers", "math", "colors", "memory", "animals"];
    const maxes = { abc: 26, words: 10, numbers: 12, math: 20, colors: 10, memory: 6, animals: 10 };
    let total = 0;
    skills.forEach(function (key) {
      total += clamp(Math.round(((state.progress[key] || 0) / maxes[key]) * 100), 0, 100);
    });
    return Math.round(total / skills.length);
  }

  function renderParent() {
    $("parent-stars").textContent = String(state.stars);
    $("parent-badges").textContent = String(BADGES.filter(function (b) { return !!state.badges[b.id]; }).length);
    $("parent-games").textContent = String(state.gamesPlayed);
    const correctEl = $("parent-correct");
    if (correctEl) correctEl.textContent = String(state.correct);
    const skills = [
      ["ABC", "abc", 26],
      ["Words", "words", 20],
      ["Numbers", "numbers", 20],
      ["Math", "math", 24],
      ["Colors", "colors", 16],
      ["Memory", "memory", 10],
      ["Animals", "animals", 15]
    ];
    const bars = $("parent-skill-bars");
    if (bars) {
      bars.innerHTML = skills.map(function (skill) {
        var pct = clamp(Math.round(((state.progress[skill[1]] || 0) / skill[2]) * 100), 0, 100);
        return '<div class="progress-row"><strong>' + skill[0] + "</strong> " + pct + '%<div class="bar"><span style="width:' + pct + '%"></span></div></div>';
      }).join("");
    }
    const statusEl = $("parent-premium-status");
    const note = $("parent-billing-note");
    const ok = $("parent-premium-ok");
    const learn = $("btn-learn-premium");
    if (premiumStatus === "loading") statusEl.textContent = "Status: Checking";
    else if (isPremiumUser()) statusEl.textContent = "Status: PREMIUM";
    else statusEl.textContent = "Status: FREE";
    if (premiumReason === "offline") {
      note.hidden = false;
      note.textContent = "Premium buying needs mobile data or Wi-Fi. Free games still work.";
    } else if (premiumStatus === "error") {
      note.hidden = false;
      note.textContent = "Google Play is taking a little longer. Free games still work.";
    } else {
      note.hidden = true;
    }
    ok.hidden = !isPremiumUser();
    learn.hidden = isPremiumUser();
    if (learn) learn.textContent = "Unlock Premium";
    const adsStatus = $("parent-ads-status");
    const adsNote = $("parent-ads-note");
    if (isPremiumUser()) {
      if (adsStatus) adsStatus.textContent = "Ads Removed ✓";
      if (adsNote) adsNote.textContent = "Premium is active. Advertising is turned off.";
    } else {
      if (adsStatus) adsStatus.textContent = "Free version may show a small home banner. Premium removes ads.";
      if (adsNote) adsNote.textContent = "Ads are child-directed, not personalized, and never appear during play. Premium removes them.";
    }
  }

  function renderPremiumScreen() {
    const buy = $("btn-play-purchase");
    const note = $("premium-price-note");
    const priceEl = $("premium-play-price");
    if (isPremiumUser()) {
      buy.hidden = true;
      note.textContent = "Premium Unlocked. Ads Removed.";
      if (priceEl) priceEl.textContent = "";
      return;
    }
    buy.hidden = false;
    if (playProduct && playProduct.price) {
      note.textContent = "Google Play price";
      if (priceEl) priceEl.textContent = playProduct.price;
    } else if (playProduct && playProduct.reason === "offline") {
      note.textContent = "Connect to mobile data or Wi-Fi to see the Google Play price.";
      if (priceEl) priceEl.textContent = "";
    } else if (premiumStatus === "error" || (playProduct && playProduct.reason === "unavailable")) {
      note.textContent = "Waiting for Google Play. Please try again when the internet is stronger.";
      if (priceEl) priceEl.textContent = "";
    } else if (playProduct && playProduct.reason === "product_not_found") {
      note.textContent = "Premium is not available to buy yet.";
      if (priceEl) priceEl.textContent = "";
    } else {
      note.textContent = "Price comes from Google Play. This uses a little internet.";
      if (priceEl) priceEl.textContent = "";
    }
  }

  window.HappyKidsPremium = {
    isPremiumUser: isPremiumUser,
    checkPremiumStatus: checkPremiumStatus,
    startPremiumPurchase: startPremiumPurchase,
    restorePurchases: restorePurchases,
    handlePurchaseError: handlePurchaseError,
    applyPurchaseUpdate: applyPurchaseUpdate
  };

  class AnimalSoundManager {
    constructor() {
      this.entries = [];
      this.byId = {};
      this.buffers = {};
      this.clip = null;
      this.loadPromise = null;
      this.lastError = "";
    }
    load() {
      if (this.loadPromise) return this.loadPromise;
      const self = this;
      ANIMALS.forEach(function (a) {
        if (!self.byId[a.id]) {
          self.byId[a.id] = { animal: a.id, file: "assets/sounds/animals/" + a.id + ".mp3" };
        }
      });
      this.loadPromise = Promise.resolve();
      return this.loadPromise;
    }
    play(animal) {
      const self = this;
      this.load();
      if (!this.byId[animal]) {
        this.lastError = "missing";
        showAnimalSoundStatus();
        return false;
      }
      this.stop();
      this.lastError = "";
      if (!state.soundOn) {
        this.lastError = "off";
        return false;
      }
      const item = this.byId[animal];
      if (!item || !item.file) {
        this.lastError = "missing";
        return false;
      }
      let audio = this.buffers[animal];
      if (!audio) {
        audio = new Audio(item.file);
        audio.preload = "none";
        audio.loop = false;
        this.buffers[animal] = audio;
      }
      audio.loop = false;
      audio.volume = 1;
      try { audio.currentTime = 0; } catch (err) {}
      audio.onerror = function () { self.lastError = "missing"; showAnimalSoundStatus(); };
      this.clip = audio;
      const playPromise = audio.play();
      if (playPromise && playPromise.catch) {
        playPromise.catch(function () { self.lastError = "missing"; showAnimalSoundStatus(); });
      }
      return true;
    }
    stop() {
      if (!this.clip) return;
      this.clip.pause();
      try { this.clip.currentTime = 0; } catch (err) {}
    }
    setMuted(value) {
      if (value) this.stop();
    }
    isMuted() {
      return !state.soundOn;
    }
  }

  const AnimalSounds = new AnimalSoundManager();

  const Sound = {
    ctx: null,
    unlocked: false,
    last: {},
    files: {},
    unlock() {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx && !this.ctx) this.ctx = new Ctx();
      this.unlocked = true;
      if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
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
    speak(text) {
      if (!state.soundOn || !this.unlocked || !window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.9;
      u.pitch = 1.15;
      window.speechSynthesis.speak(u);
    },
    speakLetter(letter, word) {
      this.speak(letter + ". " + word + "!");
    },
    speakNumber(n) {
      this.speak(String(n));
    },
    speakWord(word) {
      this.speak(word.split("").join(". ") + ". " + word + "!");
    },
    speakMath(a, op, b, ans) {
      const ops = { "+": "plus", "-": "minus", "x": "times" };
      this.speak(a + " " + (ops[op] || "plus") + " " + b + " equals " + ans + "!");
    },
    speakAnimal(name) {
      this.speak("This is a " + name + ".");
    },
    stop() {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      AnimalSounds.stop();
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
      if (b.premium && !isPremiumUser()) return;
      if (!state.badges[b.id] && b.test(state)) state.badges[b.id] = true;
    });
  }

  function confetti() {
    const layer = $("fx-layer");
    for (let i = 0; i < 24; i += 1) {
      const el = document.createElement("span");
      el.className = "confetti";
      el.style.left = (10 + Math.random() * 80) + "%";
      el.style.top = (8 + Math.random() * 20) + "%";
      el.style.background = pick(["#ef5350", "#42a5f5", "#66bb6a", "#fdd835", "#ab47bc", "#ffa726"]);
      el.style.transform = "rotate(" + (Math.random() * 180) + "deg)";
      layer.appendChild(el);
      later(() => el.remove(), 1200);
    }
  }

  function sparkle(x, y, color) {
    for (let i = 0; i < 8; i += 1) {
      const p = document.createElement("span");
      p.className = "particle";
      p.style.left = x + "px";
      p.style.top = y + "px";
      p.style.setProperty("--particle-color", color);
      p.style.setProperty("--dx", ((Math.random() - 0.5) * 70) + "px");
      p.style.setProperty("--dy", ((Math.random() - 0.5) * 70) + "px");
      $("fx-layer").appendChild(p);
      later(() => p.remove(), 600);
    }
  }

  function showScreen(id) {
    document.querySelectorAll(".screen").forEach((el) => {
      el.hidden = el.id !== ("screen-" + id);
    });
    document.body.dataset.screen = id;
    const hubs = ["splash", "home", "world", "rewards", "progress", "themes", "complete", "parent", "parent-gate", "premium", "locked", "premium-unlocked"];
    const playing = !hubs.includes(id);
    $("btn-exit").hidden = !playing;
    $("btn-home").hidden = id === "home" || id === "splash";
    $("btn-back").hidden = id === "home" || id === "splash" || playing;
    $("btn-parent").hidden = id !== "home";
    $("star-chip").hidden = id === "splash";
    const line = $("mascot-line");
    if (line) line.textContent = "Choose a fun world to play!";
    if (adsApi() && typeof adsApi().onScreenChanged === "function") {
      adsApi().onScreenChanged(id);
    }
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

  function goHome(options) {
    const fromComplete = document.body.dataset.screen === "complete";
    const skipAds = !!(options && options.skipAds);
    if (skipAds && adsApi() && typeof adsApi().cancelPendingInterstitial === "function") {
      adsApi().cancelPendingInterstitial();
    }
    stopCurrent();
    showScreen("home");
    renderHome();
    if (!skipAds && fromComplete && adsApi() && typeof adsApi().maybeShowInterstitialAfterHome === "function") {
      adsApi().maybeShowInterstitialAfterHome();
    }
  }

  function openGame(name) {
    if (!canPlayGame(name)) {
      showLocked();
      return;
    }
    stopCurrent();
    state.gamesPlayed += 1;
    refreshBadges();
    save();
    const map = { balloon: Balloon, abc: Abc, words: Words, numbers: Numbers, math: MathGame, memory: Memory, animals: Animals };
    currentGame = map[name];
    showScreen(name);
    if (analyticsApi() && typeof analyticsApi().gameStarted === "function") analyticsApi().gameStarted();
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
    $("complete-stars").textContent = "⭐ " + state.stars + " Stars";
    completeReplay = replay;
    setMascot("complete");
    Sound.play("complete");
    confetti();
    if (analyticsApi() && typeof analyticsApi().gameCompleted === "function") analyticsApi().gameCompleted();
    if (adsApi() && typeof adsApi().markSessionComplete === "function") adsApi().markSessionComplete();
    if (adsApi() && typeof adsApi().updateBonusUi === "function") adsApi().updateBonusUi();
  }

  function praise(ok) {
    const text = ok ? pick(YES) : pick(ALMOST);
    live((ok ? "🎉 " : "😊 ") + text);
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
      if (isPremiumUser()) {
        this.showMenu();
        return;
      }
      this.startPop();
    },
    showMenu() {
      $("balloon-target").textContent = "Color Fun";
      $("balloon-score").textContent = "0";
      $("balloon-level").textContent = "1";
      $("balloon-time").textContent = "-";
      $("balloon-field").innerHTML =
        '<div class="lesson-card" style="margin:16px">' +
        '<p class="phrase">Choose a color game</p>' +
        '<div class="animal-mode-row">' +
        '<button class="choice-btn animal-mode-btn" type="button" data-color-act="pop"><span class="example-emoji">🎈</span><strong>Balloon Pop</strong><span class="soft-label">Pop the matching color</span></button>' +
        '<button class="choice-btn animal-mode-btn" type="button" data-color-act="find"><span class="example-emoji">🎨</span><strong>Find the Color</strong><span class="soft-label">Tap the right color</span></button>' +
        '<button class="choice-btn animal-mode-btn" type="button" data-color-act="match"><span class="example-emoji">🔵</span><strong>Color Match</strong><span class="soft-label">Match color to object</span></button>' +
        "</div></div>";
      $("balloon-field").onclick = (e) => {
        const btn = e.target.closest("[data-color-act]");
        if (!btn) return;
        $("balloon-field").onclick = null;
        if (btn.dataset.colorAct === "pop") this.startPop();
        else this.startQuiz(btn.dataset.colorAct);
      };
    },
    startQuiz(kind) {
      this.quizKind = kind;
      this.quizRound = 0;
      this.nextQuiz();
    },
    nextQuiz() {
      const color = pick(COLORS);
      const others = shuffle(COLORS.filter(function (c) { return c.id !== color.id; })).slice(0, 3);
      const opts = shuffle([color].concat(others));
      const prompt = this.quizKind === "match"
        ? "Find something " + color.name.toUpperCase()
        : "Tap the " + color.name.toUpperCase() + " color";
      const dots = opts.map(function (c) {
        return '<button class="choice-btn" type="button" data-color="' + c.id + '" aria-label="' + c.name + '" style="background:' + c.hex + ';color:#fff;min-width:72px">' + (this.quizKind === "match" ? "●" : c.name) + "</button>";
      }.bind(this)).join("");
      $("balloon-target").textContent = prompt;
      $("balloon-field").innerHTML = '<div class="lesson-card" style="margin:16px"><p class="phrase">' + prompt + '</p><div class="choice-row">' + dots + "</div></div>";
      $("balloon-field").onclick = (e) => {
        const btn = e.target.closest("[data-color]");
        if (!btn) return;
        if (btn.dataset.color === color.id) {
          markCorrect("colors");
          praise(true);
          this.quizRound += 1;
          if (this.quizRound >= 8) showComplete("You did it!", "You know so many colors!", () => openGame("balloon"));
          else later(() => this.nextQuiz(), 500);
        } else praise(false);
      };
    },
    startPop() {
      this.runId += 1;
      this.score = 0;
      this.level = 1;
      this.time = GAME_SECONDS;
      this.paused = false;
      $("balloon-field").innerHTML = "";
      this.pickTarget();
      this.render();
      this.tick();
      this.spawn();
    },
    pause() { this.paused = true; $("balloon-field").classList.add("is-paused"); },
    resume() { this.paused = false; $("balloon-field").classList.remove("is-paused"); },
    stop() { $("balloon-field").innerHTML = ""; $("balloon-field").onclick = null; },
    colorsForLevel() { return COLORS.slice(0, this.level === 1 ? 3 : this.level === 2 ? 4 : 6); },
    pickTarget() { this.target = pick(this.colorsForLevel()); },
    render() {
      $("balloon-target").textContent = "POP THE " + this.target.name.toUpperCase() + " BALLOONS!";
      $("balloon-score").textContent = String(this.score);
      $("balloon-level").textContent = String(this.level);
      $("balloon-time").textContent = String(this.time);
    },
    nextLevel() {
      const next = this.score >= 80 ? 3 : this.score >= 40 ? 2 : 1;
      const capped = Math.min(next, balloonMaxLevel());
      if (capped > this.level) {
        this.level = capped;
        setMascot("levelup");
        Sound.play("level");
        live("LEVEL COMPLETE!");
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
      btn.setAttribute("aria-label", color.name + " balloon");
      btn.style.left = left + "%";
      btn.style.setProperty("--size", size + "px");
      btn.style.setProperty("--balloon-color", color.hex);
      btn.style.setProperty("--tilt", (Math.random() * 10 - 5).toFixed(1) + "deg");
      btn.style.setProperty("--drift", (Math.random() * 40 - 20).toFixed(1) + "px");
      btn.style.animationDuration = speed + "s";
      btn.innerHTML = '<span class="balloon-inner"><span class="balloon-body"><span class="balloon-shine"></span><span class="balloon-knot"></span></span><span class="balloon-string"></span></span>';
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
      label.className = "float-score " + (ok ? "is-good" : "is-ok");
      label.textContent = ok ? "+10 ⭐" : "Almost!";
      label.style.left = (rect.left + rect.width / 2) + "px";
      label.style.top = rect.top + "px";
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
      $("abc-track").innerHTML = ABC.map(function (_, i) {
        var cls = i < this.index ? " is-done" : i === this.index ? " is-now" : "";
        return '<span class="letter-pip' + cls + '">' + ABC[i][0] + "</span>";
      }.bind(this)).join("");
      if (this.index % 3 === 2) this.quiz(letter, emoji, word);
      else this.lesson(letter, emoji, word);
    },
    lesson(letter, emoji, word) {
      $("abc-stage").innerHTML =
        '<p class="big-letter">' + letter + ' <span aria-hidden="true">-></span> ' + letter.toLowerCase() + "</p>" +
        '<p class="example-emoji">' + emoji + "</p>" +
        '<p class="phrase">' + letter + " is for " + word + "!</p>" +
        '<button class="speak-btn" type="button" data-act="hear">Hear it</button>' +
        '<div class="choice-row">' +
        '<button class="choice-btn choice-btn--go" type="button" data-act="next">NEXT -></button>' +
        "</div>";
      $("abc-stage").onclick = (e) => {
        const btn = e.target.closest("[data-act]");
        const act = btn ? btn.dataset.act : "";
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
      const choiceHtml = choices.map(function (c) {
        return '<button class="choice-btn" type="button" data-ok="' + c[1] + '">' + c[0] + "</button>";
      }).join("");
      $("abc-stage").innerHTML =
        '<p class="example-emoji">' + emoji + "</p>" +
        '<p class="phrase">Which letter starts ' + word + "?</p>" +
        '<div class="choice-row">' + choiceHtml + "</div>";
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
      const packs = wordPacks();
      const pack = packs[this.level] || packs[0];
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
      const packs = wordPacks();
      if (this.mode === "choose") {
        const others = shuffle(packs[this.level].words.filter((w) => w.w !== word)).slice(0, 2);
        const opts = shuffle([word, others[0].w, others[1] ? others[1].w : "SUN"]);
        $("words-stage").innerHTML =
          '<p class="example-emoji">' + item.emoji + "</p>" +
          '<p class="phrase">What word is this?</p>' +
          '<div class="choice-row">' + htmlChoices(opts, "word") + "</div>";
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
        $("words-stage").innerHTML =
          '<p class="example-emoji">' + item.emoji + "</p>" +
          '<p class="phrase">' + shown + "</p>" +
          '<p class="soft-label">Tap the missing letter</p>' +
          '<div class="choice-row">' + htmlChoices(opts, "ch") + "</div>";
        $("words-stage").onclick = (e) => {
          const btn = e.target.closest("[data-ch]");
          if (!btn) return;
          this.finish(btn.dataset.ch === word[i]);
        };
        return;
      }
      if (this.mode === "case") {
        const caseOpts = shuffle([word.toLowerCase(), word.toLowerCase().split("").reverse().join(""), word.slice(0, 1).toLowerCase() + word.slice(1)]);
        $("words-stage").innerHTML =
          '<p class="phrase">' + word + "</p>" +
          '<p class="soft-label">Find the matching lowercase word</p>' +
          '<div class="choice-row">' + htmlChoices(caseOpts, "w") + "</div>";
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
      const slotHtml = word.split("").map(function (_, i) {
        return '<span class="slot" data-i="' + i + '">' + (this.selected[i] || "_") + "</span>";
      }.bind(this)).join("");
      const tileHtml = letters.map(function (ch, i) {
        return '<button class="tile" type="button" data-i="' + i + '" data-ch="' + ch + '">' + ch + "</button>";
      }).join("");
      $("words-stage").innerHTML =
        '<p class="example-emoji">' + item.emoji + "</p>" +
        '<p class="phrase">' + (this.mode === "unscramble" ? "Unscramble the word" : "What word is this?") + "</p>" +
        '<div class="slots">' + slotHtml + "</div>" +
        '<div class="tile-row">' + tileHtml + "</div>" +
        '<div class="choice-row" style="margin-top:14px">' +
        '<button class="choice-btn" type="button" data-act="clear">Clear</button>' +
        '<button class="choice-btn choice-btn--go" type="button" data-act="check">Check Word</button>' +
        "</div>";
      const used = [];
      $("words-stage").onclick = (e) => {
        const tile = e.target.closest(".tile");
        const btn = e.target.closest("[data-act]");
        const act = btn ? btn.dataset.act : "";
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
      $("words-stage").innerHTML =
        '<p class="example-emoji">' + item.emoji + "</p>" +
        '<p class="phrase">' + item.w + "</p>" +
        '<p class="soft-label">' + item.w[0] + " is for " + item.w[0] + item.w.slice(1).toLowerCase() + "</p>" +
        '<p class="soft-label">' + item.sentence + "</p>" +
        '<p class="big-stars">+10</p>' +
        '<button class="choice-btn choice-btn--go" type="button">NEXT -></button>';
      $("words-stage").onclick = () => {
        this.round += 1;
        const packs = wordPacks();
        if (this.round % 4 === 0 && this.level < packs.length - 1) this.level += 1;
        if (this.round >= 16) showComplete("You did it!", "You made so many words!", () => openGame("words"));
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
      $("numbers-level-label").textContent = min + " to " + max;
      const n = min + Math.floor(Math.random() * (max - min + 1));
      const kinds = isPremiumUser() ? ["what", "count", "tap", "after", "missing", "compare"] : ["what", "count", "tap"];
      const kind = kinds[this.round % kinds.length];
      if (kind === "count" && n <= 10) this.count(n);
      else if (kind === "tap") this.tap(n, min, max);
      else if (kind === "after") this.after(n, min, max);
      else if (kind === "missing") this.missing(n, min, max);
      else if (kind === "compare") this.compare(n, min, max);
      else this.whatNumber(n, min, max);
    },
    choices(n, min, max) {
      const set = new Set([n]);
      while (set.size < 3) set.add(clamp(n + pick([-2, -1, 1, 2, 3]), min, max));
      return shuffle([...set]);
    },
    whatNumber(n, min, max) {
      $("numbers-stage").innerHTML =
        '<p class="soft-label">What number is this?</p>' +
        '<p class="big-number">⭐ ' + n + " ⭐</p>" +
        '<button class="speak-btn" type="button" data-act="hear">🔊 Hear it</button>' +
        '<div class="choice-row">' + htmlChoices(this.choices(n, min, max), "n") + "</div>";
      $("numbers-stage").onclick = (e) => {
        if (e.target.closest("[data-act=hear]")) Sound.speakNumber(n);
        const btn = e.target.closest("[data-n]");
        if (btn) this.finish(Number(btn.dataset.n) === n, n);
      };
    },
    count(n) {
      const fruit = pick(["🍎", "⭐", "🎈"]);
      $("numbers-stage").innerHTML =
        '<p class="count-row">' + fruit.repeat(n) + "</p>" +
        '<p class="phrase">How many?</p>' +
        '<div class="choice-row">' + htmlChoices(this.choices(n, 1, 10), "n") + "</div>";
      $("numbers-stage").onclick = (e) => {
        const btn = e.target.closest("[data-n]");
        if (btn) this.finish(Number(btn.dataset.n) === n, n);
      };
    },
    tap(n, min, max) {
      const opts = this.choices(n, min, max);
      while (opts.length < 6) opts.push(clamp(min + Math.floor(Math.random() * (max - min + 1)), min, max));
      $("numbers-stage").innerHTML =
        '<p class="phrase">Tap number ' + n + "</p>" +
        '<div class="choice-row">' + htmlChoices(shuffle(opts).slice(0, 6), "n") + "</div>";
      $("numbers-stage").onclick = (e) => {
        const btn = e.target.closest("[data-n]");
        if (btn) this.finish(Number(btn.dataset.n) === n, n);
      };
    },
    after(n, min, max) {
      const ans = clamp(n + 1, min, Math.max(max, n + 1));
      const shown = Math.min(n, max - 1);
      const right = shown + 1;
      $("numbers-stage").innerHTML =
        '<p class="phrase">What number comes after ' + shown + "?</p>" +
        '<div class="choice-row">' + htmlChoices(this.choices(right, min, max), "n") + "</div>";
      $("numbers-stage").onclick = (e) => {
        const btn = e.target.closest("[data-n]");
        if (btn) this.finish(Number(btn.dataset.n) === right, right);
      };
    },
    missing(n, min, max) {
      const a = clamp(n - 1, min, max);
      const b = clamp(a + 2, min, max);
      const mid = a + 1;
      $("numbers-stage").innerHTML =
        '<p class="phrase">' + a + " , ? , " + b + "</p>" +
        '<p class="soft-label">What number is missing?</p>' +
        '<div class="choice-row">' + htmlChoices(this.choices(mid, min, max), "n") + "</div>";
      $("numbers-stage").onclick = (e) => {
        const btn = e.target.closest("[data-n]");
        if (btn) this.finish(Number(btn.dataset.n) === mid, mid);
      };
    },
    compare(n, min, max) {
      let other = n;
      while (other === n) other = clamp(n + pick([-3, -2, -1, 1, 2, 3]), min, max);
      const bigger = Math.max(n, other);
      $("numbers-stage").innerHTML =
        '<p class="phrase">Which number is bigger?</p>' +
        '<div class="choice-row">' + htmlChoices(shuffle([n, other]), "n") + "</div>";
      $("numbers-stage").onclick = (e) => {
        const btn = e.target.closest("[data-n]");
        if (btn) this.finish(Number(btn.dataset.n) === bigger, bigger);
      };
    },
    finish(ok, n) {
      if (!ok) { praise(false); return; }
      praise(true);
      markCorrect("numbers");
      Sound.speakNumber(n);
      this.round += 1;
      if (this.round % 4 === 0 && this.band < numbersMaxBand()) this.band += 1;
      if (this.round >= (isPremiumUser() ? 16 : 12)) showComplete("You did it!", "You counted so well!", () => openGame("numbers"));
      else later(() => this.next(), 500);
    }
  };

  const MathGame = {
    mode: "",
    level: 1,
    page: 0,
    round: 0,
    goal: 8,
    recent: [],
    question: null,
    time: 45,
    paused: false,
    runId: 0,
    start() {
      if (!this.engine()) {
        $("math-level-label").textContent = "Math Adventure";
        $("math-stage").innerHTML = '<p class="phrase">Math is taking a nap. Please refresh the page.</p>';
        return;
      }
      this.mode = "";
      this.paused = false;
      this.runId += 1;
      this.recent = [];
      this.showHub();
    },
    pause() { this.paused = true; },
    resume() { this.paused = false; },
    stop() {
      this.runId += 1;
      this.paused = true;
      $("math-stage").innerHTML = "";
      $("math-level-label").textContent = "Math Adventure";
    },
    engine() {
      return window.MathAdventure;
    },
    unlocked() {
      const n = Number(state.mathUnlocked);
      return n >= 1 && n <= 7 ? n : 1;
    },
    difficulty() {
      return this.engine().difficultyFromStreak(state.mathStreak || 0);
    },
    coach(text) {
      $("mascot-line").textContent = text;
    },
    showHub() {
      this.coach("Let's go on a Math Adventure!");
      $("math-level-label").textContent = "Math Adventure";
      $("math-stage").innerHTML =
        '<p class="phrase">Choose a path</p>' +
        '<div class="animal-mode-row">' +
        '<button class="choice-btn animal-mode-btn" type="button" data-act="learn"><span class="example-emoji">🧮</span><strong>Learn</strong><span class="soft-label">See how it works</span></button>' +
        '<button class="choice-btn animal-mode-btn" type="button" data-act="practice"><span class="example-emoji">🎮</span><strong>Practice</strong><span class="soft-label">Solve at your pace</span></button>' +
        '<button class="choice-btn animal-mode-btn" type="button" data-act="challenge"><span class="example-emoji">🏆</span><strong>Challenge</strong><span class="soft-label">Timed star run</span></button>' +
        "</div>";
      $("math-stage").onclick = (e) => {
        const act = e.target.closest("[data-act]");
        if (!act) return;
        this.mode = act.dataset.act;
        this.showLevels();
      };
    },
    showLevels() {
      const max = this.unlocked();
      const premiumMax = mathPremiumMax();
      const levels = this.engine().LEVELS;
      const cards = levels.map(function (lv) {
        const premiumLocked = lv.id > premiumMax;
        const open = !premiumLocked && lv.id <= max;
        const cls = "choice-btn animal-mode-btn" + (open ? "" : " is-locked");
        const tag = premiumLocked ? "More Learning Adventures" : (open ? lv.blurb : "Keep practicing to unlock!");
        return '<button class="' + cls + '" type="button" data-level="' + lv.id + '" data-premium="' + (premiumLocked ? "true" : "false") + '"' + (open || premiumLocked ? "" : " disabled") + ">" +
          '<span class="example-emoji">' + lv.emoji + "</span><strong>Level " + lv.id + " - " + lv.name + "</strong>" +
          '<span class="soft-label">' + tag + "</span></button>";
      });
      $("math-level-label").textContent = this.mode === "learn" ? "Learn" : this.mode === "challenge" ? "Challenge" : "Practice";
      this.coach("Pick a math world!");
      $("math-stage").innerHTML =
        '<p class="phrase">Which level?</p>' +
        '<div class="animal-mode-row">' + cards.join("") + "</div>" +
        '<button class="speak-btn" type="button" data-act="back">Back</button>';
      $("math-stage").onclick = (e) => {
        if (e.target.closest("[data-act=back]")) { this.showHub(); return; }
        const btn = e.target.closest("[data-level]");
        if (!btn) return;
        if (btn.dataset.premium === "true") { showLocked(); return; }
        if (btn.disabled) return;
        this.level = Number(btn.dataset.level);
        if (this.mode === "learn") this.startLearn();
        else this.startPlay();
      };
    },
    startLearn() {
      this.page = 0;
      this.showLearn();
    },
    showLearn() {
      const pages = this.engine().LEARN[this.level] || [];
      const page = pages[this.page];
      const info = this.engine().LEVELS[this.level - 1];
      $("math-level-label").textContent = "Learn - " + info.name;
      this.coach("I can teach you this!");
      if (!page) { this.showLevels(); return; }
      $("math-stage").innerHTML =
        '<p class="animal-hero" aria-hidden="true">' + info.emoji + "</p>" +
        '<h3 class="animal-name">' + page.title + "</h3>" +
        '<p class="phrase">' + page.body + "</p>" +
        (page.visual ? '<p class="pic-math">' + page.visual + "</p>" : "") +
        '<p class="math-example">' + page.example + "</p>" +
        '<div class="choice-row">' +
        '<button class="choice-btn" type="button" data-act="back">Levels</button>' +
        (this.page > 0 ? '<button class="choice-btn" type="button" data-act="prev">Back</button>' : "") +
        '<button class="choice-btn choice-btn--go" type="button" data-act="next">' + (this.page >= pages.length - 1 ? "Practice this" : "NEXT ->") + "</button>" +
        "</div>";
      $("math-stage").onclick = (e) => {
        if (e.target.closest("[data-act=back]")) this.showLevels();
        if (e.target.closest("[data-act=prev]")) { this.page -= 1; this.showLearn(); }
        if (e.target.closest("[data-act=next]")) {
          if (this.page >= pages.length - 1) {
            this.mode = "practice";
            this.startPlay();
          } else {
            this.page += 1;
            this.showLearn();
          }
        }
      };
    },
    startPlay() {
      this.round = 0;
      this.recent = [];
      this.time = 45;
      this.paused = false;
      this.runId += 1;
      const info = this.engine().LEVELS[this.level - 1];
      $("math-level-label").textContent = (this.mode === "challenge" ? "Challenge - " : "Practice - ") + info.name;
      if (this.mode === "challenge") this.tick(this.runId);
      this.nextQuestion();
    },
    tick(id) {
      every(() => {
        if (this.paused || id !== this.runId || this.mode !== "challenge") return;
        this.time -= 1;
        const timer = $("math-timer");
        if (timer) timer.textContent = String(this.time);
        if (this.time <= 0) {
          showComplete("You did it!", "Great math adventure!", () => openGame("math"));
        }
      }, 1000);
    },
    nextQuestion() {
      const q = this.engine().generateQuestion({
        level: this.level,
        difficulty: this.difficulty(),
        recent: this.recent
      });
      this.question = q;
      this.recent.push(q.expression);
      if (this.recent.length > 12) this.recent.shift();
      this.coach("Help me solve this!");
      const info = this.engine().LEVELS[this.level - 1];
      const timer = this.mode === "challenge" ? '<p class="soft-label">Time <span id="math-timer">' + this.time + "</span>s</p>" : "";
      const vis = q.visual ? '<p class="pic-math">' + q.visual + "</p>" : "";
      const hint = q.hint ? '<p class="soft-label">' + q.hint + "</p>" : "";
      const opts = q.choices.map(function (n) {
        return '<button class="choice-btn" type="button" data-n="' + n + '">' + n + "</button>";
      }).join("");
      $("math-stage").innerHTML =
        timer +
        '<p class="soft-label">' + info.emoji + " " + info.name + (this.mode === "challenge" ? "" : " - " + (this.round + 1) + " / " + this.goal) + "</p>" +
        vis +
        '<p class="phrase">' + q.prompt + "</p>" +
        hint +
        '<button class="speak-btn" type="button" data-act="hear">Hear it</button>' +
        '<div class="choice-row">' + opts + "</div>";
      $("math-stage").onclick = (e) => {
        if (e.target.closest("[data-act=hear]")) {
          Sound.unlock();
          Sound.speak(q.speak + " equals ?");
          return;
        }
        const btn = e.target.closest("[data-n]");
        if (!btn) return;
        this.answer(Number(btn.dataset.n));
      };
    },
    answer(n) {
      const q = this.question;
      if (!q) return;
      const computed = this.engine().evaluate(q.source);
      const correct = this.engine().isWhole(computed) && Math.round(computed) === q.answer && n === q.answer;
      if (!correct) {
        state.mathStreak = 0;
        save();
        live("Almost! Try again!");
        setMascot("idle");
        this.coach("Almost! Try again!");
        return;
      }
      state.mathStreak = (state.mathStreak || 0) + 1;
      var unlockedNow = "";
      if (this.level === this.unlocked() && this.unlocked() < 7) {
        state.mathUnlockProgress = (state.mathUnlockProgress || 0) + 1;
        if (state.mathUnlockProgress >= 6) {
          const next = this.unlocked() + 1;
          if (next > mathPremiumMax()) {
            state.mathUnlockProgress = 6;
          } else {
            state.mathUnlocked = next;
            state.mathUnlockProgress = 0;
            unlockedNow = "New math world unlocked!";
            Sound.play("level");
          }
        }
      }
      save();
      live("Amazing!");
      setMascot("correct");
      Sound.play("correct");
      confetti();
      markCorrect("math");
      this.coach("Amazing!");
      later(() => Sound.speak(q.speak + " equals " + q.answer + "!"), 280);
      this.round += 1;
      $("math-stage").innerHTML =
        '<p class="animal-hero" aria-hidden="true">🎉</p>' +
        '<p class="phrase">Amazing!</p>' +
        '<p class="phrase">' + q.expression + " = " + q.answer + "</p>" +
        '<p class="soft-label">+10 Stars</p>' +
        (unlockedNow ? '<p class="soft-label">' + unlockedNow + "</p>" : "") +
        '<button class="choice-btn choice-btn--go" type="button" data-act="next">NEXT -></button>';
      if (this.mode === "challenge") {
        later(() => { if (!this.paused) this.nextQuestion(); }, 900);
        return;
      }
      $("math-stage").onclick = () => {
        if (this.round >= this.goal) {
          showComplete("You did it!", "You are a math hero!", () => openGame("math"));
        } else this.nextQuestion();
      };
    }
  };

  const Memory = {
    flipped: [],
    locked: false,
    matches: 0,
    pairs: 4,
    start() {
      this.flipped = [];
      this.locked = false;
      this.matches = 0;
      this.kind = "picture";
      if (isPremiumUser()) this.showMenu();
      else this.deal("picture");
    },
    showMenu() {
      $("memory-status").textContent = "Choose a memory game";
      $("memory-grid").innerHTML =
        '<button class="choice-btn animal-mode-btn" type="button" data-mem="picture"><span class="example-emoji">🍎</span><strong>Pictures</strong></button>' +
        '<button class="choice-btn animal-mode-btn" type="button" data-mem="letter"><span class="example-emoji">Aa</span><strong>Letters</strong></button>' +
        '<button class="choice-btn animal-mode-btn" type="button" data-mem="animal"><span class="example-emoji">🐶</span><strong>Animals</strong></button>' +
        '<button class="choice-btn animal-mode-btn" type="button" data-mem="number"><span class="example-emoji">5</span><strong>Numbers</strong></button>';
      $("memory-grid").style.gridTemplateColumns = "1fr 1fr";
      $("memory-grid").onclick = (e) => {
        const btn = e.target.closest("[data-mem]");
        if (!btn) return;
        this.deal(btn.dataset.mem);
      };
    },
    deal(kind) {
      this.kind = kind;
      this.flipped = [];
      this.locked = false;
      this.matches = 0;
      $("memory-grid").style.gridTemplateColumns = "repeat(4, 1fr)";
      let items = [];
      if (kind === "letter") {
        this.pairs = 6;
        ["A", "B", "C", "D", "E", "F"].forEach(function (L) {
          items.push({ face: L, key: L });
          items.push({ face: L.toLowerCase(), key: L });
        });
      } else if (kind === "animal") {
        this.pairs = 6;
        [["🐶", "DOG"], ["🐱", "CAT"], ["🦁", "LION"], ["🐸", "FROG"], ["🦆", "DUCK"], ["🐦", "BIRD"]].forEach(function (p) {
          items.push({ face: p[0], key: p[1] });
          items.push({ face: p[1], key: p[1] });
        });
      } else if (kind === "number") {
        this.pairs = 6;
        [["1", "ONE"], ["2", "TWO"], ["3", "THREE"], ["4", "FOUR"], ["5", "FIVE"], ["6", "SIX"]].forEach(function (p) {
          items.push({ face: p[0], key: p[0] });
          items.push({ face: p[1], key: p[0] });
        });
      } else {
        this.pairs = memoryPairCount();
        MEMORY_FACES.slice(0, this.pairs).forEach(function (face) {
          items.push({ face: face, key: face });
          items.push({ face: face, key: face });
        });
      }
      this.cards = shuffle(items).map(function (item, i) {
        return { id: i, face: item.face, key: item.key, match: false, up: false };
      });
      this.draw();
    },
    pause() { this.locked = true; },
    resume() { this.locked = false; },
    stop() { $("memory-grid").innerHTML = ""; $("memory-grid").style.gridTemplateColumns = ""; },
    draw() {
      $("memory-status").textContent = "Find the pairs!  " + this.matches + "/" + this.pairs;
      $("memory-grid").innerHTML = this.cards.map(function (c, i) {
        var up = c.up || c.match;
        var cls = "mem-card" + (up ? " is-up" : "") + (c.match ? " is-match" : "");
        var label = up ? c.face : "hidden card";
        var face = up ? c.face : "?";
        return '<button class="' + cls + '" type="button" data-i="' + i + '" aria-label="' + label + '">' + face + "</button>";
      }).join("");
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
        if (this.cards[a].key === this.cards[b].key) {
          this.cards[a].match = this.cards[b].match = true;
          this.matches += 1;
          this.flipped = [];
          praise(true);
          markCorrect("memory");
          if (this.matches === this.pairs) later(() => showComplete("You did it!", "Wonderful memory!", () => openGame("memory")), 700);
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

  function animalSoundBar() {
    return '<div class="sound-controls">' +
      '<button class="speak-btn" type="button" data-act="play" aria-label="Play animal sound">Play animal sound</button>' +
      '<button class="speak-btn speak-btn--stop" type="button" data-act="stop" aria-label="Stop animal sound">Stop sound</button>' +
      "</div>" +
      '<p class="sound-status" id="animal-sound-status" hidden></p>';
  }

  function showAnimalSoundStatus() {
    const status = $("animal-sound-status");
    if (!status) return;
    if (!state.soundOn) {
      status.hidden = false;
      status.textContent = "Sound is off. Turn Sound ON at the top.";
      return;
    }
    if (AnimalSounds.lastError) {
      status.hidden = false;
      status.textContent = "That sound is not ready yet. Try again in a moment.";
      return;
    }
    status.hidden = true;
  }

  function playRealAnimal(id) {
    Sound.unlock();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    const started = AnimalSounds.play(id);
    later(showAnimalSoundStatus, 120);
    if (!started) showAnimalSoundStatus();
  }

  const Animals = {
    round: 0,
    learnIndex: 0,
    queue: [],
    current: null,
    start() {
      this.round = 0;
      this.learnIndex = 0;
      this.queue = [];
      this.current = null;
      AnimalSounds.load();
      this.showMenu();
    },
    pause() { AnimalSounds.stop(); },
    resume() {},
    stop() {
      AnimalSounds.stop();
      $("animals-stage").innerHTML = "";
    },
    showMenu() {
      AnimalSounds.stop();
      $("animals-stage").innerHTML =
        '<p class="phrase">Choose a way to play</p>' +
        '<div class="animal-mode-row">' +
        '<button class="choice-btn animal-mode-btn" type="button" data-act="learn"><span class="example-emoji">🐶</span><strong>Learn Animals</strong><span class="soft-label">See the animal, then hear its real sound</span></button>' +
        '<button class="choice-btn animal-mode-btn" type="button" data-act="guess"><span class="example-emoji">🔊</span><strong>Guess the Animal</strong><span class="soft-label">Listen, then pick who made the sound</span></button>' +
        "</div>";
      $("animals-stage").onclick = (e) => {
        if (e.target.closest("[data-act=learn]")) this.startLearn();
        if (e.target.closest("[data-act=guess]")) this.startGuess();
      };
    },
    startLearn() {
      this.learnIndex = 0;
      this.showLearn();
    },
    showLearn() {
      AnimalSounds.stop();
      const list = availableAnimals();
      const animal = list[this.learnIndex];
      this.current = animal;
      $("animals-stage").innerHTML =
        '<p class="soft-label">Learn Animals ' + (this.learnIndex + 1) + " / " + list.length + "</p>" +
        '<p class="animal-hero" aria-hidden="true">' + animal.emoji + "</p>" +
        '<h3 class="animal-name">' + animal.name.toUpperCase() + "</h3>" +
        '<p class="phrase">' + animal.fact + "</p>" +
        animalSoundBar() +
        '<button class="speak-btn" type="button" data-act="name" aria-label="Hear the animal name">Hear the name</button>' +
        '<div class="choice-row">' +
        '<button class="choice-btn" type="button" data-act="menu">Games</button>' +
        '<button class="choice-btn choice-btn--go" type="button" data-act="next">NEXT -></button>' +
        "</div>";
      $("animals-stage").onclick = (e) => {
        if (e.target.closest("[data-act=play]")) { playRealAnimal(animal.id); return; }
        if (e.target.closest("[data-act=stop]")) { AnimalSounds.stop(); return; }
        if (e.target.closest("[data-act=name]")) {
          AnimalSounds.stop();
          Sound.speakAnimal(animal.name);
        }
        if (e.target.closest("[data-act=menu]")) this.showMenu();
        if (e.target.closest("[data-act=next]")) {
          this.learnIndex += 1;
          const list = availableAnimals();
          if (this.learnIndex >= list.length) {
            showComplete("You did it!", "You met so many animals!", () => openGame("animals"));
          } else this.showLearn();
        }
      };
    },
    startGuess() {
      this.round = 0;
      const recorded = ["dog", "cat", "cow", "lion", "elephant", "horse", "monkey", "duck", "chicken", "sheep", "goat", "frog", "bird", "tiger", "wolf"];
      const pool = availableAnimals().filter(function (a) { return recorded.indexOf(a.id) !== -1; });
      this.queue = shuffle(pool.length ? pool : availableAnimals()).slice(0, isPremiumUser() ? 10 : 6);
      this.showGuess();
    },
    showGuess() {
      AnimalSounds.stop();
      const animal = this.queue[this.round];
      this.current = animal;
      const pool = availableAnimals();
      const others = shuffle(pool.filter(function (a) { return a.id !== animal.id; })).slice(0, Math.min(3, pool.length - 1));
      const opts = shuffle([animal].concat(others));
      const cards = opts.map(function (a) {
        return '<button class="choice-btn animal-choice" type="button" data-id="' + a.id + '" aria-label="' + a.name + '">' +
          '<span class="animal-choice-emoji">' + a.emoji + "</span>" +
          "<span>" + a.name + "</span></button>";
      }).join("");
      $("animals-stage").innerHTML =
        '<p class="soft-label">Guess ' + (this.round + 1) + " / " + this.queue.length + "</p>" +
        '<p class="phrase">Who makes this sound?</p>' +
        animalSoundBar() +
        '<div class="animal-choice-grid">' + cards + "</div>";
      $("animals-stage").onclick = (e) => {
        if (e.target.closest("[data-act=play]")) { playRealAnimal(animal.id); return; }
        if (e.target.closest("[data-act=stop]")) { AnimalSounds.stop(); return; }
        const btn = e.target.closest("[data-id]");
        if (!btn) return;
        if (btn.dataset.id === animal.id) {
          AnimalSounds.stop();
          live("Great Job!");
          setMascot("correct");
          Sound.play("correct");
          confetti();
          markCorrect("animals");
          later(function () { Sound.speakAnimal(animal.name); }, 350);
          $("animals-stage").innerHTML =
            '<p class="animal-hero" aria-hidden="true">' + animal.emoji + "</p>" +
            '<p class="phrase">Great Job!</p>' +
            '<p class="phrase">That is a ' + animal.name.toLowerCase() + "!</p>" +
            '<p class="soft-label">+10 Stars</p>' +
            '<button class="choice-btn choice-btn--go" type="button" data-act="next">NEXT -></button>';
          $("animals-stage").onclick = () => {
            this.round += 1;
            if (this.round >= this.queue.length) {
              showComplete("You did it!", "You know so many animals!", () => openGame("animals"));
            } else this.showGuess();
          };
        } else {
          live("Almost! Listen again!");
          setMascot("idle");
        }
      };
    }
  };

  function renderHome() {
    $("star-count").textContent = String(state.stars);
    $("daily-btn").hidden = state.dailyDate === today();
    applyPremiumThemeGuard();
    document.body.dataset.theme = state.theme;
    $("btn-sound").setAttribute("aria-pressed", String(state.soundOn));
    $("btn-sound").setAttribute("aria-label", state.soundOn ? "Sound on" : "Sound off");
    $("btn-sound").querySelector(".sound-icon").textContent = state.soundOn ? "🔊" : "🔇";
    $("btn-sound").querySelector(".sound-label").textContent = state.soundOn ? "Sound ON" : "Sound OFF";
    document.querySelectorAll("#screen-home .game-card[data-go]").forEach(function (btn) {
      let pill = btn.querySelector(".access-pill");
      if (!pill) {
        pill = document.createElement("span");
        pill.className = "access-pill";
        btn.appendChild(pill);
      }
      if (!canPlayGame(btn.dataset.go)) {
        pill.textContent = "Premium";
        pill.classList.add("is-lock");
      } else {
        pill.textContent = "Available";
        pill.classList.remove("is-lock");
      }
    });
  }

  function renderRewards() {
    $("rewards-stars").textContent = "⭐ " + state.stars + " Stars";
    $("badge-grid").innerHTML = BADGES.map((b) => {
      const on = !!state.badges[b.id];
      const premiumLock = b.premium && !isPremiumUser();
      const note = premiumLock ? "Premium" : (on ? "You earned it!" : "Keep playing!");
      return '<article class="reward-card' + (on && !premiumLock ? "" : " is-locked") + '"><div>' + b.emoji + "</div><div>" + b.name + '</div><div class="soft-label">' + note + "</div></article>";
    }).join("");
    $("prize-grid").innerHTML = PRIZES.map((p) => {
      const on = !!state.prizes[p.id];
      const premiumLock = p.premium && !isPremiumUser();
      const locked = premiumLock || (!on && state.stars < p.cost);
      const note = premiumLock ? "Premium" : (on ? "Yours!" : "Stars " + p.cost);
      return '<button class="reward-card' + (on ? " is-on" : locked ? " is-locked" : "") + '" type="button" data-prize="' + p.id + '" data-premium="' + (premiumLock ? "true" : "false") + '"><div>' + p.emoji + "</div><div>" + p.name + '</div><div class="soft-label">' + note + "</div></button>";
    }).join("");
    $("prize-grid").onclick = (e) => {
      const btn = e.target.closest("[data-prize]");
      if (!btn) return;
      if (btn.dataset.premium === "true") { showLocked(); return; }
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
      ["Math", "math", 20],
      ["Colors", "colors", 10],
      ["Memory", "memory", 6],
      ["Animals", "animals", 10]
    ];
    $("progress-bars").innerHTML = skills.map(function (skill) {
      var name = skill[0];
      var key = skill[1];
      var max = skill[2];
      var pct = clamp(Math.round(((state.progress[key] || 0) / max) * 100), 0, 100);
      return '<div class="progress-row"><strong>' + name + "</strong> " + pct + '%<div class="bar"><span style="width:' + pct + '%"></span></div></div>';
    }).join("");
    $("progress-stats").innerHTML =
      "<li><span>Total Stars</span><span>" + state.stars + "</span></li>" +
      "<li><span>Games Played</span><span>" + state.gamesPlayed + "</span></li>" +
      "<li><span>Correct Answers</span><span>" + state.correct + "</span></li>" +
      "<li><span>Current Level</span><span>" + (1 + Math.floor(state.stars / 50)) + "</span></li>";
  }

  function renderThemes() {
    $("theme-grid").innerHTML = THEMES.map((t) => {
      const premiumLock = t.id !== "rainbow" && !isPremiumUser();
      const unlocked = !premiumLock && (t.id === "rainbow" || isPremiumUser());
      const on = state.theme === t.id;
      const status = premiumLock ? "Premium World" : (on ? "Using now" : "Tap to use");
      return '<button class="reward-card' + (on ? " is-on" : unlocked ? "" : " is-locked") + '" type="button" data-theme="' + t.id + '" data-premium="' + (premiumLock ? "true" : "false") + '"><div>' + t.emoji + "</div><div>" + t.name + '</div><div class="soft-label">' + status + "</div></button>";
    }).join("");
    $("theme-grid").onclick = (e) => {
      const btn = e.target.closest("[data-theme]");
      if (!btn) return;
      if (btn.dataset.premium === "true") { showLocked("world"); return; }
      const theme = THEMES.find((t) => t.id === btn.dataset.theme);
      state.theme = theme.id;
      if (state.unlockedThemes.indexOf(theme.id) === -1) state.unlockedThemes.push(theme.id);
      save();
      document.body.dataset.theme = state.theme;
      renderThemes();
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
    goHome({ skipAds: true });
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
    $("btn-play").addEventListener("click", () => {
      Sound.unlock();
      Sound.play("click");
      showScreen("home");
      renderHome();
    });
    document.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => {
        Sound.play("click");
        const go = btn.dataset.go;
        if (btn.dataset.soon === "true") {
          $("coming-soon-modal").hidden = false;
          $("coming-soon-ok").focus();
          return;
        }
        if (["balloon", "abc", "words", "numbers", "math", "memory", "animals"].includes(go)) openGame(go);
        else openHub(go);
      });
    });
    $("coming-soon-ok").addEventListener("click", () => {
      $("coming-soon-modal").hidden = true;
    });
    $("btn-home").addEventListener("click", () => { Sound.play("click"); if (currentGame) openExit(); else goHome(); });
    $("btn-back").addEventListener("click", () => {
      Sound.play("click");
      const screen = document.body.dataset.screen;
      if (screen === "premium") {
        renderParent();
        showScreen("parent");
        return;
      }
      goHome();
    });
    $("btn-parent").addEventListener("click", () => { Sound.play("click"); openParentGate(); });
    $("home-parent-link").addEventListener("click", () => { Sound.play("click"); openParentGate(); });
    $("gate-submit").addEventListener("click", submitGate);
    $("gate-cancel").addEventListener("click", goHome);
    $("gate-answer").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        submitGate();
      }
    });
    $("btn-learn-premium").addEventListener("click", () => {
      Sound.play("click");
      renderPremiumScreen();
      showScreen("premium");
      loadPlayProduct();
      if (analyticsApi() && typeof analyticsApi().premiumScreenOpened === "function") analyticsApi().premiumScreenOpened();
    });
    $("btn-restore").addEventListener("click", () => { Sound.play("click"); restorePurchases(); });
    $("btn-premium-restore").addEventListener("click", () => { Sound.play("click"); restorePurchases(); });
    $("btn-play-purchase").addEventListener("click", () => { Sound.play("click"); startPremiumPurchase(); });
    $("locked-back").addEventListener("click", goHome);
    $("unlocked-play").addEventListener("click", goHome);
    $("parent-themes").addEventListener("click", () => { Sound.play("click"); openHub("themes"); });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) checkPremiumStatus();
    });
    window.addEventListener("online", () => {
      applyLiteMode();
      checkPremiumStatus();
      syncAds();
      const screen = document.body.dataset.screen;
      if (screen === "premium" || screen === "parent") loadPlayProduct();
    });
    window.addEventListener("offline", () => {
      renderParent();
      renderPremiumScreen();
      if (adsApi() && typeof adsApi().hideAds === "function") adsApi().hideAds();
    });
    try {
      const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (connection && connection.addEventListener) {
        connection.addEventListener("change", applyLiteMode);
      }
    } catch (err) {}
    $("btn-exit").addEventListener("click", () => { Sound.play("click"); openExit(); });
    $("keep-playing").addEventListener("click", keepPlaying);
    $("exit-game").addEventListener("click", exitGame);
    $("complete-home").addEventListener("click", () => goHome());
    $("complete-again").addEventListener("click", () => {
      if (adsApi() && typeof adsApi().cancelPendingInterstitial === "function") {
        adsApi().cancelPendingInterstitial();
      }
      if (completeReplay) completeReplay();
    });
    const bonusWatch = $("bonus-watch");
    const bonusNo = $("bonus-no");
    if (bonusWatch) {
      bonusWatch.addEventListener("click", async () => {
        if (!adsApi() || typeof adsApi().showRewardedAd !== "function") return;
        const result = await adsApi().showRewardedAd();
        if (result && result.shown && result.rewarded !== false) {
          addStars(2);
          live("Bonus stars for you!");
        }
        if (adsApi().updateBonusUi) adsApi().updateBonusUi();
      });
    }
    if (bonusNo) {
      bonusNo.addEventListener("click", () => {
        const row = $("bonus-reward-row");
        if (row) row.hidden = true;
      });
    }
    $("daily-btn").addEventListener("click", () => { $("daily-modal").hidden = false; });
    $("daily-collect").addEventListener("click", collectDaily);
    $("btn-sound").addEventListener("click", () => {
      state.soundOn = !state.soundOn;
      AnimalSounds.setMuted(!state.soundOn);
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

  function applyLiteMode() {
    try {
      const c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      const lite = !!(c && (c.saveData || c.effectiveType === "slow-2g" || c.effectiveType === "2g"));
      document.body.dataset.lite = lite ? "1" : "0";
    } catch (err) {}
  }

  function init() {
    refreshBadges();
    bindOnce();
    applyLiteMode();
    if (billingApi() && typeof billingApi().peekCachedStatus === "function" && billingApi().peekCachedStatus().owned) {
      premiumStatus = "premium";
      applyPremiumThemeGuard();
    } else {
      premiumStatus = "free";
    }
    renderHome();
    showScreen("splash");
    checkPremiumStatus();
    if (adsApi() && typeof adsApi().initializeAds === "function") adsApi().initializeAds();
  }

  init();
})();
