# Motion system

What moves on the site, when, for how long, and what happens when somebody interrupts it. Values live in `app/globals.css` (`--t-*`, `--in`, `--again`, `--trip`) and in the component that owns the movement. One owner for each moving thing. No motion library.

## Rules

1. **Something moves because a person did something**, or because they scrolled to it. Nothing loops. At rest no frame is requested.
2. **Results are immediate.** A price, a total or an approval is correct in the first frame. Movement comes after and never shows a number that is not the answer.
3. **The last action wins.** Transitions, not keyframes, so a change made halfway turns round from what is on the screen.
4. **The keyboard moves nothing.** When the last thing used was a key, every change is made at once (`data-input="keys"`).
5. **Less movement means none.** Not slower: no travel, no pinning, no canvas. The still page is a finished page.
6. **Only transform, opacity, clip-path and colour move.** The two folds are the exception; they move the height of one short panel.
7. **The page is complete before any script.** Nothing waits, hidden, for JavaScript.

## Timing

| Token | Time | Easing | Used for |
|---|---|---|---|
| `--t-press` | 120 ms | `--again` | Pressing a button (.97), an option (.985), the menu button (.94) |
| `--t-hover` | 170 ms | `--again` | Hover, only where there is a real pointer |
| `--t-state` | 210 ms | `--again` | A line under a link, a chevron, release after a press |
| `--t-menu` | 220 ms in, 175 ms out | `--in`, `--again` | Phone menu, .96 from its own button. The two lists in the wide bar open from under their names |
| `--t-layout` | 270 ms | `--again`, `--in` | The sliding choice, a fold opening |
| Container | 270 ms | `--trip` | The chosen pot or box travelling to its row |
| Container, going home | 120 to 270 ms, by how far it got | `--again` | A change of mind in mid-air |
| Change of sample | 240 ms, 10 px | `--again` | The new order comes from the side its name is on |
| Tick | 165 ms | `--again` | A bundle count someone confirmed |
| Approval check | 60 ms wait, 310 ms | `--again` | Drawn once, short stroke then long |
| New figure | 140 ms after 60 ms | linear | The ink of the changed number settles from gold to brown |
| Heading | 500 ms, 12 px | `--in` | Headings and short paragraphs below the fold, once |
| Two boxes, dark scene | 460 ms, 10 px | `--again` | The same two on `/industries/cleaning-supplies`, once, when the scene is in the middle of the window, or after 700 ms for somebody who stopped sooner |
| Story step | 110 ms out, then 420 to 520 ms in | `--in` | The old line is gone before the next one is readable, so two lines never share the same spot |
| Underline | 480 ms after 120 ms | `--trip` | The stroke under "the big Japanese maples" |

`--in` is `cubic-bezier(.22,1,.36,1)`, for something arriving. `--again` is `cubic-bezier(.2,0,0,1)`, for something people do often. `--trip` is `cubic-bezier(.65,0,.35,1)`, for one thing on one journey. No spring and no overshoot: these are orders and money.

## The bench

The opening of the home page (`components/Bench.tsx`). It is three screens tall, and the first two of them play one scene in a window that stays in place. The page scrolls at its own speed all the way: nothing is snapped, slowed or taken over, and a reader who flicks past it is simply past it.

| Share of the way | What happens |
|---|---|
| 0 | The still picture, the headline and the two buttons. No canvas is shown |
| .01 to .08 | The headline makes room |
| .03 to .15 | The email comes off its clipboard. Its four corners go from where the camera sees them to where the page wants them, so it is the same sheet all the way (`lib/film/camera.ts`) |
| .09 | "A customer emails an order." |
| .27 to .36 | "2 cases clear tape" is marked, a line goes to the tape, its label comes up: Matched |
| .46 to .55 | The same for the boxes: Needs your OK |
| .70 | "Someone on your team approves it." |
| .76 | The label says Approved. Only after that do the last four bundles land |
| 1 | The scene goes up with the page |

