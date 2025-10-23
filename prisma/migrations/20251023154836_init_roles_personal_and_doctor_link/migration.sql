/*
  Warnings:

  - You are about to drop the column `password_hash` on the `Personal` table. All the data in the column will be lost.
  - You are about to drop the column `rut` on the `Personal` table. All the data in the column will be lost.
  - You are about to drop the column `username` on the `Personal` table. All the data in the column will be lost.
  - You are about to drop the `Cirugia` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `DetalleCirugiaPersonal` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Examen` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Sala` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[auth_uid]` on the table `Personal` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[email]` on the table `Personal` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `updated_at` to the `Consulta` table without a default value. This is not possible if the table is not empty.
  - Made the column `estado` on table `Consulta` required. This step will fail if there are existing NULL values in that column.
  - Made the column `created_at` on table `Consulta` required. This step will fail if there are existing NULL values in that column.
  - Made the column `created_at` on table `Paciente` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `auth_uid` to the `Personal` table without a default value. This is not possible if the table is not empty.
  - Added the required column `email` to the `Personal` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `Personal` table without a default value. This is not possible if the table is not empty.
  - Made the column `activo` on table `Personal` required. This step will fail if there are existing NULL values in that column.
  - Made the column `created_at` on table `Personal` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "public"."Cirugia" DROP CONSTRAINT "Cirugia_doctor_cirujano_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."Cirugia" DROP CONSTRAINT "Cirugia_paciente_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."Cirugia" DROP CONSTRAINT "Cirugia_sala_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."DetalleCirugiaPersonal" DROP CONSTRAINT "DetalleCirugiaPersonal_cirugia_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."DetalleCirugiaPersonal" DROP CONSTRAINT "DetalleCirugiaPersonal_personal_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."Examen" DROP CONSTRAINT "Examen_paciente_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."Examen" DROP CONSTRAINT "Examen_personal_toma_id_fkey";

-- DropIndex
DROP INDEX "public"."Personal_rut_key";

-- DropIndex
DROP INDEX "public"."Personal_username_key";

-- AlterTable
ALTER TABLE "Consulta" ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "diagnostico" DROP NOT NULL,
ALTER COLUMN "estado" SET NOT NULL,
ALTER COLUMN "estado" SET DEFAULT 'Pendiente',
ALTER COLUMN "created_at" SET NOT NULL;

-- AlterTable
ALTER TABLE "Paciente" ADD COLUMN     "activo" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "created_at" SET NOT NULL;

-- AlterTable
ALTER TABLE "Personal" DROP COLUMN "password_hash",
DROP COLUMN "rut",
DROP COLUMN "username",
ADD COLUMN     "auth_uid" TEXT NOT NULL,
ADD COLUMN     "email" TEXT NOT NULL,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "activo" SET NOT NULL,
ALTER COLUMN "created_at" SET NOT NULL;

-- AlterTable
ALTER TABLE "Rol" ADD COLUMN     "descripcion" TEXT;

-- DropTable
DROP TABLE "public"."Cirugia";

-- DropTable
DROP TABLE "public"."DetalleCirugiaPersonal";

-- DropTable
DROP TABLE "public"."Examen";

-- DropTable
DROP TABLE "public"."Sala";

-- CreateTable
CREATE TABLE "Artifacts" (
    "id" TEXT NOT NULL,
    "appId" TEXT NOT NULL,
    "collectionName" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Artifacts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Artifacts_appId_collectionName_documentId_idx" ON "Artifacts"("appId", "collectionName", "documentId");

-- CreateIndex
CREATE UNIQUE INDEX "Personal_auth_uid_key" ON "Personal"("auth_uid");

-- CreateIndex
CREATE UNIQUE INDEX "Personal_email_key" ON "Personal"("email");
