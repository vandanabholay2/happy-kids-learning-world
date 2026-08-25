/**
 * Privacy-conscious, on-device event notes for a children's app.
 * No network. No advertising profiles. No child names, ages, or answers.
 */
(function (root) {
  "use strict";

  var allowed = {
    game_started: true,
    game_completed: true,
    level_completed: true,
    premium_screen_opened: true,
    premium_purchase_completed: true
  };

  function enabled() {
    try {
      return !!(root.HappyKidsAdConfig && root.HappyKidsAdConfig.DEV_ADS_LOGS);
    } catch (err) {
      return false;
    }
  }

  function track(event) {
    if (!allowed[event]) return;
    if (!enabled()) return;
    try {
      console.log("[kids-analytics]", event);
    } catch (err) {}
  }

  root.HappyKidsAnalytics = {
    track: track,
    gameStarted: function () { track("game_started"); },
    gameCompleted: function () { track("game_completed"); },
    levelCompleted: function () { track("level_completed"); },
    premiumScreenOpened: function () { track("premium_screen_opened"); },
    premiumPurchaseCompleted: function () { track("premium_purchase_completed"); }
  };
})(window);
