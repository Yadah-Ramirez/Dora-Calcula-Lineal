'use client';

import React from 'react';

interface VectorInputProps {
  vector: number[];
  onChange: (vector: number[]) => void;
  label: string;
}

export function VectorInput({ vector, onChange, label }: VectorInputProps) {
  const updateCell = (index: number, value: string) => {
    const numValue = parseFloat(value) || 0;
    const newVector = vector.map((cell, i) => (i === index ? numValue : cell));
    onChange(newVector);
  };

  return (
    <div className="vector-input">
      <label>{label}</label>
      <div className="vector-row">
        {vector.map((cell, index) => (
          <input
            key={index}
            type="number"
            value={cell}
            onChange={(e) => updateCell(index, e.target.value)}
            className="vector-cell"
          />
        ))}
      </div>
    </div>
  );
}
