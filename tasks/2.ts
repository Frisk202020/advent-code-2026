const colors = ['r', 'o', 'y', 'g', 'b', 'v'];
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

export function task(data: string[]) {
    const rowData = "r" + data.join("");
    let distance = 0;
    
    for (let i = 0; i < rowData.length - 1; i++) {
        const dMap = distances.get(rowData[i]);
        if (dMap === undefined) return `Did not find dMap of color ${rowData[i]}`;

        const n = dMap.get(rowData[i + 1]);
        if (n === undefined) return `Did not find distance from ${rowData[i]} to ${rowData[i + 1]}`;

        distance += n;
    }
    

    return distance;
}