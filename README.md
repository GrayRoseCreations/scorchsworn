# Scorchsworn: Light of the Rift

A co-op fantasy shooter for 1 to 4 players by GrayRose Creations. It is a plain web page. There is nothing to install or build.

- **Put it online:** Settings > Pages > Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
- **Try it on a computer:** run `python3 -m http.server` in this folder and open the address it prints.
- **Test gold:** add `?test` to the address to get a "Test: 1000 gold" button in the pause menu.

| File | What it holds |
| --- | --- |
| `js/data.js` | Weapons, spells, armor, monsters, prices and upgrades. Change numbers here |
| `js/sim.js`, `js/gear.js` | The rules of the world, and what each weapon and spell does |
| `js/world.js`, `js/ground.js` | Maps |
| `js/model.js`, `js/draw.js` | All art, drawn in code |
| `js/audio.js` | Sounds and music, made in code |
| `js/ui.js` | Controls and menus |
| `js/net.js` | What players send each other |
| `js/online.js` | How it travels: lobbies and connections |

## Online play

The host's device runs the game. Firebase only holds the lobby code and the list of open lobbies. After that, devices talk straight to each other. If two devices cannot reach each other, the game goes through Firebase instead, a few times a second.

It uses the Firebase project shared by all Game Hub games. Its settings and database rules live in the `killer-escape` repo, so nothing needs to be set up here.
