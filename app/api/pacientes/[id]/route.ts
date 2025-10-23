import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// 🟢 Actualizar paciente
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id);
    const body = await req.json();

    // Convertimos fecha si viene como string
    const fechaNacimiento = body.fecha_nacimiento
      ? new Date(body.fecha_nacimiento)
      : null;

    const updated = await prisma.paciente.update({
      where: { id },
      data: {
        nombre: body.nombre,
        apellido: body.apellido,
        rut: body.rut,
        telefono: body.telefono || null,
        email: body.email || null,
        direccion: body.direccion || null,
        fecha_nacimiento: fechaNacimiento,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("❌ Error al actualizar paciente:", error);
    return NextResponse.json(
      { message: "Error interno del servidor", error: String(error) },
      { status: 500 }
    );
  }
}

// 🔴 Eliminar paciente
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id);

    await prisma.paciente.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Paciente eliminado correctamente" });
  } catch (error) {
    console.error("❌ Error al eliminar paciente:", error);
    return NextResponse.json(
      { message: "Error interno del servidor", error: String(error) },
      { status: 500 }
    );
  }
}
