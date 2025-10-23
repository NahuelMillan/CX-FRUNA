// Este es un Server Component (Componente de Servidor)
// Carga datos para la inicialización y define la interfaz del formulario.

import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { createConsulta } from './actions'; // Importamos el Server Action

interface AgendarCitaPageProps {
  params: {
    id: string; // El ID del paciente viene como string en la URL
  };
}

/**
 * Componente principal para la página de agendar consulta.
 */
export default async function AgendarCitaPage({ params }: AgendarCitaPageProps) {
  const patientId = parseInt(params.id, 10);

  // 1. Obtener datos del paciente y doctores
  const [patient, doctors] = await Promise.all([
    prisma.paciente.findUnique({
      where: { id: patientId },
      select: { id: true, nombre: true, apellido: true, rut: true },
    }),
    // Asumimos que los doctores son el Personal con rol_id = 1 (o el ID que corresponda a "Doctor")
    // Lo ideal es filtrar por el 'nombre_rol' si estuviera en la relación o usar un ID conocido
    // Aquí, filtraremos a todo el personal, pero en producción deberías refinar este filtro.
    prisma.personal.findMany({
      where: { activo: true },
      select: { id: true, nombre: true, apellido: true, rol: { select: { nombre_rol: true } } },
      orderBy: { apellido: 'asc' },
    }),
  ]);

  if (!patient) {
    notFound();
  }

  // Filtramos solo al personal que tiene un rol que parece de doctor/profesional de salud
  // Esto es una HEURÍSTICA, se recomienda usar un ID de Rol específico.
  const professionalStaff = doctors.filter(p => 
    p.rol.nombre_rol.toLowerCase().includes('doctor') || 
    p.rol.nombre_rol.toLowerCase().includes('medico') ||
    p.rol.nombre_rol.toLowerCase().includes('enfermera')
  );

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-4xl font-extrabold text-gray-900 mb-2">
        Agendar Nueva Consulta
      </h1>
      <p className="text-xl text-indigo-600 mb-6 border-b pb-4">
        Paciente: <span className="font-semibold">{patient.nombre} {patient.apellido}</span> (RUT: {patient.rut})
      </p>

      {/* Formulario que usa el Server Action 'createConsulta' */}
      <form action={createConsulta} className="bg-white p-6 rounded-2xl shadow-2xl border border-gray-100 space-y-6">
        {/* Campo oculto para el ID del paciente */}
        <input type="hidden" name="paciente_id" value={patient.id} />

        {/* 1. Selección de Doctor */}
        <div>
          <label htmlFor="doctor_id" className="block text-sm font-medium text-gray-700 mb-1">
            Doctor(a) a Asignar <span className="text-red-500">*</span>
          </label>
          <select
            id="doctor_id"
            name="doctor_id"
            required
            className="mt-1 block w-full pl-3 pr-10 py-3 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-lg rounded-xl shadow-sm transition duration-150 ease-in-out"
          >
            <option value="">-- Seleccionar Doctor --</option>
            {professionalStaff.map(doctor => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.nombre} {doctor.apellido} ({doctor.rol.nombre_rol})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 2. Fecha de la Consulta */}
          <div>
            <label htmlFor="fecha" className="block text-sm font-medium text-gray-700 mb-1">
              Fecha de la Consulta <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              id="fecha"
              name="fecha"
              required
              min={new Date().toISOString().split('T')[0]} // Mínimo hoy
              className="mt-1 block w-full py-3 px-4 border border-gray-300 rounded-xl shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-lg transition duration-150 ease-in-out"
            />
          </div>

          {/* 3. Hora de la Consulta */}
          <div>
            <label htmlFor="hora" className="block text-sm font-medium text-gray-700 mb-1">
              Hora de la Consulta <span className="text-red-500">*</span>
            </label>
            <input
              type="time"
              id="hora"
              name="hora"
              required
              className="mt-1 block w-full py-3 px-4 border border-gray-300 rounded-xl shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-lg transition duration-150 ease-in-out"
            />
          </div>
        </div>

        {/* 4. Motivo de la Consulta (Campo obligatorio) */}
        <div>
          <label htmlFor="motivo_consulta" className="block text-sm font-medium text-gray-700 mb-1">
            Motivo Principal de la Consulta <span className="text-red-500">*</span>
          </label>
          <textarea
            id="motivo_consulta"
            name="motivo_consulta"
            rows={3}
            required
            placeholder="Ej: Dolor abdominal recurrente, Control de diabetes, Revisión de herida post-operatoria, etc."
            className="mt-1 block w-full py-3 px-4 border border-gray-300 rounded-xl shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-lg resize-none transition duration-150 ease-in-out"
          ></textarea>
        </div>
        
        {/* 5. Diagnóstico y Tratamiento iniciales (Opcionales, típicamente se llenan después) */}
        <p className="text-sm text-gray-500 pt-2 border-t mt-4">
            Los campos de Diagnóstico, Tratamiento y Receta se llenarán durante la consulta.
        </p>

        {/* Botón de Envío */}
        <button
          type="submit"
          className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-md text-lg font-semibold text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition duration-300 ease-in-out transform hover:scale-[1.01]"
        >
          📅 Confirmar Agendamiento
        </button>
      </form>
    </div>
  );
}
