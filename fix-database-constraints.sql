-- ============================================================
-- Script para limpiar datos inválidos en la base de datos
-- ============================================================
-- INSTRUCCIONES:
-- 1. Abre MySQL Workbench o tu cliente MySQL favorito
-- 2. Conéctate a la base de datos 'asistencia'
-- 3. Ejecuta este script completo
-- 4. Luego inicia el servidor NestJS
-- ============================================================

-- Paso 1: Deshabilitar temporalmente las restricciones de clave foránea
SET FOREIGN_KEY_CHECKS = 0;

-- Paso 2: Ver qué restricciones existen (opcional, para verificar)
-- SELECT CONSTRAINT_NAME 
-- FROM information_schema.KEY_COLUMN_USAGE 
-- WHERE TABLE_SCHEMA = 'asistencia' 
-- AND TABLE_NAME = 'users' 
-- AND CONSTRAINT_NAME LIKE 'FK%';

-- Paso 3: Eliminar todas las restricciones de clave foránea problemáticas de users
-- (Ejecuta esto manualmente si la siguiente línea no funciona)
-- ALTER TABLE `users` DROP FOREIGN KEY `FK_fe3c07577b1407098e743adacf2`;

-- Paso 4: Limpiar professorId inválidos
-- Poner NULL a los professorId que no existen en professors
UPDATE `users` 
SET `professorId` = NULL 
WHERE `professorId` IS NOT NULL 
AND `professorId` NOT IN (SELECT `id` FROM `professors` WHERE `id` IS NOT NULL);

-- Paso 5: Asegurarse de que la columna professorId sea nullable
ALTER TABLE `users` 
MODIFY COLUMN `professorId` INT NULL DEFAULT NULL;

-- Paso 6: Reactivar las restricciones de clave foránea
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- IMPORTANTE:
-- Después de ejecutar este script, el servidor NestJS debería iniciar correctamente.
-- La restricción de clave foránea está temporalmente deshabilitada en TypeORM,
-- pero la relación seguirá funcionando correctamente.
-- ============================================================
