import { Matrix } from './math/matrix';

export function parseMatrixInput(value: string): Matrix {
  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      throw new Error('La matriz debe ser un arreglo de filas');
    }
    const matrix = parsed.map((row) => {
      if (!Array.isArray(row) || row.length === 0) {
        throw new Error('Cada fila de la matriz debe ser un arreglo de números');
      }
      return row.map((cell) => {
        const number = Number(cell);
        if (!Number.isFinite(number)) throw new Error('La matriz contiene valores no numéricos');
        return number;
      });
    });
    return matrix;
  } catch (error) {
    throw new Error('Entrada de matriz no válida. Utiliza formato JSON como [[1,2],[3,4]]');
  }
}

export function parseVectorInput(value: string): number[] {
  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      throw new Error('El vector debe ser un arreglo de números');
    }
    return parsed.map((value) => {
      const number = Number(value);
      if (!Number.isFinite(number)) throw new Error('El vector contiene valores no numéricos');
      return number;
    });
  } catch {
    throw new Error('Entrada de vector no válida. Utiliza formato JSON como [1,2,3]');
  }
}

export function normalizeVariableNames(value: string, size: number): string[] {
  const raw = value.split(',').map((token) => token.trim()).filter(Boolean);
  const names = raw.slice(0, size);
  while (names.length < size) {
    names.push(`x${names.length + 1}`);
  }
  return names;
}

export function formatResultMatrix(matrix: Matrix): string {
  return matrix.map((row) => `[ ${row.map((value) => Number.isFinite(value) ? +value.toFixed(5) : value).join(' ')} ]`).join('\n');
}
