import { BASE_STYLES } from "../shared/base.ts";
import { FLOAT_STYLES } from "../shared/float.ts";

export const STYLES = `${BASE_STYLES}
.opener svg { fill: none; }
${FLOAT_STYLES}
#languages { position: absolute; inset: auto; margin: 0; max-width: calc(100vw - 16px); }
#languages .group { display: grid; gap: 0; }
#languages .group button { justify-content: space-between; gap: 14px; }
#languages .group button[aria-pressed="true"]::after { content: ""; flex: none; width: 5px; height: 10px; margin: -3px 3px 0 0; border: solid var(--_on); border-width: 0 2px 2px 0; rotate: 45deg; }
#languages .english { margin-inline-start: auto; color: color-mix(in srgb, var(--_ink), var(--_surface) 25%); font-weight: 400; }
`;
