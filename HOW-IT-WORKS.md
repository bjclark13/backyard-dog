seedling / sunflower | −50 / −250, and it's gone |# Sadie Simulator: how it works
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |Open `index.html` in a browser. There's no build step and nothing to install.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |backyard-dog/
seedling / sunflower | −50 / −250, and it's gone |├── index.html   page shell, CSS, controls list, loads game.js
seedling / sunflower | −50 / −250, and it's gone |└── game.js      the whole game
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |## 1. The big idea: a game loop
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |Every real-time game runs the same loop, about 60 times a second:
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |        ┌──────────────────────────────┐
seedling / sunflower | −50 / −250, and it's gone |        │  read input (what's held?)   │
seedling / sunflower | −50 / −250, and it's gone |        ▼                              │
seedling / sunflower | −50 / −250, and it's gone |   update(): clock, move things,  ─────┤   "simulation"
seedling / sunflower | −50 / −250, and it's gone |   collisions, award points            │
seedling / sunflower | −50 / −250, and it's gone |        │                              │
seedling / sunflower | −50 / −250, and it's gone |        ▼                              │
seedling / sunflower | −50 / −250, and it's gone |   draw(): paint the current state ────┘   "rendering"
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |`update()` changes data. `draw()` only reads data and paints it. They stay separate on purpose. If drawing changed game state, a faster monitor would make the game run differently.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |That's what the `frame()` function at the bottom of `game.js` does:
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |```js
seedling / sunflower | −50 / −250, and it's gone |acc += now - last;                 // how much real time passed
seedling / sunflower | −50 / −250, and it's gone |while (acc >= STEP_MS) {           // run as many 1/60s steps as fit
seedling / sunflower | −50 / −250, and it's gone |  update();
seedling / sunflower | −50 / −250, and it's gone |  acc -= STEP_MS;
seedling / sunflower | −50 / −250, and it's gone |}
seedling / sunflower | −50 / −250, and it's gone |draw();
seedling / sunflower | −50 / −250, and it's gone |requestAnimationFrame(frame);      // browser calls us again next screen refresh
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |This is called a **fixed timestep**. Real time builds up in `acc`, and the simulation always moves in exact 1/60-second steps. One step is a **tick**. The timers in the code (`HEARING_TICKS = 180`, `wait: 150`) are counted in ticks, so 60 ticks = 1 second.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |## 2. Getting the 8-bit look
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |The canvas is only **336×208 pixels**, about the resolution of an NES. CSS stretches it 3× bigger:
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |```css
seedling / sunflower | −50 / −250, and it's gone |canvas { width: min(96vw, 1008px); image-rendering: pixelated; }
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |`image-rendering: pixelated` tells the browser to make each pixel a sharp square when it scales up, rather than blurring it. That one line produces most of the retro look.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |## 3. How the sprites are drawn
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |There are no image files. Every character is a grid of letters in `ART`:
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |```js
seedling / sunflower | −50 / −250, and it's gone |'.........kkkekkk',   // k = black fur, e = eye, n = nose
seedling / sunflower | −50 / −250, and it's gone |'.........kkkkkkn',
seedling / sunflower | −50 / −250, and it's gone |'k........gkkkkk.',   // g = gray highlight (ear)
seedling / sunflower | −50 / −250, and it's gone |'.k.kkkkkkkkkkp..',   // p = pink tongue
seedling / sunflower | −50 / −250, and it's gone |'..kkkkkkkkkkw...',   // w = white chest patch
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |`.` means transparent, and every other letter is a color from `PALETTE`. The process has three steps:
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |1. **Bake.** At startup, `bake()` walks each grid and paints one 1×1 rectangle per letter onto a tiny offscreen canvas. It makes two copies: facing right (`R`) and mirrored (`L`). Mirroring just means drawing column `x` at `width - 1 - x`.
seedling / sunflower | −50 / −250, and it's gone |2. **Scale.** `sprite()` draws each baked canvas at `SCALE` = 2×. That's why the dog is twice as big as the background tiles, which gives the chunky look.
seedling / sunflower | −50 / −250, and it's gone |3. **Animate.** Animation means swapping grids. The dog has `dogA` and `dogB`, which differ only in the leg rows, and switches every few ticks. The wings work the same way with `wingUp` and `wingDown`.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |Some sprites share rows by spreading arrays together. The delivery driver with and without the box reuse `DELIVERY_HEAD`:
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |```js
seedling / sunflower | −50 / −250, and it's gone |deliveryBox: [...DELIVERY_HEAD, '.sccccccccs.', ...],   // c = cardboard
seedling / sunflower | −50 / −250, and it's gone |delivery:    [...DELIVERY_HEAD, '.s.uuuuuu.s.', ...],   // arms down
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |To change how the dog looks, edit the letters. If your dog has a gray muzzle, put a `g` near the `n`.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |## 4. The yard is a tile map
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |```js
seedling / sunflower | −50 / −250, and it's gone |// Neighbor side         Our side
seedling / sunflower | −50 / −250, and it's gone |  'NFFFF' + 'FFFFFFFGGFFFFFFF',   // N neighbor's house, F fence, G gate
seedling / sunflower | −50 / −250, and it's gone |  'NqqqV' + 'T..B.B.........T',   // q neighbor's yard, V fence between, T trees, B lilacs
seedling / sunflower | −50 / −250, and it's gone |  'OqqqV' + '.LL...MMMM...PP.',   // O neighbor's door, L lettuce, M tomatoes, P plants
seedling / sunflower | −50 / −250, and it's gone |  'NFFFF' + 'HHHHHHHDDHHHHHHH',   // H our house, D back door
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |The map is a 21×12 grid of 16-pixel tiles. Each letter has a drawing function in `TILE_ART` built from rectangles and pixel circles (`blob`).
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |- **A smaller garden on phones.** Steering with a thumb is less precise than with arrow keys, so phones get `TOUCH_GARDEN_MAP`: the same yard with 16 plant tiles instead of 36. `MAP` picks one at load time from the `touch` class that `index.html` sets before `game.js` runs. The phone map only turns plant tiles into grass and never moves anything. Every route, spawn point, and wander point that works on grass still works, so nothing else had to change.
seedling / sunflower | −50 / −250, and it's gone |- **Pre-rendering.** The yard is painted once onto a hidden canvas (`bg`) and copied each frame. It's only repainted when `state.bgDirty` is true.
seedling / sunflower | −50 / −250, and it's gone |- **Solid tiles.** `SOLID = 'FGHDWTNOqVR'` lists the tiles the dog can't enter. The neighbor's yard (`q`) is solid, which keeps the dog on our side of the fence.
seedling / sunflower | −50 / −250, and it's gone |- **The map can change.** Trampling or a hungry squirrel turns `M` into `x` (torn-up dirt), and digging turns `.` into `h` (a hole).
seedling / sunflower | −50 / −250, and it's gone |- **Grass wears down.** Every grass tile has one damage count in `state.wear`, and `wear(x, y, amount, cause)` is the only thing that adds to it. Walking into a tile adds 1, running adds 2, and a pee adds 3. At 3 the tile thins, and at 6 it dies. The *cause* only picks the look: walking makes `l` then `w` (mud), and pee makes `y` then `z` (dead straw). So pee and paws stack: pee on a path you've worn thin and it dies, or run across a pee spot and it turns to mud. The dog only counts as entering when its feet move to a *new* tile (`lastTile`), so standing still or wiggling inside a tile doesn't wear anything.
seedling / sunflower | −50 / −250, and it's gone |- **The map heals.** `damage()` changes a tile and also adds a timer to `state.regrow`. Halfway through, `x` becomes `s` (sprouts). When the timer ends, the tile goes back to whatever the original `MAP` had there. The original map never changes, so it doubles as the "how it should look" copy. Digging up a plant is the exception: `damage(x, y, 'u', false)` skips the timer, so the bed stays an empty pit (`u`) until you restart. Trampled, peed-on, or nibbled plants still grow back.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |## 5. All the game's data lives in `state`
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |```js
seedling / sunflower | −50 / −250, and it's gone |state = {
seedling / sunflower | −50 / −250, and it's gone |  score, tick, day, minutes,
seedling / sunflower | −50 / −250, and it's gone |  tiles,              // the mutable copy of MAP
seedling / sunflower | −50 / −250, and it's gone |  dog:  { x, y, dir, mode, barkMeter, ... },
seedling / sunflower | −50 / −250, and it's gone |  squirrels: [],
seedling / sunflower | −50 / −250, and it's gone |  burglar: null,
seedling / sunflower | −50 / −250, and it's gone |  people: [],         // delivery driver, visitor, neighbor
seedling / sunflower | −50 / −250, and it's gone |  packages: [], regrow: [], floats: [], hearts: [], particles: [],
seedling / sunflower | −50 / −250, and it's gone |};
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |`reset()` builds a fresh one, so restarting with R just calls `reset()`. If something looks wrong, `console.log(state)` shows the whole picture.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |## 6. Input: held keys vs. key presses
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone || Kind | Example | How |
seedling / sunflower | −50 / −250, and it's gone ||---|---|---|
seedling / sunflower | −50 / −250, and it's gone || Continuous | arrows, Shift | `keydown` adds to the `held` Set and `keyup` removes. `updateDog()` asks `held.has('arrowleft')` every tick. |
seedling / sunflower | −50 / −250, and it's gone || One-shot | Space/B, S/P, D, N, R | handled directly in `keydown`. `e.repeat` is ignored so holding Space doesn't machine-gun bark. |
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |## 7. The dog is a state machine
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |`dog.mode` is always exactly one of these:
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |          arrows         D, or S/P
seedling / sunflower | −50 / −250, and it's gone |  idle ◄──────────► walk ──────────► dig / beg ──(timer runs out)──► idle
seedling / sunflower | −50 / −250, and it's gone |   │  ▲                                    (can't move while busy)
seedling / sunflower | −50 / −250, and it's gone | N │  │ N or arrows
seedling / sunflower | −50 / −250, and it's gone |   ▼  │
seedling / sunflower | −50 / −250, and it's gone |   nap   (+1 point every 2s, but you can't hear or catch anything)
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |`updateDog()` starts with "what mode am I in?" and does only what that mode allows.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |Modes also decide what touching means. Running into a friend while in `walk` mode is jumping on them (−100). Sitting in `beg` mode next to them asks for pets (+50). Because `beg` is a busy mode, the dog can't move while sitting, so asking for pets can never turn into a jump.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |## 8. Time passing
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |`state.minutes` goes up by `CLOCK.minutesPerTick` (0.06) every tick. That's 3.6 game minutes per real second, so a full day takes about 6⅔ real minutes. The game starts at your real time of day (`realMinutes()`), so playing at night starts you at night. Spawn timers count real ticks, not game minutes, so a faster clock means shorter nights and more meals and cookouts, but not more burglars per real minute. Lots of rules read the clock through `hour()`:
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone || Time | What changes |
seedling / sunflower | −50 / −250, and it's gone ||---|---|
seedling / sunflower | −50 / −250, and it's gone || 8pm–6am | squirrels stop spawning and any still out head home; burglars come 2× as often (`SPAWN.nightBurglars`); a skunk may wander in |
seedling / sunflower | −50 / −250, and it's gone || 6am–9pm | rabbits are out (`CRITTERS.rabbit.hours`), so they linger past dusk |
seedling / sunflower | −50 / −250, and it's gone || 7am, 6pm | the food bowl fills (`MEALS`) |
seedling / sunflower | −50 / −250, and it's gone || 12–2pm, 5–7pm | a burger sits on the grill (`COOKOUTS`) |
seedling / sunflower | −50 / −250, and it's gone || midnight | the day counter goes up, and if `tidyToday` is still true, you get the tidy-yard bonus |
seedling / sunflower | −50 / −250, and it's gone || `FRIENDS[kind].hours` | delivery 8am–9pm, visitors 9am–11pm, neighbor 7am–10pm, Santa and Batman midnight–6am, when visits come twice as often (`CLOCK.lateNightVisitsFaster`). Guests overlap with night so a noise after dark is still a gamble |
seedling / sunflower | −50 / −250, and it's gone || dusk/dawn | `darkness()` fades a navy layer over the yard, and the neighbor's windows glow |
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |The night layer is one semi-transparent rectangle drawn over everything in the yard. It's the cheapest lighting trick there is.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |## 9. Hearing before seeing
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |New people start with `hidden = HEARING_TICKS` (3 seconds). While hidden:
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |- They don't move and aren't drawn.
seedling / sunflower | −50 / −250, and it's gone |- `drawCue()` draws sound waves and a word (`*crunch*`, `*thud*`, `*creak*`, `*rustle*`) where they'll come in.
seedling / sunflower | −50 / −250, and it's gone |- Their sound plays every 45 ticks, and the dog shows a `?` over its head.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**It's a gamble.** Anyone coming through the gate gets a random sound from `GATE_CUES`, so the sound tells you nothing about who it is. You have 3 seconds to decide:
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |            *rustle* at the gate
seedling / sunflower | −50 / −250, and it's gone |                     │
seedling / sunflower | −50 / −250, and it's gone |         ┌───────────┴────────────┐
seedling / sunflower | −50 / −250, and it's gone |   bark twice (close by)     wait and see
seedling / sunflower | −50 / −250, and it's gone |         │                        │
seedling / sunflower | −50 / −250, and it's gone |   they leave unseen,       they step in, and you can see
seedling / sunflower | −50 / −250, and it's gone |   then you find out:       who it is and react
seedling / sunflower | −50 / −250, and it's gone |     burglar  +400            catch a burglar   +500
seedling / sunflower | −50 / −250, and it's gone |     friend   −150            bark at a friend  −50 each
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |Two numbers make this a real choice rather than a free win. If about 1 in 3 noises is a burglar, barking at every noise averages `(400 − 2 × 150) / 3 ≈ +33`. That's barely worth it after bark meter costs, so whether to bark is a real decision. If friends only cost −50, you'd bark at every noise. Tune `scaredOffUnseenFriend` to make the gamble riskier or safer.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |The neighbor's house door always goes `*creak*`, because that noise can only be the neighbor. Barking it away still costs −150. But half the time the neighbor comes around the side of our house instead, waits by our back door, and leaves the same way. From the side they make the same random noises a burglar does, so a noise at the side is a gamble too.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**Rachel** is the owner. She comes out the back door between 9am and 6pm, but only rarely: each time a friend is picked she stays in the running 30% of the time (`RACHEL.chance`), so she's about 1 in 20 daytime visits. Sit next to her (S/P) and it's `WALKIES!`: she heads for the gate, the dog follows (`walkies()`, with the dog in the busy `walkies` mode so no other controls work), and they're gone for 8 seconds (`RACHEL.walkTicks`). Nothing new spawns while you're out. When you come back, `comeHome()` copies `MAP` back into `state.tiles` and clears the regrow timers and grass wear, so every hole, trampled bed and dug-up plant is fixed. A negative score also goes back to 0 (`FRESH START`). Poop and puddles stay, because those are your defenses. Scaring her off by any means calls `badDog(..., true)`, which flips a positive score negative or doubles a negative one.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |Whenever the dog gets a BAD DOG, Rachel peeks out the back door for a second and a half (`state.peek`, drawn by `drawPeek()`). It's only a drawing, so she doesn't interact with anything. If Rachel or Sophie steps in your poop, it costs −500 (`poopOnFamily`) instead of −100.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |After midnight the late-night regulars take over. **Santa** comes exactly once a night, from 9pm on. He comes through the gate, leaves a present at the back door (a package with `gift: true`, drawn red with a gold ribbon, that stays until about dawn), and leaves the same way. **Batman** comes twice a night, from 9pm on (`NIGHTLY.visits`), and can drop in even while a burglar is in the yard. He drops in at the side, prowls two spots in the yard, and slips back out. Both are friends, so barking a noise away at 3am can still cost you. They each have a secret or two that the scoring list doesn't mention. Batman only comes when the side is clear (`sideClear`), the same way gate visitors wait for the gate. Each one is marked in `state.visited` when they come, and after 11pm (`NIGHTLY.hurry`) whoever hasn't come yet gets first pick of the next visit, so neither gets skipped.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**One at a time at the gate.** `gateBusy()` is true while anyone is still unseen at the gate, and for 2 seconds after they step in (`GATE_GAP_TICKS`). Nobody new starts at the gate while it's busy, so two noises never overlap. Friends also stay away while a burglar is around.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**The one exception is a sneaky burglar.** When the delivery driver steps in, there's a 50% chance (`SNEAK_CHANCE`) that a burglar slips in right behind them. That burglar is `silent`: no noise, no `?`, no chance to bark them away unseen, and no "INTRUDER!" banner or alarm when they step in. You have to spot the striped shirt yourself. It never works the other way, so a friend never tails a burglar.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |## 10. How people move
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |The burglar and all friendly people move in three layers, from big plan to small step.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**1. The plan: waypoints.** Each person has a path, a short list of places to visit. Some waypoints carry extra instructions:
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |```js
seedling / sunflower | −50 / −250, and it's gone |path: () => [GATE_SPOT, mid(), { ...DOOR_SPOT, wait: 60, drop: true }, mid(), GATE_SPOT]
seedling / sunflower | −50 / −250, and it's gone |//            enter     wander   stop 1s at the door, leave a package     wander   leave
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |`mid()` picks a random grass tile, so nobody ever plans to stand in the garden.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**2. The route: breadth-first search.** A straight line from the gate to the door would go right through the tomatoes. So when someone heads for a waypoint, `routeTo()` finds a route over the tile grid that only uses tiles in `PEOPLE_WALK_ON` (grass, holes, gate, doors, the neighbor's yard):
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |  start: put the starting tile in a queue
seedling / sunflower | −50 / −250, and it's gone |  repeat: take the oldest tile from the queue,
seedling / sunflower | −50 / −250, and it's gone |          add each walkable neighbor (up/down/left/right) we haven't seen,
seedling / sunflower | −50 / −250, and it's gone |          and remember which tile we came from
seedling / sunflower | −50 / −250, and it's gone |  until we reach the goal, then follow "came from" backwards
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |Breadth-first search (BFS) explores in rings outward from the start, like a ripple. That's why the first route it finds is a shortest one. The result is a list of tile centers to walk through, kept in `p.route`.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**3. The step: steering.** Each tick, `walk()` heads toward the next tile on the route. Friends also get pushed away from the dog (`steerAroundDog()`). The push gets stronger the closer the dog is, within `AVOID_RADIUS`, and it's added to the direction they want to go. Adding the two together is what makes them curve around you instead of stopping.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |Burglars dodge an awake dog too, and they walk right over a napping one. That's why catching takes a *moving* dog: standing still in their path no longer earns +500. Three more rules in `guardCheck()` and `updateBurglar()` keep them from getting stuck or exploited:
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |- **Choosing an entry.** On the last leg, `chooseEntry()` runs every half second and picks the closest entry that's still open (see *Two ways in* below).
seedling / sunflower | −50 / −250, and it's gone |- **Giving up.** If the dog is still guarding after the switch and they're pinned next to it for 8 seconds (`GUARD.patience`), they give up (+50).
seedling / sunflower | −50 / −250, and it's gone |- **Slipping past.** If they've made less than 8px of progress in 1.5 seconds anywhere else, the dog is just in the way, so they ignore it for 2 seconds and slip by. This is a **progress check** rather than a "did I move this tick" check, because steering makes stuck people jitter back and forth.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |Finally, a step is only taken if the feet would land on a walkable tile (`personCanStand()`), checking X and Y separately like the dog's walls. That last check is a safety net, so even a strong push away from the dog can't shove anyone into the beds.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**Scaring someone off** replaces the path with a single waypoint, their exit, and makes them run 2.5× faster (`scareOff()`). Each person counts the barks aimed at them (`barked`). Friends run off at 2 barks and burglars at 3 (`NERVE`).
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**Critters** (squirrels and rabbits) share one set of code. Each kind is a row in `CRITTERS`: what it eats, when it's out, its four speeds, where it lives, and its points. `updateSquirrels()` runs the same brain for both and reads the numbers from the row. This is **data-driven design**: a new animal is mostly a new row plus a sprite, not a new function.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone || | squirrel | rabbit |
seedling / sunflower | −50 / −250, and it's gone ||---|---|---|
seedling / sunflower | −50 / −250, and it's gone || eats | plants `P`, tomatoes `M` | lettuce `L` only |
seedling / sunflower | −50 / −250, and it's gone || lives | the two small trees | under the left fence |
seedling / sunflower | −50 / −250, and it's gone || fleeing speed | 2.2 | 2.6 (your chase is 2.8) |
seedling / sunflower | −50 / −250, and it's gone || how often | every 8–15s | every 40–70s |
seedling / sunflower | −50 / −250, and it's gone || caught / ate | +50 / −5 | +100 / −10 |
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**The skunk** has its own small brain (`updateSkunk()`), because it doesn't eat or flee. It comes in from a fence edge at night, wanders slowly, and leaves at dawn or after 40 seconds. Barking within 80px or walking into it sets `dog.stink`, which costs −25 every 2 seconds for 2 minutes (−1500 in all) and puffs green particles. Bark from farther away (80–160px, `STINK.shooRadius`) and it just leaves, no spray. A napping dog doesn't bother it. Spraying the stink as a timer instead of one big hit is a **damage-over-time** effect: the same −1500 feels different spread out, and it keeps reminding you.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**The cat** is the reverse of a burglar: it comes *out* of our back door and sneaks toward a way out (the gate, the left fence, or the open right edge, `CAT_ESCAPES`). Bark within 80px or bump it and it hisses and runs back to the door (+75). If it reaches its escape first, it's gone (−150). It moves slowly, so about 8 seconds pass between "meow" and gone.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**The kid (Sophie)** is a friend in `FRIENDS` like the others, just with a different path. They come out our back door, then visit 5 random spots in the yard and stand at each for 4 seconds (hopping in place, a tweak in `drawPerson()`), then go back in. Every friend rule applies: pets, jumping on them, barking at them, holes and poop.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |The movement rules below apply to both critters:
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |- **Roaming:** half the time a random spot, half the time something they eat (`pickSquirrelTarget()`).
seedling / sunflower | −50 / −250, and it's gone |- **Fleeing:** the point opposite the dog.
seedling / sunflower | −50 / −250, and it's gone |- **Going home:** their tree or fence gap, after about 10 seconds, or right away when their hours end.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |When a critter reaches its food, it sits and munches (1.5s for squirrels, 2s for rabbits), and then the plant is gone. A munching critter holds still, so that's your best moment to catch it, especially a rabbit, which is hard to run down.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |### Tower defense: holes, pee and poop
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |The dog can now change where the burglar is able to go. That's the core idea of **tower defense**: you don't fight the enemy directly, you shape the ground they walk on.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**Holes are speed bumps that add up.** Everyone, burglars and guests, walks around a hole when there's a way around. When there isn't, they walk through it and **trip** (`tripped()`), once per hole. A burglar stumbles for a moment, and a guest costs you −50. On the **second** trip (`TRIPS_TO_GIVE_UP`), they've had enough: a burglar gives up and leaves (+100), and a guest goes home. So the depth of a wall matters more than its length:
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |  gate ▼                         gate ▼                          gate ▼
seedling / sunflower | −50 / −250, and it's gone |  F F G G F F                    F F G G F F                     F F G G F F
seedling / sunflower | −50 / −250, and it's gone |  . . . . . .    one deep →      . . h h . .     two deep →      . h h h h .
seedling / sunflower | −50 / −250, and it's gone |  . . . . . .                    . . . . . .                     . . h h . .
seedling / sunflower | −50 / −250, and it's gone |                                 trips once, gets through        trips twice, gives up (+100)
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**Fewest holes first: Dijkstra instead of BFS.** BFS finds the route with the fewest *steps*, but now we want the fewest *holes*, then the fewest steps. `routeTo()` is **Dijkstra's algorithm**: each step costs 1, and stepping into a hole costs 100 more (`HOLE_DETOUR`). The cheapest route avoids holes whenever it can, even if it's a lot longer, and crosses as few as possible when it can't. BFS is just Dijkstra where every step costs the same. The route also reports how many holes it crosses (`route.holes`), which `chooseEntry()` uses to prefer an entry they can reach cleanly.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |Two more details:
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |- **Re-planning.** Every tile change bumps `state.mapVersion`. Each person remembers the version their route was planned on (`routeVersion`), and `followPath` re-plans when it's out of date. So digging a hole in front of a walking burglar makes them turn.
seedling / sunflower | −50 / −250, and it's gone |- **A hole on a wander point** makes them skip that point instead of walking into it.
seedling / sunflower | −50 / −250, and it's gone |- **Filling a hole.** Dig while standing on a hole and `fillHole()` puts back whatever `MAP` had there and drops its regrow timer. It's free and bumps `mapVersion` like any tile change, so everyone re-plans. Holes stop being permanent decisions: wall off the gate at night, then reopen it before the delivery driver comes.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |Holes cost −15 each and last 3 minutes (`HOLE_TICKS`), longer than other damage, so you can fortify and then nap. A two-deep wall inside the gate takes 6 holes (−90). Guests come every 25–45 seconds (`SPAWN.friend`), and they'll trip on that wall and go home, so it isn't free. The deck can't be dug, so the side entrance can only be mined with poop.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**Two ways in.** Every burglar can use the back door or the window (`W`, left of the door). On the last leg of their walk, `chooseEntry()` runs BFS to both and takes the shortest route that's still open. An entry counts as worse when an awake dog is guarding it (`isGuarded()`, within `GUARD.radius`) or when every route to it crosses holes. They check again every half second (`GUARD.rethinkTicks`), so if you leave the door to cover the window, they turn back toward the door.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |  dog guards door     → go to window
seedling / sunflower | −50 / −250, and it's gone |  holes in front of window → go to door
seedling / sunflower | −50 / −250, and it's gone |  both guarded        → wait at the nearer one; give up after 8s   (+50)
seedling / sunflower | −50 / −250, and it's gone |  holes in front of both  → walk through, trip; 2 trips → give up  (+100)
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |Checking twice a second instead of every tick is a small form of **hysteresis**. Without it, a dog standing halfway between could make a burglar flip targets 60 times a second and jitter in place. That's a classic tower-defense move too: more than one lane, so a single choke point isn't enough.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**Two ways in, too.** Half of normal burglars come through the gate. The other half come around the side of the house onto the deck at the bottom right (`SIDE_SPOT`), and their noise comes from there. Side burglars skip the walk through the yard and head straight for the door or window, so they're faster. Everyone, burglar or friend, remembers where they came from (`from`) and leaves that way when scared off. Sneaky burglars always come through the gate, because they're hiding behind a delivery. A wall of holes at the gate does nothing against a side burglar, so you can't guard both at once.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**Dig, fertilize, water.** `poop()` checks the tile first: on a hole (`h`) it calls `fertilize()` instead of laying a mine, and the hole becomes a fertilized hole (`f`). It still fills in on the hole's regrow timer if you leave it, and digging it fills it right away. Then `pee()` on an `f` calls `plantSeed()`: the tile becomes a seedling (`e`), its regrow timer is dropped, and `state.sprouts` counts down a minute (`SPROUT.growTicks`). Then `updateSprouts()` turns it into a sunflower (`g`) worth +250. Stepping on it, digging it, peeing or pooping on it calls `ruinSprout()`, which puts the original grass back and costs −50 for a seedling or −250 for a sunflower. People can walk over plants, but routing charges them the same detour cost as a hole, so they usually go around. Rachel's walk keeps your plants (`comeHome()` copies them over).
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**Poop is a mine.** You can only go when the `POO` meter is at least 40. It fills over 2½ minutes on its own, and each meal adds 25, so you can lay a mine about once a minute. At 100 the dog goes wherever it's standing (`UH OH`). `poop()` drops `{x, y, t}` into `state.poops`. People don't steer around poop, so it works best on their route between the gate and the door. `steppedInPoop(p)` checks the person's feet against each poop every tick: a burglar runs off (+150), and a friend goes home to clean their shoe (−100). The same mine works on both, so where you put it is a gamble, like barking at the gate. Each poop lasts 5 minutes (`POOP.lastsTicks`), so you can keep about five mines down at once. That's enough to plug the chokepoint your holes funnel burglars into.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**Pee is a slow zone.** Peeing on grass leaves a puddle in `state.puddles` for a minute (`PUDDLE.lastsTicks`). A burglar whose feet are in one (`inPuddle()`) says `ew` and walks at 35% speed for 1.5 seconds after stepping out. Puddles aren't used up like poop, so they're a renewable trap paid for with the bladder meter and the water bowl. So the three traps do three jobs: holes **steer**, pee **slows**, and poop **ends** the attempt.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |## 11. Collision: boxes and tile corners
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**Dog vs. walls.** `dogBlocked()` checks the 4 corners of the dog's *feet* against the tile map. X and Y are checked separately, so pushing diagonally into a fence still slides you along it.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**Dog vs. anyone.** Everyone has a rectangle (`dogBox`, `personBox`), and `overlap()` checks whether two rectangles touch. This is called AABB (axis-aligned bounding box) collision:
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |```js
seedling / sunflower | −50 / −250, and it's gone |a.x < b.x + b.w && a.x + a.w > b.x &&   // overlap horizontally
seedling / sunflower | −50 / −250, and it's gone |a.y < b.y + b.h && a.y + a.h > b.y      // and vertically
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |The same check means opposite things depending on who you touch: +500 for a burglar, −100 for a friend.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |## 12. Scoring
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |All the values are in `POINTS` at the top of `game.js`:
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone || Event | Points |
seedling / sunflower | −50 / −250, and it's gone ||---|---|
seedling / sunflower | −50 / −250, and it's gone || Catch a burglar (you have to be moving) | +500 |
seedling / sunflower | −50 / −250, and it's gone || Guard their way in until a burglar gives up | +50 |
seedling / sunflower | −50 / −250, and it's gone || Bark away an unseen burglar / friend | +400 / −150 |
seedling / sunflower | −50 / −250, and it's gone || Scare a burglar off (3 barks) | +100, plus up to +300 for speed |
seedling / sunflower | −50 / −250, and it's gone || Burglar steps in poop | +150 |
seedling / sunflower | −50 / −250, and it's gone || Run off a burglar while stinky (bark or poop, `stinkyBonus()`) | +250 extra |
seedling / sunflower | −50 / −250, and it's gone || Burglar trips in 2 holes and gives up | +100 |
seedling / sunflower | −50 / −250, and it's gone || Scare the cat back inside | +75 |
seedling / sunflower | −50 / −250, and it's gone || Catch a rabbit | +100 |
seedling / sunflower | −50 / −250, and it's gone || Catch a squirrel | +50 |
seedling / sunflower | −50 / −250, and it's gone || Pee with the bladder meter half full or more | +20 |
seedling / sunflower | −50 / −250, and it's gone || Eat dinner from the food bowl | +50 |
seedling / sunflower | −50 / −250, and it's gone || Drink from the water bowl | +15 |
seedling / sunflower | −50 / −250, and it's gone || Scare a squirrel off a plant it's eating | +25 |
seedling / sunflower | −50 / −250, and it's gone || Bark at a burglar | +25 |
seedling / sunflower | −50 / −250, and it's gone || Get pets from a friend (once each; the kid every 5s, `PET_AGAIN_TICKS`) | +50 |
seedling / sunflower | −50 / −250, and it's gone || Sit for pets while stinky (uses up that friend's pets) | −50 |
seedling / sunflower | −50 / −250, and it's gone || Summer: thirsty, 40s without a drink | −2 every 2s |
seedling / sunflower | −50 / −250, and it's gone || Fall harvest: each healthy bed tile or sunflower when winter starts | +5 |
seedling / sunflower | −50 / −250, and it's gone || Sit by Rachel: a walk that resets the yard (`comeHome()`) | all damage undone, and a negative score goes back to 0 |
seedling / sunflower | −50 / −250, and it's gone || Get pets from a burglar | −100 |
seedling / sunflower | −50 / −250, and it's gone || Napping | +1 / sec |
seedling / sunflower | −50 / −250, and it's gone || Stay quiet, every 10s without a bark | +5, +10, ... up to +25 |
seedling / sunflower | −50 / −250, and it's gone || Tidy yard: a whole day with no trampling or digging | +500 at midnight |
seedling / sunflower | −50 / −250, and it's gone || Squirrel eats a plant / rabbit eats lettuce | −5 / −10 |
seedling / sunflower | −50 / −250, and it's gone || Spook a skunk | −25 every 2s for 2 min (−1500) |
seedling / sunflower | −50 / −250, and it's gone || Hold it with PEE or POO in the red | −2 every 2s, each |
seedling / sunflower | −50 / −250, and it's gone || The cat gets away | −150 |
seedling / sunflower | −50 / −250, and it's gone || Trample plants / tomatoes | −30 / −50 |
seedling / sunflower | −50 / −250, and it's gone || Wreck a lilac (3 passes, `LILAC.hits`) or dig one up | −100 |
seedling / sunflower | −50 / −250, and it's gone || Dig a hole, poop in it, pee on it: a seedling that grows into a sunflower (`SPROUT.growTicks`) | +250 when it blooms |
seedling / sunflower | −50 / −250, and it's gone || Step on, dig, pee or poop on your seedling / sunflower | −50 / −150, and it's gone |
seedling / sunflower | −50 / −250, and it's gone || Wear grass down to mud (6 wear: 1 per walk, 2 per run, 3 per pee) | −5 |
seedling / sunflower | −50 / −250, and it's gone || Pee kills worn grass (a pee spot or a worn path) | −20 |
seedling / sunflower | −50 / −250, and it's gone || Pee or poop on plants, or pee on the deck | −25 |
seedling / sunflower | −50 / −250, and it's gone || A friend steps in poop / trips in a hole (2 trips: they go home) | −100 / −50 |
seedling / sunflower | −50 / −250, and it's gone || Dig a hole / dig up a plant (gone for good) | −15 / −25 |
seedling / sunflower | −50 / −250, and it's gone || Bark at nothing 4+ times in 5s | −10 |
seedling / sunflower | −50 / −250, and it's gone || Any bark at night (8pm–6am, `isNight()`) | −5 |
seedling / sunflower | −50 / −250, and it's gone || Bark at a friend | −50 each |
seedling / sunflower | −50 / −250, and it's gone || Burglar gets inside (takes any package at the door; packages stay about 3 game hours, `PACKAGE_TICKS`) | −1000, or −1500 with a package (`robbedPackage`) |
seedling / sunflower | −50 / −250, and it's gone || Jump on a friend (head-first, moving toward them: `jumpedOn()`) | −250 |
seedling / sunflower | −50 / −250, and it's gone || Eat the burger off the grill (1 in 5: WORTH IT, +1000) | −300 |
seedling / sunflower | −50 / −250, and it's gone || **Fill the bark meter** | **BAD DOG: score to 0, or stays put if it's already below 0** |
seedling / sunflower | −50 / −250, and it's gone || **Scare Rachel off** | **VERY BAD DOG: score flips to negative, or doubles if it's already below 0** |
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**Bad dog is slow.** When the score is below zero, `dogPace()` drops the dog to 60% speed (`BAD_DOG_PACE`). Everyone else keeps their normal speed, so digging yourself into a hole makes it harder to climb out. The halo is the mirror image: it speeds *everything* up.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**Balancing with a simulation.** To answer "does napping pay?", a headless script plays 10 and 30 minutes with no input and adds up every score label. Pure napping comes out around +250 after 10 minutes and +1500 after 30. Burglars cost the most, quiet and nap points earn the most, and the halo doubles the earnings once you pass 1000. Squirrels and burglars come on timers in `SPAWN`, so tuning is mostly changing those ranges and running the script again.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**The fast-scare bonus** slides down over time. The burglar records `shownAt` when they step in, and the bonus is `300 × (1 − elapsed / 600 ticks)`. Scaring them off instantly gets the full +300, and after 10 seconds the bonus is 0. This is a **linear falloff**, a common way to reward speed without a hard cutoff.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**The bladder meter** (`PEE`) is a second resource meter, one that fills instead of draining. It fills on its own over about 2 minutes, and each drink from the bowl adds 40. That makes the bowl a trade-off: +15 now, but you'll need to go sooner. Peeing (`pee()`) looks at the tile under the dog's feet:
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |  adds 3 wear; still under 6     →  y (yellowed spot)   +20 if the meter was half full or more
seedling / sunflower | −50 / −250, and it's gone |  adds 3 wear; reaches 6         →  z (dead straw)      −20   (a pee spot, or grass worn thin)
seedling / sunflower | −50 / −250, and it's gone |  already mud or dead            →  z (dead straw)      −20
seedling / sunflower | −50 / −250, and it's gone |  plants / tomatoes              →  x (torn up)         −25
seedling / sunflower | −50 / −250, and it's gone |  deck                           →  no change           −25
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |The wear count is the memory. A pee spot sits at 3, so a second pee there reaches 6 and kills it. A spot you've walked across twice sits at 2, so one pee there only yellows it. When a tile grows back halfway, its count drops to 3, and when it grows back fully, the count is cleared. Once the meter is in the red (80+), holding it costs −2 every 2 seconds. If it hits 100, the dog has an accident wherever it's standing: no points, and the same grass rules apply. The `POO` meter works the same way, red at 85.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**Meals and cookouts** are scheduled events. `updateMealsAndCookouts(before)` compares the clock before and after each tick and asks "did we just cross 7:00?" That's an **edge trigger**: it fires once at the moment the time passes the mark, not on every tick while it's 7-something. The food bowl and the burger sit two tiles apart on purpose, so dinner and temptation are side by side. The grill tile `R` is solid, so the dog can't stand on it, but its mouth reaches over the edge. Get within 48px and you'll hear `sniff sniff`, and at 14px the burger is gone. One time in five (`WORTH_IT_CHANCE`) it's `WORTH IT` for +1000 instead of −300. On average that's 0.2 × 1000 − 0.8 × 300 = −40, so it's a gamble that slightly loses. With the halo the +1000 doubles and the math flips to +160, a nice reward for getting there.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |The body meters (pee and poop) fill *upward* and sit side by side as short vertical bars. That's `drawUpMeter()`: the bar fills from the bottom, turns its bright color once you're ready to go, and flashes red near full. Keeping them vertical frees the row for a long `BARK` bar, the one meter that can end your game.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**The bark meter** (the long `BARK` bar) shows how annoyed the household is getting. Each bark adds 12. A bark at nothing adds 6 more and a bark at a friend adds 12 more. The meter drains slowly (`BARK_METER.drain`), and above 70 it flashes red. It's a **resource meter**: the drain rate is the real rule, and it limits barking to about one every 2 seconds.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**The quiet bonus** is the other side of the bark meter. The meter punishes barking too much, and this rewards not barking at all. `rewardQuiet()` checks how long it's been since `lastBark`. Every 10 seconds (`QUIET.ticks`), it pays `5 × streak`, and the streak grows to 5. Any bark sets the streak back to 0. This is a **streak multiplier**: a mistake costs more than the next payout, because you also lose the climb back up. A minute of silence pays 100. Barking once at the 50-second mark costs you the +25 payouts you were about to get, plus the climb back up.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |## 13. Angel Doggie (halo mode) and winning at 10k
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |`hasHalo()` is true at 1000+ points, and two lines create the whole mode:
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |```js
seedling / sunflower | −50 / −250, and it's gone |const pace = () => (hasHalo() ? 2 : 1);          // used by moveToward() and the dog
seedling / sunflower | −50 / −250, and it's gone |const n = points > 0 && hasHalo() ? points * 2 : points;   // in award()
seedling / sunflower | −50 / −250, and it's gone |```
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |Every movement in the game goes through `moveToward()` or the dog's own movement code. Multiplying speed in those two places makes the whole world 2× faster at once. Only gains are doubled; penalties stay the same size.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |At **10,000** (`isLegend()`) you win: a "YOU WIN!" banner, and the dog gets flapping wings and leaves a rainbow trail, made from the same particle system as the dirt. You also get fireworks, which are 6 bursts of 24 particles fired in a circle (`fireworks()`).
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |The halo and legend effects check the *current* score, so a BAD DOG takes them away.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |## 14. Sound with no audio files
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |`beep()` uses the Web Audio API to make a **square wave**, the same buzzy tone NES sound chips made. A bark is two quick notes sliding down in pitch. A reward is a rising arpeggio (`tune([523, 659, 784])`, which is C-E-G). The door creak is a sawtooth wave sliding up. Browsers block sound until you press a key, so the audio context is created on the first one.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |## 15. Draw order
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |`draw()` paints in layers, back to front:
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |1. The yard background, including the big tree's trunk.
seedling / sunflower | −50 / −250, and it's gone |2. Everyone, sorted by the y position of their feet. Something lower on screen is "closer to the camera" and gets drawn on top.
seedling / sunflower | −50 / −250, and it's gone |3. The big tree's leaves, drawn *over* people, so the neighbor can walk under it.
seedling / sunflower | −50 / −250, and it's gone |4. The night layer.
seedling / sunflower | −50 / −250, and it's gone |5. Floating text, last, so it's always readable.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |The leaves are drawn once at startup onto their own small canvas (`canopy`) and copied each frame, like the sprites. Drawing about 2,000 single pixels every frame would be wasteful for something that never changes.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |## 16. Seasons (Michigan style)
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |Each new day (4 real minutes, `CLOCK.minutesPerTick = 0.1`) brings the next season, in the order `SEASONS = ['SPRING', 'SUMMER', 'FALL', 'WINTER']`, starting from a random one, so a full year takes 16 minutes. `nextSeason()` runs at midnight, shows a banner, and sets `bgDirty` so the yard redraws in the new colors. The season shows on the second HUD row (or `RAIN` while it's raining). Seasons use the game's days, not the real date, so you actually see them change.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone || Season | Looks | Rules (`WEATHER`) |
seedling / sunflower | −50 / −250, and it's gone ||---|---|---|
seedling / sunflower | −50 / −250, and it's gone || Spring | green grass, rain streaks | Each game hour `updateRain()` may start or stop a shower. Rain waters every fertilized hole (`f`) for you. |
seedling / sunflower | −50 / −250, and it's gone || Summer | yellower grass | Plants grow twice as fast. The water bowl takes twice as long to refill, and 40 seconds without a drink starts `THIRSTY` (−2 every 2s). |
seedling / sunflower | −50 / −250, and it's gone || Fall | orange trees, falling leaves | Squirrels come twice as often. When fall turns into winter, `harvestPoints()` pays +5 for every healthy bed tile and sunflower. |
seedling / sunflower | −50 / −250, and it's gone || Winter | snow, bare trees and beds, snowflakes | Long nights (5pm to 8am in `isNight()` and `darkness()`), so twice as many burglars for longer. Santa only comes in winter, and deliveries are three times as likely, so more packages wait at the door. People and burglars walk 20% slower in the snow (`snowPace()`). There are no plants: the beds are bare dirt, critters have nothing to eat, and sunflowers and seedlings are cleared when winter starts. Walking into a bed gives you muddy paws (−5): your next 12 footprints are brown, and each deck tile you step on while muddy costs −10. Skunks show up half as often. |
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**Turning seasons off.** The SEASONS button at the top of the scoring pop-up (or Y) flips `seasonsOn` and saves it in localStorage (`sadie.seasons`). While it's off, `season()` returns `CLASSIC`: the original green look, none of the season rules, Santa every night (`santaTonight()`), and `nextSeason()` does nothing at midnight.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**Tracks in the snow.** In winter `updateTracks()` drops a footprint every 7 pixels for the dog, visitors, burglars and critters, alternating left and right feet. Each print fades over 40 seconds (`trackTicks`), and `drawTracks()` draws them under everything else. A burglar's trail shows the route they took, so you can see where the next one will probably come through.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |**How the colors work.** `grass()` reads its three colors from `GRASS_LOOK[season()]`, and every tile with a grass base uses it, so the whole yard changes at once. Trees use `CANOPY_LOOK`. The big tree's canopy is pre-drawn once per season into `CANOPIES`, and winter draws bare branches with snow on top instead (`bareBranches()`). In winter, `drawBackground()` also sprinkles snow over every tile except the house. Weather particles (`drawWeather()`) aren't stored anywhere: each flake's position is worked out from `state.tick` and its index, so they cost nothing to keep around.
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |## Things to try next
seedling / sunflower | −50 / −250, and it's gone |
seedling / sunflower | −50 / −250, and it's gone |1. **You come out and yell.** Add an owner sprite that walks out the back door when the bark meter goes red.
seedling / sunflower | −50 / −250, and it's gone |2. **Give the dog a name.** Show it in `drawHud()`.
seedling / sunflower | −50 / −250, and it's gone |3. **Add a bone.** Hide a bone somewhere in the yard that you can dig up, so digging isn't always bad.
seedling / sunflower | −50 / −250, and it's gone |4. **Save a high score** with `localStorage.setItem('best', state.score)`.
