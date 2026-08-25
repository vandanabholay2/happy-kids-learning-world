# Ads and Families compliance checklist

This is a **manual** checklist. The code is prepared for child-directed AdMob test ads. It does **not** make the Play listing, AdMob app, privacy policy hosting, or legal review complete.

Do not claim the app is compliant until you finish the Console and AdMob work below.

## What the app does today

- Framework: Capacitor 8 Android wrapper around `happy-kids-learning-world/`
- Ads SDK: official Google Mobile Ads SDK (`com.google.android.gms:play-services-ads:25.4.0`)
- Central manager: `HappyKidsAds` in `ads.js` plus native `ChildDirectedAdsPlugin`
- Premium: Google Play Billing product `happy_kids_premium` still controls entitlement
- Premium users: all ads hidden
- Gameplay: no banners, no interstitials, no rewarded ads
- Home: small banner only, clearly labeled, away from game buttons
- Interstitial: at most one per session, only after a completed game when the child goes Home, never on Stop/Exit
- Rewarded ads: **disabled** (`REWARDED_ADS_ENABLED: false`) because this is a preschool / Families-oriented app
- Test ads: `TEST_AD_MODE: true` uses Google sample ad units
- Advertising ID permission is removed; child-directed treatment is requested; max ad rating G; non-personalized (`npa=1`)
- No Facebook / Instagram / YouTube / Snapchat SDKs in the game

## You must complete in AdMob

1. Create an AdMob account and add Android app `com.vdstudio.happykidslearningworld`.
2. Copy the real AdMob App ID into `android/app/src/main/res/values/ads.xml` (`admob_app_id`).
3. Create ad units (banner and, only if you still want them, interstitial).
4. Put those IDs in `happy-kids-learning-world/ads-config.js` under `PRODUCTION`.
5. In AdMob, configure the app as child-directed / Families-appropriate. Use only ads SDK partners that are self-certified for Families.
6. Keep blocking of adult, gambling, alcohol, dating, and similar categories enabled.
7. Do not turn on personalized advertising for this child audience.

## You must complete in Play Console

- [ ] Designed for Families / Families policies enrollment
- [ ] Target age group declaration (this app is built for young children; treat the **entire app** as child-directed)
- [ ] IARC content rating questionnaire
- [ ] Data safety form **updated for ads** (the previous “no data collected / no ads” answers are no longer accurate once AdMob ships)
- [ ] Advertising ID declaration: this build removes the AD_ID permission and requests child-directed treatment so AAID is not used for ads. Confirm the current Play form against the live APK.
- [ ] Ads declaration / Families ads questions
- [ ] Privacy policy URL that mentions advertising (host `privacy-policy.html` on GitHub Pages)
- [ ] Store listing must **not** say “no ads” if the free version shows ads
- [ ] In-app product `happy_kids_premium` created and activated
- [ ] App access / IAP notes for reviewers
- [ ] Permissions review (INTERNET, NETWORK_STATE, BILLING only)

## Before you set TEST_AD_MODE to false

1. Real AdMob App ID is in `ads.xml`.
2. Real banner (and interstitial, if used) IDs are in `PRODUCTION` in `ads-config.js`.
3. You have tested with Google **test** ads on a device.
4. Privacy policy is live and mentions AdMob.
5. Play Data safety / Families ads forms match the real SDK.
6. Then set `TEST_AD_MODE: false` in `ads-config.js`.
7. Sync Android (`npx cap sync android`) and upload a new App Bundle.

Never use production ad units while developing. Using live ads during development can suspend the AdMob account.

## GDPR / consent

Child-directed, non-personalized requests are configured in code. That is **not** a complete legal consent solution for every country.

If you distribute in the EEA/UK/Switzerland, review Google UMP / consent requirements with a qualified person. Do not collect extra parent emails or child names to “solve” consent.

## Rewarded ads

Left off on purpose. If a later policy review says opt-in rewarded ads are allowed, set `REWARDED_ADS_ENABLED: true` in `ads-config.js` only. Never make watching an ad required to keep learning.

## Analytics

`analytics.js` only writes optional local console logs when `DEV_ADS_LOGS` is true. It does not send events to a server and is not used for ad personalization. Do not add Firebase Analytics or advertising attribution SDKs without a new privacy and Families review.
