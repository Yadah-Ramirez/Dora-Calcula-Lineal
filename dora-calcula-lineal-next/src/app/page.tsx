'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { addMatrices, adjugate, cofactorMatrix, determinant, divideMatrices, inverseMatrix, multiplyMatrices, powerMatrix, rankMatrix, scalarMultiply, shape, subMatrices, transpose, Matrix } from '@/lib/math/matrix';
import { buildAugmentedMatrix, gaussJordanSteps, interpretSolutionFromAugmented, solveByCramer, solveByInverse } from '@/lib/math/system';
import { crossProduct, dotProduct, linearCombination, linearDependence, norm, projection } from '@/lib/math/vector';
import { diagonalize, eigenvalues, eigenvectors } from '@/lib/math/eigen';
import { parseMatrixInput, parseVectorInput, normalizeVariableNames, formatResultMatrix } from '@/lib/validators';
import { ResultPanel } from '@/components/ResultPanel';
import { StepNavigator } from '@/components/StepNavigator';
import { MatrixInput } from '@/components/MatrixInput';
import { VectorInput } from '@/components/VectorInput';

const exampleData = {
  matrices: {
    a: [[1,2,3],[0,1,4],[5,6,0]],
    b: [[-1,0,2],[3,-2,1],[0,4,-3]],
    scalar: 3,
    exponent: 2,
  },
  systems: {
    A: [[2,1,-1],[ -3,-1,2],[ -2,1,2]],
    b: [8,-11,-3],
    variables: 'x,y,z',
  },
  vectors: {
    u: [1,0,-2],
    v: [3,4,1],
    coefficients: [2,-1],
  },
  eigen: {
    A: [[4,-1,1],[1,2,-1],[1,-1,2]],
  },
};

type ModuleKey = 'Matrices' | 'Sistemas' | 'Vectores' | 'Eigen';

