-- =============================================
-- DentalClinic SaaS - Schema v2.0
-- Multi-tenant system for dental clinics
-- =============================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

-- =============================================
-- TENANT TABLE (NEW - Multi-tenant core)
-- =============================================
CREATE TABLE `tenant` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `subdomain` VARCHAR(100) NOT NULL UNIQUE,
  `name` VARCHAR(200) NOT NULL,
  `legal_name` VARCHAR(200) DEFAULT NULL,
  `nit` VARCHAR(20) DEFAULT NULL,
  `email` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(20) DEFAULT NULL,
  `address` TEXT DEFAULT NULL,
  `logo_url` VARCHAR(500) DEFAULT NULL,
  `plan` VARCHAR(30) NOT NULL DEFAULT 'BASIC',
  `status` VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
  `max_patients` INT DEFAULT 500,
  `max_dentists` INT DEFAULT 10,
  `max_appointments_per_month` INT DEFAULT 1000,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT NULL,
  `trial_ends_at` DATETIME DEFAULT NULL,
  `subscription_ends_at` DATETIME DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- FEATURE FLAGS (NEW - Plan-based features)
-- =============================================
CREATE TABLE `tenant_feature` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` BIGINT NOT NULL,
  `feature_key` VARCHAR(100) NOT NULL,
  `enabled` BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (`tenant_id`) REFERENCES `tenant`(`id`) ON DELETE CASCADE,
  UNIQUE KEY `uk_tenant_feature` (`tenant_id`, `feature_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- BRANDING CONFIG (NEW - Per-tenant customization)
-- =============================================
CREATE TABLE `tenant_branding` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` BIGINT NOT NULL UNIQUE,
  `primary_color` VARCHAR(7) DEFAULT '#2563eb',
  `secondary_color` VARCHAR(7) DEFAULT '#1e40af',
  `accent_color` VARCHAR(7) DEFAULT '#10b981',
  `background_color` VARCHAR(7) DEFAULT '#ffffff',
  `surface_color` VARCHAR(7) DEFAULT '#f8fafc',
  `text_color` VARCHAR(7) DEFAULT '#1e293b',
  `font_family` VARCHAR(100) DEFAULT 'Inter, sans-serif',
  `welcome_message` TEXT DEFAULT NULL,
  `footer_text` VARCHAR(300) DEFAULT NULL,
  FOREIGN KEY (`tenant_id`) REFERENCES `tenant`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- USUARIO IDENTIDAD (Autenticación)
-- =============================================
CREATE TABLE `usuario_identidad` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` BIGINT NOT NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `correo_electronico` VARCHAR(255) NOT NULL,
  `contrasena_hash` VARCHAR(255) NOT NULL,
  `estado` VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
  `verificado` BOOLEAN NOT NULL DEFAULT FALSE,
  `intentos_fallidos` INT NOT NULL DEFAULT 0,
  `bloqueado_hasta` DATETIME DEFAULT NULL,
  `creado_en` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ultimo_acceso` DATETIME DEFAULT NULL,
  `version` BIGINT NOT NULL DEFAULT 0,
  FOREIGN KEY (`tenant_id`) REFERENCES `tenant`(`id`),
  UNIQUE KEY `uk_tenant_email` (`tenant_id`, `correo_electronico`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- ROL Y PERMISOS
-- =============================================
CREATE TABLE `rol` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` BIGINT NOT NULL,
  `tipo_rol` VARCHAR(50) NOT NULL,
  `descripcion` VARCHAR(255) NOT NULL,
  `estado` VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
  `es_editable` BOOLEAN NOT NULL DEFAULT TRUE,
  `es_eliminable` BOOLEAN NOT NULL DEFAULT TRUE,
  `es_predeterminado` BOOLEAN NOT NULL DEFAULT FALSE,
  `razon_estado` VARCHAR(500) DEFAULT NULL,
  FOREIGN KEY (`tenant_id`) REFERENCES `tenant`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `rol_permiso` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `id_rol` BIGINT NOT NULL,
  `permiso` VARCHAR(100) NOT NULL,
  FOREIGN KEY (`id_rol`) REFERENCES `rol`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `asignacion_rol_usuario` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `id_rol` BIGINT NOT NULL,
  `id_usuario_identidad` BIGINT NOT NULL,
  `es_principal` BOOLEAN NOT NULL DEFAULT FALSE,
  `valido_desde` DATE NOT NULL,
  `valido_hasta` DATE DEFAULT NULL,
  FOREIGN KEY (`id_rol`) REFERENCES `rol`(`id`),
  FOREIGN KEY (`id_usuario_identidad`) REFERENCES `usuario_identidad`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- EMPRESA (Datos legales de la clínica)
