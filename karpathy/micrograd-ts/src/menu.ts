import chalk from "chalk";
import { Value } from "./Value";
import { drawGraph, printTrace } from "./graph";

/** Add or remove entries here to change the TUI menu. No need to edit main.ts. */
export type MenuEntry = {
  value: string;
  name: string;
  description?: string;
  run: () => void | Promise<void>;
};

export const EXIT_VALUE = "exit";
export const REBOOT_VALUE = "reboot";

export const MENU_ENTRIES: MenuEntry[] = [
  {
    value: "value",
    name: "Value",
    description: "Value class",
    run() {
      console.log(chalk.gray("\n  Value class\n"));
      const a = new Value({ data: 10, label: "a" });
      const b = new Value({ data: 20, label: "b" });
      const c = a.add(b);
      console.log(
        chalk.green(
          c.prev.map((v) => v.toString() + " " + v.operation).join(" ")
        )
      );
      console.log(chalk.green(c.toString()));
    },
  },
  {
    value: "graph",
    name: "Graph / Trace",
    description: "Visualize computation graph and print step-by-step trace",
    run() {
      // Same example as the Karpathy notebook image:
      // a=-3, b=2, c=a*b=-6, d=10, e=d+c=4
      const a = new Value({ data: 2, label: "a" });
      const b = new Value({ data: -3, label: "b" });
      const c = new Value({ data: 10, label: "c" });
      const e = a.multiply({ other: b, label: "e" });
      const d = e.add({ other: c, label: "d" });
      const f = new Value({ data: -2, label: "f" });

      const L = d.multiply({ other: f, label: "L" });
      drawGraph(L);
      printTrace(L);
    },
  },
  {
    value: REBOOT_VALUE,
    name: "Reboot",
    description: "Restart the TUI (picks up code changes)",
    run() {
      // handled by main.ts
    },
  },
  {
    value: EXIT_VALUE,
    name: "Exit",
    description: "Quit the TUI",
    run() {
      // No-op; main.ts exits when this value is selected.
    },
  },
];
