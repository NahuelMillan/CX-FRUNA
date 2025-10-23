import pkg from '@prisma/client';
// Usamos la importación con 'pkg' para resolver el problema de CommonJS/ESM en ts-node
const { PrismaClient } = pkg;

const prisma = new PrismaClient();

// Función principal de seeding
async function main() {
  console.log('Iniciando el proceso de seeding...');

  // 1. Sembrar ROLES (Rol)
  const rolesData = [
    { value: 'ADMIN', description: 'Administrador con acceso total a la plataforma y configuraciones.' },
    { value: 'USER', description: 'Usuario estándar con acceso a funcionalidades básicas.' },
    { value: 'DOCTOR', description: 'Personal médico y colaborador para asignación de consultas.' },
  ];

  for (const rolData of rolesData) {
    // Upsert: Intenta encontrar por nombre_rol. Si existe, lo actualiza. Si no, lo crea.
    const rol = await prisma.rol.upsert({
      where: { nombre_rol: rolData.value },
      update: { descripcion: rolData.description },
      create: {
        nombre_rol: rolData.value,
        descripcion: rolData.description,
      },
    });
    console.log(`Rol creado/actualizado: ${rol.nombre_rol}`);
  }

  console.log('--- Proceso de seeding finalizado con éxito. ---');
}

// Ejecutar la función y manejar errores
main()
  .catch((e) => {
    console.error('Error durante el seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    // Desconectar el cliente de Prisma
    await prisma.$disconnect();
  });
