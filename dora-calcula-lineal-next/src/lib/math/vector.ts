import { Matrix, shape, zeros } from './matrix';

export type Vector = number[];

export function dotProduct(u: Vector, v: Vector): number {
  if (u.length !== v.length) throw new Error('Los vectores deben tener la misma dimensión para el producto punto');
  return u.reduce((sum, value, index) => sum + value * v[index], 0);
}

export function norm(u: Vector): number {
  return Math.sqrt(dotProduct(u, u));
}

export function crossProduct(u: Vector, v: Vector): Vector {
  if (u.length !== 3 || v.length !== 3) throw new Error('El producto cruz solo está definido en R^3');
  return [
    u[1] * v[2] - u[2] * v[1],
    u[2] * v[0] - u[0] * v[2],
    u[0] * v[1] - u[1] * v[0],
  ];
}

export function projection(u: Vector, v: Vector): Vector {
  const denominator = dotProduct(v, v);
  if (denominator === 0) throw new Error('No se puede proyectar sobre el vector cero');
  const scalar = dotProduct(u, v) / denominator;
  return v.map((value) => value * scalar);
}

export function linearCombination(coefficients: number[], vectors: Vector[]): Vector {
  if (coefficients.length !== vectors.length) throw new Error('Coeficientes y vectores deben tener la misma cantidad');
  if (vectors.length === 0) throw new Error('Se requiere al menos un vector para la combinación lineal');
  const dimension = vectors[0].length;
  if (!vectors.every((vector) => vector.length === dimension)) {
    throw new Error('Todos los vectores deben tener la misma dimensión');
  }
  const result = Array(dimension).fill(0);
  coefficients.forEach((coefficient, index) => {
    vectors[index].forEach((value, j) => {
      result[j] += coefficient * value;
    });
  });
  return result;
}

export function linearDependence(vectors: Vector[]): { independent: boolean; rank: number } {
  if (vectors.length === 0) throw new Error('No se proporcionaron vectores');
  const rows = vectors.length;
  const columns = vectors[0].length;
  const matrix: Matrix = zeros(columns, rows).map((row, i) => vectors.map((vector) => vector[i]));
  let rank = 0;
  const copy = matrix.map((row) => [...row]);

  for (let col = 0; col < rows && rank < columns; col += 1) {
    let pivot = rank;
    while (pivot < columns && Math.abs(copy[pivot][col]) < 1e-12) {
      pivot += 1;
    }
    if (pivot === columns) continue;
    [copy[rank], copy[pivot]] = [copy[pivot], copy[rank]];
    const pivotValue = copy[rank][col];
    for (let j = col; j < rows; j += 1) {
      copy[rank][j] /= pivotValue;
    }
    for (let i = 0; i < columns; i += 1) {
      if (i !== rank) {
        const factor = copy[i][col];
        for (let j = col; j < rows; j += 1) {
          copy[i][j] -= factor * copy[rank][j];
        }
      }
    }
    rank += 1;
  }

  return { independent: rank === vectors.length, rank };
}
