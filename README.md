# Color Thief 🎨🕵️

A playful **art-heist** browser memory game built with plain HTML, CSS, and JavaScript — no frameworks, no external images, and no build step required.

## How to Play
1. **Memorize** the colorful inline SVG painting before the timer runs out.
2. **Watch closely** as one color slowly fades to gray (on **Hard**, a curtain hides the painting during the theft!).
3. **Guess** which color was stolen using the swatch + name choices (or number keys `1`–`6` on desktop).
4. Score faster for speed bonuses and chain correct picks for streak bonuses.
5. You have **3 lives**. Every **5 thefts**, a fresh painting arrives!

## Features
- **8 original hand-coded SVG scenes**: Sunny Beach, City at Night, Flower Garden, Fruit Market, Coral Reef, Outer Space, Sunny Farm, and Fun Carnival — each with 8 clearly distinct named colors.
- **3 difficulty modes**: Easy, Medium, and Hard (Hard drops a velvet heist curtain while stealing and shows up to 6 choices).
- **Accessible color names**: Every choice always shows both a swatch and its name.
- **Art-heist presentation**: Custom inline SVG thief mascot with animated moods, Web Audio API sound effects, mute toggle, and light/dark theme toggle.
- **Mobile-first responsive design**: Fits portrait phones (from 320px wide), landscape phones, tablets, and desktop screens without scrolling during play.
- **Local high scores**: Best score per difficulty persisted in `localStorage`.

## Run Locally
Open `index.html` directly in any modern browser — no server or build step needed.

Or serve it locally with any static server:
```bash
npx serve .
```

## Deploy to Vercel
This repository is ready to deploy as a static site (`index.html` in the root folder with relative paths):

```bash
npm i -g vercel
vercel --prod
```

Or connect the GitHub repository directly in the Vercel dashboard (Framework Preset: **Other**, Build Command: *none*, Output Directory: *.*).
