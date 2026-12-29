/** @jsxImportSource @opentui/solid */
import type { JSX } from "@opentui/solid";
import { createMemo } from "solid-js";
import { overheadFrame, type Overhead } from "../core/appearance/overhead.ts";
import { Pixels } from "./sprite.tsx";
import { useTheme } from "./theme.tsx";

/** What floats over the column `head`, `width` cells wide: a sleep stays quiet, a heart does not. */
export function OverheadView(props: { kind: Overhead; head: number; width: number }): JSX.Element {
  const theme = useTheme();
  const frame = createMemo(() => overheadFrame(props.kind, props.head, props.width));

  return <Pixels frame={frame()} of={(ink) => (ink === "heart" ? theme.current.error : theme.current.textMuted)} />;
}
