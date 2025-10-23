// app/pacientes/components/NewPatientButton.tsx
"use client";

import React, { useState, useTransition } from 'react';
import { createPatient } from '../actions'; // <-- VERIFICA ESTA RUTA

// --- Definición Local de Iconos ---
interface IconProps {
    name: string;
    className?: string;
    size?: number;
}
const Icon: React.FC<IconProps> = (props) => {
    const getPath = (): string => {
        switch (props.name) {
            case 'X': return "M6 18L18 6M6 6l12 12";
            case 'Plus': return "M12 5v14M5 12h14";
            case 'Spinner': return "M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z";
            default: return "";
        }
    };
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 20} height={props.size || 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className}>
            <path d={getPath()} />
        </svg>
    );
};

// --- Modal/Formulario ---
interface PatientFormProps {
    onClose: () => void;
}
const PatientForm: React.FC<PatientFormProps> = ({ onClose }) => {
    const [formData, setFormData] = useState({ 
        nombre: '', 
        apellido: '', 
        rut: '', 
        fecha_nacimiento: ''
    });
    const [isPending, startTransition] = useTransition(); 
    const [error, setError] = useState<string | null>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        
        startTransition(async () => {
            try {
                // Asegúrate de que los campos obligatorios estén llenos antes de enviar
                if (!formData.nombre || !formData.apellido || !formData.rut || !formData.fecha_nacimiento) {
                    setError("Todos los campos son obligatorios.");
                    return;
                }

                const result = await createPatient(formData);
                
                if (result.success) {
                    onClose(); 
                } else {
                    setError(result.message || "Error desconocido al guardar el paciente.");
                }
            } catch (err) {
                console.error("Error inesperado:", err);
                setError("Ocurrió un error inesperado al conectar con el servidor.");
            }
        });
    };

    return (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 transform transition-all duration-300 scale-100">
                <div className="flex justify-between items-center border-b pb-3 mb-4">
                    <h2 className="text-2xl font-semibold text-indigo-700">Registrar Nuevo Paciente</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors">
                        <Icon name="X" size={24} />
                    </button>
                </div>
                {error && (
                    <div className="p-3 mb-4 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">{error}</div>
                )}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="nombre" className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                        <input
                            type="text"
                            name="nombre"
                            id="nombre"
                            value={formData.nombre}
                            onChange={handleChange}
                            required
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                            placeholder="Ej: Ana"
                        />
                    </div>
                    <div>
                        <label htmlFor="apellido" className="block text-sm font-medium text-gray-700 mb-1">Apellido</label>
                        <input
                            type="text"
                            name="apellido"
                            id="apellido"
                            value={formData.apellido}
                            onChange={handleChange}
                            required
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                            placeholder="Ej: Torres"
                        />
                    </div>
                    <div>
                        <label htmlFor="rut" className="block text-sm font-medium text-gray-700 mb-1">RUT</label>
                        <input
                            type="text"
                            name="rut"
                            id="rut"
                            value={formData.rut}
                            onChange={handleChange}
                            required
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                            placeholder="Ej: 12.345.678-9"
                        />
                    </div>
                    <div>
                        <label htmlFor="fecha_nacimiento" className="block text-sm font-medium text-gray-700 mb-1">Fecha de Nacimiento</label>
                        <input
                            type="date"
                            name="fecha_nacimiento"
                            id="fecha_nacimiento"
                            value={formData.fecha_nacimiento}
                            onChange={handleChange}
                            required
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                        />
                    </div>
                    <div className="flex justify-end pt-4">
                        <button
                            type="submit"
                            disabled={isPending} 
                            className="flex items-center bg-indigo-600 text-white font-semibold py-3 px-6 rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-300 disabled:bg-indigo-400"
                        >
                            {isPending ? (
                                <Icon name="Spinner" size={20} className="mr-2 animate-spin" />
                            ) : (
                                <Icon name="Plus" size={20} className="mr-2" />
                            )}
                            {isPending ? 'Guardando...' : 'Guardar Paciente'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};


// --- Componente de Botón (Exportado) ---
export const NewPatientButton: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <>
            <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center bg-indigo-600 text-white font-semibold py-3 px-5 rounded-xl hover:bg-indigo-700 transition-shadow shadow-lg shadow-indigo-300"
            >
                <Icon name="Plus" size={20} className="mr-2" />
                Nuevo Paciente
            </button>
            {isModalOpen && <PatientForm onClose={() => setIsModalOpen(false)} />}
        </>
    );
};