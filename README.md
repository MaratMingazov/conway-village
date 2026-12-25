# Life: Village

*A quiet island that lives by itself.*

Inspired by [Conway's Game of Life](https://en.wikipedia.org/wiki/Conway%27s_Game_of_Life).

### [▶ Play in your browser](https://maratmingazov.github.io/conway-village/)

[![Life: Village, a small floating island with houses, windmills, a lake and a flower garden at sunset](docs/preview.jpg)](https://maratmingazov.github.io/conway-village/)

Every tile of the island is alive or empty, and every few seconds the island changes by three simple
rules:

- 🌱 an empty tile with exactly 3 living neighbours comes alive
- 🌳 a living tile with 2 or 3 living neighbours lives on
- 🍂 any other living tile fades away

Nobody tells the island what to build. Grass grows into trees where life settles down, and some shapes
turn into something else.

There is no score, no timer and no way to lose. Watch it, or click a tile to plant life. The ♪ button
turns on calm music.

## Try it

Press Pause, plant a shape on free land, press Resume.

| Plant this | And see |
|:---:|---|
| 🟩⁠🟩<br>🟩⁠🟩 | <img src="docs/houses.jpg" width="450" alt="Four trees, then four tents, then four log cabins, then four houses with smoking chimneys"><br>Four together: grass grows into trees, then people come with tents, build log cabins and then houses |
| 🟩⁠🟩⁠🟩 | <img src="docs/windmill.jpg" width="300" alt="A windmill between two patches of golden wheat"><br>Three in a row: a windmill among the wheat |
| ⬜⁠🟩⁠🟩⁠⬜<br>🟩⁠⬜⁠⬜⁠🟩<br>⬜⁠🟩⁠🟩⁠⬜<br><br>⬜⁠🟩⁠🟩⁠⬜<br>🟩⁠⬜⁠⬜⁠🟩<br>🟩⁠⬜⁠⬜⁠🟩<br>⬜⁠🟩⁠🟩⁠⬜ | <img src="docs/lakes.jpg" width="450" alt="A small lake and a bigger one, with reeds and trees on the shore"><br>A ring of six or eight: a lake appears inside |
| ⬜⁠🟩⁠⬜⁠⬜⁠🟩<br>🟩⁠⬜⁠⬜⁠⬜⁠⬜<br>🟩⁠⬜⁠⬜⁠⬜⁠🟩<br>🟩⁠🟩⁠🟩⁠🟩⁠⬜ | <img src="docs/sheep.jpg" width="300" alt="A flock of white and black sheep running across the grass"><br>A lightweight spaceship: a flock of sheep runs across the island |

Some shapes hide surprises. Can you find them?

---

The project is free and non-commercial, with no ads and nothing to buy. If you enjoy it, you can support
me with a ⭐ on this repository or [buy me a coffee ☕](https://ko-fi.com/maratmingazov). It would make me
really happy!

## How it's made

Plain JavaScript modules and [Three.js](https://threejs.org/), with no build step.

The main rule of the project: the picture depends on the cells, the cells never depend on the picture.
Take away the houses and the trees, and what is left is the ordinary Game of Life. Every generation the
game looks for known shapes on the field, and that's how it knows where to put a windmill.

To run it yourself:

```sh
python3 -m http.server 8000   # then open http://localhost:8000
```

## Credits

- Music: *Peaceful Days* by Juhani Junkala, from [JRPG Pack 4 Calm](https://opengameart.org/content/jrpg-pack-4-calm) (CC0)
- Font: [Futura Handwritten](https://www.dafont.com/futurahandwritten.font) by Billy Snyder (free)
- 3D: [Three.js](https://threejs.org/) (MIT)

The code is under the [MIT License](LICENSE).
