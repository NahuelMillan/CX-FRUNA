"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Patient {
  id: number;
  nombre: string;
  apellido: string;
  rut: string;
  fecha_nacimiento?: string | null;
  telefono?: string | null;
  email?: string | null;
  direccion?: string | null;
}

export default function PatientForm({ patient }: { patient: Patient }) {
  const router = useRouter();
  const [formData, setFormData] = useState<Patient>(patient);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`/api/pacientes/${patient.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error("Error al actualizar");

      alert("✅ Paciente actualizado correctamente");
      router.push("/pacientes");
    } catch (err) {
      alert("❌ Ocurrió un error al guardar los cambios");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("¿Seguro que deseas eliminar este paciente?")) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/pacientes/${patient.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Error al eliminar");

      alert("🗑️ Paciente eliminado correctamente");
      router.push("/pacientes");
    } catch {
      alert("❌ Ocurrió un error al eliminar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 border border-gray-200 p-6 rounded-lg bg-gray-50 shadow-inner"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-semibold text-gray-700">Nombre</label>
          <input
            type="text"
            name="nombre"
            value={formData.nombre}
            onChange={handleChange}
            className="w-full mt-1 p-2 border rounded-lg"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-700">Apellido</label>
          <input
            type="text"
            name="apellido"
            value={formData.apellido}
            onChange={handleChange}
            className="w-full mt-1 p-2 border rounded-lg"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-700">RUT</label>
          <input
            type="text"
            name="rut"
            value={formData.rut}
            onChange={handleChange}
            className="w-full mt-1 p-2 border rounded-lg"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-700">Teléfono</label>
          <input
            type="text"
            name="telefono"
            value={formData.telefono || ""}
            onChange={handleChange}
            className="w-full mt-1 p-2 border rounded-lg"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-700">Email</label>
          <input
            type="email"
            name="email"
            value={formData.email || ""}
            onChange={handleChange}
            className="w-full mt-1 p-2 border rounded-lg"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-700">Dirección</label>
          <input
            type="text"
            name="direccion"
            value={formData.direccion || ""}
            onChange={handleChange}
            className="w-full mt-1 p-2 border rounded-lg"
          />
        </div>
      </div>

      <div className="flex justify-between pt-6">
        <button
          type="submit"
          disabled={loading}
          className="bg-yellow-500 text-white py-2 px-6 rounded-lg hover:bg-yellow-600 transition"
        >
          {loading ? "Guardando..." : "Guardar Cambios"}
        </button>

        <button
          type="button"
          onClick={handleDelete}
          disabled={loading}
          className="bg-red-500 text-white py-2 px-6 rounded-lg hover:bg-red-600 transition"
        >
          {loading ? "Eliminando..." : "Eliminar Paciente"}
        </button>
      </div>
    </form>
  );
}
