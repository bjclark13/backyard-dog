# Backyard Dog: how it works

Open `index.html` in a browser. There's no build step and nothing to install.

```
backyard-dog/
├── index.html   page shell, CSS, controls list, loads game.js
└── game.js      the whole game (~600 lines)
```

## 1. The big idea: a game loop

Every real-time game runs the same loop, about 60 times a second:

```
        ┌──────────────────────────────┐
        │  read input (what's held?)   │
        ▼                              │
   update(): move things, check  ──────┤   "simulation"
   collisions, award points            │
        │                              │
        ▼                              │
   draw(): paint the current state ────┘   "rendering"
```

`update()` changes data. `draw()` only reads data and paints it. They stay separate on purpose. If drawing changed game state, a faster monitor would make the game run differently.

That's what the `frame()` function at the bottom of `game.js` does:

```js
acc += now - last;                 // how much real time passed
while (acc >= STEP_MS) {           // run as many 1/60s steps as fit
  update();
  acc -= STEP_MS;
}
draw();
requestAnimationFrame(frame);      // browser calls us again next screen refresh
```

This is called a **fixed timestep**. Real time builds up in `acc`, and the simulation always moves in exact 1/60-second steps. Speeds like "the dog moves 1 pixel per step" then mean the same thing on a 60Hz laptop and a 144Hz gaming monitor.

## 2. Getting the 8-bit look

The canvas is only **256×208 pixels**, about the resolution of an NES. CSS stretches it 3× bigger:

```css
canvas { width: min(96vw, 768px); image-rendering: pixelated; }
```

`image-rendering: pixelated` tells the browser to make each pixel a sharp square when it scales up, rather than blurring it. That one line produces most of the retro look.

## 3. Sprites drawn as text

Rather than loading image files, every character is drawn as a grid of letters in `ART`:

```js
'.........kkkekkk',   // k = black fur, e = eye, n = nose
'.........kkkkkkn',
'k........gkkkkk.',   // g = gray highlight (ear)
'.k.kkkkkkkkkkp..',   // p = pink tongue
'..kkkkkkkkkkw...',   // w = white chest patch (very lab/pittie)
```

`.` means transparent. Each letter maps to a color in `PALETTE`.

At startup, `bake()` turns each grid into a tiny offscreen canvas, once facing right (`R`) and once mirrored (`L`). Drawing the dog each frame is then a single fast `drawImage` call, not 192 separate rectangles.

Walking animation is two frames, `dogA` and `dogB`, that differ only in leg rows. The code switches between them every few steps.

To change how your dog looks, edit the letters. If your dog has a gray muzzle, add a `g` near the nose.

## 4. The yard is a tile map

```js
const MAP = [
  'FFFFFFFGGFFFFFFF',   // fence with gate (burglar entrance)
  'T..............T',   // trees (squirrel homes)
  '.PP..........PP.',   // plant beds on the sides
  '.PP...MMMM...PP.',   // tomatoes in the middle
  ...
  'HHHHHHHDDHHHHHHH',   // house with back door
];
```

The yard is a 16×12 grid of 16-pixel tiles. Each letter has a drawing function in `TILE_ART` built from small rectangles and dots.

Two things worth knowing:

- **Pre-rendering.** The whole yard is painted once onto a hidden canvas (`bg`) and copied to the screen each frame. It's only repainted when `state.bgDirty` is true, which happens when a tile changes.
- **The map can change.** When the dog tramples tomatoes, `setTile()` changes `M` to `x` (torn-up dirt) and flags the background dirty. Digging turns grass `.` into a hole `h`. Damage stays for the rest of the game, which is also why you can't lose points twice on the same tile.

## 5. All the game's data lives in `state`

```js
state = {
  score, tick,
  tiles,              // the mutable copy of MAP
  dog:  { x, y, dir, mode, ... },
  squirrels: [],      // 0–2 at a time
  burglar: null,      // or one object
  spots: [],          // smells to sniff
  floats: [],         // "+100" text that rises and fades
  particles: [],      // dirt and dust
};
```

`reset()` builds a fresh one, so restarting with R just calls `reset()`. Keeping everything in one object makes the game easy to reason about. If something looks wrong, `console.log(state)` shows the whole picture.

## 6. Input: held keys vs. key presses

There are two kinds of input, handled in two ways:

