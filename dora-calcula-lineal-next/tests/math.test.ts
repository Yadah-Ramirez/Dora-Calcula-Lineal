import { describe, expect, it } from 'vitest';
import { multiplyMatrices, determinant, inverseMatrix } from '../src/lib/math/matrix';
import { buildAugmentedMatrix, gaussJordanSteps } from '../src/lib/math/system';

describe('Math utilities', () => {
  it('multiplica matrices correctamente', () => {
    const A = [[1, 2], [3, 4]];
    const B = [[5, 6], [7, 8]];
    expect(multiplyMatrices(A, B)).toEqual([[19, 22], [43, 50]]);
  });

  it('calculates 2x2 determinant correctly', () => {
    const A = [[2, 3], [1, 4]];
    expect(determinant(A)).toBe(5);
  });

  it('calculates 3x3 determinant correctly', () => {
    const A = [[1, 2, 3], [0, 1, 4], [5, 6, 0]];
    expect(determinant(A)).toBe(-1);
  });

  it('computes inverse of a 2x2 matrix', () => {
    const A = [[4, 7], [2, 6]];
    expect(inverseMatrix(A)).toEqual([[0.6, -0.7], [-0.2, 0.4]]);
  });

  it('produces Gauss-Jordan steps for a simple system', () => {
    const A = [[1, 2], [3, 4]];
    const b = [5, 11];
    const augmented = buildAugmentedMatrix(A, b);
    const steps = gaussJordanSteps(augmented, ['x', 'y']);
    expect(steps.length).toBeGreaterThan(0);
    expect(steps[steps.length - 1].matriz[0][0]).toBeCloseTo(1);
  });
});
