"use client";

import React, { useState, useTransition } from 'react';
// import { useRouter } from 'next/navigation'; // <-- COMENTADO: Causa error de compilación en este entorno

// import { createAppointment } from '@/app/actions'; // <-- COMENTADO: Causa error de resolución de ruta con alias
import { Plus, Loader2, Calendar, Clock, CheckCircle, XCircle } from 'lucide-react'; 

// =========================================================================
// TIPOS DE DATOS (Necesarios ya que la importación falló)
// =========================================================================
interface NewAppointmentData {
    patientId: number;
    fecha: string; // Formato YYYY-MM-DD
    hora: string; // Formato HH:MM
    motivo: string;
}

interface Consulta {
    id: number;
    fecha_hora: Date; 
    motivo_consulta: string; 
    estado: string | null; 
    tipo: 'EVALUACION' | 'TERAPIA' | 'CONTROL'; // Simulación de tipos
    completada: boolean; 
}

interface PacienteConConsultas {
    id: number;
    nombre: string;
    apellido: string;
    telefono: string | null;
    email: string | null;
    consultas: Consulta[]; 
}

// =========================================================================
// SIMULACIÓN DE SERVER ACTION (Para que el componente pueda compilar)
// =========================================================================
// ATENCIÓN: En tu proyecto Next.js real, debes usar la función importada de '@/app/actions'.
async function createAppointment(data: NewAppointmentData) {
    console.log("Simulación: Guardando cita en la base de datos con:", data);
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simula un delay de red

    // Simulación de error si el motivo incluye "error"
    if (data.motivo.toLowerCase().includes('error')) {
        return { success: false, error: "Simulación de Error: El motivo de la cita fue rechazado." };
    }
    
    // Simulación de éxito. En el proyecto real, el servidor se encarga de revalidar.
    return { success: true, appointment: { id: Date.now(), ...data } };
}

// =========================================================================
// MODAL DE CREACIÓN DE CITA (Contiene el formulario y llama a la Server Action)
// =========================================================================

interface NewAppointmentModalProps {
    isOpen: boolean;
    onClose: () => void;
    patientId: number;
    patientName: string;
}

const NewAppointmentModal: React.FC<NewAppointmentModalProps> = ({ isOpen, onClose, patientId, patientName }) => {
    // const router = useRouter(); // <-- COMENTADO
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);

        const formData = new FormData(e.currentTarget);
        
        const data: NewAppointmentData = {
            patientId: patientId,
            fecha: formData.get('fecha') as string,
            hora: formData.get('hora') as string,
            motivo: formData.get('motivo') as string,
        };

        // Llama a la función de guardado
        startTransition(async () => {
            const result = await createAppointment(data);
            
            if (result.success) {
                onClose(); 
                // En Next.js real, aquí iría: router.refresh();
                console.log("Cita agendada con éxito. En Next.js real, la página se refrescaría automáticamente.");
            } else {
                setError(result.error || "Ocurrió un error desconocido al guardar.");
            }
        });
    };

    // Estilos Tailwind para el Modal
    return (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-70 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg transition-all transform duration-300 scale-100" onClick={(e) => e.stopPropagation()}>
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-indigo-50 rounded-t-2xl">
                    <h2 className="text-xl font-bold text-indigo-700 flex items-center"><Calendar className="w-6 h-6 mr-2"/> Agendar Nueva Consulta</h2>
                    <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-700 rounded-full hover:bg-white transition-colors">
                        <XCircle className="w-6 h-6" />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    <p className="text-gray-600 mb-4 text-sm">Creando cita para: <span className="font-semibold text-indigo-600">{patientName}</span></p>

                    <div>
                        <label htmlFor="fecha" className="block text-sm font-semibold text-gray-700">Fecha</label>
                        <input type="date" id="fecha" name="fecha" required className="mt-1 block w-full rounded-lg border-gray-300 shadow-inner p-2.5 focus:border-indigo-500 focus:ring-indigo-500"/>
                    </div>
                    <div>
                        <label htmlFor="hora" className="block text-sm font-semibold text-gray-700">Hora</label>
                        <input type="time" id="hora" name="hora" required className="mt-1 block w-full rounded-lg border-gray-300 shadow-inner p-2.5 focus:border-indigo-500 focus:ring-indigo-500"/>
                    </div>
                    <div>
                        <label htmlFor="motivo" className="block text-sm font-semibold text-gray-700">Motivo de la Consulta</label>
                        <textarea id="motivo" name="motivo" rows={3} required placeholder="Ej: Evaluación inicial de lenguaje, Sesión de terapia vocal, etc. (Escribe 'error' para simular un fallo)" className="mt-1 block w-full rounded-lg border-gray-300 shadow-inner p-2.5 focus:border-indigo-500 focus:ring-indigo-500"/>
                    </div>

                    {error && (<div className="p-3 bg-red-100 text-red-700 rounded-lg text-sm font-medium border border-red-300">{error}</div>)}

                    {/* Botón de Submit con estado de carga */}
                    <button type="submit" disabled={isPending} className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-lg text-base font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors disabled:bg-indigo-400">
                        {isPending ? (<><Loader2 className="w-5 h-5 mr-2 animate-spin" />Agendando...</>) : (<><Plus className="w-5 h-5 mr-2" />Guardar Cita</>)}
                    </button>
                </form>
            </div>
        </div>
    );
};

