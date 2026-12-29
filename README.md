# Once Upon a Design

Ellie Parker's portfolio told as a pop-up storybook: a cover, five spreads, three project booklets and a letter. It runs in the browser on Three.js.

## Run it

```
pnpm install
pnpm dev        # http://localhost:5813
pnpm build      # production build into dist/
pnpm preview    # serves dist/ on 5813
pnpm lint
```

## Controls

- Scroll, drag or swipe to turn. Stop anywhere to look at a half-open fold; the book settles on the nearest spread when you let go.
- Arrow keys, Page Up, Page Down and Space turn one spread. Home returns to the cover, End opens the last chapter.
- The five colored tabs and the Story, Work, About and Let's talk links jump to a chapter.
- A white page counts the loading of the first scene (shared art, the light and the first spread), then the white comes apart into soft feathery cloud that drifts aside to show the book. Scrolling and keys wait until the clouds have opened.
- Each chapter's headline arrives word by word, then its paragraph line by line; a chapter being left fades with the page.
- Sound is off until you switch it on. A soft evening meadow (a breeze and a few crickets, made in code) then plays under the whole site, and each turn of the cover or a page adds a paper swish half a second after it starts.
- Chapter 4: select a plus sign to open Bloom, Atlas or Mellow, or View all works to go through all three in a row; the arrows or the arrow keys deal the next or previous print. Chapter 5: select the envelope or Let's create together.

## Before publishing

Replace `hello@ellieparker.example` in `src/main.js`. The letter opens a draft in the visitor's mail app or copies the address. Nothing is sent to a server.

## How the book works

Everything is a function of one number, the reading progress from 0 (closed) to 5 (last spread). Nothing is tweened independently, so scrubbing backward, stopping mid-turn and jumping chapters all give the same poses.

**Book** (`src/world/book.js`). Two bound assemblies and one turning leaf share a single hinge line at the gutter. The right assembly is the back board plus the leaves still to be read. The left assembly is the front board plus the leaves already turned. Each leaf that turns moves its thickness from the right stack to the left, and both stacks tilt so their top pages stay level. The paper moves only in the middle 80 percent of each turn, easing in and out; the still tenth at either end is when the butterfly leaves and lands.

**Pop-ups** (`src/world/popup.js`). Every standing piece is a rigid card glued along a line at 74 degrees to the gutter. Cards that cross the gutter are V-folds glued to both pages. Cards on one page are parallel folds in the same family. For any angle between the two pages, all cards share one standing direction, so a card is its foot line swept along that direction. Paper never stretches, parallel cards cannot meet, and with the book shut every card lies flat inside the page. During a page turn two spreads are live at once: the one closing between the left stack and the turning leaf, and the one opening between the leaf and the right stack. Each card draws a soft contact shade on the page along its own foot.

**Layout** (`src/world/spreads.js`). One entry per card: artwork, where the foot stands on the open spread, and height. `stem` floats a piece on a strip of card. `src/world/masks.json` holds the die line of every card (a coarse occupancy grid and a fine top profile), used for perches, contact shade and the collision check.

**Meadow** (`src/world/meadow.js`). A terrain mesh, about 150,000 instanced grass blades with wind in the vertex shader, five kinds of modeled wildflowers, pollen and a procedural sky with drifting cumulus. No grass is planted inside the footprint of the book. Blades under the opening cover are pressed flat by the board, blades beside the index tabs stay short, and the lawn directly in front of the book is kept below the camera's line of sight to the pages. Pollen drifts in front of and behind the book, never through it.

**Light** (`src/scene.js`). `public/env/spaichingen_hill.hdr` lights everything as an environment map (it is the supplied 1k EXR, downsized, with the sun disc clamped). One directional light stands in for the sun and casts the shadows. The dome is rotated so its bright side stays behind that light. From Chapter 1 to Chapter 5 the sun drops and warms, the dome dims and the sky shader moves to golden hour. Output goes through neutral tone mapping so the painted colors stay true.

**Butterfly** (`src/world/butterfly.js`). One printed sheet folded along the body, cut from its own artwork like every other piece. `perches` lists where it sits in each chapter: flat on the cover, on the nursery wall, on a tree crown past the waterfall, on the top edge of the finished logo card, and on the monstera in the studio. A perch is either a top edge of a card or a point on its printed face, given in the card's own coordinates, so the butterfly rests against the paper and moves with it. Between chapters it lifts straight off, crosses through the open air in front of the book and comes down from above. On the turn into Chapter 5 it flies off over the meadow and does not come back until the reader turns back. The route is a pure function of scroll progress.

## Capture

`?rec` (or `?review`) exposes `window.review`: `await review.shot(p, t, still, frames)` freezes the page and draws reading progress `p` at scene time `t`, so the same arguments give the same frame; `review.play()` resumes. The preloader's clouds use a fixed seed.

## Artwork

`public/pop/s1` to `s5` hold the art for each spread: `pageL.webp` and `pageR.webp` are the printed pages, every other file is one die-cut card with transparency. All of it was generated as separate pieces for this build, so no card contains another object or a printed butterfly. To replace a card, keep the file name, export a WebP with a transparent background, and adjust `h` in `spreads.js` if the proportions changed.

`public/art/cover.webp` is the cover print, `butterfly.webp` the butterfly sheet, `card-paper.webp` the paper of the pop-up cards. Each project has six prints: `public/art/print0.webp` to `print5.webp` (two per project) and `public/art/works/bloom-3.webp` to `mellow-6.webp` (four more each). The list of prints and their handwritten notes is `projects` at the top of `src/main.js`.

## Interface

All controls keep 28 px from the edges. Headlines are set in Instrument Serif, the interface in Instrument Sans; `src/logo.svg` is the wordmark (Caveat), and its wings fold every few seconds.

## Project map

| Location | Contents |
| --- | --- |
| `src/main.js` | Page state, input, snapping, navigation, booklets, letter |
| `src/scene.js` | Renderer, light, camera, loading, per-frame wiring |
| `src/world/` | Book, pop-up mechanics, spread layouts, die-line masks, meadow, butterfly |
| `src/logo.svg`, `src/style.css` | Wordmark and interface styles |
| `public/env/` | Environment light |
| `src/intro.js` | Preloader and the feathery clouds (a small fragment shader) |
| `src/sound.js` | Sound switch; the meadow bed and the page swish, made in code |
| `public/pop/` | Spread artwork |

## Credits

The illustrations were generated as separate pieces for this build. The environment light is "Spaichingen Hill" by Andreas Mischok on Poly Haven (CC0), downsized with the sun disc clamped. Fonts: Instrument Serif, Instrument Sans and Caveat (SIL Open Font License); Three.js (MIT). The notices are in `public/licenses/`. All names and the email address are made up.

## Sound

Everything you hear is made in `src/sound.js` with Web Audio, no recordings: the breeze is low-passed noise whose cutoff and level drift with two slow waves, the crickets are short pulses of a high tone from three places in the field, and the page swish is band-passed noise with a quick rise and a long tail, at 50% volume and 0.5 seconds after a turn starts. Volumes and the delay are the constants at the top of the file.
