/** @jsxImportSource @opentui/solid */
import type { JSX } from "@opentui/solid";
import { Match, Switch, createMemo } from "solid-js";
import { SPRITE_WIDTH } from "../core/appearance/pixels.ts";
import { headOf } from "../core/appearance/sprites.ts";
import type { Session } from "../core/moment/session.ts";
import type { Tamago } from "../core/tamago.ts";
import type { Bubble } from "../core/speech/voice.ts";
import { BubbleView } from "./bubble.tsx";
import { OverheadView } from "./overhead.tsx";
import { Portrait } from "./portrait.tsx";
import { useTheme } from "./theme.tsx";

/** The real sidebar, measured 2026-09-25. The Sprite is centred in it. */
export const SIDEBAR_WIDTH = 37;
const MARGIN = Math.floor((SIDEBAR_WIDTH - SPRITE_WIDTH) / 2);

export function SidebarView(props: {
  name: string;
  session: Session;
  tamago: Tamago;
  clock: number;
  bubble?: Bubble;
  heart: boolean;
}): JSX.Element {
  const theme = useTheme();
  const head = createMemo(() => MARGIN + headOf(props.tamago.species.id, props.tamago.stage).x);

  return (
    <Portrait
      tamago={props.tamago}
      activity={props.session.activity}
      clock={props.clock}
      heart={props.heart}
      theme={theme.current}
      badge={props.tamago.choices.length > 0}
      margin={MARGIN}
      above={
        <Switch>
          <Match when={props.heart}>
            <OverheadView kind="heart" head={head()} width={SIDEBAR_WIDTH} />
          </Match>
          <Match when={props.bubble}>{(bubble) => <BubbleView bubble={bubble()} head={head()} width={SIDEBAR_WIDTH} />}</Match>
          <Match when={props.session.activity === "sleeping"}>
            <OverheadView kind="sleep" head={head()} width={SIDEBAR_WIDTH} />
          </Match>
        </Switch>
      }
    />
  );
}
