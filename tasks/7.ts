type Converter = (x: string[]) => any[];
type InstructionSet = Map<string, any[]>

class Matcher {
    #converter: Converter;
    #regex: RegExp;
    map: Map<string, string[]> = new Map();

    constructor(regex: RegExp, converter: Converter) {
        this.#regex = regex;
        this.#converter = converter;
    } 

    try_match(x: string): boolean {
        const match = x.match(this.#regex);
        if (match === null) return false;

        const [node, data] = [match[1], match.slice(2)];
        this.map.set(node, data);

        return true;
    }

    convert(): Map<string, any[]> {
        const out = new Map();
        for (const [k, v] of this.map.entries()) {
            out.set(k, this.#converter(v));
        }

        return out;
    }

    static parse_signed_number(x: string): number {
        const n = Number.parseInt(x.slice(1));
        if (Number.isNaN(n)) throw new Error(`Failed to parse '${x}' as integer`);

        switch (x[0]) {
            case '+': return n;
            case '-': return -n;
            default: throw new Error(`Start character unrecognized in : ${x}`);
        }
    }

    static match(input: string, matchers: Matcher[]) {
        for (const x of matchers) {
            if (x.try_match(input)) return;
        }

        throw new Error(`Did not match ${input}`);
    }
}

class FindPosition {
    constructor(
        private at: InstructionSet,
        private between: InstructionSet,
        private from: InstructionSet
    ) {}

    find_inner(key: string): [number, number] {
        if (this.at.has(key)) {
            return this.at.get(key) as [number, number];
        }

        if (this.between.has(key)) {
            const instr = this.between.get(key)!;
            const [[x1, y1], [x2, y2]] = instr.map((x) => this.find(x));
            const [dx, dy] = [Math.abs(x1 - x2), Math.abs(y1 -y2)];

            return [
                (Math.min(x1, x2) + dx / 2),
                (Math.min(y1, y2) + dy / 2)
            ];
        } 

        if (this.from.has(key)) {
            const instr = this.from.get(key)!;
            const [x, y] = this.find(instr[2]);

            return [x + instr[0], y + instr[1]];
        }

        throw new Error(`${key} not found`);
    }

    find(key: string): [number, number] {
        const x = this.find_inner(key);
        if (!this.at.has(key)) {
            this.at.set(key, x);
        }

        return x;
    }
}

export const task: Task = async (data) => {
    const i_at = new Matcher(
        /([A-Z]+) is at (\d+),(\d+)/, 
        (x) => x.map((x) => Number.parseInt(x))
    );

    const i_between = new Matcher(
        /([A-Z]+) is between ([A-Z]+) and ([A-Z]+)/,
        (x) => x
    );

    const i_from = new Matcher(
        /([A-Z]+) is ([+-]\d+),([+-]\d+) from ([A-Z]+)/,
        ([x, y, z]) => [Matcher.parse_signed_number(x), Matcher.parse_signed_number(y), z]
    );

    const matchers = [i_at, i_between, i_from];

    for (const instruction of data.split('\n')) {
        Matcher.match(instruction, matchers);
    }    

    const [at, between, from] = matchers.map((x) => x.convert());
    const finder = new FindPosition(at, between, from);

    return finder.find("SHOVEL").join(',');
}