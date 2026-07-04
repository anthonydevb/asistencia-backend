-- Script para crear las tablas manualmente si TypeORM tiene problemas
-- Ejecutar este script en MySQL antes de iniciar el servidor

-- Tabla departments
CREATE TABLE IF NOT EXISTS `departments` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(255) NOT NULL UNIQUE,
  `descripcion` TEXT NULL,
  `activo` BOOLEAN NOT NULL DEFAULT TRUE,
  `fecha_creacion` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_actualizacion` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tabla holidays
CREATE TABLE IF NOT EXISTS `holidays` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(255) NOT NULL,
  `fecha` DATE NOT NULL,
  `descripcion` TEXT NULL,
  `es_recurrente` BOOLEAN NOT NULL DEFAULT TRUE,
  `activo` BOOLEAN NOT NULL DEFAULT TRUE,
  `fecha_creacion` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_actualizacion` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tabla audit_logs
CREATE TABLE IF NOT EXISTS `audit_logs` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `usuarioId` INT NULL,
  `accion` ENUM('crear', 'actualizar', 'eliminar', 'iniciar_sesion', 'cerrar_sesion', 'marcar_asistencia', 'marcado_manual', 'justificar', 'exportar_reporte') NOT NULL,
  `entidad` ENUM('usuario', 'profesor', 'asistencia', 'notificacion', 'codigo_qr', 'departamento', 'dia_festivo', 'sistema') NOT NULL,
  `id_entidad` INT NULL,
  `descripcion` TEXT NULL,
  `valores_anteriores` TEXT NULL,
  `valores_nuevos` TEXT NULL,
  `direccion_ip` VARCHAR(45) NULL,
  `agente_usuario` VARCHAR(255) NULL,
  `fecha_creacion` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_usuario` (`usuarioId`),
  INDEX `idx_entidad` (`entidad`, `id_entidad`),
  INDEX `idx_fecha` (`fecha_creacion`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Verificar que las tablas se crearon correctamente
SELECT 'Tablas creadas correctamente' AS resultado;

