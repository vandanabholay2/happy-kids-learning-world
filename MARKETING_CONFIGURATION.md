# Marketing configuration

Happy Kids Learning World is promoted **outside** the game. Do not add Facebook, Instagram, YouTube, Snapchat, or Google Ads SDKs to the Android app for user acquisition. Those platforms are used from their own ads managers.

This file is a campaign brief. Nothing here is uploaded automatically.

## App identity

- **App name:** Happy Kids Learning World
- **Developer brand:** VD Studio
- **Package:** `com.vdstudio.happykidslearningworld`
- **Tagline:** Learn • Play • Explore
- **Short description (Play, 80 characters max):** Learn colors, ABCs, words, numbers, and math with cute games by VD Studio.

## Target parent audience

Parents and caregivers of preschool children (about ages 3–6) who want calm, colorful learning games without chat, login, or pressure.

Speak to parents in ads. Children play the game; parents install it and decide about Premium.

## Key educational features

- Balloon Pop (colors)
- ABC Learning
- Numbers 1–100 (full range with Premium)
- Word Maker (full set with Premium)
- Math
- Animal sounds
- Memory games
- Colors
- Rewards (stars and badges)

## Premium benefits to highlight

Happy Kids Premium:

- More games
- More learning
- More worlds
- No ads

Also: full Word Maker, Numbers 1–100, advanced math, Premium Animal World, real animal sounds, advanced memory, Premium colors/worlds/rewards, and detailed Parent Progress.

Premium is sold only through Google Play, behind the Parent Area.

## Suggested ad creative

Keep creatives cute, pastel, and parent-facing.

- Show the bear mascot, balloons, clouds, and large child-friendly buttons.
- Show learning, not pressure. Do not use “you lost” or shame language.
- Clearly mark the product as an educational game for young children.
- Do not imply the app contains YouTube, social chat, or influencer content.
- If the free Android build shows ads, do not advertise “ad-free” unless the campaign is specifically for Premium.

Suggested lines:

- “Learn • Play • Explore”
- “Colors, ABCs, numbers, and math in one colorful world.”
- “Parents unlock more learning. Kids just play.”

## Store and website placeholders

Replace these after the listing is live:

- Google Play URL: `https://play.google.com/store/apps/details?id=com.vdstudio.happykidslearningworld`
- Privacy policy: `https://vandanabholay2.github.io/happy-kids-learning-world/privacy-policy.html`
- Support email: `vandanabholay2@gmail.com`
- Website / GitHub: `https://github.com/vandanabholay2/happy-kids-learning-world`

Apple App Store URL: not applicable yet (no iOS project).

## Campaign tracking

Do **not** put advertising click trackers or MMPs inside the child game.

If a store campaign needs measurement:

- Use Google Play campaign URLs (`referrer`) from Google Ads / Play Console.
- Keep measurement at the store install level, not as a child-behavior profile inside the app.
- Do not send learning answers, names, or device advertising IDs for remarketing.

Internal high-level events (on-device only, no network) may include:

- `game_started`
- `game_completed`
- `level_completed`
- `premium_screen_opened`
- `premium_purchase_completed`

## Platform creative sizes

Place finished files in `marketing/creatives/` when you make them. Do not upload from this project automatically.

| Platform | Placement | Size / notes | Placeholder file |
| --- | --- | --- | --- |
| YouTube | In-stream / in-feed video | 1920×1080, 16:9, with captions | `marketing/creatives/youtube-video.txt` |
| YouTube Shorts | Vertical video | 1080×1920, 9:16, first 3 seconds must make sense muted | `marketing/creatives/youtube-shorts.txt` |
| Instagram Reel | Vertical video | 1080×1920 | `marketing/creatives/instagram-reel.txt` |
| Instagram image | Feed / story | Feed 1080×1350; story 1080×1920 | `marketing/creatives/instagram-image.txt` |
| Facebook video | Feed | 1080×1080 or 1080×1920 | `marketing/creatives/facebook-video.txt` |
| Facebook image | Feed | 1080×1080 or 1200×628 | `marketing/creatives/facebook-image.txt` |
| Snapchat | Vertical video | 1080×1920 | `marketing/creatives/snapchat-vertical-video.txt` |
| Google Play | Feature graphic | 1024×500 (already in `play-store/feature-graphic.png`) | `play-store/feature-graphic.png` |
| Google Play | Icon | 512×512 (`play-store/icon-512.png`) | `play-store/icon-512.png` |
| Google Ads | App install | Use Play listing assets; follow Google Ads app campaign specs | `marketing/creatives/google-app-campaign.txt` |

## What not to do

- Do not embed social posting APIs in the game.
- Do not show social follow buttons on child screens.
- Do not use adult, scary, or clickbait creative.
- Do not collect emails inside the game for a marketing list.