export default function Home() {
  const [activeModule, setActiveModule] = useState<ModuleKey>('Matrices');
  const [matrixA, setMatrixA] = useState<Matrix>(exampleData.matrices.a);
  const [matrixB, setMatrixB] = useState<Matrix>(exampleData.matrices.b);
  const [scalar, setScalar] = useState(exampleData.matrices.scalar);
  const [exponent, setExponent] = useState(exampleData.matrices.exponent);
  const [systemA, setSystemA] = useState<Matrix>(exampleData.systems.A);
  const [systemB, setSystemB] = useState<number[]>(exampleData.systems.b);
  const [variableNames, setVariableNames] = useState(exampleData.systems.variables);
  const [vectorU, setVectorU] = useState<number[]>(exampleData.vectors.u);
  const [vectorV, setVectorV] = useState<number[]>(exampleData.vectors.v);
  const [coefficients, setCoefficients] = useState<number[]>(exampleData.vectors.coefficients);
  const [eigenA, setEigenA] = useState<Matrix>(exampleData.eigen.A);
  const [output, setOutput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [matrixRows, setMatrixRows] = useState(3);
  const [matrixCols, setMatrixCols] = useState(3);
  const [systemRows, setSystemRows] = useState(3);
  const [systemCols, setSystemCols] = useState(3);
  const [vectorSize, setVectorSize] = useState(3);
  const [eigenSize, setEigenSize] = useState(3);
  const [stepDetails, setStepDetails] = useState<any[]>([]);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const stored = window.localStorage.getItem('doraCalculaHistorial');
    if (stored) {
      setHistory(JSON.parse(stored));
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem('doraCalculaHistorial', JSON.stringify(history));
  }, [history]);

  const generateMatrix = (rows: number, cols: number): Matrix => {
    return Array.from({ length: rows }, () => Array(cols).fill(0));
  };

  const generateVector = (size: number): number[] => {
    return Array(size).fill(0);
  };

  const addHistory = async (summary: string, detail: string) => {
    const entry = `${new Date().toLocaleString()}: ${summary}`;
    setHistory((current) => [entry, ...current].slice(0, 50));
    try {
      await fetch('/api/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: activeModule, summary, detail: { detail } }),
      });
    } catch {
      // Conservar historial local si falla la BD.
    }
  };

  const handleMatrixOperation = async (operation: string) => {
    setErrorMessage('');
    setStepDetails([]);
    setCurrentStep(0);

    try {
      let resultText = '';
      switch (operation) {
        case 'suma': {
          resultText = formatResultMatrix(addMatrices(matrixA, matrixB));
          break;
        }
        case 'resta': {
          resultText = formatResultMatrix(subMatrices(matrixA, matrixB));
          break;
        }
        case 'escalar': {
          resultText = formatResultMatrix(scalarMultiply(matrixA, scalar));
          break;
        }
        case 'multiplicar': {
          resultText = formatResultMatrix(multiplyMatrices(matrixA, matrixB));
          break;
        }
        case 'dividir': {
          resultText = formatResultMatrix(divideMatrices(matrixA, matrixB));
          break;
        }
        case 'transpuesta': {
          resultText = formatResultMatrix(transpose(matrixA));
          break;
        }
        case 'inversa': {
          resultText = formatResultMatrix(inverseMatrix(matrixA));
          break;
        }
        case 'determinante': {
          resultText = String(determinant(matrixA));
          break;
        }
        case 'adjunta': {
          resultText = formatResultMatrix(adjugate(matrixA));
          break;
        }
        case 'cofactores': {
          resultText = formatResultMatrix(cofactorMatrix(matrixA));
          break;
        }
        case 'rango': {
          resultText = String(rankMatrix(matrixA));
          break;
        }
        case 'traza': {
          resultText = String(matrixA.reduce((sum, row, i) => sum + row[i], 0));
          break;
        }
        case 'potencia': {
          resultText = formatResultMatrix(powerMatrix(matrixA, exponent));
          break;
        }
        default:
          throw new Error('Operación desconocida');
      }
      setOutput(resultText);
      await addHistory(`Matrices: ${operation}`, resultText);
    } catch (error) {
      setErrorMessage((error as Error).message);
    }
  };

  const handleSystemOperation = async (operation: string) => {
    setErrorMessage('');
    setOutput('');
    setStepDetails([]);
    setCurrentStep(0);

    try {
      const variables = normalizeVariableNames(variableNames, systemA[0].length);
      const augmented = buildAugmentedMatrix(systemA, systemB);

      if (operation === 'gaussJordan') {
        const steps = gaussJordanSteps(augmented, variables);
        setStepDetails(steps);
        setOutput(steps.length ? 'Recorrido de pasos generado.' : 'No se generaron pasos.');
        await addHistory('Sistemas: Gauss-Jordan paso a paso', JSON.stringify(steps));
        return;
      }
      let solution;
      if (operation === 'cramer') {
        solution = solveByCramer(systemA, systemB, variables);
      } else if (operation === 'inverse') {
        solution = solveByInverse(systemA, systemB, variables);
      } else {
        const steps = gaussJordanSteps(augmented, variables);
        const final = steps[steps.length - 1]?.matriz ?? augmented;
        solution = interpretSolutionFromAugmented(final, variables);
      }
      setOutput(JSON.stringify(solution, null, 2));
      await addHistory(`Sistemas: ${operation}`, JSON.stringify(solution));
    } catch (error) {
      setErrorMessage((error as Error).message);
    }
  };

  const handleVectorOperation = async (operation: string) => {
    setErrorMessage('');
    setOutput('');
    try {
      let resultText = '';
      switch (operation) {
        case 'dot': resultText = String(dotProduct(vectorU, vectorV)); break;
        case 'cross': resultText = JSON.stringify(crossProduct(vectorU, vectorV)); break;
        case 'norm': resultText = String(norm(vectorU)); break;
        case 'projection': resultText = JSON.stringify(projection(vectorU, vectorV)); break;
        case 'dependencia': {
          const { independent, rank } = linearDependence([vectorU, vectorV]);
          resultText = `Rank: ${rank}, Independientes: ${independent}`;
          break;
        }
        case 'combinacion': {
          resultText = JSON.stringify(linearCombination(coefficients, [vectorU, vectorV]));
          break;
        }
        default:
          throw new Error('Operación de vectores desconocida');
      }
      setOutput(resultText);
      await addHistory(`Vectores: ${operation}`, resultText);
    } catch (error) {
      setErrorMessage((error as Error).message);
    }
  };

  const handleEigenOperation = async () => {
    setErrorMessage('');
    setOutput('');
    try {
      const values = eigenvalues(eigenA);
      const vectors = eigenvectors(eigenA);
      const diag = diagonalize(eigenA);
      const resultText = `Eigenvalores: ${JSON.stringify(values)}\nEigenvectores: ${JSON.stringify(vectors)}\nDiagonalizable: ${diag.diagonalizable}`;
      setOutput(resultText);
      await addHistory('Eigen', resultText);
    } catch (error) {
      setErrorMessage((error as Error).message);
    }
  };

  const examplePanel = useMemo(() => (
    <section className="panel example-panel">
      <h2>Ejemplos precargados</h2>
      <div className="button-row wrap">
        <button type="button" onClick={() => { setMatrixA(exampleData.matrices.a); setMatrixB(exampleData.matrices.b); setScalar(exampleData.matrices.scalar); setExponent(exampleData.matrices.exponent); }}>
          Ejemplo Matrices
        </button>
        <button type="button" onClick={() => { setSystemA(exampleData.systems.A); setSystemB(exampleData.systems.b); setVariableNames(exampleData.systems.variables); }}>
          Ejemplo Sistemas
        </button>
        <button type="button" onClick={() => { setVectorU(exampleData.vectors.u); setVectorV(exampleData.vectors.v); setCoefficients(exampleData.vectors.coefficients); }}>
          Ejemplo Vectores
        </button>
        <button type="button" onClick={() => setEigenA(exampleData.eigen.A)}>
          Ejemplo Eigen
        </button>
      </div>
    </section>
  ), []);

  return (
    <main className="page-shell">
      <header className="hero">
        <div>
          <h1>Dora Calcula Lineal</h1>
          <p>Calculadora de álgebra lineal con validaciones, pasos y almacenamiento de resultados.</p>
        </div>
        <nav className="module-tabs">
          {(['Matrices', 'Sistemas', 'Vectores', 'Eigen'] as ModuleKey[]).map((module) => (
            <button key={module} type="button" className={module === activeModule ? 'active' : ''} onClick={() => { setActiveModule(module); setErrorMessage(''); setOutput(''); setStepDetails([]); setCurrentStep(0); }}>
              {module}
            </button>
          ))}
        </nav>
      </header>

      {examplePanel}
      <section className="grid-layout">
        <div className="controls-panel">
          {activeModule === 'Matrices' && (
            <div className="panel">
              <h2>Operaciones con matrices</h2>
              <div className="size-controls">
                <label>Filas: <input type="number" value={matrixRows} onChange={(e) => setMatrixRows(parseInt(e.target.value) || 1)} min="1" max="10" /></label>
                <label>Columnas: <input type="number" value={matrixCols} onChange={(e) => setMatrixCols(parseInt(e.target.value) || 1)} min="1" max="10" /></label>
                <button type="button" onClick={() => { setMatrixA(generateMatrix(matrixRows, matrixCols)); setMatrixB(generateMatrix(matrixRows, matrixCols)); }}>Generar Matrices</button>
              </div>
              <MatrixInput matrix={matrixA} onChange={setMatrixA} label="Matriz A" />
              <MatrixInput matrix={matrixB} onChange={setMatrixB} label="Matriz B" />
              <label>Escalar: <input type="number" value={scalar} onChange={(e) => setScalar(parseFloat(e.target.value) || 0)} /></label>
              <label>Exponente: <input type="number" value={exponent} onChange={(e) => setExponent(parseInt(e.target.value) || 0)} /></label>
              <div className="button-grid">
                {['suma','resta','escalar','multiplicar','dividir','transpuesta','inversa','determinante','adjunta','cofactores','rango','traza','potencia'].map((key) => (
                  <button key={key} type="button" onClick={() => handleMatrixOperation(key)}>{key}</button>
                ))}
              </div>
            </div>
          )}

          {activeModule === 'Sistemas' && (
            <div className="panel">
              <h2>Sistemas de ecuaciones</h2>
              <div className="size-controls">
                <label>Incógnitas: <input type="number" value={systemCols} onChange={(e) => setSystemCols(parseInt(e.target.value) || 1)} min="1" max="8" /></label>
                <label>Ecuaciones: <input type="number" value={systemRows} onChange={(e) => setSystemRows(parseInt(e.target.value) || 1)} min="1" max="8" /></label>
                <button type="button" onClick={() => { setSystemA(generateMatrix(systemRows, systemCols)); setSystemB(generateVector(systemRows)); }}>Generar Sistema</button>
              </div>
              <MatrixInput matrix={systemA} onChange={setSystemA} label="Matriz A" />
              <VectorInput vector={systemB} onChange={setSystemB} label="Vector b" />
              <label>Variables: <input value={variableNames} onChange={(e) => setVariableNames(e.target.value)} /></label>
              <div className="button-grid">
                <button type="button" onClick={() => handleSystemOperation('gaussJordan')}>Gauss-Jordan</button>
                <button type="button" onClick={() => handleSystemOperation('cramer')}>Regla de Cramer</button>
                <button type="button" onClick={() => handleSystemOperation('inverse')}>A⁻¹B</button>
                <button type="button" onClick={() => handleSystemOperation('interpret')}>Clasificar</button>
              </div>
            </div>
          )}

          {activeModule === 'Vectores' && (
            <div className="panel">
              <h2>Vectores</h2>
              <div className="size-controls">
                <label>Dimensión: <input type="number" value={vectorSize} onChange={(e) => setVectorSize(parseInt(e.target.value) || 1)} min="1" max="10" /></label>
                <button type="button" onClick={() => { setVectorU(generateVector(vectorSize)); setVectorV(generateVector(vectorSize)); setCoefficients(generateVector(2)); }}>Generar Vectores</button>
              </div>
              <VectorInput vector={vectorU} onChange={setVectorU} label="Vector u" />
              <VectorInput vector={vectorV} onChange={setVectorV} label="Vector v" />
              <VectorInput vector={coefficients} onChange={setCoefficients} label="Coeficientes" />
              <div className="button-grid">
                {['dot','cross','norm','projection','dependencia','combinacion'].map((key) => (
                  <button key={key} type="button" onClick={() => handleVectorOperation(key)}>{key}</button>
                ))}
              </div>
            </div>
          )}

          {activeModule === 'Eigen' && (
            <div className="panel">
              <h2>Eigen</h2>
              <div className="size-controls">
                <label>Tamaño: <input type="number" value={eigenSize} onChange={(e) => setEigenSize(parseInt(e.target.value) || 1)} min="1" max="5" /></label>
                <button type="button" onClick={() => setEigenA(generateMatrix(eigenSize, eigenSize))}>Generar Matriz</button>
              </div>
              <MatrixInput matrix={eigenA} onChange={setEigenA} label="Matriz A" />
              <button type="button" className="wide-button" onClick={handleEigenOperation}>Calcular eigenvalores y eigenvectores</button>
            </div>
          )}
        </div>

        <div className="output-panel">
          <ResultPanel title="Resultado" content={output} error={errorMessage} />
          {stepDetails.length > 0 && (
            <StepNavigator
              steps={stepDetails}
              currentIndex={currentStep}
              onNext={() => setCurrentStep((value) => Math.min(value + 1, stepDetails.length - 1))}
              onPrevious={() => setCurrentStep((value) => Math.max(value - 1, 0))}
              onReset={() => setCurrentStep(0)}
              variableNames={normalizeVariableNames(variableNames, systemA[0].length)}
            />
          )}
          <section className="panel history-panel">
            <h2>Historial local</h2>
            <div className="history-list">
              {history.length ? history.map((item, index) => <div key={index}>{item}</div>) : <p>No hay historial aún.</p>}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
