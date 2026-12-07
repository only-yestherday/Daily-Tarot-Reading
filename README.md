# Daily Tarot Reading

A tarot reading project by only-yestherday.

## How to open it

Double-click **index.html**. It opens in your web browser. Nothing to install.

## What happens

1. A sunset sky with drifting clouds, a sun, and a moon. Press **Start**.
2. The sun and moon meet in a solar eclipse, and the sky turns to a starry purple night.
3. The full 78-card deck shuffles in the center (truly random, and about one card in three lands upside down), then fans out into an arch. An **×** button in the top-right corner takes you back to the sunset page.
4. Tap a card to lift it, then tap it again to choose it.
5. The rest of the deck rests in the top-left corner while two more cards are drawn at random. All three cascade from top left to bottom right.
6. The reading appears: each card's meaning (upright or reversed) and what the three say together.
7. Press **One more card to clarify** to draw a clarifying card (the button then goes away). **Start over** takes you back to the very beginning.

## Files

- `index.html`: the page
- `style.css`: colors, sky, cards, and fonts
- `sources.js`: meanings gathered from outside sources (A. E. Waite's 1910 *Pictorial Key to the Tarot* and Biddy Tarot's keywords) for all 78 cards
- `cards.js`: all 78 cards and their meanings, cross-checked and enriched with `sources.js`
- `art.js`: the storybook illustrations for every card, including a cat-filled Rider-Waite-style Magician and the gold-foil cat's-eye "The Artist" design used for every card back
- `posterimgs.js`: embedded card art, used only to build the share poster
- `app.js`: the animations, shuffling, and reading
