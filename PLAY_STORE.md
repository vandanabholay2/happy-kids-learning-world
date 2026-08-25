# Sell Happy Kids Learning World on Google Play

This game is wrapped as an Android app for VD Studio. Google Play, not the app itself, handles the paid download.

## What you must do once

1. Create a Google Play Developer account: https://play.google.com/console/signup
2. Pay Google's one-time registration fee (currently US $25).
3. Install [Android Studio](https://developer.android.com/studio) on this computer.
4. Open this project in Android Studio after the Android folder is generated.

## Build the Android app

In a terminal, from this project folder:

```bash
npm install
npx cap add android
npx cap sync android
npx cap open android
```

In Android Studio:

1. Wait for Gradle to finish.
2. Build > Generate Signed App Bundle / APK.
3. Create a new upload keystore and keep that file and passwords safe. If you lose them, you cannot update the app.
4. Choose Android App Bundle (.aab).
5. Upload the `.aab` in Play Console.

## Play Console listing (copy this)

**App name:** Happy Kids Learning World

**Short description:**
Learn colors, ABCs, words, numbers, and math with cute games by VD Studio.

**Full description:**
Happy Kids Learning World is a colorful educational game by VD Studio.

Kids can learn:
- Colors with Balloon Pop
- Letters with ABC Adventure
- Words with Word Maker
- Numbers 1 to 100
- Simple math
- Memory matching
- Animals and sounds

Made for young children. No chat and no login. Progress stays on the device.

The free version may show small, child-directed ads on the home screen and only after a game is finished. Ads are never shown during play. Optional Happy Kids Premium removes ads and unlocks more learning. Premium is sold only through Google Play, behind a Parent Area.

A parent can unlock Premium. Children just play and learn.

**Category:** Education
**Tags:** kids, learning, preschool, alphabet, math, colors

**Contact / developer name:** VD Studio

## Price and in-app product

Publish the Android app as a **free** download with one optional one-time Premium product. Do not add a second payment system. All purchases must use Google Play Billing.

The in-app product is **not** created until you add it in Play Console. Follow the Google Play Billing section below.

## Designed for Families (kids)

Because this is a children's app:

1. Target audience: ages 5 and under (and 6-8 if you want).
2. Enroll in the Families policy / Designed for Families.
3. Fill in the Data safety form. After ads are enabled, this form must mention advertising via Google AdMob. Do not leave the old “no ads / no data” answers.
4. Content rating questionnaire (IARC): Educational, no violence.
5. Add this Privacy Policy URL after you publish the file:
   `https://vandanabholay2.github.io/happy-kids-learning-world/privacy-policy.html`
6. Enable GitHub Pages on the repo (Settings > Pages > Deploy from main, root folder) so that link works.
7. Complete Families ads questions. Use only Families self-certified ad SDKs. This app uses Google Mobile Ads with child-directed, non-personalized requests.
8. Follow `ADS_COMPLIANCE.md` before a production release. The app is not automatically compliant.

## Store graphics

- App icon: `play-store/icon-512.png` (512 x 512, PNG)
- High-res icon (1024): `play-store/icon-1024.png`
- Feature graphic: `play-store/feature-graphic.png` (1024 x 500)
- Phone screenshots: at least 2, up to 8. Run the app on a phone and capture the home screen, Balloon Pop, ABC, and Word Maker.

## Before you submit

- Keep `TEST_AD_MODE: true` in `happy-kids-learning-world/ads-config.js` until real AdMob IDs are in place.
- Do not use live production ad units while testing.
- Confirm ads never appear during a question or next to answer buttons.
- Confirm Stop / Exit never shows an interstitial.
- Confirm Premium hides all ads.
- Confirm free games still work in airplane mode.
- No social login (already none).
- Test on a real phone with Android Studio Run.
- Confirm Sound, Exit, and all 7 games work.
- Confirm Premium cannot be bought from a child screen.
- Confirm Restore Purchases is only in the Parent Area / Premium screen.
- Complete the manual checklist in `ADS_COMPLIANCE.md`.

Google reviews kids apps carefully. If they ask for changes, fix and upload a new bundle.

## Google Play Billing (required for Premium)

The Android app is wired to Google Play Billing Library 9.1.0. Premium stays locked until Play reports a completed purchase for product ID `happy_kids_premium`.

This product is **not** created automatically. You must configure it in Google Play Console:

1. Create the app in Play Console (package `com.vdstudio.happykidslearningworld`).
2. Monetize with Play > In-app products > Create product.
3. Product type: one-time in-app product (managed product), not a subscription.
4. Product ID: `happy_kids_premium` (must match `happy-kids-learning-world/premium-config.js`).
5. Set the product name, for example Happy Kids Premium.
6. Set the price in Play Console. The app never hard-codes a price. It shows the localized Google Play price.
7. Activate the product.
8. License testing: Settings > License testing > add Gmail accounts that will test purchases without being charged.
9. Upload an Android App Bundle (.aab) to an internal, closed, or open testing track.
10. Install the test build from Play (not a sideloaded debug APK if purchases fail to appear).
11. Test Unlock Premium and Restore Purchases with a tester account before production release.

### How to test with a test account

1. Use a real Android phone with the Play Store.
2. Sign in with a license tester Gmail account.
3. Install the app from the testing track.
4. Open Parent Area, complete the math gate, open Happy Kids Premium.
5. Confirm the price shown is the Play Console price for your country.
6. Tap Unlock Premium and complete or cancel the Google Play sheet.
7. Confirm a pending purchase does not unlock Premium.
8. Confirm Restore Purchases finds the product after a successful buy.

### How to create a release build

1. `npm install`
2. `npx cap sync android`
3. Open Android Studio: `npx cap open android`
4. Build > Generate Signed App Bundle / APK
5. Choose Android App Bundle
6. Upload the `.aab` to Play Console

### Configuration you must provide

- Play Console product ID must stay `happy_kids_premium` unless you also change `HappyKidsConfig.PRODUCT_ID` in `happy-kids-learning-world/premium-config.js`.
- Product price, countries, and tax settings are set only in Play Console.
- License tester Gmail accounts.
- An upload keystore for signed release builds.

For development logging only, set `DEV_BILLING_LOGS: true` in `premium-config.js`. Keep it `false` for the Play Store build. Never set a fake Premium bypass.
