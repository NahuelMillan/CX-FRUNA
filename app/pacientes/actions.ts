// app/pacientes/actions.ts
"use server"; // ¡IMPORTANTE! Indica que todas las funciones aquí son código de servidor.

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// Define la interfaz para los datos que recibirá la acción del servidor
interface NewPatientData {
    nombre: string;
    apellido: string;
    rut: string;
    fecha_nacimiento: string; // La recibimos como string del formulario
    // Agrega más campos si son requeridos en tu modelo de Prisma
}

/**
 * Crea un nuevo paciente en la base de datos.
 * @param data - Los datos del nuevo paciente.
 */
export async function createPatient(data: NewPatientData) {
    // 1. Validar y transformar los datos
    if (!data.nombre || !data.apellido || !data.rut || !data.fecha_nacimiento) {
        throw new Error("Faltan campos obligatorios.");
    }
    
    // Convertir la fecha de nacimiento de string a objeto Date
    const birthDate = new Date(data.fecha_nacimiento);

    try {
        // 2. Ejecutar la operación de base de datos
        await prisma.paciente.create({
            data: {
                nombre: data.nombre,
                apellido: data.apellido,
                rut: data.rut,
                fecha_nacimiento: birthDate,
                created_at: new Date(), // Asigna la fecha de creación actual
                // Puedes agregar valores por defecto para email, telefono, etc. aquí
            },
        });

        // 3. Revalidar el caché de la ruta '/pacientes'
        // Esto fuerza a Next.js a ejecutar PacientesPage() de nuevo y obtener los nuevos datos.
        revalidatePath("/pacientes");

        return { success: true, message: "Paciente creado exitosamente." };
    } catch (error) {
        console.error("Error al crear paciente:", error);
        return { success: false, message: "Error en la base de datos al crear el paciente." };
    }
}