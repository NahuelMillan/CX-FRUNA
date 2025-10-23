"use client";

import React, { useState, useMemo } from 'react';

// --- Tipado de Sesión ---
interface Session {
    id: string;
    patientName: string;
    date: string; // Formato YYYY-MM-DD
    objective: string;
    activities: string;
    progress: 'Excelente' | 'Bueno' | 'Regular' | 'Pobre';
    homework: string;
}

// --- Datos de Ejemplo ---
const initialSessions: Session[] = [
    { 
        id: 's1', 
        patientName: 'Martina Pérez', 
        date: '2025-10-15', 
        objective: 'Mejorar articulación /s/ en sílabas complejas.', 
        activities: 'Juego de cartas con palabras. Repetición guiada. Ejercicios bucofaciales.', 
        progress: 'Bueno',
        homework: 'Repetir 10 palabras con /s/ frente al espejo 3 veces al día.',
    },
    { 
        id: 's2', 
        patientName: 'Felipe Gómez', 
        date: '2025-10-10', 
        objective: 'Establecer contacto visual sostenido por más de 5 segundos.', 
        activities: 'Terapia de juego con burbujas y juguetes sonoros. Refuerzo positivo.', 
        progress: 'Regular',
        homework: 'Practicar "sígueme la mirada" durante las comidas.',
    },
];

// --- Definición Local de Iconos ---
interface IconProps {
  name: string;
  className?: string;
  size?: number;
}
const Icon: React.FC<IconProps> = ({ name, className = '', size = 20 }) => {
  const getPath = (): string => {
    switch (name) {
      case 'ClipboardList': return "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M12 2v2M8 2h8M10 10h4M10 14h4M10 18h4";
      case 'Plus': return "M12 5v14M5 12h14";
      case 'X': return "M18 6 6 18M6 6l12 12";
      case 'Edit': return "M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z";
      case 'User': return "M19 14c1.49-1.46 3-3.21 3-5.5A7 7 0 1 0 5.25 15.35";
      default: return "";
    }
  };
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={getPath()} />
    </svg>
  );
};

// --- Componente: Tarjeta de Sesión (Session Card) ---
interface SessionCardProps {
    session: Session;
    onEdit: (session: Session) => void;
}

