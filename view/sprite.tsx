/** @jsxImportSource @opentui/solid */
import type { ThemeColors } from "./theme.tsx";
import { RGBA } from "@opentui/core";
import type { JSX } from "@opentui/solid";
import { Index, createMemo } from "solid-js";
import { paletteOf } from "../core/creature/catalog.ts";
import type { SpeciesId } from "../core/creature/species.ts";
import type { Grown } from "../core/appearance/bodies.ts";
import { EGG_PALETTE } from "../core/appearance/palette.ts";
import { frameAt, heartFrame } from "../core/appearance/sprites.ts";
import type { Cell, Frame, Ink } from "../core/appearance/pixels.ts";
import { MARK, markOf } from "../core/appearance/marks.ts";
import { frameIndex } from "../core/moment/cadence.ts";
import type { Activity } from "../core/moment/session.ts";
import type { Tamago } from "../core/tamago.ts";

const FULL = "█";
const UPPER = "▀";
const LOWER = "▄";

/** The whole rendering rule. A bg is set only under an opaque bottom pixel, so no rectangle ever shows. */
export function glyphOf<I>(cell: Cell<I>): { glyph: string; fg: I | null; bg: I | null } {
  if (cell.letter !== undefined) return { glyph: cell.letter.char, fg: cell.letter.ink, bg: cell.bottom };
  if (cell.top !== null && cell.bottom !== null) {
    return cell.top === cell.bottom ? { glyph: FULL, fg: cell.top, bg: null } : { glyph: UPPER, fg: cell.top, bg: cell.bottom };
  }
  if (cell.top !== null) return { glyph: UPPER, fg: cell.top, bg: null };
  if (cell.bottom !== null) return { glyph: LOWER, fg: cell.bottom, bg: null };
  return { glyph: " ", fg: null, bg: null };
}

/** A Frame as half-blocks, each Ink painted by `of`: the one place cells become spans. */
export function Pixels<I>(props: { frame: Frame<I>; of: (ink: I) => RGBA | undefined }): JSX.Element {
  return (
    <box flexDirection="column" flexShrink={0}>
      <Index each={props.frame}>
        {(row) => (
          <text>
            <Index each={row()}>
              {(cell) => {
                // Index hands back a signal, not a value: reading it in a plain
                // statement here would freeze on the first Frame forever. Each of
                // these must be its own memo so `cell()` is read inside a tracked
                // scope and the span keeps repainting as the Frame changes.
                const drawn = createMemo(() => glyphOf(cell()));
                const style = createMemo(() => {
                  const shown = drawn();
                  const of = props.of;
                  const fg = shown.fg === null ? undefined : of(shown.fg);
                  const bg = shown.bg === null ? undefined : of(shown.bg);
                  return {
                    ...(fg === undefined ? {} : { fg }),
                    ...(bg === undefined ? {} : { bg }),
                  };
                });
                return <span style={style()}>{drawn().glyph}</span>;
              }}
            </Index>
          </text>
        )}
      </Index>
    </box>
  );
}

/**
 * The Sprite of a Tamago for an Activity at a moment of the clock: the heart
 * while petted, else the Frame the Behavior's cadence lands on. Frames are
 * cached in core, so the memo hands back the same reference for the same
 * frame and a tick that changes nothing re-renders nothing. The colour an Ink
 * paints as is its own memo, computed once per Species and theme, never per
 * cell. No Activity changes the Palette: a mood is told by the eyes, the
 * Motion and what floats above.
 */
export function Sprite(props: {
  tamago: Tamago;
  activity: Activity;
  clock: number;
  heart: boolean;
  theme: ThemeColors;
  badge: boolean;
}): JSX.Element {
  const frame = createMemo((): Frame => {
    const t = props.tamago;
    const mark = markOf(t.traits);
    return props.heart
      ? heartFrame(t.species.id, t.stage, t.temperament, mark, props.badge)
      : frameAt(t.species.id, t.stage, props.activity, frameIndex(props.activity, props.clock, t.behavior), mark, props.badge);
  });

  const colours = createMemo((): { of: (ink: Ink) => RGBA | undefined } => {
    const palette = props.tamago.stage === "egg" ? EGG_PALETTE : paletteOf(props.tamago.species.id);
    const drawn = palette.map((value) => RGBA.fromHex(value));
    // The mark itself carries no colour (core is colour-free): the Trait it marks names a theme key,
    // and this is the one place that key becomes an RGBA.
    const marked = markOf(props.tamago.traits);
    const markColor = marked === undefined ? "success" : (MARK[marked]?.color ?? "success");
    const painted: Record<"mark" | "badge" | "heart", RGBA> = {
      mark: props.theme[markColor],
      badge: props.theme.warning,
      heart: props.theme.error,
    };
    return { of: (ink) => (typeof ink === "number" ? drawn[ink] : painted[ink]) };
  });

  return <Pixels frame={frame()} of={colours().of} />;
}

/**
 * A Species at a Stage with no Tamago behind it, as the Bestiary shows one:
 * idle at the median cadence, no mark, no badge. As a silhouette every Ink is
 * the one muted colour, so the shape shows and the drawing does not.
 */
export function Specimen(props: { species: SpeciesId; stage: Grown; clock: number; theme: ThemeColors; silhouette: boolean }): JSX.Element {
  const frame = createMemo((): Frame => frameAt(props.species, props.stage, "idle", frameIndex("idle", props.clock)));

  const colours = createMemo((): { of: (ink: Ink) => RGBA | undefined } => {
    if (props.silhouette) {
      const shade = props.theme.textMuted;
      return { of: () => shade };
    }
    const palette = paletteOf(props.species).map((value) => RGBA.fromHex(value));
    return { of: (ink) => (typeof ink === "number" ? palette[ink] : undefined) };
  });

  return <Pixels frame={frame()} of={colours().of} />;
}
