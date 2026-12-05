class State {
    cache: Set<number>;
    cache_ordered: number[];
    internal: number[];

    constructor() {
        this.cache = new Set();
        this.cache_ordered = [];
        this.internal = [0];
    }

    merge() {
        return Number.parseInt(this.internal.map((x) => x.toString()).join(''));
    }

    #split(x: number, base: number = 10) {
        const str = x.toString(base);
        const state: number[] = [];
        
        for (const s of str) {
            state.push(Number.parseInt(s));
        }

        return state;
    }

    push(x: number) {
        if (this.internal.length === 1 && this.internal[0] === 0) this.internal[0] = x;
        else this.internal.push(x);
    }

    multiply(x: number) {
        this.internal = this.#split(this.merge() * x);
    }

    divide(x: number) {
        this.internal = this.#split(Math.floor(this.merge() / x));
    }

    replace(from: number, to: number) {
        for (let i = 0; i < this.internal.length; i++) {
            if (this.internal[i] === from) this.internal[i] = to;
        }
    }

    octal() {
        this.internal = this.#split(this.merge(), 8);
    }

    back() {
        if (this.internal.length === 1) this.internal[0] = 0;
        else this.internal.pop();
    }

    static #from(op: string, index: number) {
        const n = Number.parseInt(op[index]);
        if (Number.isNaN(n)) throw new Error(`Index ${index} of OP ${op} is not a number`);

        return n;
    }

    operation(op: string, filter?: Set<number>): boolean {
        if (op[0] !== '[' || op[op.length - 1] !== ']') throw new Error(`Invalid OP (missing brackets) : ${op}`);

        const n = this.merge()
        this.cache.add(n);
        this.cache_ordered.push(n);
     
        switch(op[1]) {
            case '*': this.multiply(State.#from(op, 2)); break;
            case '/': this.divide(State.#from(op, 2)); break;
            case 'o': this.octal(); break;
            case 'b': this.back(); break;
            default: 
                if (op[2] === '-') this.replace(State.#from(op, 1), State.#from(op, 4));
                else this.push(State.#from(op, 1));
        }    

        const n2 = this.merge();
        return this.internal.length <= 4 && n2 > 0 && !this.cache.has(n2) && (filter === undefined || !filter.has(n2));
    }

    revert() {
        const n = this.cache_ordered.pop();
        if (n === undefined) {
            this.internal = [0];
            return;
        }

        this.cache.delete(n);
        this.internal = this.#split(n);
    }
}

export const task_hard: Task = async (data) => {
    const operations = data.split(' ');
    const current_operations = [0, 0];
    const outputs = new Set<number>([9]);
    const max_opt = operations.length - 1;
    const state = new State();

    state.operation(operations[0]);
    let cursor = 1;

    while (cursor > 0) {
        if (state.operation(operations[current_operations[current_operations.length - 1]], outputs)) {
            outputs.add(state.merge());
            current_operations.push(0);
            
            cursor++;
            continue;
        }

        while (current_operations[cursor] >= max_opt) {
            current_operations.pop();
            state.revert();

            cursor--;
        }

        state.revert();
        current_operations[cursor]++;
    }

    return Array.from(outputs).reduce((a, b) => a + b);
}

export const task: Task = async (data) => {
    const operations = data.split(' ');
    const outputs = new Set([0]);

    for (let i = 0; i < operations.length; i++) {
        const s1 = new State();
        s1.operation(operations[i]);
                
        outputs.add(s1.merge());

        for (let j = 0; j < operations.length; j++) {
            const s2 = new State();
            s2.operation(operations[i]);
            s2.operation(operations[j]);
                    
            outputs.add(s2.merge());

            for (let k = 0; k < operations.length; k++) {
                const s3 = new State();
                s3.operation(operations[i]);
                s3.operation(operations[j]);
                s3.operation(operations[k]);
                
                outputs.add(s3.merge());
            }
        }
    }

    return Array.from(outputs).reduce((a, b) => a + b);
}