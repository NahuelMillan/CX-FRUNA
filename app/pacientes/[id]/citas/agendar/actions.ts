// Este archivo contiene los Server Actions que manejan la lógica de negocio y la DB.

'use server'; // Marcar todas las funciones en este archivo como Server Actions

import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';

/**
 * Server Action para crear una nueva consulta en la base de datos.
 * @param formData FormData del formulario Next.js
 */
export async function createConsulta(formData: FormData) {
  // 1. Extracción y validación de datos
  const paciente_id_str = formData.get('paciente_id') as string;
  const doctor_id_str = formData.get('doctor_id') as string;
  const fecha_str = formData.get('fecha') as string;
  const hora_str = formData.get('hora') as string;
  const motivo_consulta = formData.get('motivo_consulta') as string;

  // Conversión a números
  const paciente_id = parseInt(paciente_id_str, 10);
  const doctor_id = parseInt(doctor_id_str, 10);

  // Validación básica
  if (!paciente_id || !doctor_id || !fecha_str || !hora_str || !motivo_consulta) {
    // En un entorno real, usarías un sistema de toast o error state.
    console.error("Faltan campos obligatorios para agendar la consulta.");
    // Podrías redirigir con un parámetro de error si usaras Next.js's searchParams
    return;
  }

  // 2. Construir el campo DateTime (fecha_hora)
  // Combina fecha y hora en un solo string ISO (ej: "2023-10-25T14:30:00.000Z")
  // NOTA: Es crucial manejar la zona horaria. Aquí asumimos que el input está en la zona local
  // y lo guardamos como UTC.
  const fechaHoraString = `${fecha_str}T${hora_str}:00`;
  const fecha_hora = new Date(fechaHoraString);

  // 3. Crear la nueva Consulta en la base de datos
  try {
    const newConsulta = await prisma.consulta.create({
      data: {
        paciente_id: paciente_id,
        doctor_id: doctor_id,
        fecha_hora: fecha_hora, // Campo DateTime combinado
        motivo_consulta: motivo_consulta,
        diagnostico: 'PENDIENTE', // Valores iniciales
        tratamiento: null,
        receta: null,
        estado: 'Pendiente', // Estado inicial
      },
    });

    // 4. Redirección exitosa
    // Redirigimos de vuelta a la lista de citas del paciente
    redirect(`/pacientes/${paciente_id}/citas`);
    
  } catch (error) {
    console.error("Error al crear la consulta:", error);
    // En caso de error, puedes redirigir a una página de error o al mismo formulario
    // con un mensaje de error si fuera necesario.
    throw new Error("No se pudo agendar la consulta debido a un error de base de datos.");
  }
}
