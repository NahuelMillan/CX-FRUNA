// app/pacientes/page.tsx
// ESTE ES UN SERVER COMPONENT ASÍNCRONO

import { prisma } from "@/lib/prisma"; // Asegúrate de que la ruta sea correcta
import Link from 'next/link';
// Asegúrate de que la importación use la mayúscula/minúscula correcta: Components vs components
import { NewPatientButton } from './components/NewPatientButton'; 

// --- Tipado de los datos que REALMENTE devuelve tu consulta de Prisma (Datos Crudos) ---
// *** ATENCIÓN: Corregido el tipo 'id' a number, según tu error. ***
interface PatientData {
    id: number; 
    nombre: string;
    apellido: string;
    rut: string;
    created_at: Date | null;
    email: string | null;
    fecha_nacimiento: Date | null;
    telefono: string | null;
    direccion: string | null;
    // Agrega aquí cualquier otro campo que tengas en tu modelo `Paciente`
}

// --- Tipado de los datos para MOSTRAR en la tabla (Datos de Display) ---
interface PatientDisplayData {
    id: number; // Usamos number para mantener la compatibilidad con el key de React
    nombreCompleto: string; 
    edad: number | null;
    ultimaSesion: Date | null; 
    estado: string;
}

// --- Funciones de Utilidad ---

// Calcula la edad a partir de la fecha de nacimiento
function calculateAge(birthDate: Date | null): number | null {
    if (!birthDate) return null;
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDifference = today.getMonth() - birth.getMonth();
    
    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birth.getDate())) {
        age--;
    }
    return age;
}

const getStatusClasses = (status: string) => {
    const lowerStatus = status.toLowerCase(); 
    switch (lowerStatus) {
        case 'activo': return 'bg-green-100 text-green-700';
        case 'pausa': return 'bg-yellow-100 text-yellow-700';
        case 'nuevo': return 'bg-blue-100 text-blue-700';
        default: return 'bg-gray-100 text-gray-700';
    }
};

const formatDate = (date: Date | null): string => {
    if (!date) return 'Nunca';
    return new Date(date).toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

// --- Componente Principal de la Página (Default Export) ---
export default async function PacientesPage() {
    let rawPatients: PatientData[] = [];
    let patients: PatientDisplayData[] = [];

    try {
        // 🌟 CONSULTA REAL A LA BASE DE DATOS 🌟
        // Convertimos a `unknown` primero, como sugiere el error, para asegurar la asignación
        rawPatients = (await prisma.paciente.findMany({
            orderBy: {
                nombre: 'asc',
            },
        })) as unknown as PatientData[]; 
        
        // --- Transformación de Datos ---
        patients = rawPatients.map(p => {
            const age = calculateAge(p.fecha_nacimiento);
            
            // Lógica simple para última sesión y estado (AJUSTAR SEGÚN NECESIDAD REAL)
            // Asumiendo que esta información no está directamente en la tabla Paciente:
            const lastSessionDate: Date | null = null; 
            const patientStatus = (p.email && p.rut) ? 'Activo' : 'Nuevo'; 

            return {
                id: p.id,
                nombreCompleto: `${p.nombre} ${p.apellido}`,
                edad: age,
                ultimaSesion: lastSessionDate,
                estado: patientStatus,
            };
        });

    } catch (error) {
        console.error("Error al cargar pacientes desde la DB:", error);
        return (
            <div className="text-center p-10 bg-red-50 border border-red-200 rounded-xl">
                <h1 className="text-3xl font-bold text-red-800">Error de Conexión o Consulta</h1>
                <p className="text-red-600 mt-2">No se pudieron cargar los pacientes. Por favor, verifica Docker y migraciones.</p>
            </div>
        );
    }

    // ----------------------------------------------------
    // RENDERIZADO
    // ----------------------------------------------------

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800 flex items-center">
                    <span className="text-indigo-600 mr-2 text-2xl">👥</span>
                    Gestión de Pacientes
                </h1>
                {/* Usamos el componente cliente para el botón y modal */}
                <NewPatientButton /> 
            </div>

            {/* Barra de Búsqueda (Simulada) */}
            <div className="relative max-w-lg">
                <input
                    type="text"
                    placeholder="Buscar paciente por nombre o ID..."
                    className="w-full p-3 pl-12 border border-gray-300 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-shadow"
                />
                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">🔍</span>
            </div>

            {/* Listado de Pacientes (Tabla con datos de la DB) */}
            <div className="overflow-x-auto bg-white rounded-xl shadow-lg border border-gray-100">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Edad</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Última Sesión</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {patients.map((patient) => (
                            <tr key={patient.id} className="hover:bg-indigo-50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{patient.nombreCompleto}</td> 
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{patient.edad ?? 'N/A'}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(patient.ultimaSesion)}</td> 
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClasses(patient.estado)}`}>
                                        {patient.estado}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                    <Link href={`/pacientes/${patient.id}/citas`} className="text-indigo-600 hover:text-indigo-900 transition-colors">
                                        📅 Ver Citas
                                    </Link>
                                    <Link href={`/pacientes/${patient.id}/editar`} className="text-yellow-600 hover:text-yellow-900 transition-colors">
                                        ✏️ Editar
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {patients.length === 0 && (
                <div className="text-center p-10 bg-gray-100 rounded-xl">
                    <p className="text-gray-600">No hay pacientes registrados en la base de datos. Usa `npx prisma studio` para agregar algunos.</p>
                </div>
            )}
        </div>
    );
}