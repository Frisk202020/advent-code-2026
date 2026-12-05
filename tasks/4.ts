enum Color {
    R, O, Y, G, B, V, NONE
}

const COLORS = new Map([
    ['r', 0],
    ['o', 1],
    ['y', 2],
    ['g', 3],
    ['b', 4],
    ['v', 5]
]);

function colors_from_str(target: string) {
    const colors: Color[] = []; 
    for (const x of target) colors.push(COLORS.get(x) ?? Color.NONE);

    return colors;
}

function reset_pattern(pattern: Color[], target: Color[], from: number) {
    for (let i = from; i < pattern.length; i++) {
        if (target[i] === Color.NONE) pattern[i] = Color.R;
    }
}

function get_next_pattern(pattern: Color[], target: Color[]) {
    for (let i = pattern.length - 1; i >= 0; i--) {
        if (target[i] !== Color.NONE || pattern[i] === Color.V) continue;

        pattern[i]++;
        reset_pattern(pattern, target, i + 1);

        return;
    }

    if (pattern.length >= target.length) 
        throw new Error(`Tried all patterns for target ${target}`);

    reset_pattern(pattern, target, 0);
    pattern.push(target[pattern.length] === Color.NONE ? Color.R : target[pattern.length])  
}

function try_pattern(pattern: Color[], target: Color[]): boolean {
    for (let i = 0; i < target.length; i++) {
        if (target[i] !== Color.NONE && pattern[i % pattern.length] !== target[i]) return false;
    }

    return true;
}

function main(targets: Color[][]) {
    let score = 0;
    for (const target of targets) {
        const pattern = [target[0] === Color.NONE ? Color.R : target[0]];

        while (!try_pattern(pattern, target)) {
            get_next_pattern(pattern, target);
            console.log(pattern.length)
        }
            
        score += pattern.length;
    }

    return score;
}

export const task: Task = async (data) => main(data.split("\n").map((x) => colors_from_str(x)));
export const task_hard: Task = async (data) => main([colors_from_str(data.split("\n").join(""))]);