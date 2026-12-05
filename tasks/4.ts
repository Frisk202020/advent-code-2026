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

function get_real_target(target: Readonly<Color[]>, pattern_length: number): Color[] | null {
    const real_target = Array.from(target);
    const mod_colors =  Array.from({length: pattern_length}, () => Color.NONE);

    for (let i = 0; i < pattern_length; i++) {
        for (let j = i; j < target.length; j += pattern_length) {
            if (target[j] !== Color.NONE) {
                mod_colors[i] = target[j];
                break;
            }
        }
    }

    for (let i = 0; i < target.length; i++) {
        const c_mod = mod_colors[i % pattern_length];
        if (c_mod === Color.NONE) continue;

        switch (target[i]) {
            case Color.NONE: real_target[i] = c_mod; // replace watermark
            case c_mod: continue;
            default: return null; // skip to next pattern length (this length is impossible)
        }
    }

    return real_target;
}

function get_next_pattern(pattern: Color[], target: Readonly<Color[]>, real_target: Color[]): Color[] {
    for (let i = pattern.length - 1; i >= 0; i--) {
        if (real_target[i] !== Color.NONE || pattern[i] === Color.V) continue;

        pattern[i]++;
        reset_pattern(pattern, real_target, i + 1);

        return real_target;
    }

    if (pattern.length >= target.length) 
        throw new Error(`Tried all patterns for target ${target}`);

    let new_real_target: Color[]|null = null;
    let p_len = pattern.length;
    while (new_real_target === null) {
        p_len++;
        new_real_target = get_real_target(target, p_len);
    }

    for (let i = 0; i < p_len; i++) {
        const c = pattern[i] = new_real_target[i] === Color.NONE ? Color.R : new_real_target[i];

        if (i < pattern.length) pattern[i] = c;
        else pattern.push(c);
    }    

    return new_real_target;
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
        let real_target = Array.from(target);

        while (!try_pattern(pattern, target)) {
            real_target = get_next_pattern(pattern, target, real_target);
        }
            
        score += pattern.length;
    }

    return score;
}

export const task: Task = async (data) => main(data.split("\n").map((x) => colors_from_str(x)));
export const task_hard: Task = async (data) => main([colors_from_str(data.split("\n").join(""))]);