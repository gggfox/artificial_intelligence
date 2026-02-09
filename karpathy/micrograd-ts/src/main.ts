import { select } from "@inquirer/prompts";
import chalk from "chalk";
import { spawnSync } from "node:child_process";
import { EXIT_VALUE, REBOOT_VALUE, MENU_ENTRIES } from "./menu";

function showBanner(): void {
  console.log(chalk.blue("\n  micrograd-ts TUI\n  ———————————————\n"));
}

async function runMenu(): Promise<void> {
  showBanner();

  const choices = MENU_ENTRIES.map((e) => ({
    value: e.value,
    name: e.name,
    description: e.description,
  }));

  while (true) {
    const selected = await select({
      message: "Choose an action",
      choices,
      pageSize: 10,
      loop: true,
    });

    if (selected === REBOOT_VALUE) {
      console.log(chalk.yellow("\n  Rebooting…\n"));
      const result = spawnSync("tsx", process.argv.slice(1), {
        stdio: "inherit",
      });
      // Forward the child's exit code once it finishes
      process.exit(result.status ?? 0);
    }

    if (selected === EXIT_VALUE) {
      console.log(chalk.gray("\n  Bye.\n"));
      break;
    }

    const entry = MENU_ENTRIES.find((e) => e.value === selected);
    if (entry) {
      await Promise.resolve(entry.run());
    }
  }
}

runMenu().catch((err) => {
  console.error(err);
  process.exit(1);
});
