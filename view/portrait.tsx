/** @jsxImportSource @opentui/solid */
import type { ThemeColors } from "./theme.tsx";
import type { JSX } from "@opentui/solid";
import type { Activity } from "../core/moment/session.ts";
import type { Tamago } from "../core/tamago.ts";
import { Sprite } from "./sprite.tsx";

/**
 * The Sprite, `margin` columns from the left, and what floats above it: the
 * heart of a pet, a Bubble, or the Z of its sleep. Without any the block does not exist, so
 * the footer keeps the Sprite's own height.
 */
export function Portrait(props: {
  tamago: Tamago;
  activity: Activity;
  clock: number;
  heart: boolean;
  theme: ThemeColors;
  badge: boolean;
  margin: number;
  above?: JSX.Element;
}): JSX.Element {
  return (
    <box flexDirection="column">
      {props.above}
      <box paddingLeft={props.margin}>
        <Sprite
          tamago={props.tamago}
          activity={props.activity}
          clock={props.clock}
          heart={props.heart}
          theme={props.theme}
          badge={props.badge}
        />
      </box>
    </box>
  );
}
