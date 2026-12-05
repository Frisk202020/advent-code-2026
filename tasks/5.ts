class State {
    internal: number[];

    constructor() {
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

    operation(op: string) {
        if (op[0] !== '[' || op[op.length - 1] !== ']') throw new Error(`Invalid OP (missing brackets) : ${op}`);

        switch(op[1]) {
            case '*': this.multiply(State.#from(op, 2)); break;
            case '/': this.divide(State.#from(op, 2)); break;
            case 'o': this.octal(); break;
            case 'b': this.back(); break;
            default: 
                if (op[2] === '-') this.replace(State.#from(op, 1), State.#from(op, 4));
                else this.push(State.#from(op, 1));
        }    
    }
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