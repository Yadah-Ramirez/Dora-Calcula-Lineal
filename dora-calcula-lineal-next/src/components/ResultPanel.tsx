'use client';

import React from 'react';

interface ResultPanelProps {
  title: string;
  content: string;
  error?: string;
}

export function ResultPanel({ title, content, error }: ResultPanelProps) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      {error ? <div className="error-message">{error}</div> : <pre className="result-box">{content || 'Resultado pendiente'}</pre>}
    </section>
  );
}
