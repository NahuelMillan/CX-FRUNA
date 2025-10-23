import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import PatientForm from "./PatientForm";

interface EditPatientPageProps {
  params: { id: string };
}

export default async function EditPatientPage({ params }: EditPatientPageProps) {
  const patientId = parseInt(params.id);

  const patient = await prisma.paciente.findUnique({
    where: { id: patientId },
  });

  if (!patient) notFound();

  // 🔧 Convertimos las fechas (Date) a string para el componente cliente
  const safePatient = {
    ...patient,
    fecha_nacimiento: patient.fecha_nacimiento
      ? patient.fecha_nacimiento.toISOString().split("T")[0] // formato YYYY-MM-DD
      : null,
    created_at: patient.created_at
      ? patient.created_at.toISOString()
      : null,
  };

  return (
    <div className="max-w-3xl mx-auto p-8 bg-white rounded-xl shadow-lg mt-10">
      <h1 className="text-3xl font-bold text-indigo-700 mb-6 text-center">
        ✏️ Editar Paciente
      </h1>
      <PatientForm patient={safePatient} />
    </div>
  );
}
