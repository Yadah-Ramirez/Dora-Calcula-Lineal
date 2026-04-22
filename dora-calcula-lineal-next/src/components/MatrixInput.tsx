'use client';

import React from 'react';
import { Matrix } from '@/lib/math/matrix';

interface MatrixInputProps {
  matrix: Matrix;
  onChange: (matrix: Matrix) => void;
  label: string;
}

export function MatrixInput({ matrix, onChange, label }: MatrixInputProps) {
  const updateCell = (rowIndex: number, colIndex: number, value: string) => {
    const numValue = parseFloat(value) || 0;
    const newMatrix = matrix.map((row, r) =>
      row.map((cell, c) => (r === rowIndex && c === colIndex ? numValue : cell))
    );
    onChange(newMatrix);
  };

  return (
    <div className="matrix-input">
      <label>{label}</label>
      <div className="matrix-grid">
        {matrix.map((row, rowIndex) => (
          <div key={rowIndex} className="matrix-row">
            {row.map((cell, colIndex) => (
              <input
                key={colIndex}
                type="number"
                value={cell}
                onChange={(e) => updateCell(rowIndex, colIndex, e.target.value)}
                className="matrix-cell"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
