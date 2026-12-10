type Connexion = boolean|null // true : connects, false : doesn't connect, null : unknown
type Cell = [Connexion, Connexion, Connexion, Connexion] // [top, left, bottom, right]
type Board = Cell[][];

const obstruction: Cell = [false, false, false, false];

class Program {
    #board: Board;
    #known: boolean[][] = [];

    constructor(data: string) {
        const split = data.split('\n');
    
       this.#board = split.map((row_data, y) => {
            const row: Cell[] = [];
            const row_known: boolean[] = [];

            for (let x = 0; x < row_data.length; x++) {
                switch (row_data[x]) {
                    case '#': row.push(obstruction); break;
                    case 'J': row.push([true, true, false, false]); break;
                    case '7': row.push([false, true, true, false]); break;
                    case 'F': row.push([false, false, true, true]); break;
                    case 'L': row.push([true, false, false, true]); break;
                    case '|': row.push([true, false, true, false]); break;
                    case '-': row.push([false, true, false, true]); break;
                    case '.': 
                        const cell: Cell = [null, null, null, null];
                        switch (x) {
                            case 0: cell[1] = false; break;
                            case row_data.length - 1: cell[3] = false; break;
                        }

                        switch (y) {
                            case 0: cell[0] = false; break;
                            case split.length - 1: cell[2] = false; break;
                        }

                        row.push(cell);
                        break;
                    default: throw new Error(`Unrecognized char : ${row_data[x]}`);

                }

                row_known.push(row_data[x] !== '.');
            }

            this.#known.push(row_known);
            return row;
        });
    }

    static #count(c: Cell, value: Connexion) {
        let n = 0;
        for (const x of c) if (x === value) n++;

        return n;
    }

    #assign_cell(cell: Cell, x: number, y: number) {
        this.#board[y][x] = cell.map((x) => x === true) as Cell;
        this.#known[y][x] = true;
    }

    #get_neighbor(x: number, y: number, i: number): Cell|null {
        switch (i) {
            case 0: return y > 0 ? this.#board[y - 1][x] : null;
            case 1: return x > 0 ? this.#board[y][x - 1] : null;
            case 2: return y < this.#board.length - 1 ? this.#board[y + 1][x] : null;
            case 3: return x < this.#board[0].length - 1 ? this.#board[y][x + 1] : null;
            default: throw new Error(`Unexpected cell index : ${i}`);
        }
    }

    #iteration(x: number, y: number): boolean {
        if (this.#known[y][x]) return false;
            
        const cell = this.#board[y][x];

        // assign connexion if enough connexions are closed on self
        switch (Program.#count(cell, false)) {
            case 2:
                this.#assign_cell(cell.map((x) => x === null ? true : x) as Cell, x, y);
                return true;
            case 3:
                this.#assign_cell(obstruction, x, y);
                return true;
        }

        const maybe_neighbor: number[] = [];
        const no_way_it_is_a_neighbor: number[] = [];

        // explore neighbors
        for (let i = 0; i < cell.length; i++) {
            if (cell[i] === false) {
                no_way_it_is_a_neighbor.push(i);
                continue;
            }

            const neighbor = this.#get_neighbor(x, y, i);
            if (neighbor === null) {
                no_way_it_is_a_neighbor.push(i);
                continue;
            }

            switch (neighbor[(i + 2) % cell.length]) {
                case true: maybe_neighbor.push(i); break;
                case false: no_way_it_is_a_neighbor.push(i); break;
            }
        }

        if (maybe_neighbor.length === 2) this.#assign_cell(cell.map((x, i) => maybe_neighbor.includes(i) ? true : x) as Cell, x, y);
        else if (no_way_it_is_a_neighbor.length === 2) this.#assign_cell(
            cell.map((x, i) => x === null && !no_way_it_is_a_neighbor.includes(i) ? true : x) as Cell, 
            x, y
        ); else return false;

        return true;
    }

    explore(): boolean {
        let evolved = false;

        for (let y = 0; y < this.#board.length; y++) 
            for (let x = 0; x < this.#board[0].length; x++) 
                evolved ||= this.#iteration(x, y);

        return evolved;
    }

    static #get_cell_score(c: Cell) {
        if (c[0] && c[1]) return 13;
        if (c[1] && c[2]) return 7;
        if (c[2] && c[3]) return 5;
        if (c[3] && c[0]) return 11;
        if (c[0] && c[2]) return 2;
        if (c[1] && c[3]) return 3;

        return 0;
    }

    score(): number {
        let sc = 0;

        for (let y = 0; y < this.#board.length; y++) {
            for (let x = 0; x < this.#board[0].length; x++) {
               sc += Program.#get_cell_score(this.#board[y][x]) * (y + 1 + 1000 * x);
            }
        }

        return sc;
    }

    static #get_char(c: Cell) {
        if (c[0] && c[1]) return "J";
        if (c[1] && c[2]) return "7";
        if (c[2] && c[3]) return "F";
        if (c[3] && c[0]) return "L";
        if (c[0] && c[2]) return '|';
        if (c[1] && c[3]) return '-';
        if (c.some((x) => x !== false)) return '.';

        return '#';
    }

    #display() {
        for (const x of this.#board) {
            let out = "";

            for (const y of x) {
                out += Program.#get_char(y);
            }
            console.log(out);
        }

        console.log("---\n");
    }
}

export const task: Task = async (data) => {
    const program = new Program(data);
    while (program.explore());

    return program.score();
}