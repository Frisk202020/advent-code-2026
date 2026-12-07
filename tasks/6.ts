import { writeFileSync } from "fs";

type ConnectionMap = Map<number, Set<number>>;

function add(map: ConnectionMap, k: number, v: number[]) {
    const x = map.get(k) ?? new Set();
    map.set(k, new Set(v.concat(Array.from(x))));
}

function build_connection_map(data: string): ConnectionMap {
    const connections = new Map();
    
    for (const x of data.split('\n')) {
        const [k_str, v_str] = x.split('-');
        const k = Number.parseInt(k_str);
        const v = v_str.split(',').map(Number);

        add(connections, k, v);

        for (const y of v) {
            add(connections, y, [k]);
        }
    }

    return connections;
}

type Path = (number|null)[];

class Cartographer {
    #map: ConnectionMap;
    #current_square: Set<number>; // square base : current_square[0]
    #current_node_id: number;
    #current_node_connections: Set<number>;

    constructor(map: ConnectionMap) {
        this.#map = new Map(map);
        [this.#current_node_id, this.#current_node_connections] = map.entries().toArray().sort((a, b) => a[1].size - b[1].size)[0];
        this.#current_square = new Set([this.#current_node_id]);
    }

    #next(): [Path, boolean] {
        for (const x of this.#current_node_connections) {
            if (this.#current_square.has(x)) continue;

            const connections = this.#map.get(x)!;            
            if (connections.size === 0) return [[], true];

            if (connections.size < 4) {
                this.#current_square.add(x);

                const out: Path = [x]; 
                if (connections.size < 3) out.push(null);

                this.#current_node_id = x;
                this.#current_node_connections = connections;

                return [out, false];
            }
        }

        for (const y of this.#current_square) {
            for (const z of this.#map.values()) z.delete(y);
        }
        this.#current_square = new Set();

        const next = Array.from(this.#current_node_connections)[0];
        if (next === undefined) return [[], true];

        this.#current_node_id = next;
        this.#current_node_connections = this.#map.get(next)!;
        this.#current_square = new Set([next]);

        return [[null, next], false];
    }

    static async Map(map: ConnectionMap) {
        const cartographer = new Cartographer(map);
        let path: Path = [cartographer.#current_node_id];

        while (true) {
            const [next_path, terminate] = cartographer.#next();

            path = path.concat(next_path);
            if (terminate) return path;
        }
    }
}

enum Direction {
    Right,
    Top,
    Left,
    Bottom
}

export const task_hard: Task = async (data) => {
    const map = build_connection_map(data);
    const path = await Cartographer.Map(map);

    // find map length
    let n = 0;
    while (path[n] !== null) n++;

    // build map
    const nodes = Array.from({length: n}, () => Array.from({length: n}, () => ""))
    let [x, y] = [0, 0];
    let dir = Direction.Right;

    for (const p of path) {
        if (p === null) {
            switch (dir) {
                case Direction.Bottom: y++; break;
                case Direction.Left: x++; break;
                case Direction.Right: x--; break;
                case Direction.Top: y--; break;
            }

            dir = (dir + 1) % (Direction.Bottom + 1);
        } else nodes[y][x] = p.toString();

        switch (dir) {
            case Direction.Bottom: y--; break;
            case Direction.Left: x--; break;
            case Direction.Right: x++; break;
            case Direction.Top: y++; break;
        }
    }

    let [x1, y1] = [-1, -1];
    let [x3, y3] = [-1, -1];
    let [x2026, y2026] = [-1, -1];

    for (let i = 0; i < nodes.length; i++) {
        for (let j = 0; j < nodes.length; j++) {
            switch (nodes[j][i]) {
                case '1': [x1, y1] = [i, j]; break;
                case '3': [x3, y3] = [i, j]; break;
                case '2026': [x2026, y2026] = [i, j]; break;
            }
        }
    }

    console.log(`DX 1 <-> 3 : ${Math.abs(x1 - x3)}`);
    console.log(`DY 1 <-> 3 : ${Math.abs(y1 - y3)}`);
    console.log(`DX 1 <-> 2026 : ${Math.abs(x1 - x2026)}`);
    console.log(`DX 1 <-> 2026 : ${Math.abs(y1 - y2026)}`);

    const outStr = nodes.map((row) => row.map((n) => n === '1' || n === '2' || n === '3' || n === '2026' ? `**${n}**` : 'x').join('|')).join('\n\n');
    writeFileSync('out/7.md', outStr, { flag: 'w+' });

    return 0;
}

class Explorer {
    static map: ConnectionMap;

    node: Readonly<number>
    score: number;
    #explored = new Set<number>();
    #next: number[];

    constructor(k: number) {
        const connections = Explorer.map.get(k)!;

        this.node = k;
        this.score = connections.size;
        this.#explored.add(k);
        this.#next = [k];
    }

    deeper() {
        this.#next = Array.from(new Set(this.#next.map((x) => Array.from(Explorer.map.get(x)!)).flat()));
        for (const x of this.#next) {
            if (this.#explored.has(x)) continue;

            this.score++;
            this.#explored.add(x);
        }
        
    }
}

export const task: Task = async (data) => {
    const connections = build_connection_map(data);

    Explorer.map = connections;
    let explorers = connections.keys().map((k) => new Explorer(k)).toArray();

    while (explorers.length > 1) {
        explorers.forEach((e) => e.deeper());
        explorers = explorers.sort((a, b) => b.score - a.score);

        const sc = explorers[0].score;
        explorers = explorers.filter((e) => e.score === sc);        
    }

    return explorers[0].node;
}