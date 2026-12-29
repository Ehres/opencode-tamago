# opencode-tamago

A terminal tamagotchi that lives in the OpenCode sidebar. It reacts to what
your session is doing, and grows over weeks from the work you do across all
your projects.

![Three creatures in the OpenCode sidebar: a cat at work, a frog asking for a permission, an owl asleep](docs/images/sidebar.svg)

Zero upkeep: nothing to feed, nothing dies. No model, no network, and it never
reads your prompts.

## Install

It needs OpenCode 2. Clone it anywhere, there is no build step:

```sh
git clone https://github.com/Ehres/opencode-tamago.git
```

then add its absolute path to `plugins` in `~/.config/opencode/opencode.jsonc`:

```jsonc
"plugins": ["/absolute/path/to/opencode-tamago"]
```

## Raise it

- **It lives your session.** It thinks, works, waits for your permission,
  winces when a tool fails, falls asleep when you leave, and says a word about
  it now and then.
- **It grows.** Prompts, tools and edited files earn XP, from egg to
  hatchling, young, adult and elder. Errors cost nothing.
- **It has a character.** Its temperament is drawn at the hatch, your habits
  give it a vocation, and it picks up traits you choose along the way.
- **It is one of twenty.** Every egg hatches into a species, some much rarer
  than others. Raise your creature to elder to earn the next egg.

The bestiary keeps track of the ones you have met. The others stay in the
shadows until they hatch.

![The bestiary: four species discovered out of twenty, and the silhouette of one still unknown](docs/images/bestiary.svg)

## Commands

In the command palette, under `Tamago`:

| Command           | What it does                                  |
| ----------------- | --------------------------------------------- |
| `show card`       | its identity, character and progress          |
| `pet`             | makes it happy for a moment                   |
| `bestiary`        | the species you met, and all your creatures   |
| `choose a trait`  | keeps one of the traits it offers             |
| `rename`          | gives it a name                               |
| `hatch a new egg` | once every creature you have is an elder      |
| `toggle bubbles`  | mutes or unmutes it                           |
| `language`        | English or French                             |

## More

- [How it works](docs/mechanics.md): every rule and number, spoilers included
- [Development](docs/development.md): tests, layout, drawing a species

Your creatures live in `~/.local/share/opencode-tamago/`, and nowhere else.

## License

[MIT](LICENSE)
