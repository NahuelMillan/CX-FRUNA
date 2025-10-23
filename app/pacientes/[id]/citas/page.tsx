// Este es un Server Component (Componente de Servidor)
// Usa Prisma para obtener los datos del paciente y sus citas/consultas.

import { prisma } from '@/lib/prisma'; 
import { notFound } from 'next/navigation';

// Definimos el tipo de datos esperado de los parámetros de la URL
interface AppointmentPageProps {
  params: {
    id: string; // El ID del paciente viene como string en la URL
  };
}

// Interfaz para el paciente con la relación 'consultas' incluida
interface PatientWithConsultas {
  id: number;
  nombre: string;
  apellido: string;
  rut: string;
  consultas: { 
    id: number;
    // Usamos el nombre de campo correcto de tu schema.prisma
    fecha_hora: Date; 
    motivo_consulta: string; // Usamos el nombre de campo correcto de tu schema.prisma
    diagnostico: string; // Agregamos campos que podrías necesitar
    tratamiento: string | null;
    receta: string | null;
    estado: string | null;
  }[];
}


// Componente principal de la página
export default async function AppointmentPage({ params }: AppointmentPageProps) {
  const patientId = parseInt(params.id, 10);

  // 1. Consulta a la base de datos usando el patrón Server Component
  const patient = await prisma.paciente.findUnique({
    where: { id: patientId },
    include: {
      // Nombre de la relación correcto: 'consultas'
      consultas: { 
        // 🚀 CORRECCIÓN AQUÍ: Usamos el campo de fecha correcto: 'fecha_hora'
        orderBy: {
          fecha_hora: 'desc', 
        },
      },
    },
  }) as PatientWithConsultas | null; // Usamos as para tipado

  // Manejo de paciente no encontrado
  if (!patient) {
    notFound();
  }

  // Ahora accedemos a patient.consultas
  // NOTA: Asumimos que 'estado' es un string que incluye 'Pendiente'
  const consultasPendientes = patient.consultas.filter(c => c.estado === 'Pendiente').length;

  // Renderizado del Componente
  return (
    <div className="p-6">
      {/* Título y Cabecera */}
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <h1 className="text-3xl font-bold text-gray-800">
          Agenda de Citas / Consultas
        </h1>
        {/* Usamos un link para navegar a la página de nueva cita */}
        <a href={`/pacientes/${patientId}/citas/agendar`} 
           className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-xl shadow-md hover:bg-indigo-700 transition-colors rounded-xl">
            Agendar Nueva Consulta
        </a>
      </div>

      {/* Historial y Estadísticas */}
      <div className="bg-white p-6 rounded-2xl shadow-lg mb-8 border border-indigo-100">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">
          Historial de consultas para: <span className="text-indigo-600">{patient.nombre} {patient.apellido} (RUT: {patient.rut})</span>
        </h2>
        <p className="text-sm text-gray-500">
          Total de consultas registradas: <span className="font-bold text-indigo-700">{patient.consultas.length}</span> | 
          Consultas pendientes: <span className={`font-bold ${consultasPendientes > 0 ? 'text-red-500' : 'text-green-500'}`}>{consultasPendientes}</span>
        </p>
      </div>

      {/* Lista de Consultas */}
      <div className="space-y-4">
        {patient.consultas.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-2xl shadow-inner border border-dashed border-gray-300">
            <p className="text-gray-500 text-lg">
              📅 Este paciente no tiene consultas registradas.
            </p>
          </div>
        ) : (
          // Mapeamos patient.consultas
          patient.consultas.map((consulta) => (
            <ConsultaCard key={consulta.id} consulta={consulta} />
          ))
        )}
      </div>
    </div>
  );
}

// Componente de Tarjeta de Consulta
const ConsultaCard = ({ consulta }: { consulta: PatientWithConsultas['consultas'][0] }) => {
    
    // NOTA: Como en tu schema 'estado' no tiene un enum, lo tratamos como string.
    const isPending = consulta.estado === 'Pendiente';
    
    // Aquí puedes definir la lógica para asignar color según el contenido o tipo de consulta
    // Dado que no hay un campo 'tipo' fijo en el modelo Consulta, usaremos una simple paleta
    const typeColor = 'from-blue-500 to-indigo-600';

    return (
        <div className="flex bg-white rounded-xl shadow-lg overflow-hidden transition-all hover:shadow-xl border border-gray-100">
            {/* Banda de color */}
            <div className={`w-24 flex-shrink-0 flex items-center justify-center p-4 text-white font-bold text-sm bg-gradient-to-br ${typeColor}`}>
                CONSULTA
            </div>

            {/* Contenido de la Cita */}
            <div className="flex-grow p-4">
                <div className="flex justify-between items-start">
                    <div>
                        {/* Usamos el nombre del campo correcto: 'motivo_consulta' */}
                        <p className="text-lg font-semibold text-gray-800">{consulta.motivo_consulta}</p>
                        <p className="text-sm text-gray-500 mt-1 flex items-center">
                            🗓️ Fecha: <span className="ml-1 font-medium text-gray-700">{formatDate(consulta.fecha_hora)}</span>
                            <span className="mx-3 text-gray-300">|</span>
                            ⏱️ Hora: <span className="ml-1 font-medium text-gray-700">{formatTime(consulta.fecha_hora)}</span>
                        </p>
                    </div>
                    {/* Botón de Edición */}
                    <button className="text-indigo-600 hover:text-indigo-800 transition-colors p-2 rounded-full hover:bg-indigo-50">
                        {/* Ícono de lápiz simple */}
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Status (Completada/Pendiente) */}
            <div className={`w-32 flex-shrink-0 flex items-center justify-center text-sm font-bold text-center border-l ${isPending ? 'bg-yellow-50 text-yellow-700 border-yellow-200' : 'bg-green-50 text-green-700 border-green-200'}`}>
                {consulta.estado || 'Sin Estado'}
            </div>
        </div>
    );
};

// --- UTILS (Funciones de formato) ---

/** Formatea una fecha a 'DD/MM/YYYY' */
function formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/** Formatea una fecha a 'HH:MM' */
function formatTime(date: Date): string {
    return new Date(date).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
}

// --- FIN DE UTILS ---
