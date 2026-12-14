#include <stdio.h>

extern int a;
extern int b;
extern int key;

int determinant(int matrix[3][3]) {
    int det = 0;
    for (int i = 0; i < 3; i++) {
        det += (matrix[0][i] * (matrix[1][(i+1)%3] * matrix[2][(i+2)%3] - matrix[1][(i+2)%3] * matrix[2][(i+1)%3]));
    }
    return det;
}

void unlock(char* pointA, char* pointB, char* pointC) {
    int x1, x2, x3, y1, y2, y3;
    sscanf(pointA, "%d,%d", &x1, &y1);
    sscanf(pointB, "%d,%d", &x2, &y2);
    sscanf(pointC, "%d,%d", &x3, &y3);

    int coeff[3][3] = {
            {x1 * x1, x1, 1},
            {x2 * x2, x2, 1},
            {x3 * x3, x3, 1}
    };

    int constants[3] = {y1, y2, y3};

    int det = determinant(coeff);

    int dx[3][3], dy[3][3], dz[3][3];

    // Create matrices by replacing columns with constants
    for (int i = 0; i < 3; i++) {
        for (int j = 0; j < 3; j++) {
            dx[i][j] = coeff[i][j];
            dy[i][j] = coeff[i][j];
            dz[i][j] = coeff[i][j];
        }
    }


    for (int i = 0; i < 3; i++) {
        dx[i][0] = constants[i];
        dy[i][1] = constants[i];
        dz[i][2] = constants[i];
    }

    int det_x = determinant(dx);
    int det_y = determinant(dy);
    int det_z = determinant(dz);

    a = det_x / det;
    b = det_y / det;
    key = det_z / det;
}