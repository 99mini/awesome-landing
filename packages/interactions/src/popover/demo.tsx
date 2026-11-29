import { useState } from "react";
import type { ControlValues } from "../types.ts";
import * as css from "./demo.css.ts";
import { Popover } from "./popover.tsx";

const PEOPLE = ["Ada", "Grace", "Linus"];

export default function Demo({ offset }: ControlValues) {
  const [shared, setShared] = useState<string[]>([]);
  return (
    <div className={css.area}>
      <Popover
        label="Share with"
        trigger="Share"
        offset={offset}
        className={css.button}
        panelClassName={css.panel}
      >
        <fieldset className={css.fieldset}>
          <legend className={css.legend}>Share with</legend>
          {PEOPLE.map((name) => (
            <label key={name} className={css.option}>
              <input
                type="checkbox"
                checked={shared.includes(name)}
                onChange={(e) =>
                  setShared((all) =>
                    e.target.checked ? [...all, name] : all.filter((n) => n !== name),
                  )
                }
              />
              {name}
            </label>
          ))}
        </fieldset>
      </Popover>
      <p className={css.status}>
        {shared.length ? `Shared with ${shared.join(", ")}` : "Not shared yet"}
      </p>
    </div>
  );
}