Behind it the light goes round and the camera comes a little closer. That is a film of still frames, 779 KB for a wide window and 380 KB for a phone, read after the page is ready or at the first sign of a scroll (`lib/film/player.ts`). Every twelfth frame comes first, so the whole order can be followed long before the last one is here. Frames are unpacked a few at a time around the reader's place. **The film is an extra.** Late, lost, broken or not wanted, the same words, email, lines and labels play over the still picture, and nothing below moves by a dot.

The picture runs after the scroll and catches up within a few frames, so one click of a mouse wheel is a movement and not a jump. When it has caught up nothing is requested any more. After a jump, or by keyboard, it is there at once. Going back to the first buttons with the keyboard brings the first picture back with them.

| Who | Gets |
|---|---|
| A window at least 46.25rem tall upright, or 34rem tall sideways and wide enough | The scene with the film |
| Data saver, or 2 GB of memory or less | The scene over the still picture. No file is asked for |
| Smaller windows, less movement, no scripts, print | Picture, email, order and the four sentences under each other |

### Making the film again

```bash
node scripts/email.cjs http://localhost:3000             # the email as a sheet of paper, scripts/email.png and email_phone.png
node scripts/sheets.cjs http://localhost:3000            # the four papers of the day
python scripts/bench.py wide frames 41                   # also phone with 31, and day with 4. Hours on a processor
python scripts/reel.py frames wide                       # writes public/film and lib/film/reel.ts
python scripts/bench.py places                           # writes lib/film/bench.ts: the camera, and where things stand
python scripts/shots.py renders
```

## The rest of the home page

- **The sentence.** Its words go from supporting ink to headline ink one by one as they are read past. Every word can be read before that.
- **Four sheets.** In a window at least 60rem wide and 40rem tall each sheet stays near the top while the next slides over it and presses it back by at most 5.5%. By keyboard they lie apart, so a link is never behind the next sheet. On a phone they are simply under each other.
- **The papers of one order.** The line between them is drawn as they come up. The supplier's bill has no line to it.
- **A day.** The picture stays while the hours go past, and each hour's picture comes in over the last. On a phone every hour has its own picture.
- **Steps.** The line over each step is drawn by the style sheet's own scroll timeline. A browser without them shows whole lines.
- **Two sliders.** Hours and dollars change with every step of the slider, with no counting up.

All of them read the scroll through one listener and one frame (`lib/scroll.ts`): every reader measures first, then all of them draw.

## The gust

On `/industries/wholesale-nurseries` only. Nothing of it is downloaded anywhere else.

The first scroll brings wind. Leaves let go of the tips, cross the paper and blow off the bottom of the picture toward the email below. Scrolling back puts each leaf where it was.

**It is arithmetic, not a video.** `lib/leaves/flight.ts` treats a leaf as a thin plate in moving air. Air pushes hard on the flat side and seven times less along it, so the leaf slips, swings and turns by itself; no path was drawn by hand. The whole gust, 3.3 seconds of air in 480 steps, is worked out once with fixed numbers and then only looked up. The same scroll position always gives the same picture, going down, coming up or after a jump.

- Fall speed settles near 0.85 m a second. A leaf turns once in about 6.5 to 10.5 of its own widths, from published measurements of tumbling plates.
- The sun, the camera and every leaf's place, turn and colour come from the render, so a leaf leaves the tree exactly where it hung.
- Fourteen flat pieces per leaf catch the light one by one. A leaf that passes close by also shows its side veins and gets paler toward its tips; both fade in as it comes nearer than it hung on the tree. The side away from the sun glows with what comes through. The shadow falls on the paper along the sun's direction and softens with distance.
- **Words come first.** The headline, the sentence, the buttons and the LAV-01 tag are zones. Near one, the air carries a leaf below it or past it. A path that would still cross one is thrown away and tried again at another of that leaf's fixed moments.
- **Three to five leaves come close**, one after another, between two and four times as large as they hung on the tree. Each looks through its own fixed moments for one that brings it that near. None of them may cover the lavender, which is the plant with a name: the air slows a close leaf in front of it and lets it drop beside it.

