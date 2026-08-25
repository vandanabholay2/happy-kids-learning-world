/**
 * Happy Kids Premium configuration.
 * Keep the Google Play product ID here only.
 *
 * Production Android uses Google Play Billing.
 * DEV_MOCK_BILLING is ignored on the Android app.
 * DEV_BILLING_LOGS may be true only while testing.
 */
(function (root) {
  "use strict";

  root.HappyKidsConfig = {
    PRODUCT_ID: "happy_kids_premium",
    PRODUCT_TYPE: "inapp",
    DEV_MOCK_BILLING: false,
    DEV_BILLING_LOGS: false,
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
})(window);
