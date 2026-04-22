export type Matrix = number[][];

const EPSILON = 1e-12;

export function copyMatrix(matrix: Matrix): Matrix {
  return matrix.map((row) => [...row]);
}

export function shape(matrix: Matrix): [number, number] {
  if (!Array.isArray(matrix) || matrix.length === 0) {
    throw new Error('Matriz vacía o inválida');
  }
  const columns = matrix[0].length;
  if (!matrix.every((row) => Array.isArray(row) && row.length === columns)) {
    throw new Error('La matriz debe ser rectangular');
  }
  return [matrix.length, columns];
}

export function isSquareMatrix(matrix: Matrix): boolean {
  const [rows, columns] = shape(matrix);
  return rows === columns;
}

export function zeros(rows: number, columns: number): Matrix {
  if (rows < 1 || columns < 1) throw new Error('Dimensiones inválidas');
  return Array.from({ length: rows }, () => Array(columns).fill(0));
}

export function addMatrices(A: Matrix, B: Matrix): Matrix {
  const [rA, cA] = shape(A);
  const [rB, cB] = shape(B);
  if (rA !== rB || cA !== cB) throw new Error('Dimensiones incompatibles para suma');
  return A.map((row, i) => row.map((value, j) => value + B[i][j]));
}

export function subMatrices(A: Matrix, B: Matrix): Matrix {
  const [rA, cA] = shape(A);
  const [rB, cB] = shape(B);
  if (rA !== rB || cA !== cB) throw new Error('Dimensiones incompatibles para resta');
  return A.map((row, i) => row.map((value, j) => value - B[i][j]));
}

export function scalarMultiply(A: Matrix, scalar: number): Matrix {
  if (!Number.isFinite(scalar)) throw new Error('Escalar inválido');
  return A.map((row) => row.map((value) => value * scalar));
}

export function multiplyMatrices(A: Matrix, B: Matrix): Matrix {
  const [rA, cA] = shape(A);
  const [rB, cB] = shape(B);
  if (cA !== rB) throw new Error('Dimensiones incompatibles para multiplicación');
  const result = zeros(rA, cB);
  for (let i = 0; i < rA; i += 1) {
    for (let j = 0; j < cB; j += 1) {
      let total = 0;
      for (let k = 0; k < cA; k += 1) {
        total += A[i][k] * B[k][j];
      }
      result[i][j] = total;
    }
  }
  return result;
}

export function transpose(matrix: Matrix): Matrix {
  const [rows, columns] = shape(matrix);
  const result = zeros(columns, rows);
  for (let i = 0; i < rows; i += 1) {
    for (let j = 0; j < columns; j += 1) {
      result[j][i] = matrix[i][j];
    }
  }
  return result;
}

function minor(matrix: Matrix, rowIndex: number, colIndex: number): Matrix {
  const [rows, columns] = shape(matrix);
  const minorMatrix: Matrix = [];
  for (let i = 0; i < rows; i += 1) {
    if (i === rowIndex) continue;
    const row: number[] = [];
    for (let j = 0; j < columns; j += 1) {
      if (j === colIndex) continue;
      row.push(matrix[i][j]);
    }
    minorMatrix.push(row);
  }
  return minorMatrix;
}

export function determinant(matrix: Matrix): number {
  if (!isSquareMatrix(matrix)) throw new Error('La matriz debe ser cuadrada para determinante');
  const n = matrix.length;
  if (n === 1) return matrix[0][0];
  if (n === 2) {
    return matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];
  }
  let det = 0;
  for (let j = 0; j < n; j += 1) {
    det += ((j % 2 === 0 ? 1 : -1) * matrix[0][j] * determinant(minor(matrix, 0, j)));
  }
  return det;
}

export function cofactorMatrix(matrix: Matrix): Matrix {
  if (!isSquareMatrix(matrix)) throw new Error('La matriz debe ser cuadrada para cofactores');
  const n = matrix.length;
  const result = zeros(n, n);
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      result[i][j] = ((i + j) % 2 === 0 ? 1 : -1) * determinant(minor(matrix, i, j));
    }
  }
  return result;
}

export function adjugate(matrix: Matrix): Matrix {
  return transpose(cofactorMatrix(matrix));
}

export function inverseMatrix(matrix: Matrix): Matrix {
  const det = determinant(matrix);
  if (Math.abs(det) < EPSILON) throw new Error('Matriz singular no invertible');
  return scalarMultiply(adjugate(matrix), 1 / det);
}

export function trace(matrix: Matrix): number {
  if (!isSquareMatrix(matrix)) throw new Error('La matriz debe ser cuadrada para la traza');
  return matrix.reduce((sum, row, i) => sum + row[i], 0);
}

export function powerMatrix(matrix: Matrix, exponent: number): Matrix {
  if (!isSquareMatrix(matrix)) throw new Error('La matriz debe ser cuadrada para la potencia');
  if (!Number.isInteger(exponent)) throw new Error('La potencia debe ser un entero');
  if (exponent === 0) {
    const n = matrix.length;
    return zeros(n, n).map((row, i) => row.map((_, j) => (i === j ? 1 : 0)));
  }
  if (exponent < 0) {
    return powerMatrix(inverseMatrix(matrix), -exponent);
  }
  let result = matrix;
  for (let i = 1; i < exponent; i += 1) {
    result = multiplyMatrices(result, matrix);
  }
  return result;
}

export function rankMatrix(matrix: Matrix): number {
  const [rows, cols] = shape(matrix);
  const copy = matrix.map((row) => row.map((value) => value));
  let rank = 0;

  for (let col = 0; col < cols && rank < rows; col += 1) {
    let pivot = rank;
    while (pivot < rows && Math.abs(copy[pivot][col]) < EPSILON) {
      pivot += 1;
    }
    if (pivot === rows) continue;
    [copy[rank], copy[pivot]] = [copy[pivot], copy[rank]];
    const pivotValue = copy[rank][col];
    for (let j = col; j < cols; j += 1) {
      copy[rank][j] /= pivotValue;
    }
    for (let i = 0; i < rows; i += 1) {
      if (i !== rank) {
        const factor = copy[i][col];
        for (let j = col; j < cols; j += 1) {
          copy[i][j] -= factor * copy[rank][j];
        }
      }
    }
    rank += 1;
  }
  return rank;
}

export function divideMatrices(A: Matrix, B: Matrix): Matrix {
  return multiplyMatrices(A, inverseMatrix(B));
}
