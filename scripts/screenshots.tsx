/** @jsxImportSource @opentui/solid */
// scripts/screenshots.tsx — draws the README images from the real views, with made-up Careers.
//
//   bun --preload @opentui/solid/preload scripts/screenshots.tsx
//
// Writes docs/images/*.svg. Common Species only: the rarer ones are for the player to discover.
// A real capture of the terminal would show someone's sessions, and age with every redraw.
import { RGBA, type CapturedFrame, type CapturedSpan } from "@opentui/core";
import { testRender, type JSX } from "@opentui/solid";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { freshCareer, type Career } from "../core/career/career.ts";
import { STAGES, WEIGHTS, type StageId } from "../core/career/stage.ts";
import { pace, type SpeciesId } from "../core/creature/species.ts";
import type { Activity } from "../core/moment/session.ts";
import { bestiary } from "../core/roster/bestiary.ts";
import { tamago } from "../core/tamago.ts";
import { BestiaryView } from "../view/bestiary.tsx";
import { LanguageProvider } from "../view/language.tsx";
import { SIDEBAR_WIDTH, SidebarView } from "../view/sidebar.tsx";
import { ThemeProvider, type Theme } from "../view/theme.tsx";

const OUT = join(import.meta.dirname, "..", "docs", "images");

/** A cell twice as tall as wide, so a half-block is a square pixel. */
const CELL_WIDTH = 8;
const CELL_HEIGHT = 16;
const PADDING = 16;
const FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const BACKGROUND = "#1a1b26";

/** Tokyo Night, standing in for the theme OpenCode resolves at runtime. */
const THEME: Theme = {
  current: {
    text: RGBA.fromHex("#c0caf5"),
    textMuted: RGBA.fromHex("#737aa2"),
    primary: RGBA.fromHex("#7aa2f7"),
    secondary: RGBA.fromHex("#7dcfff"),
    accent: RGBA.fromHex("#bb9af7"),
    success: RGBA.fromHex("#9ece6a"),
    warning: RGBA.fromHex("#e0af68"),
    error: RGBA.fromHex("#f7768e"),
    diffAdded: RGBA.fromHex("#73daca"),
  },
};

/** A made-up Career of this Species, with just the sessions its Stage takes. */
function career(species: SpeciesId, stage: StageId, hatchedAt: number): Career {
  const threshold = STAGES.find((one) => one.id === stage)?.xp ?? 0;
  return { ...freshCareer(hatchedAt), species, sessions: Math.ceil(threshold / pace(species) / WEIGHTS.sessions) };
}

function hex(color: RGBA): string {
  const [r, g, b] = color.toInts();
  return `#${[r, g, b].map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

function rect(x: number, y: number, width: number, height: number, fill: string): string {
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}"/>`;
}

