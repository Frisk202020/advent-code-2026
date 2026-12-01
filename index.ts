import { readFileSync } from "fs"
import { argv } from "process";

async function main() {
    const [dayStr, section] = [argv[2], argv[3]] as const;
    const isTest = argv[4] === "--test";

    if (dayStr === undefined) return "Need to specify a day";

    const day = Number.parseInt(dayStr);
    if (Number.isNaN(day) || day < 0) return `Invalid day (need an unsigned) : ${dayStr}`;
    if (section !== "0" && section !== "1") return `Invalid section (0 or 1) : ${section}`;

    const fnName = section === "0" ? "task" : "task_hard";
    const module = await import(`./tasks/${day}.ts`);
    const fn = await module[fnName];

    if (!fn) return `Module ${day} does not define ${fnName}`;

    const data = readFileSync(`input/${day}/${isTest ? "test" : "input"}.txt`).toString().split("\n");
    const res = fn(data);

    return res ? `Output : ${res}` : "task did not output";
}

console.log(await main());