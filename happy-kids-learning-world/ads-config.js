/**
 * Central advertising configuration for Happy Kids Learning World.
 * Do not copy ad unit IDs into game files.
 *
 * TEST_AD_MODE must stay true until production AdMob app/ad units
 * are created in AdMob and copied here AND into android/.../ads.xml.
 *
 * Google sample test IDs (Android):
 * https://developers.google.com/admob/android/test-ads
 */
(function (root) {
  "use strict";

  var TEST = {
    admobAppId: "ca-app-pub-3940256099942544~3347511713",
    bannerAdUnitId: "ca-app-pub-3940256099942544/9214589741",
    interstitialAdUnitId: "ca-app-pub-3940256099942544/1033173712",
    rewardedAdUnitId: "ca-app-pub-3940256099942544/5224354917"
  };

  var PRODUCTION = {
    admobAppId: "",
    bannerAdUnitId: "",
    interstitialAdUnitId: "",
    rewardedAdUnitId: ""
  };

  root.HappyKidsAdConfig = {
    adsEnabled: true,
    TEST_AD_MODE: true,
    DEV_ADS_LOGS: false,

    childDirected: true,
    maxAdContentRating: "G",
    nonPersonalizedAds: true,
    requestAdvertisingId: false,

    bannerAdsEnabled: true,
    interstitialAdsEnabled: true,
    REWARDED_ADS_ENABLED: false,

    MAX_INTERSTITIALS_PER_SESSION: 1,
    MIN_TIME_BETWEEN_ADS_MS: 180000,

    bannerScreens: ["home"],
    interstitialAfterCompletedSession: true,

    TEST: TEST,
    PRODUCTION: PRODUCTION,

    activeAdUnits: function () {
      if (this.TEST_AD_MODE) return TEST;
      return PRODUCTION;
    }
  };
})(window);
