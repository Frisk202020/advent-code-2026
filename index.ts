import { readFileSync } from "fs"
import { argv } from "process";

async function main() {
    const args = argv.map((x) => x.split("=")).filter((x) => x.length === 2)
    
    let day: number | null = null;
    let section = "0";
    let file = "input";

    for (const x of args) {
        switch (x[0]) {
            case "day": day = Number.parseInt(x[1]); break;
            case "section": section = x[1]; break;
            case "file": file = x[1]; break;
        }
    }

    if (day === null) return "Missing day argument";
    if (Number.isNaN(day) || day < 0 || day > 12) return `Invalid day (expecting 1..12) : ${day}`;
    if (section !== "0" && section !== "1") return `Invalid section (expecting 0..1) : ${section}`;
  
    const fnName = section === "0" ? "task" : "task_hard";
    const module = await import(`./tasks/${day}.ts`);
    const fn: Task = await module[fnName];

    if (!fn) return `Module ${day} does not define ${fnName}`;

    const data = readFileSync(`input/${day}/${file}.txt`).toString();
    const res = await fn(data);

    return res !== undefined ? `Output : ${res}` : "task did not output";
}

try {
    console.log(await main());
} catch(e) {
    console.log("ERROR: " + e)
}