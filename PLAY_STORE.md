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

Made for young children. No ads, no chat, no login, and no in-app purchases. Progress stays on the device.

A parent buys the app. Children just play and learn.

**Category:** Education
**Tags:** kids, learning, preschool, alphabet, math, colors

**Contact / developer name:** VD Studio

## Price

1. In Play Console open the app.
2. Monetize > App pricing (or Pricing & distribution).
3. Choose Paid.
4. Set a price, for example $1.99 or $2.99.
5. Google takes a commission from each sale.

Do not add a second payment system. Play paid apps must use Google Play Billing for the download.

## Designed for Families (kids)

Because this is a children's app:

1. Target audience: ages 5 and under (and 6-8 if you want).
2. Enroll in the Families policy / Designed for Families.
3. Fill in the Data safety form: no data shared, no data collected off the device.
4. Content rating questionnaire (IARC): Educational, no violence.
5. Add this Privacy Policy URL after you publish the file:
   `https://vandanabholay2.github.io/happy-kids-learning-world/privacy-policy.html`
6. Enable GitHub Pages on the repo (Settings > Pages > Deploy from main, root folder) so that link works.

## Store graphics

- App icon: `play-store/icon-512.png` (512 x 512, PNG)
- High-res icon (1024): `play-store/icon-1024.png`
- Feature graphic: `play-store/feature-graphic.png` (1024 x 500)
- Phone screenshots: at least 2, up to 8. Run the app on a phone and capture the home screen, Balloon Pop, ABC, and Word Maker.

## Before you submit

- Turn off ads (already none).
- No social login (already none).
- Test on a real phone with Android Studio Run.
- Confirm Sound, Exit, and all 7 games work.
- Confirm the app works with airplane mode on.

Google reviews kids apps carefully. If they ask for changes, fix and upload a new bundle.
