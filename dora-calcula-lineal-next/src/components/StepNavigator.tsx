'use client';

import React, { useState, useEffect } from 'react';
import { StepDetail } from '@/lib/math/system';
import MatrixDisplay from './MatrixDisplay';

interface Props {
  steps: StepDetail[];
  currentIndex: number;
  onNext: () => void;
  onPrevious: () => void;
  onReset: () => void;
  variableNames: string[];
}

export function StepNavigator({ steps, currentIndex, onNext, onPrevious, onReset, variableNames }: Props) {
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    setIsFading(true);
    const timer = setTimeout(() => setIsFading(false), 300);
    return () => clearTimeout(timer);
  }, [currentIndex]);

  if (!steps.length) return null;

  const current = steps[currentIndex];

  return (
    <section className="panel steps-panel">
      <h2>Pasos Gauss-Jordan</h2>
      <div className={`step-card ${isFading ? 'fading' : ''}`}>
        <div className="step-header">
          <span>Paso {current.paso}</span>
          <span>{current.operacion}</span>
        </div>
        <p>{current.explicacion}</p>
        <MatrixDisplay
          matrix={current.matriz}
          changedCells={current.changedCells}
          variableNames={variableNames}
        />
      </div>
      <div className="button-row">
        <button type="button" onClick={onPrevious} disabled={currentIndex === 0}>Anterior</button>
        <button type="button" onClick={onNext} disabled={currentIndex === steps.length - 1}>Siguiente</button>
        <button type="button" onClick={onReset}>Reiniciar</button>
      </div>
    </section>
  );
}
