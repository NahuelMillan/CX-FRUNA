// app/layout.tsx

import type { Metadata } from "next";
import React from 'react';
import "./globals.css"; 
// NOTA: Si usas fuentes de Next.js, descomenta tus importaciones reales:
// import { Geist, Geist_Mono } from "next/font/google"; 

// --- CONFIGURACIÓN DE FUENTES DEL USUARIO (Simulación) ---
const geistSans = { variable: "font-sans" };
const geistMono = { variable: "font-mono" }; 

// --- METADATA (Clínica FonoRayen) ---
export const metadata: Metadata = {
  title: "Clínica Fono Rayen - Gestión Fonoaudiológica",
  description: "Plataforma de gestión para Clínica FonoRayen.",
};

// --- COMPONENTES DE ESTRUCTURA ---

// Componente de Iconos
const Icon = ({ name, className }: { name: string; className?: string }) => {
  const getPath = () => {
    switch (name) {
      case 'Users': return "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z";
      case 'CalendarDays': return "M8 2v4M16 2v4M21 13V8a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M12 21v-4M19 16a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z";
      case 'HeartPulse': return "M18.5 4.5a2.12 2.12 0 0 1 3 3L12 18l-9.5-9.5a2.12 2.12 0 0 1 3-3L12 11.5Z";
      case 'ClipboardList': return "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M15 2H9a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1ZM10 12h4M10 16h4";
      default: return "";
    }
  };
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={getPath()} />
    </svg>
  );
};

// Items de navegación (usando /pacientes)
const navItems = [
  { href: '/', icon: 'ClipboardList', label: 'Dashboard' },
  { href: '/pacientes', icon: 'Users', label: 'Pacientes' },
  { href: '/citas', icon: 'CalendarDays', label: 'Citas y Agenda' },
  { href: '/terapia', icon: 'HeartPulse', label: 'Sesiones de Terapia' },
];

/**
 * Componente de la Barra de Navegación Lateral (Sidebar)
 */
const Sidebar: React.FC = () => {
  const currentPath = '/'; 
  
  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-white shadow-xl z-10 p-4 flex flex-col border-r border-gray-100">
      {/* Logo y Nombre de la Clínica */}
      <div className="flex items-center space-x-2 p-4 mb-6 border-b border-indigo-100">
        <Icon name="HeartPulse" className="text-indigo-600 w-6 h-6" />
        <h1 className="text-xl font-bold text-indigo-700 font-sans">Clínica FonoRayen</h1>
      </div>

      {/* Enlaces de Navegación */}
      <nav className="flex-grow space-y-2">
        {navItems.map((item) => {
          const isActive = item.href === currentPath;
          return (
            <a
              key={item.href}
              href={item.href}
              className={`flex items-center p-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'bg-indigo-100 text-indigo-700 font-semibold shadow-inner'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-indigo-600'
              }`}
            >
              <Icon name={item.icon} className="w-5 h-5 mr-3" />
              <span className="text-sm">{item.label}</span>
            </a>
          );
        })}
      </nav>
      {/* Pie de página de la barra lateral */}
      <div className="mt-8 p-3 text-center border-t pt-4">
        <p className="text-xs text-gray-500">Dr. [Nombre Fonoaudiólogo]</p>
        <p className="text-xs text-gray-400">Rol: Administrador</p>
      </div>
    </aside>
  );
};

/**
 * Componente de Encabezado Fijo
 */
const Header: React.FC = () => {
  return (
    <header className="fixed top-0 left-64 right-0 h-16 bg-white border-b border-gray-100 shadow-sm z-10 flex items-center justify-between px-6">
      <h2 className="text-xl font-semibold text-gray-800">Dashboard Doctor</h2> 
      <div className="flex items-center space-x-4">
        <div className="relative">
          <input
            type="text"
            placeholder="Buscar pacientes o citas..."
            className="w-64 p-2 pl-10 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 text-sm transition-all duration-150"
          />
          <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        </div>
        <button className="p-2 rounded-full text-gray-500 hover:bg-gray-100 transition-colors duration-150">
          <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.375 21a2 2 0 1 0 3.25 0"/></svg>
        </button>
        <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center text-white font-medium cursor-pointer ring-2 ring-indigo-300 ring-offset-2">
          FR
        </div>
      </div>
    </header>
  );
};

/**
 * Componente principal de Layout
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50`}
      >
        <div className="flex h-screen">
          <Sidebar />
          <div className="flex-1 ml-64 flex flex-col">
            <Header />
            <main className="flex-grow pt-16 p-8 overflow-y-auto">
              {children}
            </main>
            <></>
          </div>
        </div>
      </body>
    </html>
  );
}