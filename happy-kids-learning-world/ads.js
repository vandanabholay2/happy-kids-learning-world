/**
 * Child-safe AdManager. Games call these helpers only; they never talk to AdMob.
 * Premium users never see ads. Ad failures never block learning.
 */
(function (root) {
  "use strict";

  var initialized = false;
  var initPromise = null;
  var currentScreen = "splash";
  var pendingInterstitial = false;
  var interstitialsThisSession = 0;
  var lastInterstitialAt = 0;
  var bannerVisible = false;
  var removedForPremium = false;

  function config() {
    return root.HappyKidsAdConfig || {
      adsEnabled: false,
      TEST_AD_MODE: true,
      bannerAdsEnabled: false,
      interstitialAdsEnabled: false,
      REWARDED_ADS_ENABLED: false,
      MAX_INTERSTITIALS_PER_SESSION: 1,
      MIN_TIME_BETWEEN_ADS_MS: 180000,
      bannerScreens: ["home"],
      activeAdUnits: function () {
        return { bannerAdUnitId: "", interstitialAdUnitId: "", rewardedAdUnitId: "" };
      }
    };
  }

  function log(event, extra) {
    if (!config().DEV_ADS_LOGS) return;
    try {
      console.log("[ads]", event, extra || "");
    } catch (err) {}
  }

  function isOnline() {
    try {
      if (typeof navigator.onLine === "boolean") return navigator.onLine;
    } catch (err) {}
    return true;
  }

  function isNativeAndroid() {
    try {
      return !!(root.Capacitor && typeof root.Capacitor.isNativePlatform === "function" && root.Capacitor.isNativePlatform());
    } catch (err) {
      return false;
    }
  }

  function plugin() {
    try {
      var cap = root.Capacitor;
      if (!cap || !cap.Plugins) return null;
      return cap.Plugins.ChildDirectedAds || null;
    } catch (err) {
      return null;
    }
  }

  function isPremiumUser() {
    try {
      if (root.HappyKidsPremium && typeof root.HappyKidsPremium.isPremiumUser === "function") {
        return !!root.HappyKidsPremium.isPremiumUser();
      }
    } catch (err) {}
    return false;
  }

  function productionReady(units) {
    return !!(units && units.bannerAdUnitId && units.interstitialAdUnitId);
  }

  function isAdsAllowed() {
    var cfg = config();
    if (removedForPremium || isPremiumUser()) return false;
    if (!cfg.adsEnabled) return false;
    if (!isNativeAndroid()) return false;
    if (!plugin()) return false;
    var units = cfg.activeAdUnits();
    if (!cfg.TEST_AD_MODE && !productionReady(units)) return false;
    return true;
  }

  function isGameplayScreen(name) {
    return ["balloon", "abc", "words", "numbers", "math", "memory", "animals"].indexOf(name) !== -1;
  }

  function bannerAllowedOnScreen(name) {
    var screens = config().bannerScreens || ["home"];
    return config().bannerAdsEnabled && screens.indexOf(name) !== -1;
  }

  function nativeCall(method, args) {
    var ads = plugin();
    if (!ads || typeof ads[method] !== "function") {
      return Promise.resolve({ ok: false, reason: "unavailable" });
    }
    try {
      return Promise.resolve(ads[method](args || {})).catch(function () {
        return { ok: false, reason: "error" };
      });
    } catch (err) {
      return Promise.resolve({ ok: false, reason: "error" });
    }
  }

  function applyBannerPadding(show) {
    try {
      document.body.dataset.adsBanner = show ? "1" : "0";
      var slot = document.getElementById("home-ad-slot");
      if (slot) slot.hidden = !show;
    } catch (err) {}
  }

  function hideAds() {
    bannerVisible = false;
    applyBannerPadding(false);
    return nativeCall("hideAds").then(function (result) {
      log("hide_ads", result);
      return result || { ok: true };
    });
  }

  function removeAdsForPremiumUser() {
    removedForPremium = true;
    pendingInterstitial = false;
    return hideAds().then(function () {
      log("premium_ads_removed");
      return { ok: true, adsAllowed: false };
    });
  }

  function showBannerAd() {
    if (!isAdsAllowed() || !bannerAllowedOnScreen(currentScreen) || !isOnline()) {
      return hideAds();
    }
    var units = config().activeAdUnits();
    return nativeCall("showBannerAd", {
      adUnitId: units.bannerAdUnitId,
      testMode: !!config().TEST_AD_MODE
    }).then(function (result) {
      var shown = !!(result && result.ok !== false && result.reason !== "error" && result.shown !== false);
      bannerVisible = shown;
      applyBannerPadding(shown);
      log("banner", result);
      return result || { ok: true };
    });
  }

  function canShowInterstitial() {
    var cfg = config();
    if (!isAdsAllowed() || !cfg.interstitialAdsEnabled) return false;
    if (!pendingInterstitial) return false;
    if (isGameplayScreen(currentScreen)) return false;
    if (currentScreen !== "home") return false;
    if (!isOnline()) return false;
    if (interstitialsThisSession >= (cfg.MAX_INTERSTITIALS_PER_SESSION || 1)) return false;
    if (lastInterstitialAt && Date.now() - lastInterstitialAt < (cfg.MIN_TIME_BETWEEN_ADS_MS || 180000)) {
      return false;
    }
    return true;
  }

  function showInterstitialAd() {
    if (!canShowInterstitial()) {
      pendingInterstitial = false;
      return Promise.resolve({ shown: false, reason: "not_allowed" });
    }
    pendingInterstitial = false;
    var units = config().activeAdUnits();
    return nativeCall("showInterstitialAd", {
      adUnitId: units.interstitialAdUnitId,
      testMode: !!config().TEST_AD_MODE
    }).then(function (result) {
      if (result && result.shown) {
        interstitialsThisSession += 1;
        lastInterstitialAt = Date.now();
      }
      log("interstitial", result);
      return result || { shown: false };
    });
  }

  function showRewardedAd() {
    if (!config().REWARDED_ADS_ENABLED) {
      return Promise.resolve({ shown: false, reason: "disabled_for_child_directed_config" });
    }
    if (!isAdsAllowed() || isGameplayScreen(currentScreen) || !isOnline()) {
      return Promise.resolve({ shown: false, reason: "not_allowed" });
    }
    var units = config().activeAdUnits();
    return nativeCall("showRewardedAd", {
      adUnitId: units.rewardedAdUnitId,
      testMode: !!config().TEST_AD_MODE
    }).then(function (result) {
      log("rewarded", result);
      return result || { shown: false };
    });
  }

  function syncScreen(name) {
    currentScreen = name || currentScreen;
    if (isPremiumUser()) {
      return removeAdsForPremiumUser();
    }
    if (!isAdsAllowed() || isGameplayScreen(currentScreen) || !bannerAllowedOnScreen(currentScreen)) {
      return hideAds();
    }
    return showBannerAd();
  }

  function initializeAds() {
    if (isPremiumUser()) {
      return removeAdsForPremiumUser();
    }
    if (!isAdsAllowed()) {
      initialized = false;
      return hideAds().then(function () {
        return { initialized: false, reason: "not_allowed" };
      });
    }
    if (initPromise) return initPromise;
    var units = config().activeAdUnits();
    var cfg = config();
    initPromise = Promise.race([
      nativeCall("initializeAds", {
        testMode: !!cfg.TEST_AD_MODE,
        adsEnabled: true,
        childDirected: cfg.childDirected !== false,
        maxAdContentRating: cfg.maxAdContentRating || "G",
        nonPersonalizedAds: cfg.nonPersonalizedAds !== false,
        bannerAdUnitId: units.bannerAdUnitId,
        interstitialAdUnitId: units.interstitialAdUnitId,
        rewardedAdUnitId: units.rewardedAdUnitId,
        rewardedEnabled: !!cfg.REWARDED_ADS_ENABLED
      }),
      new Promise(function (resolve) {
        setTimeout(function () {
          resolve({ initialized: false, reason: "timeout" });
        }, 8000);
      })
    ]).then(function (result) {
      initialized = !!(result && result.initialized);
      if (!initialized) initPromise = null;
      log("initialized", result);
      return syncScreen(currentScreen).then(function () {
        return result || { initialized: initialized };
      });
    }).catch(function () {
      initPromise = null;
      initialized = false;
      log("initialize_failed");
      return { initialized: false, reason: "error" };
    });
    return initPromise;
  }

  function onScreenChanged(name) {
    currentScreen = name;
    try {
      return syncScreen(name);
    } catch (err) {
      return hideAds();
    }
  }

  function markSessionComplete() {
    if (config().interstitialAfterCompletedSession && isAdsAllowed()) {
      pendingInterstitial = true;
    }
  }

  function cancelPendingInterstitial() {
    pendingInterstitial = false;
  }

  function maybeShowInterstitialAfterHome() {
    return showInterstitialAd();
  }

  function updateBonusUi() {
    var row = document.getElementById("bonus-reward-row");
    if (!row) return;
    row.hidden = !(config().REWARDED_ADS_ENABLED && isAdsAllowed() && currentScreen === "complete");
  }

  root.HappyKidsAds = {
    initializeAds: initializeAds,
    isAdsAllowed: isAdsAllowed,
    isPremiumUser: isPremiumUser,
    showBannerAd: showBannerAd,
    showInterstitialAd: showInterstitialAd,
    showRewardedAd: showRewardedAd,
    hideAds: hideAds,
    removeAdsForPremiumUser: removeAdsForPremiumUser,
    onScreenChanged: onScreenChanged,
    markSessionComplete: markSessionComplete,
    cancelPendingInterstitial: cancelPendingInterstitial,
    maybeShowInterstitialAfterHome: maybeShowInterstitialAfterHome,
    updateBonusUi: updateBonusUi,
    syncPremium: function () {
      if (isPremiumUser()) return removeAdsForPremiumUser();
      removedForPremium = false;
      initPromise = null;
      return initializeAds();
    }
  };
})(window);
