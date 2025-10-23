// app/api/consultas/route.ts

import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// 🟢 Crear Nueva Consulta (Cita)
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      paciente_id,
      doctor_id, // DEBE VENIR DEL USUARIO AUTENTICADO
      fecha,
      hora,
      motivo_consulta,
      diagnostico,
      tratamiento,
      receta,
      estado = 'Agendada'
    } = body;

    // --- Validación ---
    if (!paciente_id || !doctor_id || !fecha || !hora || !motivo_consulta || !diagnostico) {
        return NextResponse.json(
            { message: "Faltan campos obligatorios para crear la consulta." },
            { status: 400 }
        );
    }
    // --- Fin Validación ---

    // Combinar fecha y hora para el campo DateTime de Prisma
    const fecha_hora = new Date(`${fecha}T${hora}:00`);

    const nuevaConsulta = await prisma.consulta.create({
      data: {
        // Asegúrate de enviar paciente_id y doctor_id como números
        paciente_id: parseInt(paciente_id as string),
        doctor_id: parseInt(doctor_id as string),
        fecha_hora: fecha_hora,
        motivo_consulta: motivo_consulta,
        diagnostico: diagnostico,
        tratamiento: tratamiento || null,
        receta: receta || null,
        estado: estado,
      },
    });

    return NextResponse.json(nuevaConsulta, { status: 201 });

  } catch (error) {
    console.error("❌ Error al crear consulta:", error);
    return NextResponse.json(
      { message: "Error interno del servidor al guardar la consulta", error: String(error) },
      { status: 500 }
    );
  }
}