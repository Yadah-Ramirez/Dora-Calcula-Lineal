import { Matrix, copyMatrix, shape, zeros, determinant, inverseMatrix, multiplyMatrices, rankMatrix } from './matrix';

export interface StepDetail {
  paso: number;
  operacion: string;
  matriz: Matrix;
  explicacion: string;
  changedCells?: { row: number; col: number }[];
}

export interface SystemSolution {
  type: 'única' | 'infinitas' | 'sin solución';
  variables?: Record<string, number>;
  freeVariables?: string[];
  message: string;
}

export function buildAugmentedMatrix(A: Matrix, b: number[]): Matrix {
  const [rows, cols] = shape(A);
  if (b.length !== rows) throw new Error('El término independiente debe tener la misma cantidad de filas que A');
  return A.map((row, i) => [...row, b[i]]);
}

function almostZero(value: number): boolean {
  return Math.abs(value) < 1e-12;
}

export function gaussJordanSteps(augmented: Matrix, variableNames: string[]): StepDetail[] {
  const [rows, cols] = shape(augmented);
  const matrix = copyMatrix(augmented);
  const steps: StepDetail[] = [];
  let pivotRow = 0;
  let stepCount = 1;

  for (let col = 0; col < cols - 1 && pivotRow < rows; col += 1) {
    let pivotIndex = pivotRow;
    while (pivotIndex < rows && almostZero(matrix[pivotIndex][col])) {
      pivotIndex += 1;
    }
    if (pivotIndex === rows) continue;
    if (pivotIndex !== pivotRow) {
      const prevMatrix = copyMatrix(matrix);
      [matrix[pivotRow], matrix[pivotIndex]] = [matrix[pivotIndex], matrix[pivotRow]];
      const changedCells = [];
      for (let j = 0; j < cols; j += 1) {
        if (prevMatrix[pivotRow][j] !== matrix[pivotRow][j]) changedCells.push({ row: pivotRow, col: j });
        if (prevMatrix[pivotIndex][j] !== matrix[pivotIndex][j]) changedCells.push({ row: pivotIndex, col: j });
      }
      steps.push({
        paso: stepCount++,
        operacion: `F${pivotRow + 1} ↔ F${pivotIndex + 1}`,
        explicacion: `Se intercambian filas para conseguir un pivote no nulo en la columna ${variableNames[col]}.`,
        matriz: copyMatrix(matrix),
        changedCells,
      });
    }
    const pivotValue = matrix[pivotRow][col];
    if (!almostZero(pivotValue) && !Object.is(pivotValue, 1)) {
      const prevMatrix = copyMatrix(matrix);
      for (let j = col; j < cols; j += 1) {
        matrix[pivotRow][j] /= pivotValue;
      }
      const changedCells = [];
      for (let j = col; j < cols; j += 1) {
        if (prevMatrix[pivotRow][j] !== matrix[pivotRow][j]) changedCells.push({ row: pivotRow, col: j });
      }
      steps.push({
        paso: stepCount++,
        operacion: `F${pivotRow + 1} ÷ ${pivotValue}`,
        explicacion: `Normaliza el pivote en ${variableNames[col]} a 1.`,
        matriz: copyMatrix(matrix),
        changedCells,
      });
    }

    for (let row = 0; row < rows; row += 1) {
      if (row === pivotRow) continue;
      const factor = matrix[row][col];
      if (almostZero(factor)) continue;
      const prevMatrix = copyMatrix(matrix);
      for (let j = col; j < cols; j += 1) {
        matrix[row][j] -= factor * matrix[pivotRow][j];
      }
      const changedCells = [];
      for (let j = col; j < cols; j += 1) {
        if (prevMatrix[row][j] !== matrix[row][j]) changedCells.push({ row, col: j });
      }
      steps.push({
        paso: stepCount++,
        operacion: `F${row + 1} - (${factor})·F${pivotRow + 1}`,
        explicacion: `Elimina el coeficiente en la fila ${row + 1} y columna ${variableNames[col]}.`,
        matriz: copyMatrix(matrix),
        changedCells,
      });
    }
    pivotRow += 1;
  }

  steps.push({
    paso: stepCount,
    operacion: 'Matriz en forma reducida por filas',
    explicacion: 'Se obtuvo la matriz reducida que permite clasificar la solución.',
    matriz: copyMatrix(matrix),
  });

  return steps;
}

export function interpretSolutionFromAugmented(augmented: Matrix, variableNames: string[]): SystemSolution {
  const [rows, cols] = shape(augmented);
  const coefficientCols = cols - 1;
  const coefficients: Matrix = augmented.map((row) => row.slice(0, coefficientCols));
  const rankA = rankMatrix(coefficients);
  const rankAug = rankMatrix(augmented);

  if (rankAug > rankA) {
    return { type: 'sin solución', message: 'El sistema es incompatible y no tiene solución.' };
  }
  if (rankA < coefficientCols) {
    const freeVariables = variableNames.slice(rankA);
    return {
      type: 'infinitas',
      freeVariables,
      message: 'El sistema tiene infinitas soluciones con variables libres.',
    };
  }

  const variables: Record<string, number> = {};
  const reduced = augmented;
  for (let i = 0; i < rankA; i += 1) {
    const pivotCol = reduced[i].findIndex((value) => !almostZero(value));
    if (pivotCol >= 0 && pivotCol < coefficientCols) {
      variables[variableNames[pivotCol]] = reduced[i][cols - 1];
    }
  }

  return { type: 'única', variables, message: 'El sistema tiene solución única.' };
}

export function solveByInverse(A: Matrix, b: number[], variableNames: string[]): SystemSolution {
  if (A.length !== A[0].length) throw new Error('A debe ser cuadrada para usar A⁻¹B');
  const invA = inverseMatrix(A);
  const product = multiplyMatrices(invA, b.map((value) => [value]));
  const variables: Record<string, number> = {};
  product.forEach((row, index) => {
    variables[variableNames[index]] = row[0];
  });
  return { type: 'única', variables, message: 'Solución usando A⁻¹B.' };
}

export function solveByCramer(A: Matrix, b: number[], variableNames: string[]): SystemSolution {
  if (A.length !== A[0].length) throw new Error('A debe ser cuadrada para usar regla de Cramer');
  const detA = determinant(A);
  if (almostZero(detA)) {
    return { type: 'infinitas', message: 'Determinante cero: regla de Cramer no aplicable directamente.' };
  }

  const variables: Record<string, number> = {};
  for (let j = 0; j < A.length; j += 1) {
    const modified = A.map((row, rowIndex) => row.map((value, colIndex) => (colIndex === j ? b[rowIndex] : value)));
    variables[variableNames[j]] = determinant(modified) / detA;
  }
  return { type: 'única', variables, message: 'Solución usando regla de Cramer.' };
}

export function formatMatrix(matrix: Matrix): string {
  return matrix.map((row) => `[ ${row.map((value) => Number.isInteger(value) ? value : Number(value).toFixed(4)).join(' ')} ]`).join('\n');
}