| Kind | Example | How |
|---|---|---|
| Continuous | arrows, Shift | `keydown` adds to the `held` Set and `keyup` removes. `updateDog()` asks `held.has('arrowleft')` every frame. |
| One-shot | B, S, D, N | handled directly in the `keydown` listener. `e.repeat` is ignored so holding B doesn't machine-gun bark. |

## 7. The dog is a state machine

`dog.mode` is always exactly one of these:

```
          arrows             S / D
  idle ◄──────────► walk ──────────► sniff / dig ──(timer runs out)──► idle
   │  ▲                                    (can't move while busy)
 N │  │ N or arrows
   ▼  │
   nap   (+1 point every 2s, but you're blind to burglars)
```

`updateDog()` starts with "what mode am I in?" and does only what that mode allows. This pattern keeps you from writing a mess of booleans like `isSniffing && !isNapping && ...`.

## 8. Collision: boxes and tile corners

**Dog vs. walls.** Before moving, `dogBlocked()` checks the four corners of the dog's *feet* against the tile map. If any corner lands on a solid tile (`F G H D T`), the move is cancelled. X and Y are checked separately, so pushing diagonally into a fence still slides you along it.

**Dog vs. squirrel/burglar.** Each thing has a rectangle, and `overlap()` checks whether two rectangles touch. This is called AABB (axis-aligned bounding box) collision, and it's how most 2D games handle hits:

```js
a.x < b.x + b.w && a.x + a.w > b.x &&   // overlap horizontally
a.y < b.y + b.h && a.y + a.h > b.y      // and vertically
```

## 9. Simple AI: seek and flee

Both NPCs use one helper, `moveToward(thing, targetX, targetY, speed)`. Behavior comes from picking a **target** each frame:

**Squirrel**
- Roams: walks toward a random point and picks a new one when it arrives.
- Flees: if the dog is close, the target is the point *opposite* the dog. A sine wobble keeps it from running in a dead-straight line.
- Goes home: after about 10 seconds it heads back to its tree and disappears.

Squirrels move at 1.5, the dog walks at 1.0 and chases at 1.9. That's why you need Shift to catch one. The game's difficulty mostly comes from tuning numbers like these.

**Burglar**
- Spawns at the gate about every 25–40 seconds and walks a 2-point path to the back door.
- A bark within range freezes the burglar for 1.5s (`frozen`) and gives +25.
- Touch the burglar for +500. If the burglar reaches the door, you lose 200.

## 10. Scoring

All the point values sit in one table at the top of `game.js`. Change them there:

| Event | Points |
|---|---|
| Catch a burglar | +500 |
| Catch a squirrel | +100 |
| Bark at a burglar | +25 |
| Sniff a smell spot (wavy lines) | +15 |
| Napping | +1 / 2 sec |
| Trample plants | −10 |
| Trample tomatoes | −20 |
| Dig a hole | −15 |
| Dig up the garden | −25 |
| Bark at nothing 4+ times in 5s | −10 |
| Burglar gets inside | −200 |

At **1000** a golden halo appears over the dog's head (`HALO_SCORE`). If your score drops below 1000 again, you lose the halo. Angels have standards.

## 11. Sound with no audio files

`beep()` uses the Web Audio API to make a **square wave**, the same buzzy tone NES sound chips made. A bark is two quick square notes sliding down in pitch. A reward is a rising arpeggio (`tune([523, 659, 784])`, which is C-E-G). Browsers block sound until the user interacts, so the audio context is created on the first key press.

## 12. Draw order (who's in front?)

In `draw()`, the dog, squirrels and burglar are sorted by the y position of their feet before drawing. Something lower on screen is "closer to the camera" and gets drawn on top. That's how a squirrel can pass in front of or behind the dog without looking wrong.

## Things to try next

These are good next steps, roughly from easiest to hardest:

1. **Give the dog a name.** Add a `DOG_NAME` constant and show it in `drawHud()`.
2. **Tune difficulty.** Change the squirrel flee speed (1.5) or the burglar walk speed (0.4).
3. **Add a bone.** Make a sniff spot sometimes hide a bone you can dig up for points, so digging isn't always bad.
4. **Day/night.** Draw a translucent dark rectangle over the yard that changes with `state.tick`. Burglars only come at night.
5. **Save a high score** with `localStorage.setItem('best', state.score)`.