// =========================================================================
// COMPONENTE PRINCIPAL (CLIENTE)
// =========================================================================

export const AppointmentClientPage: React.FC<{patient: PacienteConConsultas, consultas: Consulta[]}> = ({ patient, consultas }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Función auxiliar para renderizar cada tarjeta de cita
    const CitaCard = ({ consulta }: { consulta: Consulta }) => {
        const date = consulta.fecha_hora;
        // Formateo de fecha y hora
        const formattedDate = date.toLocaleDateString('es-CL', { year: 'numeric', month: 'long', day: 'numeric' });
        const formattedTime = date.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false });

        // Asignación de color según el tipo (simulado)
        let bgColor = 'bg-gray-500';
        if (consulta.tipo === 'EVALUACION') bgColor = 'bg-red-500';
        else if (consulta.tipo === 'TERAPIA') bgColor = 'bg-blue-500';
        else if (consulta.tipo === 'CONTROL') bgColor = 'bg-green-500';

        // Determinar icono y color de estado
        const estadoIcon = consulta.completada 
            ? <CheckCircle className="w-5 h-5 text-green-500 mr-2" /> 
            : <Clock className="w-5 h-5 text-yellow-500 mr-2" />;
        const estadoText = consulta.completada ? 'Completada' : 'Pendiente';


        return (
            <div className="flex bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200 hover:shadow-xl transition-shadow">
                {/* Etiqueta de Tipo */}
                <div className={`w-24 flex items-center justify-center text-center text-white font-bold text-sm uppercase p-2 ${bgColor}`}>
                    {consulta.tipo}
                </div>
                <div className="flex-grow p-4 md:p-6 flex justify-between items-center flex-wrap">
                    <div className="flex flex-col space-y-1 min-w-[200px]">
                        <p className="text-lg font-semibold text-gray-800 flex items-center">
                            {estadoIcon}
                            {consulta.motivo_consulta}
                        </p>
                        <div className="flex items-center text-sm text-gray-500 space-x-4">
                            <span className="flex items-center"><Calendar className="w-4 h-4 mr-1 text-indigo-500" />{formattedDate}</span>
                            <span className="flex items-center"><Clock className="w-4 h-4 mr-1 text-indigo-500" />{formattedTime}</span>
                            <span className="text-xs font-medium px-2 py-0.5 rounded-full" 
                                style={{
                                    backgroundColor: consulta.completada ? '#D1FAE5' : '#FEF3C7', 
                                    color: consulta.completada ? '#065F46' : '#92400E'
                                }}>
                                {estadoText}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const citasPendientes = consultas.filter(c => !c.completada).length;

    return (
        <div className="p-4 md:p-8 bg-gray-50 min-h-screen">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-4xl font-extrabold text-indigo-800 mb-2">Agenda de Citas / Consultas</h1>
                <p className="text-xl text-gray-600 mb-8">
                    Historial de consultas para: <span className="font-semibold text-indigo-600">{patient.nombre} {patient.apellido}</span>
                </p>
                
                {/* Resumen */}
                <div className="bg-white p-4 rounded-xl shadow-md mb-6 border-l-4 border-indigo-500 flex justify-between items-center">
                    <p className="font-medium text-gray-700">
                        Total de consultas: <span className="font-bold text-indigo-700">{consultas.length}</span> | 
                        Pendientes: <span className={`font-bold ${citasPendientes > 0 ? 'text-red-500' : 'text-green-500'}`}>{citasPendientes}</span>
                    </p>

                    {/* Botón Agendar (Client interaction) */}
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center bg-indigo-600 text-white py-2 px-4 rounded-xl font-bold text-sm shadow-md hover:bg-indigo-700 transition-colors"
                    >
                        <Plus className="w-4 h-4 mr-1" />
                        Agendar Nueva
                    </button>
                </div>

                <div className="space-y-4">
                    {consultas.length > 0 ? (
                        consultas.map((consulta) => (
                            // Incluye un campo 'tipo' simulado para que la tarjeta se vea bien
                            <CitaCard 
                                key={consulta.id} 
                                consulta={{
                                    ...consulta,
                                    tipo: consulta.tipo || (consulta.motivo_consulta.includes('Evaluación') ? 'EVALUACION' : 'TERAPIA'),
                                    completada: consulta.estado === 'Completada',
                                }} 
                            />
                        ))
                    ) : (
                        <div className="p-10 text-center bg-white rounded-xl shadow-md border border-dashed border-gray-300">
                            <p className="text-gray-500 text-lg">😔 Este paciente no tiene consultas registradas.</p>
                        </div>
                    )}
                </div>
                
            </div>

            {/* Modal (Client state) */}
            <NewAppointmentModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                patientId={patient.id}
                patientName={`${patient.nombre} ${patient.apellido}`}
            />
        </div>
    );
};