function escaped(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

/** Blocks and rules as rectangles, seamless whatever the reader's font; every word pinned to its columns. */
function drawSpan(span: CapturedSpan, column: number, y: number): string[] {
  const x = column * CELL_WIDTH;
  const fg = hex(span.fg);
  const out: string[] = [];
  if (span.bg.a > 0) out.push(rect(x, y, span.width * CELL_WIDTH, CELL_HEIGHT, hex(span.bg)));

  for (const { 0: run, index } of span.text.matchAll(/█+|▀+|▄+|│|[^\s█▀▄│]+/g)) {
    const left = x + index * CELL_WIDTH;
    const width = run.length * CELL_WIDTH;
    if (run[0] === "█") out.push(rect(left, y, width, CELL_HEIGHT, fg));
    else if (run[0] === "▀") out.push(rect(left, y, width, CELL_HEIGHT / 2, fg));
    else if (run[0] === "▄") out.push(rect(left, y + CELL_HEIGHT / 2, width, CELL_HEIGHT / 2, fg));
    else if (run === "│") out.push(rect(left + CELL_WIDTH / 2, y, 1, CELL_HEIGHT, fg));
    else out.push(`<text x="${left}" y="${y + 12}" textLength="${width}" lengthAdjust="spacingAndGlyphs" fill="${fg}">${escaped(run)}</text>`);
  }
  return out;
}

function svg(frame: CapturedFrame, label: string): string {
  const filled = frame.lines.findLastIndex((line) => line.spans.some((span) => span.text.trim() !== ""));
  const lines = frame.lines.slice(0, filled + 1);
  const width = frame.cols * CELL_WIDTH + PADDING * 2;
  const height = lines.length * CELL_HEIGHT + PADDING * 2;

  const drawn = lines.flatMap((line, row) => {
    let column = 0;
    return line.spans.flatMap((span) => {
      const shapes = drawSpan(span, column, row * CELL_HEIGHT);
      column += span.width;
      return shapes;
    });
  });

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escaped(label)}">`,
    `<rect width="${width}" height="${height}" rx="8" fill="${BACKGROUND}"/>`,
    `<g transform="translate(${PADDING} ${PADDING})" font-family="${FONT}" font-size="13" shape-rendering="crispEdges">`,
    ...drawn,
    "</g>",
    "</svg>",
    "",
  ].join("\n");
}

/** Renders `node`, presses `keys` in it, and writes what it shows. */
async function shoot(
  name: string,
  label: string,
  size: { width: number; height: number },
  node: () => JSX.Element,
  keys: readonly "ARROW_DOWN"[] = [],
): Promise<void> {
  const setup = await testRender(
    () => (
      <ThemeProvider theme={THEME}>
        <LanguageProvider language="en">{node()}</LanguageProvider>
      </ThemeProvider>
    ),
    size,
  );
  await setup.renderOnce();
  for (const key of keys) await setup.mockInput.pressKey(key);
  await setup.renderOnce();

  writeFileSync(join(OUT, `${name}.svg`), svg(setup.captureSpans(), label));
  setup.renderer.destroy();
}

/** One sidebar, as a session in this Activity shows it. */
function Sidebar(props: { species: SpeciesId; stage: StageId; activity: Activity; says?: string }): JSX.Element {
  return (
    <box width={SIDEBAR_WIDTH} flexShrink={0} justifyContent="flex-end">
      <SidebarView
        name="Tamago"
        session={{ activity: props.activity, since: 0, busy: props.activity === "working" }}
        tamago={{ ...tamago(career(props.species, props.stage, 0)), choices: [] }}
        clock={0}
        heart={false}
        {...(props.says === undefined ? {} : { bubble: { cue: "permission", text: props.says, since: 0, until: 1 } })}
      />
    </box>
  );
}

mkdirSync(OUT, { recursive: true });

await shoot(
  "sidebar",
  "Three creatures in the OpenCode sidebar: a cat at work, a frog asking for a permission, an owl asleep",
  { width: SIDEBAR_WIDTH * 3, height: 21 },
  () => (
    <box flexDirection="row" height={21}>
      <Sidebar species="cat" stage="adult" activity="working" />
      <Sidebar species="frog" stage="adult" activity="waiting" says="Ribbit? May I?" />
      <Sidebar species="owl" stage="adult" activity="sleeping" />
    </box>
  ),
);

const roster = [career("duck", "adult", 4), career("cat", "elder", 1), career("owl", "elder", 2), career("frog", "elder", 3)];
/** How far below the duck, where the bestiary opens, the Species left in the shadows is. */
const TO_THE_UNKNOWN = 8;

await shoot(
  "bestiary",
  "The bestiary: four species discovered out of twenty, and the silhouette of one still unknown",
  { width: 60, height: 33 },
  () => (
    <BestiaryView entries={bestiary(roster)} tamagos={roster.map((one) => tamago(one))} active={0} clock={0} now={0} onSelect={() => {}} />
  ),
  Array.from({ length: TO_THE_UNKNOWN }, () => "ARROW_DOWN" as const),
);

process.exit(0);
