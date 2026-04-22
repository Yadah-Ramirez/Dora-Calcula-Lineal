import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Dora Calcula Lineal',
  description: 'Calculadora de álgebra lineal con pasos, validaciones y almacenamiento.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
