"use client";

import React, { useState, useMemo, useCallback } from 'react';

// --- Tipado de Cita ---
interface Appointment {
  id: string;
  patientName: string;
  date: string; // Formato YYYY-MM-DD
  time: string; // Formato HH:MM
  duration: number; // en minutos
  type: 'Evaluación' | 'Terapia' | 'Control';
  notes: string;
}

// --- Datos de Ejemplo ---
const initialAppointments: Appointment[] = [
  { id: 'a1', patientName: 'Martina Pérez', date: '2025-10-15', time: '10:00', duration: 45, type: 'Terapia', notes: 'Enfoque en dislalias.' },
  { id: 'a2', patientName: 'Felipe Gómez', date: '2025-10-15', time: '11:00', duration: 60, type: 'Evaluación', notes: 'Primera sesión. Batería completa.' },
  { id: 'a3', patientName: 'Sofía Díaz', date: '2025-10-16', time: '14:30', duration: 45, type: 'Control', notes: 'Revisar ejercicios respiratorios.' },
];

interface IconProps {
  name: string;
  className?: string;
  size?: number;
}
const Icon: React.FC<IconProps> = ({ name, className = '', size = 20 }) => {
  const getPath = (): string => {
    switch (name) {
      case 'CalendarDays': return "M8 2v4M16 2v4M21 13V8a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M12 21v-4M19 16a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z";
      case 'Plus': return "M12 5v14M5 12h14";
      case 'X': return "M18 6 6 18M6 6l12 12";
      case 'Edit': return "M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z";
      case 'Clock': return "M12 7v5l2.5 2.5";
      default: return "";
    }
  };
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={getPath()} />
    </svg>
  );
};

interface AppointmentCardProps {
    appointment: Appointment;
    onEdit: (appointment: Appointment) => void;
}

