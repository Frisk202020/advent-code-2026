const colors = ['r', 'o', 'y', 'g', 'b', 'v'];
const colors_hard = ['r', 'v', 'b', 'g', 'y', 'o'];
const distances = new Map<string, Map<string, number>>();

// Setup distances
for (let i = 0; i < colors.length; i++) {
    const map = new Map();
    const c = colors[i];
    let loop = true;

    for (let j = 1; loop; j++) {
        const next = colors[(i + j) % colors.length];
        if (next === c) loop = false;

        map.set(next, j);
    }

    distances.set(c, map);
}

function get_distance(from: string, to: string) {
    const dMap = distances.get(from);
    if (dMap === undefined) throw new Error(`Did not find dMap of color ${from}`);

    const n = dMap.get(to);
    if (n === undefined) throw new Error(`Did not find distance from ${from} to ${to}`);

    return n;
}

export const task: Task = async (data: string) => {
    const rowData = "r" + data;
    let distance = 0;
    
    for (let i = 0; i < rowData.length - 1; i++) distance += get_distance(rowData[i], rowData[i + 1]);

    return distance;
}

export const task_hard: Task = async (data: string) => {
    const rowData = data;
    const amounts = new Map(colors.map((x) => [x, 0]));

    for (const x of rowData) {
        const n = amounts.get(x);
        if (n === undefined) return `Color not found : ${x}`;

        amounts.set(x, n + 1);
    }

    let out = 0;
    let past_color = 0;
    let current_color = 0; // 'r'

    while (current_color < colors_hard.length) {
        const c = colors_hard[current_color];
        const n = amounts.get(c);

        if (n === undefined || n <= 0) {
            current_color++;
            continue;
        }

        out += get_distance(colors_hard[past_color], c);        
        amounts.set(c, n - 1);
        past_color = current_color;
    }

    return out;
}