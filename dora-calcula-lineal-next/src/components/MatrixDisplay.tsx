import React from 'react';
import { Matrix } from '../lib/math/matrix';

interface MatrixDisplayProps {
  matrix: Matrix;
  changedCells?: { row: number; col: number }[];
  variableNames: string[];
}

const MatrixDisplay: React.FC<MatrixDisplayProps> = ({ matrix, changedCells = [], variableNames }) => {
  const [rows, cols] = [matrix.length, matrix[0].length];

  return (
    <div className="matrix-display">
      <table className="matrix-table">
        <tbody>
          {matrix.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => {
                const isChanged = changedCells.some(change => change.row === i && change.col === j);
                const isVariable = j < cols - 1;
                return (
                  <td
                    key={j}
                    className={`matrix-cell ${isChanged ? 'changed' : ''} ${isVariable ? 'variable' : 'constant'}`}
                  >
                    {cell.toFixed(3).replace(/\.?0+$/, '')}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="matrix-labels">
        <div className="variables">
          {variableNames.map((name, i) => (
            <span key={i} className="variable-label">{name}</span>
          ))}
        </div>
        <span className="equals">=</span>
        <div className="constants">
          {matrix.map((_, i) => (
            <span key={i} className="constant-label">b{i+1}</span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MatrixDisplay;