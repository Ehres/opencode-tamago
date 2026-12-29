/** @jsxImportSource @opentui/solid */
import { RGBA } from "@opentui/core";
import type { JSX } from "@opentui/solid";
import { createMemo } from "solid-js";
import { BUBBLE_COLORS, STYLE_OF, bubbleFrame, type BubbleInk } from "../core/appearance/bubble.ts";
import type { Bubble } from "../core/speech/voice.ts";
import { Pixels } from "./sprite.tsx";

/** A Bubble in the style of its Cue, `width` cells wide, its tail on the column `head`. */
export function BubbleView(props: { bubble: Bubble; head: number; width: number }): JSX.Element {
  const frame = createMemo(() => bubbleFrame(props.bubble.cue, props.bubble.text, props.head, props.width));
  const colours = createMemo((): { of: (ink: BubbleInk) => RGBA | undefined } => {
    const colors = BUBBLE_COLORS[STYLE_OF[props.bubble.cue]];
    return {
      of: (ink) => {
        const value = colors[ink];
        return value === undefined ? undefined : RGBA.fromHex(value);
      },
    };
  });

  return <Pixels frame={frame()} of={colours().of} />;
}