const AppointmentCard: React.FC<AppointmentCardProps> = ({ appointment, onEdit }) => {
    const getTypeClass = (type: Appointment['type']) => {
        switch (type) {
            case 'Evaluación': return 'bg-red-500';
            case 'Terapia': return 'bg-indigo-500';
            case 'Control': return 'bg-green-500';
            default: return 'bg-gray-500';
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden transform transition-all duration-200 hover:shadow-xl hover:scale-[1.01] flex flex-col sm:flex-row">
            <div className={`w-full sm:w-1/6 p-4 text-white font-bold text-center flex flex-col justify-center ${getTypeClass(appointment.type)}`}>
                <p className="text-xs font-light">Tipo</p>
                <p className="text-lg uppercase">{appointment.type}</p>
            </div>
            
            <div className="p-5 flex-grow">
                <div className="flex justify-between items-start mb-3 border-b pb-2">
                    <h3 className="text-xl font-semibold text-gray-800">
                        Cita con: <span className="text-indigo-700">{appointment.patientName}</span>
                    </h3>
                    <button 
                        onClick={() => onEdit(appointment)}
                        className="text-gray-400 hover:text-indigo-600 p-2 rounded-full hover:bg-indigo-50 transition-colors"
                        title="Editar Cita"
                    >
                        <Icon name="Edit" size={20} />
                    </button>
                </div>

                <div className="grid grid-cols-2 gap-y-2 text-gray-700 text-sm">
                    <p>📅 Fecha: <span className="font-semibold">{appointment.date}</span></p>
                    <p>⏰ Hora: <span className="font-semibold">{appointment.time}</span></p>
                    <p>⏳ Duración: <span className="font-semibold">{appointment.duration} min</span></p>
                    <p>📝 Notas: <span className="italic">{appointment.notes || 'Ninguna'}</span></p>
                </div>
            </div>
        </div>
    );
};

// --- Componente: Modal de Formulario de Cita ---
interface AppointmentFormModalProps {
    appointment: Appointment | null;
    onClose: () => void;
    onSave: (appointment: Omit<Appointment, 'id'>) => void;
}

const AppointmentFormModal: React.FC<AppointmentFormModalProps> = ({ appointment, onClose, onSave }) => {
    const isEditing = !!appointment;
    const initialData: Omit<Appointment, 'id'> = appointment || {
        patientName: '',
        date: new Date().toISOString().slice(0, 10),
        time: '09:00',
        duration: 45,
        type: 'Terapia',
        notes: '',
    };
    const [formData, setFormData] = useState(initialData);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: (name === 'duration' ? parseInt(value, 10) : value) }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    const title = isEditing ? 'Editar Cita' : 'Registrar Nueva Cita';

    return (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-70 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-3xl w-full max-w-xl my-8 p-6 transform transition-all duration-300">
                <div className="flex justify-between items-center border-b pb-3 mb-4">
                    <h2 className="text-2xl font-bold text-indigo-700">{title}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors">
                        <Icon name="X" size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    
                    {/* Fila 1: Paciente y Tipo */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="patientName" className="block text-sm font-medium text-gray-700 mb-1">Paciente</label>
                            <input type="text" name="patientName" id="patientName" value={formData.patientName} onChange={handleChange} required
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition-shadow" placeholder="Nombre del paciente"
                            />
                        </div>
                        <div>
                            <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">Tipo de Cita</label>
                            <select name="type" id="type" value={formData.type} onChange={handleChange}
                                className="w-full p-3 border border-gray-300 rounded-lg bg-white focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                            >
                                <option value="Terapia">Terapia</option>
                                <option value="Evaluación">Evaluación</option>
                                <option value="Control">Control</option>
                            </select>
                        </div>
                    </div>

                    {/* Fila 2: Fecha, Hora y Duración */}
                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
                            <input type="date" name="date" id="date" value={formData.date} onChange={handleChange} required
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                            />
                        </div>
                        <div>
                            <label htmlFor="time" className="block text-sm font-medium text-gray-700 mb-1">Hora</label>
                            <input type="time" name="time" id="time" value={formData.time} onChange={handleChange} required
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                            />
                        </div>
                        <div>
                            <label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-1">Duración (min)</label>
                            <input type="number" name="duration" id="duration" value={formData.duration} onChange={handleChange} required min="15" step="15"
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                            />
                        </div>
                    </div>

                    {/* Fila 3: Notas */}
                    <div>
                        <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">Notas Adicionales</label>
                        <textarea name="notes" id="notes" value={formData.notes} onChange={handleChange} rows={3}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition-shadow" placeholder="Detalles o recordatorios para la cita."
                        />
                    </div>

                    <div className="flex justify-end pt-4">
                        <button
                            type="submit"
                            className="flex items-center bg-indigo-600 text-white font-semibold py-3 px-6 rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-300"
                        >
                            <Icon name={isEditing ? 'Edit' : 'Plus'} size={20} className="mr-2" />
                            {isEditing ? 'Actualizar Cita' : 'Agendar Cita'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};



const CitasAgendaPage: React.FC = () => {
    const [appointments, setAppointments] = useState(initialAppointments);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);

    // Filtrar citas por nombre de paciente y ordenar por fecha/hora
    const filteredAppointments = useMemo(() => {
        const lowerCaseSearch = searchTerm.toLowerCase();
        return appointments
            .filter(app => app.patientName.toLowerCase().includes(lowerCaseSearch))
            .sort((a, b) => {
                const dateA = new Date(`${a.date}T${a.time}`);
                const dateB = new Date(`${b.date}T${b.time}`);
                return dateA.getTime() - dateB.getTime();
            }); 
    }, [appointments, searchTerm]);

    const openNewAppointmentModal = () => {
        setEditingAppointment(null);
        setIsModalOpen(true);
    };

    const handleEditAppointment = (appointment: Appointment) => {
        setEditingAppointment(appointment);
        setIsModalOpen(true);
    };

    const handleSaveAppointment = (data: Omit<Appointment, 'id'>) => {
        if (editingAppointment) {
            // Editar
            setAppointments(prev => prev.map(a => 
                a.id === editingAppointment.id ? { ...data, id: editingAppointment.id } : a
            ));
        } else {
            const newId = `a${Date.now()}`;
            setAppointments(prev => [{ ...data, id: newId }, ...prev]);
        }
        setIsModalOpen(false);
    };

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex justify-between items-center flex-wrap gap-4">
                <h1 className="text-3xl font-bold text-gray-800 flex items-center">
                    <Icon name="CalendarDays" size={28} className="text-indigo-600 mr-2" />
                    Agenda de Citas
                </h1>
                <button
                    onClick={openNewAppointmentModal}
                    className="flex items-center bg-indigo-600 text-white font-semibold py-3 px-5 rounded-xl hover:bg-indigo-700 transition-shadow shadow-lg shadow-indigo-300"
                >
                    <Icon name="Plus" size={20} className="mr-2" />
                    Agendar Cita
                </button>
            </div>

            {}
            <div className="relative max-w-full md:max-w-xl">
                <input
                    type="text"
                    placeholder="Buscar citas por nombre de paciente..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-3 pl-12 border border-gray-300 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-shadow"
                />
                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">🔍</span>
            </div>

            {/* Listado de Citas */}
            <div className="space-y-4">
                {filteredAppointments.length > 0 ? (
                    filteredAppointments.map(appointment => (
                        <AppointmentCard key={appointment.id} appointment={appointment} onEdit={handleEditAppointment} />
                    ))
                ) : (
                    <div className="bg-gray-50 p-6 rounded-xl text-center text-gray-500 border border-dashed border-gray-300">
                        <p className="font-semibold text-lg">No se encontraron citas agendadas.</p>
                        <p className="mt-1">Intenta ajustar tu búsqueda o agenda una nueva cita.</p>
                        <button onClick={openNewAppointmentModal} className="mt-3 text-indigo-600 font-medium hover:text-indigo-800">
                            Agendar primera cita
                        </button>
                    </div>
                )}
            </div>

            {/* Modal de Registro/Edición */}
            {isModalOpen && (
                <AppointmentFormModal 
                    appointment={editingAppointment}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSaveAppointment}
                />
            )}
        </div>
    );
};

export default CitasAgendaPage;
