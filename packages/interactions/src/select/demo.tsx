import { useState } from "react";
import { Popover } from "../popover/popover";
import { Select } from "./select";
import * as css from "./demo.css";

const OPTIONS = [
  ["all", "All statuses"],
  ["active", "Active"],
  ["paused", "Paused"],
  ["archived", "Archived"],
] as const;

export default function Demo() {
  const [value, setValue] = useState("all");
  const label = OPTIONS.find(([id]) => id === value)?.[1] ?? value;

  return (
    <div className={css.area}>
      <Popover trigger={label} label="Status">
        <Select.Root label="Status" value={value} onValueChange={setValue}>
          {OPTIONS.map(([id, text]) => (
            <Select.Option key={id} value={id} className={css.option}>
              {text}
            </Select.Option>
          ))}
        </Select.Root>
      </Popover>
      <p className={css.status}>Selected: {label}</p>
    </div>
  );
}
