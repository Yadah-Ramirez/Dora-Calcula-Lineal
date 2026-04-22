import { Matrix, shape, transpose, copyMatrix, determinant } from './matrix';

export interface EigenResult {
  values: number[];
  vectors: Matrix;
  diagonalizable: boolean;
}

function characteristicPolynomial2x2(matrix: Matrix): number[] {
  const a = matrix[0][0];
  const b = matrix[0][1];
  const c = matrix[1][0];
  const d = matrix[1][1];
  return [1, -(a + d), a * d - b * c];
}

function quadraticRoots(coefficients: number[]): number[] {
  const [a, b, c] = coefficients;
  const discriminant = b * b - 4 * a * c;
  if (discriminant < 0) {
    return [NaN, NaN];
  }
  const sqrtDisc = Math.sqrt(discriminant);
  return [(-b + sqrtDisc) / (2 * a), (-b - sqrtDisc) / (2 * a)];
}

function cubicCoefficients(matrix: Matrix): number[] {
  const n = 3;
  const trace = matrix[0][0] + matrix[1][1] + matrix[2][2];
  const minorSum =
    matrix[0][0] * matrix[1][1] + matrix[0][0] * matrix[2][2] + matrix[1][1] * matrix[2][2] -
    matrix[0][1] * matrix[1][0] - matrix[0][2] * matrix[2][0] - matrix[1][2] * matrix[2][1];
  const det = determinant(matrix);
  return [1, -trace, minorSum, -det];
}

function approximateCubicRoots(coefficients: number[]): number[] {
  const [a, b, c, d] = coefficients;
  const p = (3 * a * c - b * b) / (3 * a * a);
  const q = (2 * b * b * b - 9 * a * b * c + 27 * a * a * d) / (27 * a * a * a);
  const discriminant = q * q / 4 + p * p * p / 27;
  if (discriminant >= 0) {
    const sqrtDisc = Math.sqrt(discriminant);
    const u = Math.cbrt(-q / 2 + sqrtDisc);
    const v = Math.cbrt(-q / 2 - sqrtDisc);
    const root = u + v - b / (3 * a);
    return [root, NaN, NaN];
  }
  const r = Math.sqrt(-p * p * p / 27);
  const phi = Math.acos((-q / 2) / r);
  const m = 2 * Math.cbrt(r);
  return [
    m * Math.cos(phi / 3) - b / (3 * a),
    m * Math.cos((phi + 2 * Math.PI) / 3) - b / (3 * a),
    m * Math.cos((phi + 4 * Math.PI) / 3) - b / (3 * a),
  ];
}

export function eigenvalues(matrix: Matrix): number[] {
  const [rows, cols] = shape(matrix);
  if (rows !== cols) throw new Error('La matriz debe ser cuadrada para eigenvalores');
  if (rows === 2) {
    return quadraticRoots(characteristicPolynomial2x2(matrix));
  }
  if (rows === 3) {
    return approximateCubicRoots(cubicCoefficients(matrix)).filter((value) => !Number.isNaN(value));
  }
  throw new Error('Eigenvalores soportados solo para 2x2 y 3x3');
}

function solveNullSpace(matrix: Matrix): Matrix {
  const n = matrix.length;
  const copy = matrix.map((row) => row.slice());
  const pivotPositions: number[] = [];
  for (let col = 0, row = 0; col < n && row < n; col += 1) {
    let pivot = row;
    while (pivot < n && Math.abs(copy[pivot][col]) < 1e-12) pivot += 1;
    if (pivot === n) continue;
    [copy[row], copy[pivot]] = [copy[pivot], copy[row]];
    const pivotValue = copy[row][col];
    for (let j = col; j < n; j += 1) {
      copy[row][j] /= pivotValue;
    }
    for (let i = 0; i < n; i += 1) {
      if (i !== row) {
        const factor = copy[i][col];
        for (let j = col; j < n; j += 1) {
          copy[i][j] -= factor * copy[row][j];
        }
      }
    }
    pivotPositions.push(col);
    row += 1;
  }
  const freeIndices = Array.from({ length: n }, (_, i) => i).filter((i) => !pivotPositions.includes(i));
  if (freeIndices.length === 0) return zeros(n, 0);
  return freeIndices.map((freeIndex) => {
    const vector = Array(n).fill(0);
    vector[freeIndex] = 1;
    pivotPositions.forEach((pivotCol, index) => {
      const row = index;
      vector[pivotCol] = -copy[row][freeIndex];
    });
    return vector;
  });
}

export function eigenvectors(matrix: Matrix): Matrix {
  const values = eigenvalues(matrix);
  const vectors: Matrix = [];
  for (const lambda of values) {
    const shifted = matrix.map((row, i) => row.map((value, j) => value - (i === j ? lambda : 0)));
    const nullSpace = solveNullSpace(shifted);
    if (nullSpace.length > 0) {
      vectors.push(...nullSpace);
    }
  }
  return vectors;
}

export function diagonalize(matrix: Matrix): EigenResult {
  const values = eigenvalues(matrix);
  const vectors = eigenvectors(matrix);
  const diagonalizable = vectors.length >= values.length;
  return { values, vectors: transpose(vectors.length ? vectors : zeros(matrix.length, 0)), diagonalizable };
}
