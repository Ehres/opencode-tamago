# Development

OpenCode loads the plugin from source: `index.ts` in the background service,
where tamago does nothing, and `tui.tsx` in the terminal, where it lives. The
devDependencies give the editor and the tests OpenCode's own types and OpenTUI;
at runtime OpenCode provides both.

```sh
pnpm install                      # types for the editor and tsc, nothing at runtime
pnpm test                         # core, the adapter and the PNG importer's scripts/__tests__
bun test view shell               # view snapshots (Bun compiles the Solid JSX)
./node_modules/.bin/tsc --noEmit
```

CI runs all three checks on every push and pull request. The views are
snapshot-tested headless under Bun; the adapter and the colors are verified by
launching OpenCode: open two instances side by side, run some tools in one,
and watch the other's XP follow.

Drawing a Species: generate four 32 x 32 PNGs, one per Stage, and import them
together — `node scripts/import.ts adult.png hatchling.png young.png elder.png`.
The tool deduces one palette of at most sixteen colours from the four images,
maps each onto it, and prints the `palette:` line and the four `pixels:`
blocks to paste into the Species entry in `core/creature/species/<rarity>.ts`.
`--palette "#rrggbb,..."` redraws one stage onto a palette already in place;
`--patch <anchor>` imports a Patch for an Expression. The prompts used to
generate the twenty Species are in [`sprite-prompts.md`](sprite-prompts.md).

The images of the README are drawn from the real views, with made-up
common creatures only, so nothing rare is given away: `bun --preload @opentui/solid/preload scripts/screenshots.tsx`
redraws them after a change to a view or a Sprite.

Layout:

```
index.ts            the empty background-service half OpenCode 2 loads
tui.tsx             wires the layers
shell/              the only layer touching the plugin context and timers: Window mirror, tick and flush loops, actions, dialogs, palette, slots
core/window.ts      what one window does with an event, a tick, a flush or a command
core/tamago.ts      the Tamago read from a Career once: Species, Stage, XP, Sheet, Behavior, Character
core/creature/      what a Tamago is at hatch: the Species catalog, Luck, Sheet, Behavior, Character
core/career/        what it has lived: Career, Delta, merge, hydrate, Stage, count
core/moment/        what it is doing now: Session, events, transition, cadence
core/speech/        what it says: Cues, phrases, Registers, the Voice, Bubbles
core/choices/       Milestones, Draws and Traits
core/roster/        every Career of the machine, and the Bestiary read from them
core/appearance/    how it is drawn: Sprite assembly, frames, anchors, expressions, formatting
core/text/          every phrase the user reads: card, bestiary, toasts, dialogs, palette commands, Moods
core/store/         the pure decisions of the store: lock, retry
adapter/            the only layer touching OpenCode event shapes and the disk
view/               Solid components taking plain props, returning JSX
```

Each folder's tests sit in its `__tests__/`.

`AGENTS.md` holds the rules for changing the plugin, `CONTEXT.md` the
vocabulary, and `IDEAS.md` the backlog of things it could do next.