-- =============================================
CREATE TABLE `empresa` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` BIGINT NOT NULL UNIQUE,
  `nombre` VARCHAR(200) NOT NULL,
  `nit` VARCHAR(20) NOT NULL,
  `tipo_persona` VARCHAR(20) NOT NULL DEFAULT 'JURIDICAL',
  `regimen_tributario` VARCHAR(30) NOT NULL DEFAULT 'SIMPLIFICADO',
  `representante_legal` VARCHAR(150) DEFAULT NULL,
  `telefono` VARCHAR(20) DEFAULT NULL,
  `correo_electronico` VARCHAR(255) DEFAULT NULL,
  `direccion` TEXT DEFAULT NULL,
  `fecha_constitucion` DATE NOT NULL,
  `estado` VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
  FOREIGN KEY (`tenant_id`) REFERENCES `tenant`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- PACIENTE
-- =============================================
CREATE TABLE `paciente` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` BIGINT NOT NULL,
  `id_usuario_identidad` BIGINT NOT NULL,
  `id_responsable` BIGINT DEFAULT NULL,
  `id_contrato` BIGINT DEFAULT NULL,
  `nombre_completo` VARCHAR(200) NOT NULL,
  `tipo_documento` VARCHAR(20) NOT NULL,
  `numero_documento` VARCHAR(30) NOT NULL,
  `fecha_nacimiento` DATE DEFAULT NULL,
  `tipo_sangre` VARCHAR(5) DEFAULT NULL,
  `telefono` VARCHAR(20) DEFAULT NULL,
  `direccion` TEXT DEFAULT NULL,
  `documento_eps` VARCHAR(50) DEFAULT NULL,
  `ultima_actualizacion` DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`tenant_id`) REFERENCES `tenant`(`id`),
  FOREIGN KEY (`id_usuario_identidad`) REFERENCES `usuario_identidad`(`id`),
  UNIQUE KEY `uk_tenant_documento` (`tenant_id`, `tipo_documento`, `numero_documento`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- DENTISTA
-- =============================================
CREATE TABLE `dentista` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` BIGINT NOT NULL,
  `id_usuario_identidad` BIGINT NOT NULL,
  `id_turno` BIGINT DEFAULT NULL,
  `nombre_completo` VARCHAR(200) NOT NULL,
  `tipo_documento` VARCHAR(20) NOT NULL,
  `numero_documento` VARCHAR(30) NOT NULL,
  `especialidades` VARCHAR(200) DEFAULT NULL,
  `telefono` VARCHAR(20) DEFAULT NULL,
  `direccion` TEXT DEFAULT NULL,
  `fecha_nacimiento` DATE DEFAULT NULL,
  `tipo_sangre` VARCHAR(5) DEFAULT NULL,
  `documento_eps` VARCHAR(50) DEFAULT NULL,
  `horas_trabajo_json` TEXT DEFAULT NULL,
  `estado_disponibilidad` VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE',
  `inicio_vacaciones` DATETIME DEFAULT NULL,
  `fin_vacaciones` DATETIME DEFAULT NULL,
  `inicio_incapacidad` DATETIME DEFAULT NULL,
  `fin_incapacidad` DATETIME DEFAULT NULL,
  `nota_incapacidad` TEXT DEFAULT NULL,
  `ultima_actualizacion` DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`tenant_id`) REFERENCES `tenant`(`id`),
  FOREIGN KEY (`id_usuario_identidad`) REFERENCES `usuario_identidad`(`id`),
  UNIQUE KEY `uk_tenant_documento_dentista` (`tenant_id`, `tipo_documento`, `numero_documento`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- RECEPCIONISTA
-- =============================================
CREATE TABLE `recepcionista` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` BIGINT NOT NULL,
  `id_usuario_identidad` BIGINT NOT NULL,
  `nombre_completo` VARCHAR(200) NOT NULL,
  `tipo_documento` VARCHAR(20) NOT NULL,
  `numero_documento` VARCHAR(30) NOT NULL,
  `sector` VARCHAR(50) DEFAULT NULL,
  `telefono` VARCHAR(20) DEFAULT NULL,
  `direccion` TEXT DEFAULT NULL,
  `fecha_nacimiento` DATE DEFAULT NULL,
  `tipo_sangre` VARCHAR(5) DEFAULT NULL,
  `documento_eps` VARCHAR(50) DEFAULT NULL,
  `ultima_actualizacion` DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`tenant_id`) REFERENCES `tenant`(`id`),
  FOREIGN KEY (`id_usuario_identidad`) REFERENCES `usuario_identidad`(`id`),
  UNIQUE KEY `uk_tenant_documento_recep` (`tenant_id`, `tipo_documento`, `numero_documento`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- RESPONSABLE / TUTOR
-- =============================================
CREATE TABLE `responsable` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` BIGINT NOT NULL,
  `id_usuario_identidad` BIGINT NOT NULL,
  `nombre_completo` VARCHAR(200) NOT NULL,
  `tipo_documento` VARCHAR(20) NOT NULL,
  `numero_documento` VARCHAR(30) NOT NULL,
  `tipo_responsable` VARCHAR(30) NOT NULL,
  `telefono` VARCHAR(20) DEFAULT NULL,
  `direccion` TEXT DEFAULT NULL,
  `fecha_nacimiento` DATE DEFAULT NULL,
  `tipo_sangre` VARCHAR(5) DEFAULT NULL,
  `documento_eps` VARCHAR(50) DEFAULT NULL,
  `ultima_actualizacion` DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`tenant_id`) REFERENCES `tenant`(`id`),
  FOREIGN KEY (`id_usuario_identidad`) REFERENCES `usuario_identidad`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- SERVICIOS ODONTOLÓGICOS
-- =============================================
CREATE TABLE `servicio_odontologico` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` BIGINT NOT NULL,
  `codigo` VARCHAR(20) NOT NULL,
  `nombre` VARCHAR(150) NOT NULL,
  `descripcion` TEXT DEFAULT NULL,
  `tipo_servicio` VARCHAR(30) NOT NULL,
  `categoria` VARCHAR(50) NOT NULL,
  `tarifa_base` DECIMAL(19,4) NOT NULL,
  `moneda_tarifa_base` VARCHAR(3) NOT NULL DEFAULT 'COP',
  `duracion_minutos` INT NOT NULL,
  `requiere_autorizacion` BOOLEAN NOT NULL DEFAULT FALSE,
  `estado` VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
  FOREIGN KEY (`tenant_id`) REFERENCES `tenant`(`id`),
  UNIQUE KEY `uk_tenant_codigo_servicio` (`tenant_id`, `codigo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Detalles por tipo de servicio
CREATE TABLE `servicio_detalle_ortodoncia` (
  `id_servicio` BIGINT PRIMARY KEY,
  `tipo_aparato` VARCHAR(30) NOT NULL,
  `duracion_meses` INT DEFAULT NULL,
  `requiere_seguimiento` BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (`id_servicio`) REFERENCES `servicio_odontologico`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `servicio_detalle_cirugia` (
  `id_servicio` BIGINT PRIMARY KEY,
  `tipo_cirugia` VARCHAR(100) NOT NULL,
  `nivel_complejidad` VARCHAR(10) DEFAULT NULL,
  `requiere_anestesia` BOOLEAN NOT NULL DEFAULT FALSE,
  `requiere_quirofano` BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (`id_servicio`) REFERENCES `servicio_odontologico`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `servicio_detalle_estetico` (
  `id_servicio` BIGINT PRIMARY KEY,
  `tipo_estetico` VARCHAR(30) NOT NULL,
  `material_utilizado` VARCHAR(100) DEFAULT NULL,
  `resultado_esperado` TEXT DEFAULT NULL,
  FOREIGN KEY (`id_servicio`) REFERENCES `servicio_odontologico`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `servicio_detalle_implantologia` (
  `id_servicio` BIGINT PRIMARY KEY,
  `tipo_implante` VARCHAR(100) DEFAULT NULL,
  `sitio_colocacion` VARCHAR(100) DEFAULT NULL,
  `meses_cicatrizacion` INT DEFAULT NULL,
  `requiere_injerto_oseo` BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (`id_servicio`) REFERENCES `servicio_odontologico`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `servicio_detalle_protesis` (
  `id_servicio` BIGINT PRIMARY KEY,
  `tipo_protesis` VARCHAR(100) DEFAULT NULL,
  `material` VARCHAR(100) DEFAULT NULL,
  `fija_o_removible` VARCHAR(10) NOT NULL,
  `unidades` INT NOT NULL,
  FOREIGN KEY (`id_servicio`) REFERENCES `servicio_odontologico`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `servicio_detalle_pediatria` (
  `id_servicio` BIGINT PRIMARY KEY,
  `rango_edad_min` INT DEFAULT NULL,
  `rango_edad_max` INT DEFAULT NULL,
  `manejo_comportamiento` VARCHAR(200) DEFAULT NULL,
  `materiales_pediatricos` TEXT DEFAULT NULL,
  FOREIGN KEY (`id_servicio`) REFERENCES `servicio_odontologico`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- TURNOS Y CITAS
-- =============================================
CREATE TABLE `turno` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` BIGINT NOT NULL,
  `id_dentista` BIGINT NOT NULL,
  `fecha` DATE NOT NULL,
  `hora_inicio` TIME NOT NULL,
  `hora_fin` TIME NOT NULL,
  `tipo` VARCHAR(30) NOT NULL DEFAULT 'CLINICAL',
  `estado` VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
  `motivo_cancelacion` TEXT DEFAULT NULL,
  `version` BIGINT NOT NULL DEFAULT 0,
  FOREIGN KEY (`tenant_id`) REFERENCES `tenant`(`id`),
  FOREIGN KEY (`id_dentista`) REFERENCES `dentista`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `turno_bloque_excluido` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `id_turno` BIGINT NOT NULL,
  `hora_inicio_bloque` TIME NOT NULL,
  `hora_fin_bloque` TIME NOT NULL,
  `motivo` VARCHAR(255) NOT NULL,
  FOREIGN KEY (`id_turno`) REFERENCES `turno`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cita` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` BIGINT NOT NULL,
  `id_paciente` BIGINT NOT NULL,
  `id_dentista` BIGINT NOT NULL,
  `id_servicio` BIGINT NOT NULL,
  `fecha_hora_inicio` DATETIME NOT NULL,
  `fecha_hora_fin` DATETIME NOT NULL,
  `estado` VARCHAR(30) NOT NULL DEFAULT 'SCHEDULED',
  `tipo_cita` VARCHAR(30) NOT NULL DEFAULT 'NORMAL',
  `motivo` TEXT DEFAULT NULL,
  `fecha_creacion` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ultima_actualizacion` DATETIME DEFAULT NULL,
  FOREIGN KEY (`tenant_id`) REFERENCES `tenant`(`id`),
  FOREIGN KEY (`id_paciente`) REFERENCES `paciente`(`id`),
  FOREIGN KEY (`id_dentista`) REFERENCES `dentista`(`id`),
  FOREIGN KEY (`id_servicio`) REFERENCES `servicio_odontologico`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `resultado_cita` (
  `id_cita` BIGINT PRIMARY KEY,
  `diagnostico` TEXT DEFAULT NULL,
  `notas_clinicas` TEXT DEFAULT NULL,
  `proximos_pasos` TEXT DEFAULT NULL,
  `duracion_real_minutos` INT DEFAULT NULL,
  FOREIGN KEY (`id_cita`) REFERENCES `cita`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- FACTURACIÓN Y PAGOS
-- =============================================
CREATE TABLE `factura` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` BIGINT NOT NULL,
  `id_paciente` BIGINT DEFAULT NULL,
  `id_dentista` BIGINT NOT NULL,
  `id_contrato` BIGINT DEFAULT NULL,
  `id_proveedor` BIGINT DEFAULT NULL,
  `numero_factura` VARCHAR(30) DEFAULT NULL,
  `estado` VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  `subtotal` DECIMAL(19,4) NOT NULL,
  `impuesto` DECIMAL(19,4) NOT NULL DEFAULT 0,
  `total` DECIMAL(19,4) NOT NULL,
  `total_pagado` DECIMAL(19,4) NOT NULL DEFAULT 0,
  `moneda` VARCHAR(3) NOT NULL DEFAULT 'COP',
  `fecha_vencimiento` DATETIME DEFAULT NULL,
  `actualizado_en` DATETIME DEFAULT NULL,
  `notas` TEXT DEFAULT NULL,
  FOREIGN KEY (`tenant_id`) REFERENCES `tenant`(`id`),
  FOREIGN KEY (`id_paciente`) REFERENCES `paciente`(`id`),
  FOREIGN KEY (`id_dentista`) REFERENCES `dentista`(`id`),
  UNIQUE KEY `uk_tenant_numero_factura` (`tenant_id`, `numero_factura`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `item_factura` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `id_factura` BIGINT NOT NULL,
  `id_servicio` BIGINT NOT NULL,
  `id_tarifa` BIGINT DEFAULT NULL,
  `codigo_servicio` VARCHAR(20) NOT NULL,
  `descripcion_servicio` TEXT DEFAULT NULL,
  `cantidad` INT NOT NULL DEFAULT 1,
  `precio_unitario` DECIMAL(19,4) NOT NULL,
  `moneda` VARCHAR(3) NOT NULL DEFAULT 'COP',
  `fecha_realizacion` DATETIME DEFAULT NULL,
  FOREIGN KEY (`id_factura`) REFERENCES `factura`(`id`),
  FOREIGN KEY (`id_servicio`) REFERENCES `servicio_odontologico`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `pago` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` BIGINT NOT NULL,
  `id_factura` BIGINT NOT NULL,
  `monto` DECIMAL(19,4) NOT NULL,
  `moneda` VARCHAR(3) NOT NULL DEFAULT 'COP',
  `metodo_pago` VARCHAR(30) NOT NULL,
  `estado` VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  `tipo_pagador` VARCHAR(30) NOT NULL,
  `nombre_pagador` VARCHAR(255) DEFAULT NULL,
  `fecha_pago` DATETIME NOT NULL,
  `creado_en` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `actualizado_en` DATETIME DEFAULT NULL,
  `id_pago_gateway` VARCHAR(100) DEFAULT NULL,
  `id_referencia_pagador` VARCHAR(255) DEFAULT NULL,
  `referencia_transaccion` VARCHAR(100) DEFAULT NULL,
  `monto_reembolsado` DECIMAL(19,4) NOT NULL DEFAULT 0,
  `razon_reembolso` VARCHAR(255) DEFAULT NULL,
  `mensaje_error` TEXT DEFAULT NULL,
  FOREIGN KEY (`tenant_id`) REFERENCES `tenant`(`id`),
  FOREIGN KEY (`id_factura`) REFERENCES `factura`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tarifa` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` BIGINT NOT NULL,
  `id_servicio` BIGINT NOT NULL,
  `id_contrato` BIGINT DEFAULT NULL,
  `monto` DECIMAL(19,4) NOT NULL,
  `moneda` VARCHAR(3) NOT NULL DEFAULT 'COP',
  `tipo_pagador` VARCHAR(30) NOT NULL,
  `estado` VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
  `vigente_desde` DATETIME NOT NULL,
  `vigente_hasta` DATETIME DEFAULT NULL,
  FOREIGN KEY (`tenant_id`) REFERENCES `tenant`(`id`),
  FOREIGN KEY (`id_servicio`) REFERENCES `servicio_odontologico`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- TRATAMIENTOS CLÍNICOS
-- =============================================
CREATE TABLE `tratamiento` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` BIGINT NOT NULL,
  `id_paciente` BIGINT NOT NULL,
  `id_dentista` BIGINT NOT NULL,
  `id_servicio` BIGINT NOT NULL,
  `id_tarifa` BIGINT DEFAULT NULL,
  `fecha_inicio` DATE NOT NULL,
  `fecha_fin_esperada` DATE DEFAULT NULL,
  `fecha_fin_real` DATE DEFAULT NULL,
  `estado` VARCHAR(20) NOT NULL DEFAULT 'PLANNED',
  `notas` TEXT DEFAULT NULL,
  FOREIGN KEY (`tenant_id`) REFERENCES `tenant`(`id`),
  FOREIGN KEY (`id_paciente`) REFERENCES `paciente`(`id`),
  FOREIGN KEY (`id_dentista`) REFERENCES `dentista`(`id`),
  FOREIGN KEY (`id_servicio`) REFERENCES `servicio_odontologico`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `fase_tratamiento` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `id_tratamiento` BIGINT NOT NULL,
  `nombre` VARCHAR(100) NOT NULL,
  `descripcion` TEXT DEFAULT NULL,
  `estado` VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  `fecha_planificada` DATE DEFAULT NULL,
  `fecha_completada` DATE DEFAULT NULL,
  FOREIGN KEY (`id_tratamiento`) REFERENCES `tratamiento`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- CONTABILIDAD BÁSICA
-- =============================================
CREATE TABLE `cuenta_contable` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` BIGINT NOT NULL,
  `codigo` VARCHAR(8) NOT NULL,
  `nombre` VARCHAR(200) NOT NULL,
  `naturaleza` VARCHAR(20) NOT NULL,
  `activo` BOOLEAN NOT NULL DEFAULT TRUE,
  `requiere_tercero` BOOLEAN NOT NULL DEFAULT FALSE,
  `requiere_documento` BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (`tenant_id`) REFERENCES `tenant`(`id`),
  UNIQUE KEY `uk_tenant_codigo_cuenta` (`tenant_id`, `codigo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tercero` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` BIGINT NOT NULL,
  `id_empresa` BIGINT NOT NULL,
  `nombre` VARCHAR(200) NOT NULL,
  `tipo_documento` VARCHAR(20) NOT NULL,
  `numero_documento` VARCHAR(20) NOT NULL,
  `tipo_tercero` VARCHAR(30) NOT NULL,
  `telefono` VARCHAR(20) DEFAULT NULL,
  `correo_electronico` VARCHAR(255) DEFAULT NULL,
  `direccion` TEXT DEFAULT NULL,
  `activo` BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (`tenant_id`) REFERENCES `tenant`(`id`),
  FOREIGN KEY (`id_empresa`) REFERENCES `empresa`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `asiento_contable` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` BIGINT NOT NULL,
  `id_empresa` BIGINT NOT NULL,
  `fecha` DATE NOT NULL,
  `numero_documento` VARCHAR(50) NOT NULL,
  `descripcion` TEXT NOT NULL,
  `contabilizado` BOOLEAN NOT NULL DEFAULT FALSE,
  `balanceado` BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (`tenant_id`) REFERENCES `tenant`(`id`),
  FOREIGN KEY (`id_empresa`) REFERENCES `empresa`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `linea_asiento_contable` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `id_asiento_contable` BIGINT NOT NULL,
  `id_cuenta_contable` BIGINT NOT NULL,
  `id_tercero` BIGINT DEFAULT NULL,
  `descripcion` TEXT NOT NULL,
  `monto` DECIMAL(19,4) NOT NULL,
  `moneda` VARCHAR(3) NOT NULL DEFAULT 'COP',
  `es_debito` BOOLEAN NOT NULL,
  `referencia_documento` VARCHAR(100) DEFAULT NULL,
  FOREIGN KEY (`id_asiento_contable`) REFERENCES `asiento_contable`(`id`),
  FOREIGN KEY (`id_cuenta_contable`) REFERENCES `cuenta_contable`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `saldo_inicial` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` BIGINT NOT NULL,
  `id_empresa` BIGINT NOT NULL,
  `id_cuenta_contable` BIGINT NOT NULL,
  `id_tercero` BIGINT DEFAULT NULL,
  `monto` DECIMAL(19,4) NOT NULL,
  `moneda` VARCHAR(3) NOT NULL DEFAULT 'COP',
  `fecha` DATE NOT NULL,
  FOREIGN KEY (`tenant_id`) REFERENCES `tenant`(`id`),
  FOREIGN KEY (`id_empresa`) REFERENCES `empresa`(`id`),
  FOREIGN KEY (`id_cuenta_contable`) REFERENCES `cuenta_contable`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- REPORTES ADMINISTRATIVOS
-- =============================================
CREATE TABLE `reporte_administrativo` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` BIGINT NOT NULL,
  `id_creado_por` BIGINT NOT NULL,
  `id_aprobado_por` BIGINT DEFAULT NULL,
  `titulo` VARCHAR(200) NOT NULL,
  `estado` VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
  `periodo_inicio` DATE NOT NULL,
  `periodo_fin` DATE NOT NULL,
  `notas` TEXT DEFAULT NULL,
  `creado_en` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ultima_actualizacion` DATETIME DEFAULT NULL,
  FOREIGN KEY (`tenant_id`) REFERENCES `tenant`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `reporte_indicador` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `id_reporte` BIGINT NOT NULL,
  `nombre` VARCHAR(100) NOT NULL,
  `valor` VARCHAR(100) NOT NULL,
  `unidad` VARCHAR(30) DEFAULT NULL,
  FOREIGN KEY (`id_reporte`) REFERENCES `reporte_administrativo`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `reporte_adjunto` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `id_reporte` BIGINT NOT NULL,
  `nombre_archivo` VARCHAR(255) NOT NULL,
  `url_archivo` TEXT NOT NULL,
  `tipo_archivo` VARCHAR(50) DEFAULT NULL,
  FOREIGN KEY (`id_reporte`) REFERENCES `reporte_administrativo`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `reporte_referencia_asiento` (
  `id_reporte` BIGINT NOT NULL,
  `id_asiento_contable` BIGINT NOT NULL,
  PRIMARY KEY (`id_reporte`, `id_asiento_contable`),
  FOREIGN KEY (`id_reporte`) REFERENCES `reporte_administrativo`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`id_asiento_contable`) REFERENCES `asiento_contable`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- CONTRATOS Y SEGUROS
-- =============================================
CREATE TABLE `contrato` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `tenant_id` BIGINT NOT NULL,
  `id_empresa` BIGINT NOT NULL,
  `id_tercero` BIGINT NOT NULL,
  `nombre` VARCHAR(200) NOT NULL,
  `descripcion` TEXT DEFAULT NULL,
  `tipo_cobertura` VARCHAR(50) NOT NULL,
  `tasa_cobertura` DECIMAL(5,2) DEFAULT NULL,
  `fecha_inicio` DATE NOT NULL,
  `fecha_fin` DATE NOT NULL,
  `estado` VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
  `origen` VARCHAR(100) DEFAULT NULL,
  FOREIGN KEY (`tenant_id`) REFERENCES `tenant`(`id`),
  FOREIGN KEY (`id_empresa`) REFERENCES `empresa`(`id`),
  FOREIGN KEY (`id_tercero`) REFERENCES `tercero`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- SEED DATA - Demo tenant & admin user
-- =============================================

-- Create demo tenant
INSERT INTO `tenant` (`id`, `subdomain`, `name`, `legal_name`, `nit`, `email`, `phone`, `address`, `status`, `created_at`) VALUES
(1, 'demo', 'Clínica Dental Demo', 'Clínica Dental Demo SAS', '900123456-7', 'admin@dentaldemo.com', '+57 300 123 4567', 'Calle 100 #15-20, Bogotá, Colombia', 'ACTIVE', NOW());

-- Create branding for demo tenant
INSERT INTO `tenant_branding` (`tenant_id`, `primary_color`, `secondary_color`, `accent_color`, `background_color`, `surface_color`, `text_color`, `font_family`, `welcome_message`, `footer_text`) VALUES
(1, '#2563eb', '#1e40af', '#10b981', '#ffffff', '#f8fafc', '#1e293b', 'Inter, sans-serif', 'Bienvenido a Clínica Dental Demo', '© 2026 Clínica Dental Demo - Sistema de Gestión Dental');

-- Create features for demo tenant (all enabled)
INSERT INTO `tenant_feature` (`tenant_id`, `feature_key`, `enabled`) VALUES
(1, 'appointments', TRUE),
(1, 'patients', TRUE),
(1, 'billing', TRUE),
(1, 'accounting', TRUE),
(1, 'reports', TRUE),
(1, 'contracts', TRUE),
(1, 'custom_branding', TRUE),
(1, 'api_access', TRUE),
(1, 'multi_location', TRUE);

-- Create default roles for tenant
INSERT INTO `rol` (`tenant_id`, `tipo_rol`, `descripcion`, `estado`, `es_editable`, `es_eliminable`, `es_predeterminado`) VALUES
(1, 'ADMINISTRATOR', 'Administrador de la clínica', 'ACTIVE', FALSE, FALSE, TRUE),
(1, 'RECEPTIONIST', 'Recepcionista', 'ACTIVE', FALSE, FALSE, TRUE),
(1, 'DENTIST', 'Odontólogo', 'ACTIVE', FALSE, FALSE, TRUE),
(1, 'PATIENT', 'Paciente', 'ACTIVE', FALSE, FALSE, TRUE);

-- Admin user (password: admin123)
INSERT INTO `usuario_identidad` (`tenant_id`, `nombre`, `correo_electronico`, `contrasena_hash`, `estado`, `verificado`, `intentos_fallidos`, `creado_en`) VALUES
(1, 'Admin Demo', 'admin@dentaldemo.com', '$2a$10$9PWmU/5U93P4FznFbMoWvuz55kpL9mj2QYD9ImWwNhjFFeiOcIui2', 'ACTIVE', TRUE, 0, NOW());

-- Assign admin role to admin user
INSERT INTO `asignacion_rol_usuario` (`id_rol`, `id_usuario_identidad`, `es_principal`, `valido_desde`) VALUES
(1, 1, TRUE, CURDATE());

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
