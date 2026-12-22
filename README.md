# The Puppeteer's Dawn

[![make.fun competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![The Puppeteer's Dawn rank](https://make.fun/badge/best-escape-room-game-20261221-1600/buahrasa01-hub/puppeteers-dawn-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![The Puppeteer's Dawn reward](https://make.fun/badge/best-escape-room-game-20261221-1600/buahrasa01-hub/puppeteers-dawn-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

An escape room built for **make.fun**.

## Story
As a lamplit wayang workshop wakes, the dalang's puppets stir — and the great workshop
door seals itself shut behind you. Dawn is breaking outside; by the time the sun fully
rises the workshop will be locked forever. Read the batik, ring the gongs, and bend the
shadow to your will before the sky turns gold.

## How to play
You have **600 seconds**. Unlock three seals on the door to win:
1. **Batik chest (keypad)** — count the wayang motifs on the batik — flowers, dots,
   waves, moons — and dial those four numbers on the chest keypad to get a mallet and a note.
2. **Gong melody (dial)** — the note lists the gong names to strike, in order. Use the
   mallet on the gong dial; a wrong note resets the melody. A keris key falls free when
   you finish.
3. **Lamp shadow + keris key** — rotate the lamp to align the shadow with the door's lock,
   then fit the keris key. The door swings open.
Pick up the **oil flask** and use it on the lamp to add 60 seconds to the clock.

## Controls
- **Click / tap** — interact with hotspots, inventory, keypad and the HUD buttons.
- **1–9, 0** — enter the keypad code.
- **H** / Hint button — spend a hint (3 total) to highlight the next goal.
- **P** / Pause button — pause the dawn timer.
- **M** / Mute button — toggle sound.
- **Tab / arrows + Enter** — keyboard-focus navigation of hotspots.
- **Escape** — close a panel or keypad, or pause.

## Run
Open `game/index.html` in a browser (ES modules, no server needed), or serve it:

```
node serve.ts
```

then open http://localhost:8080.

Screenshot states: `#title`, `#play`, `#keypad`, `#win`.

Entered on **make.fun**.
