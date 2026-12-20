import { useState } from "react";
import { Popover } from "../popover/popover.tsx";
import { Combobox } from "./combobox.tsx";
import * as css from "./demo.css.ts";

const PEOPLE = [
  ["ada", "Ada Lovelace"],
  ["grace", "Grace Hopper"],
  ["linus", "Linus Torvalds"],
  ["margaret", "Margaret Hamilton"],
] as const;

export default function Demo() {
  const [value, setValue] = useState<string[]>(["ada"]);

  return (
    <Popover trigger={value.length ? `${value.length} selected` : "Choose people"} label="People">
      <Combobox.Root label="People" multiple value={value} onValueChange={setValue}>
        <Combobox.Values
          renderValue={(id) => PEOPLE.find(([value]) => value === id)?.[1] ?? id}
          className={css.values}
        />
        <Combobox.Input placeholder="Search people…" className={css.input} />
        <Combobox.Content>
          {PEOPLE.map(([id, label]) => (
            <Combobox.Option key={id} value={id} label={label} className={css.option} />
          ))}
        </Combobox.Content>
      </Combobox.Root>
    </Popover>
  );
}