const SessionCard: React.FC<SessionCardProps> = ({ session, onEdit }) => {
    const getProgressClass = (progress: Session['progress']) => {
        switch (progress) {
            case 'Excelente': return 'bg-green-500';
            case 'Bueno': return 'bg-blue-500';
            case 'Regular': return 'bg-yellow-500';
            case 'Pobre': return 'bg-red-500';
            default: return 'bg-gray-500';
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden transform transition-all duration-200 hover:shadow-xl hover:scale-[1.01] flex flex-col md:flex-row">
            <div className={`w-full md:w-1/6 p-4 text-white font-bold text-center flex flex-col justify-center ${getProgressClass(session.progress)}`}>
                <p className="text-xl">Progreso</p>
                <p className="text-2xl">{session.progress}</p>
            </div>
            
            <div className="p-5 flex-grow">
                <div className="flex justify-between items-start mb-3 border-b pb-2">
                    <h3 className="text-2xl font-semibold text-indigo-700">
                        Sesión de {session.patientName}
                    </h3>
                    <button 
                        onClick={() => onEdit(session)}
                        className="text-gray-400 hover:text-indigo-600 p-2 rounded-full hover:bg-indigo-50 transition-colors"
                        title="Editar Sesión"
                    >
                        <Icon name="Edit" size={20} />
                    </button>
                </div>

                <p className="text-sm font-medium text-gray-500 mb-3">
                    Fecha: <span className="text-gray-800 font-semibold">{session.date}</span>
                </p>

                <div className="space-y-3 text-gray-700">
                    <div>
                        <p className="font-semibold text-sm uppercase text-indigo-600">Objetivo Principal:</p>
                        <p className="pl-2 italic">{session.objective}</p>
                    </div>
                    <div>
                        <p className="font-semibold text-sm uppercase text-indigo-600">Actividades Realizadas:</p>
                        <p className="pl-2 text-sm">{session.activities}</p>
                    </div>
                    <div>
                        <p className="font-semibold text-sm uppercase text-indigo-600">Tarea para el Hogar:</p>
                        <p className="pl-2 text-sm border-l-2 border-dashed border-yellow-400">{session.homework}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- Componente: Modal de Formulario de Sesión ---
interface SessionFormModalProps {
    session: Session | null; // Sesión a editar, o null para nueva sesión
    onClose: () => void;
    onSave: (session: Omit<Session, 'id'>) => void;
}

const SessionFormModal: React.FC<SessionFormModalProps> = ({ session, onClose, onSave }) => {
    const isEditing = !!session;
    const initialData: Omit<Session, 'id'> = session || {
        patientName: '',
        date: new Date().toISOString().slice(0, 10),
        objective: '',
        activities: '',
        progress: 'Bueno',
        homework: '',
    };
    const [formData, setFormData] = useState(initialData);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    const title = isEditing ? 'Editar Detalles de Sesión' : 'Registrar Nueva Sesión';

    return (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-70 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-3xl w-full max-w-2xl my-8 p-6 transform transition-all duration-300">
                <div className="flex justify-between items-center border-b pb-3 mb-4">
                    <h2 className="text-2xl font-bold text-indigo-700">{title}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors">
                        <Icon name="X" size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    
                    {/* Fila 1: Paciente y Fecha */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="patientName" className="block text-sm font-medium text-gray-700 mb-1">Paciente</label>
                            <input type="text" name="patientName" id="patientName" value={formData.patientName} onChange={handleChange} required
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition-shadow" placeholder="Nombre del paciente"
                                disabled={isEditing} // Paciente no se cambia una vez registrada la sesión
                            />
                        </div>
                        <div>
                            <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">Fecha de la Sesión</label>
                            <input type="date" name="date" id="date" value={formData.date} onChange={handleChange} required
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                            />
                        </div>
                    </div>

                    {/* Fila 2: Objetivo */}
                    <div>
                        <label htmlFor="objective" className="block text-sm font-medium text-gray-700 mb-1">Objetivo de la Sesión</label>
                        <input type="text" name="objective" id="objective" value={formData.objective} onChange={handleChange} required
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition-shadow" placeholder="Ej: Ejercitar fonema /r/ en palabras bisílabas."
                        />
                    </div>

                    {/* Fila 3: Actividades y Notas de Progreso */}
                    <div>
                        <label htmlFor="activities" className="block text-sm font-medium text-gray-700 mb-1">Actividades Realizadas y Observaciones</label>
                        <textarea name="activities" id="activities" value={formData.activities} onChange={handleChange} rows={4} required
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition-shadow" placeholder="Detalle de los ejercicios, la respuesta del paciente y las modificaciones realizadas."
                        />
                    </div>

                    {/* Fila 4: Progreso y Tarea */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="progress" className="block text-sm font-medium text-gray-700 mb-1">Nivel de Progreso</label>
                            <select name="progress" id="progress" value={formData.progress} onChange={handleChange}
                                className="w-full p-3 border border-gray-300 rounded-lg bg-white focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                            >
                                <option value="Excelente">Excelente</option>
                                <option value="Bueno">Bueno</option>
                                <option value="Regular">Regular</option>
                                <option value="Pobre">Pobre</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="homework" className="block text-sm font-medium text-gray-700 mb-1">Tarea para el Hogar</label>
                            <input type="text" name="homework" id="homework" value={formData.homework} onChange={handleChange}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition-shadow" placeholder="Ej: Contar 5 objetos que empiecen por M."
                            />
                        </div>
                    </div>

                    <div className="flex justify-end pt-4">
                        <button
                            type="submit"
                            className="flex items-center bg-indigo-600 text-white font-semibold py-3 px-6 rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-300"
                        >
                            <Icon name={isEditing ? 'Edit' : 'Plus'} size={20} className="mr-2" />
                            {isEditing ? 'Actualizar Sesión' : 'Guardar Sesión'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// ##################################################################
// --- Componente Principal de la Página de Sesiones (Exportado) ---
// ##################################################################

const SesionesTerapiaPage: React.FC = () => {
    const [sessions, setSessions] = useState(initialSessions);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSession, setEditingSession] = useState<Session | null>(null);

    // Filtrar sesiones por nombre de paciente
    const filteredSessions = useMemo(() => {
        const lowerCaseSearch = searchTerm.toLowerCase();
        return sessions
            .filter(session => session.patientName.toLowerCase().includes(lowerCaseSearch))
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()); // Ordenar por fecha más reciente
    }, [sessions, searchTerm]);

    const openNewSessionModal = () => {
        setEditingSession(null);
        setIsModalOpen(true);
    };

    const handleEditSession = (session: Session) => {
        setEditingSession(session);
        setIsModalOpen(true);
    };

    const handleSaveSession = (data: Omit<Session, 'id'>) => {
        if (editingSession) {
            // Editar
            setSessions(prev => prev.map(s => 
                s.id === editingSession.id ? { ...data, id: editingSession.id } : s
            ));
        } else {
            // Crear
            const newId = `s${Date.now()}`;
            setSessions(prev => [{ ...data, id: newId }, ...prev]);
        }
        setIsModalOpen(false);
    };

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex justify-between items-center flex-wrap gap-4">
                <h1 className="text-3xl font-bold text-gray-800 flex items-center">
                    <Icon name="ClipboardList" size={28} className="text-indigo-600 mr-2" />
                    Registro de Sesiones
                </h1>
                <button
                    onClick={openNewSessionModal}
                    className="flex items-center bg-indigo-600 text-white font-semibold py-3 px-5 rounded-xl hover:bg-indigo-700 transition-shadow shadow-lg shadow-indigo-300"
                >
                    <Icon name="Plus" size={20} className="mr-2" />
                    Registrar Sesión
                </button>
            </div>

            {/* Barra de Búsqueda y Filtro */}
            <div className="relative max-w-full md:max-w-xl">
                <input
                    type="text"
                    placeholder="Buscar sesiones por nombre de paciente..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-3 pl-12 border border-gray-300 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-shadow"
                />
                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">🔍</span>
            </div>

            {/* Listado de Sesiones */}
            <div className="space-y-4">
                {filteredSessions.length > 0 ? (
                    filteredSessions.map(session => (
                        <SessionCard key={session.id} session={session} onEdit={handleEditSession} />
                    ))
                ) : (
                    <div className="bg-gray-50 p-6 rounded-xl text-center text-gray-500 border border-dashed border-gray-300">
                        <p className="font-semibold text-lg">No se encontraron sesiones.</p>
                        <p className="mt-1">Intenta ajustar tu búsqueda o registra una nueva sesión.</p>
                        <button onClick={openNewSessionModal} className="mt-3 text-indigo-600 font-medium hover:text-indigo-800">
                            Registrar primera sesión
                        </button>
                    </div>
                )}
            </div>

            {/* Modal de Registro/Edición */}
            {isModalOpen && (
                <SessionFormModal 
                    session={editingSession}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSaveSession}
                />
            )}
        </div>
    );
};

export default SesionesTerapiaPage; 
