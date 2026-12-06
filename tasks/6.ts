type ConnectionMap = Map<number, Set<number>>;

function add(map: ConnectionMap, k: number, v: number[]) {
    const x = map.get(k) ?? new Set();
    map.set(k, new Set(v.concat(Array.from(x))));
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