**It is drawn on a plain 2D canvas** (`lib/leaves/scene.ts`), not WebGL. About thirty leaves do not need it, and there is no second graphics context to lose.

| Moment | What is on screen |
|---|---|
| Scroll 0 | The still picture. Its tips are a second small picture on top, so the tree is whole without any script |
| First pixel of scroll | The canvas draws the same leaves in the same places and takes over in the same frame |
| Share of the way, 0 to 1 | From the top of the page until 66% of the picture's height has gone (70% on a phone), which is when the crown has left |
| Back to 0 | The picture again |
| Near the bottom of the picture | Every leaf fades. On a phone the last one is gone at 1.05 of the picture's height, before Dana's email begins |
| Off screen, or a hidden tab | Nothing is drawn |

At 200% enlargement, the still picture and the first canvas frame differ clearly (by more than 40 of 255) in 0.5% of the dots around the crown on the wide picture and 0.1% on the phone's, and by more than 12 in 1.7% and 0.4%. All of it is inside single leaves.

### Amounts by device

| Device | Leaves that fly | Dust |
|---|---|---|
| Wide window | 32 | 80 |
| Phone or tablet window | 14 | 24 |
| Two processor cores or less, or 2 GB of memory or less | 6 | 0 |
| Data saver, reduced motion, forced colours, no canvas | 0, the still picture | 0 |

The table is a first guess. While the gust is running, the page also measures how long each frame really takes. After six slow ones it lets the dust fade out over a few frames, and if that is not enough it draws at 0.9 million dots. The leaves are never removed.

The canvas never has more than 3.2 million dots. The script and the leaf positions are fetched after the pictures are decoded, and never for people who will not see them.

### The cameras

| Picture | Camera | Looks at | Lens | Sun |
|---|---|---|---|---|
| `hero`, 1.6 : 1 | .16, −7.2, 1.35 m | .16, 0, .985 | 68 mm | from the right, 13° high |
| `hero_phone`, 1 : 1 | .04, −7.2, 1.45 m | .04, 0, .80 | 112 mm | from the right, 15° high |

The matrices used by the script are written into `lib/leaves/cast.wide.ts` and `cast.phone.ts` by the export. Do not edit those by hand.

### Making the pictures again

Needs Python with `bpy` 5.3.1, `numpy` and Pillow with AVIF. Rendering is on the processor and takes about half an hour for the whole set. The loose leaves hang in exactly the same places every time; their measured colours can move by a fraction of a percent.

```bash
python scripts/sunlight.py hero renders 2400 48          # also hero_phone 1280 48, eight and ten 2200 72, eight_phone and ten_phone 1400 72, glove 640 48, desk 1600 64
python scripts/shots.py renders                          # writes public/photos, lib/photos.ts and lib/leaves/cast.*.ts
npm test && npm run build                                # tests/unit/leaves.test.ts checks the new paths against the words
```

`shots.py` needs every picture in its list to be in the folder, and removes picture files the site no longer uses. The founder's portrait is kept.

## The pinned story

On a window at least 1024 px wide and 608 px high, the email stays in place for a stretch of 2.3 screens while three steps pass. Scrolling keeps its own speed. The step comes from the scroll position, both ways. The words that belong to the picture are underlined in gold; the last ones get the red stroke. The type follows its column, so the email breaks into the same six lines at every width. The style sheet alone decides whether the block is pinned and the script asks it, so the two cannot disagree. Everywhere else the steps are simply one after another, and so they are until the script has said which step it is.

## The chosen container

The real radio button changes first, and so do the line and the total. Then a copy of the picture, hidden from screen readers and from the pointer, travels from the option to the row. It does not travel if either end is off screen, if a key was used, or if less movement is asked for. Choosing the other size in mid-air turns the first container round from where it is, and it goes home while the second sets off. Resizing the window ends the trip, and so does another sample, an approval or a new start.

## Text below the fold

`components/Reveals.tsx`. A heading takes its starting frame only while it is still below the window, and only while somebody is scrolling by hand. A jump, a link, the keyboard, a search in the page, Back and print all find finished text. A block that is on screen waits 300 ms at most. Never on a form, a price, the order, a live message or a legal page.

