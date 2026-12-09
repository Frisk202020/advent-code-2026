const reg = /Seed: ([a-z]+)\nPassword start: (\d+)\nPassword length: (\d+)/;

function parse(data: string): [string, number, number] {
    const capture = data.match(reg);
    if (capture === null) throw new Error("Failed to parse input");

    const [_, seed, start, length] = capture;
    return [seed, Number.parseInt(start), Number.parseInt(length)];
}

class Algorithm {
    #cursor = -1;
    #length = 1;

    #state: number[];
    #nextIndex: number;

    private constructor(private seed: string, length: number) {
        this.#state = Array.from({length: 2 * length}, () => -1);

        for (let i = 0; i < seed.length; i++) this.#state[i] = i;

        this.#nextIndex = seed.length;
    }

    #step() {
        const startAppend = this.#cursor + this.#length;
        for (let i = 0; i < this.#length; i++) this.#state[this.#nextIndex + i] = this.#state[startAppend - i];

        this.#nextIndex += this.#length;
        this.#cursor++;
        this.#length++;
    }

    static run(data: string) {
        let [seed, start, length] = parse(data);
        start--; // we want nth letter, not letter at index n

        const pwd_end_index = start + length;
        const alg = new this(seed, pwd_end_index);

        while (alg.#state[pwd_end_index] === -1) alg.#step();
        
        return alg.#state.slice(start, pwd_end_index).map((x) => seed[x]).join('');
    }
}

class BetterAlgorithm {
    #state: number[];
    #to_append: number[];
    #step_id = 0;
    #goal: number[];

    #cache_length: number;
    #next_step_length = 1;

    #start_append_cursor: number = 0;
    #end_append_cursor: number = 1;

    static MAKE_YOUR_LIFE_MISERABLE = 100000000000000;

    constructor(private seed: string, private start: number, length: number) {
        this.start += BetterAlgorithm.MAKE_YOUR_LIFE_MISERABLE;

        this.#state = [];
        this.#goal = Array.from({length}, () => -1);

        for (let i = 0; i < seed.length; i++) this.#state[i] = i;

        this.#cache_length = this.#state.length;
        this.#to_append = [this.#state[0]]
    }

    #append_id = () => this.#start_append_cursor + 1;
    #append_slice = () => this.#state.slice(this.#start_append_cursor, this.#end_append_cursor);

    #append() {
        if (this.#to_append.length === 0) {
            this.#start_append_cursor++;
            this.#end_append_cursor += 2;
            this.#to_append = this.#append_slice();
        }

        this.#state.push(this.#to_append.pop()!);
    }

    #step(): boolean {
        this.#step_id++
        this.#cache_length += this.#next_step_length;

        // append to state new letters covered by cursor : lazy append until reaching step that would achieve correct length
        this.#append();
        this.#append();

        this.#next_step_length++;

        if (this.#cache_length >= this.start) {
            while (this.#append_id() < this.#step_id) {
                // skip pushes until appends count for the goal

                this.#start_append_cursor++;
                this.#end_append_cursor += 2; 
            }

            // we assume the computed string is long enough
            
            let append = this.#append_slice().reverse();
            this.#start_append_cursor++;
            this.#end_append_cursor += 2; 
            const start_goal = append.length - 1 - this.#cache_length + this.start; // from where to read append 

            append = append.concat(this.#append_slice().reverse()); // this next input contains the rest
            for (let i = 0; i < this.#goal.length; i++) {
                this.#goal[i] = append[start_goal + i];
            }

            return true;
        }

        return false;
    }

    static run(data: string) {
        const [seed, start, length] = parse(data);
        const alg = new BetterAlgorithm(seed, start, length);

        while (!alg.#step());

        return alg.#goal.map((x) => seed[x]).join('');
    }
}

export const task: Task = async (data) => Algorithm.run(data);
export const task_hard: Task = async (data) => BetterAlgorithm.run(data);