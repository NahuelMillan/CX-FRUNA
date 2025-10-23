"use client"; 

import React, { useState, useCallback } from 'react';

interface IconProps {
  name: string;
  className?: string;
  size?: number;
}

const Icon: React.FC<IconProps> = ({ name, className = '', size = 20 }) => {
  const getPath = (): string => {
    switch (name) {
      case 'Users': return "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z";
      case 'CalendarDays': return "M8 2v4M16 2v4M21 13V8a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M12 21v-4M19 16a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z";
      case 'HeartPulse': return "M18.5 4.5a2.12 2.12 0 0 1 3 3L12 18l-9.5-9.5a2.12 2.12 0 0 1 3-3L12 11.5Z";
      case 'ClipboardList': return "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M15 2H9a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1ZM10 12h4M10 16h4";
      case 'Search': return "m21 21-4.3-4.3";
      default: return "";
    }
  };
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={getPath()} />
    </svg>
  );
};

interface NavItem {
  href: string;
  icon: string;
  label: string;
}

const navItems: NavItem[] = [
  { href: '/', icon: 'ClipboardList', label: 'Dashboard' },
  { href: '/pacientes', icon: 'Users', label: 'Pacientes' },
  { href: '/citas', icon: 'CalendarDays', label: 'Citas y Agenda' },
  { href: '/terapia', icon: 'HeartPulse', label: 'Sesiones de Terapia' },
];

const DashboardPage: React.FC = () => (
    <div className="p-8 bg-white rounded-2xl shadow-xl border border-gray-100 max-w-4xl mx-auto mt-10">
        <h1 className="text-4xl font-extrabold text-indigo-700 mb-6 border-b pb-3">Dashboard Principal</h1>
        <p className="text-lg text-gray-700 mb-8">
          Esta es la única vista de la aplicación, enfocada en la información clave.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard title="Pacientes Activos" value="124" color="bg-indigo-100" />
            <StatCard title="Citas Hoy" value="8" color="bg-green-100" />
            <StatCard title="Próxima Sesión" value="15:30 HRS" color="bg-yellow-100" />
        </div>
        <div className="mt-10 p-6 bg-indigo-50 rounded-xl text-indigo-700 border border-indigo-200 text-center">
            <p className="font-semibold text-lg">Modo de Vista Única Activado.</p>
        </div>
    </div>
);

const StatCard: React.FC<{ title: string, value: string, color: string }> = ({ title, value, color }) => (
  <div className={`p-6 rounded-xl shadow-md ${color}`}>
    <p className="text-sm font-medium text-gray-600">{title}</p>
    <h3 className="text-3xl font-bold mt-2 text-gray-800">{value}</h3>
  </div>
);

interface SidebarProps {
  currentPath: string;
  navigate: (path: string) => void;
}
const Sidebar: React.FC<SidebarProps> = ({ currentPath, navigate }) => {
  return null;
};
interface HeaderProps {
  currentPath: string;
}
const Header: React.FC<HeaderProps> = ({ currentPath }) => {
  return null;
};



const Page: React.FC = () => {
  const [currentPath, setCurrentPath] = useState<string>('/');

  const navigate = useCallback((path: string) => {
    setCurrentPath(path);
  }, []);

  return (
    // Se ajusta el layout para pantalla completa
    <div className="bg-gray-50 min-h-screen flex items-center justify-center p-4">
      <div className="flex-1 flex flex-col w-full">
        {/* Contenido de la Página: SOLO DASHBOARD */}
        <main className="flex-grow">
          {/* Renderizado directo del Dashboard sin condicionales */}
          <DashboardPage />
        </main>
      </div>
    </div>
  );
}

export default Page; 