The two boxes on `/industries/cleaning-supplies` use the same rules. The words beside them already say ten, so a reader who sees them arrive, one who jumps past and one who asked for less movement all learn the same thing.

## Choosing jobs

Ticking a job changes the sheet beside it at once. The sheet keeps its height, so nothing under it moves. The address changes in place and adds no step to Back.

## The examples

On `/workflows`, `/demo`, the product pages and the trade pages nothing travels. A choice, a receiving slip or a payment changes the sheet at once, and only the ink of a new figure settles. Moving from one example to another is a change of address, with no transition, because Back has to feel the same. Buttons keep their place and width when their label changes. Where a new button does take an old one's place, a second tap on the same spot within 450 ms is taken for a slip of the finger (`components/workflows/useSettled.ts`). A press anywhere else, or a key, always counts.

When a press removes the button that had the focus, the focus goes to the answer. The page scrolls only as far as it takes to show it (`lib/bring.ts`), and not at all if it is already in view.

## The twenty transitions, and what became of each

| # | Transition | Here |
|---|---|---|
| 1 | 3D tilt | Left out. Depth belongs to the tree |
| 2 | Number pop-in | Only the ink of the finished number settles, 140 ms |
| 3 | Text swap | "Approve" to "Approved" in the same place and width, at once |
| 4 | Confetti | Left out. The check is the reward |
| 5 | Gooey plus | Left out. No task for it |
| 6 | Icon swap | The menu's two lines turn into a cross, 170 ms, one centre |
| 7 | Success check | Our own stroke, 310 ms. The order is approved before it starts |
| 8 | Avatar group | Left out. There is one founder |
| 9 | Card stack | The four jobs on the home page, moved only by the scroll. The work itself is still one sheet of paper |
| 10 | Error shake | Left out. The error says what to do, beside the field |
| 11 | Clearing a field | Left out. Nothing clears an answer |
| 12 | Skeleton | Left out. Nothing here has to load |
| 13 | Text reveal | Headings below the fold, once. Never the opening or a question |
| 14 | Shimmer text | Left out |
| 15 | Organic shimmer | A turning leaf catches the light, and the window's light crosses the bench, only while scrolling |
| 16 | Menu morph | From its own button, .96, out in less time than in |
| 17 | Toast | Left out. Messages stay beside their cause |
| 18 | Like button | Left out |
| 19 | Learn more | A thicker line and a 2 px step of the arrow |
| 20 | Checkbox | The browser's own checkbox, and a drawn tick beside the count, 165 ms |

## Tests

- `tests/unit/leaves.test.ts`: same place, same picture; the leaves at rest are the leaves in the render; no jumps between two near places; the middle of every leaf stays off the words; three to five leaves come close, spread over the gust, and none of them over the lavender; every loose leaf ends off the picture or lying still.
- `tests/e2e/bench.spec.ts`: the four steps down, up and after a jump; the same numbers as the demo; the label that waits, and what lands only after it; no word on the goods and nothing outside the window at 17 sizes; lost, late, broken and unwanted film; a tablet turned round; no frame at rest; the sheets, the sentence, the day, the steps and the sliders.
- `tests/unit/film.test.ts`: the email on the page lies on the email in the picture.
- `tests/e2e/offers.spec.ts`: all sixteen choices of jobs from the price to the inquiry, the estimates, and the two trade sheets.
- `tests/e2e/workflows.spec.ts`: addresses, Back and reload; the four examples without scripts and on paper; focus after a button is gone.
- `tests/e2e/site.spec.ts`: follows the scroll both ways, no frame at rest, still for the keyboard, reduced motion and a missing file, resize, Back, a change of mind in mid-air, text that never disappears; and with every script file blocked, all three story steps under each other.
- By eye: sheets of frames at 0, .12, .28, .48, .65, .84 and 1, down and up, for both pictures; frames of every other movement at quarter steps. Results are in `docs/design-audit.md`.
