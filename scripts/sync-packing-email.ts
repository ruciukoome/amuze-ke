import { readFileSync, writeFileSync } from "node:fs";
import ts from "typescript";

export const PACKING_START = "// BEGIN GENERATED PACKING EMAIL — run bun run sync:packing-email; do not edit this block.";
export const PACKING_END = "// END GENERATED PACKING EMAIL";
const helperUrl = new URL("../supabase/functions/send-confirmation-email/packingList.ts", import.meta.url);
const entryUrl = new URL("../supabase/functions/send-confirmation-email/index.ts", import.meta.url);
const CONFIRMATION_NAMES = [
  "buildPackingEmail", "isPackingCampType", "kenyaTodayKey", "normalizePackingConfig",
  "buildProgramPackingEmail", "isPackingProgram", "normalizeProgramPackingConfig",
];
const REMINDER_NAMES = [
  "PACKING_CAMP_TYPES", "PACKING_PROGRAMS", "kenyaTodayKey", "normalizeCampReminders", "normalizeProgramPackingConfig",
  "buildPackingReminder", "dueReminders", "isProgramBikeDay", "isPackingProgram",
];
const TARGETS = [
  { url: entryUrl, names: CONFIRMATION_NAMES },
  { url: new URL("../supabase/functions/send-packing-reminders/index.ts", import.meta.url), names: REMINDER_NAMES },
];

/** Keep dashboard single-file deployments independent of sibling-file uploads. */
export function generatedPackingBlock(names: string[] = CONFIRMATION_NAMES): string {
  const source = readFileSync(helperUrl, "utf8");
  const javascript = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  }).outputText.replace(/^export /gm, "");
  return [
    PACKING_START,
    `const { ${names.join(", ")} } = (() => {`,
    javascript.trimEnd(),
    `return { ${names.join(", ")} };`,
    "})();",
    PACKING_END,
  ].join("\n");
}

export function syncPackingEmail(check = false): void {
  for (const target of TARGETS) {
    const entry = readFileSync(target.url, "utf8");
    const start = entry.indexOf(PACKING_START);
    const end = entry.indexOf(PACKING_END);
    if (start < 0 || end <= start) {
      throw new Error("Packing-email generated block not found; refusing to overwrite the email function.");
    }
    const updated = entry.slice(0, start) + generatedPackingBlock(target.names) + entry.slice(end + PACKING_END.length);
    if (check && updated !== entry) {
      throw new Error("Packing email is out of sync. Run bun run sync:packing-email before deploying.");
    }
    if (!check && updated !== entry) writeFileSync(target.url, updated);
  }
}

if (import.meta.main) {
  syncPackingEmail(process.argv.includes("--check"));
  console.log("Packing email deployment block is synchronized.");
}