# Happy Kids Learning World

A cute, colorful educational game for young children. Learn colors, letters, words, numbers, math, memory, and animals - all in the browser.

## How to play

1. Open the `happy-kids-learning-world` folder.
2. Double-click `index.html`, **or** run a local server from that folder:

```bash
python -m http.server 8080
```

3. On the same computer, visit `http://localhost:8080`.
4. On a phone (same Wi-Fi), visit `http://YOUR-COMPUTER-IP:8080`.
   - `localhost` on a phone will not work. Use the computer's IPv4 address instead.

No install, no login, no internet required after the files are on your computer.

## What's inside

- Balloon Pop - colors
- ABC Adventure - A to Z
- Word Maker - spelling and word building
- Number Fun - 1 to 100
- Little Math - add, subtract, and more
- Memory Fun - matching pairs
- Animal Fun - animals and sounds
- Stars, badges, daily surprise, progress, learning map, and unlockable themes

Sound is optional. Tap **Sound ON / Sound OFF**. Nothing plays until a child taps the screen.

## Notes

- Progress is saved only on this device (browser storage).
- Browser play has no ads. The Android app may show child-directed ads on the home screen for the free version; Premium removes them.
- Optional Happy Kids Premium is sold only in the Android app through Google Play Billing, behind the Parent Area.
- Animal sounds use files in `assets/sounds/` when present.

## Google Play Billing

The Android wrapper uses the official Google Play Billing Library. Premium is a one-time product:

**Product ID:** `happy_kids_premium`

Change that ID only in `premium-config.js`.

Play Console steps, testing, and release builds are documented in the project file `PLAY_STORE.md`.

