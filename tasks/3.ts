const CHAR_TREE = '#';

function main(data: string, computation: (data: string[], i: number, j: number) => number) {
    const row_data = data.split('\n');
    let squares = 0;

    for (let i = 0; i < row_data.length; i++) {
        for (let j = 0; j < row_data[0].length; j++) {
            if (row_data[i][j] !== CHAR_TREE) continue;
            
            squares += computation(row_data, i, j);
        }
    } 

    return squares;
}

export const task: Task = async (data) => main(data, (row_data, i, j) => {
    let squares = 0;

    for (let k = i + 1; k < row_data.length; k++) {
        const len = k - i;

        if (
            row_data[k][j] === CHAR_TREE &&
            row_data[i][j + len] === CHAR_TREE &&
            row_data[k][j + len] === CHAR_TREE
        ) squares++;
    }
    
    return squares;
});

export const task_hard: Task = async (data) => main(data, (row_data, y1, x1) => {
    let squares = 0; 

    for (let y2 = y1 + 1; y2 < row_data.length; y2++) {
        for (let x2 = x1; x2 < row_data[0].length; x2++) {
            const l_x = x2 - x1;
            const l_y = y2 - y1;

            const y3 = y1 - l_x;
            const y4 = y2 - l_x;
            if (
                row_data[y2][x2] === CHAR_TREE &&
                row_data[y3] &&
                row_data[y3][x1 + l_y] === CHAR_TREE && 
                row_data[y4] &&
                row_data[y4][x2 + l_y] === CHAR_TREE
            ) squares++;
        }
    }

    return squares;
});