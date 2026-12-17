interface Robot {
    x: number, 
    y: number, 
    best: number
}

enum Direction {
    Left,
    Up,
    Right,
    Bottom
}

interface Region {
    robots: Robot[],
    map: (boolean|null)[][]
}

class Path {
    static #from = (self: Path, chosen_dir: Direction) => {
        const ignore = Array.from(self.ignore) as [boolean, boolean, boolean, boolean];
        ignore[chosen_dir] = true;

        return new Path(self.x, self.y, self.robot_id, self.length, ignore);
    }

    static find(region: Region) {
        for (let i = 0; i < region.robots.length; i++) {
            const r = region.robots[i];
            let explorers = [new Path(r.x, r.y, i)];
            let keep = true;

            while (keep) {
                keep = false;
                const new_explorers = [];
                
                for (const e of explorers) {
                    if (!e.active) continue;

                    if (e.length > region.robots[i].best) {
                        e.active = false;
                        continue;
                    }

                    if (region.map[e.y][e.x] === null) {
                        e.active = false;
                        region.robots[i].best = e.length;
                        continue;
                    }

                    keep ||= true;

                    const child = e.explore_first_available(region);
                    if (child !== null) new_explorers.push(child);
                }

                explorers = explorers.concat(new_explorers);
            }
        }

        return region.robots.map((x) => x.best).reduce((a, b) => a + b);
    }

    active = true;

    constructor(
        private x: number, private y: number, 
        private robot_id: number, private length = 0,
        private ignore: [boolean, boolean, boolean, boolean] = [false, false, false, false]
    ) {}

    explore_first_available(region: Region): Path|null {
        for (let d = 0; d <= Direction.Bottom; d++) {
            if (this.ignore[d]) continue;

            const self = this.#explore(d, region);
            if (self !== null) return self;
        }

        this.active = false;
        return null;
    }

    #explore(d: Direction, region: Region): Path|null {
        let x = this.x;
        let y = this.y;

        switch (d) {
            case Direction.Bottom:
                y++;
                break;
            case Direction.Left: 
                x--;
                break;
            case Direction.Right:
                x++;
                break;
            case Direction.Up:
                y--;
                break;
        }

        if (region.map[y][x] === false) return null;

        const self = Path.#from(this, d);

        this.x = x; this.y = y;
        this.length++;

        for (let i = 0; i < this.ignore.length; i++) 
            this.ignore[i] = i === (d + 2) % 4;
        
        return self;
    }
}

export const task: Task = async (data) => {
    let regions: Region[] = [{map: [], robots: []}];
    let r_id = 0;
    let y_base = 0;

    data.split('\n').forEach((line, y) => {
        if (line === '') {
            regions.push({map: [], robots: []});
            r_id++;
            y_base = y + 1;
            return;
        }

        const row: (boolean|null)[] = [];
        
        for (let x = 0; x < line.length; x++) {
            switch (line[x]) {
                case '#': 
                    row.push(false); 
                    break;
                case 'S':
                    row.push(null);
                    break;
                case '@': regions[r_id].robots.push({ x, y: y - y_base, best: Number.MAX_VALUE });
                case '.':
                    row.push(true);
                    break;
                default: throw new Error(`Unrecognized char: ${line[x]}`);
            }
        }

        regions[r_id].map.push(row);
    });

    return regions.map((x) => Path.find(x)).reduce((a, b) => a * b);
}