class Algorithm {
    #cursor = 0;
    #length = 1;

    private constructor(
        private state: string,
    ) {}

    #step() {
        const append = this.state.slice(this.#cursor, this.#cursor + this.#length);

        this.state += [...append].reverse().join('');

        this.#cursor++;
        this.#length++;
    }

    static run(seed: string, start: number, length: number) {
        start--; // we want nth letter, not letter at index n

        const alg = new this(seed);
        const expect_length = start + length;

        while (alg.state.length < expect_length) alg.#step();
        
        return alg.state.slice(start, start + length);
    }
}

const reg = /Seed: ([a-z]+)\nPassword start: (\d+)\nPassword length: (\d+)/

export const task: Task = async (data) => {
    const capture = data.match(reg);
    if (capture === null) throw new Error("Failed to parse input");

    const [_, seed, start, length] = capture;
    const pwd = Algorithm.run(seed, Number.parseInt(start), Number.parseInt(length));

    return pwd;
}