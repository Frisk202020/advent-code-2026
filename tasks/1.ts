const core = (data: string, reverse: boolean) => {
    const numbers = data.split("\n").map((x) => Number.parseInt(x));
    const map = new Map<number, number>();

    for (const x of numbers) {
        const n = map.get(x);

        if (n) map.set(x, n + 1);
        else map.set(x, 1);
    }

    const result = map.entries().toArray().sort((a, b) => a[1] - b[1]);
    const sorted = (reverse ? result.reverse() : result).map((x) => x[0]);
    
    return sorted[0] * sorted[1] * sorted[2];
}

export const task: Task = async (data: string) => core(data, true);
export const task_hard: Task = async (data: string) => core(data, false);