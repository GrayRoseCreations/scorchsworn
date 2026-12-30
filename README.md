# Scorchsworn: Light of the Rift

A co-op fantasy shooter for 1 to 4 players by GrayRose Creations. It is a plain web page. There is nothing to install or build.

- **Put it online:** Settings > Pages > Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
- **Try it on a computer:** run `python3 -m http.server` in this folder and open the address it prints.
- **Test gold:** add `?test` to the address to get test buttons in the pause menu: 1000 gold, or level 60 with every rune.

| File | What it holds |
| --- | --- |
| `js/data.js` | Weapons, spells, armor, monsters, prices and upgrades. Change numbers here |
| `js/sim.js`, `js/gear.js` | The rules of the world, and what each weapon and spell does |
| `js/world.js`, `js/ground.js` | Maps |
| `js/model.js`, `js/draw.js` | All art, drawn in code |
| `js/runes.js`, `js/effects.js` | Every rune and combo, and what they do |
| `js/capes.js`, `js/cape.js` | Award capes and how they are earned, and the cloth itself |
| `js/art.js`, `js/worker.js`, `js/light.js` | Paints sprites in the background, and lights the scene |
| `js/audio.js` | Sounds and music, made in code |
| `js/ui.js` | Controls and menus |
| `js/net.js` | What players send each other |
| `js/online.js` | How it travels: lobbies and connections |
| `js/stats.js` | Counts what each weapon, spell, rune and armor piece does, for the owner's sheet |

## Online play

The host's device runs the game. Firebase only holds the lobby code and the list of open lobbies. After that, devices talk straight to each other. If two devices cannot reach each other, the game goes through Firebase instead, a few times a second.

It uses the Firebase project shared by all Game Hub games. Its settings and database rules live in the `killer-escape` repo, so nothing needs to be set up here.

## Graphics

The game uses the graphics card for light when it can. A device that can't keep up steps down to lighter graphics by itself. Add `?plain` to the address to force the light version, or `?max` to keep everything on.
