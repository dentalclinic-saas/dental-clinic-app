-- Seed data matching Hibernate-created table structure

-- Create demo tenant
INSERT INTO tenant (id, subdomain, name, legal_name, nit, email, phone, address, plan, status, max_patients, max_dentists, max_appointments_per_month, created_at) VALUES
(1, 'demo', 'Clinica Dental Demo', 'Clinica Dental Demo SAS', '900123456-7', 'admin@dentaldemo.com', '+57 300 123 4567', 'Calle 100 #15-20, Bogota, Colombia', 'BASIC', 'ACTIVE', 500, 10, 1000, CURRENT_TIMESTAMP);

-- Create branding for demo tenant
INSERT INTO tenant_branding (tenant_id, primary_color, secondary_color, accent_color, background_color, surface_color, text_color, font_family, welcome_message, footer_text) VALUES
(1, '#2563eb', '#1e40af', '#10b981', '#ffffff', '#f8fafc', '#1e293b', 'Inter, sans-serif', 'Bienvenido a Clinica Dental Demo', '© 2026 Clinica Dental Demo');

-- Create features for demo tenant
INSERT INTO tenant_feature (tenant_id, feature_key, enabled) VALUES
(1, 'appointments', TRUE),
(1, 'patients', TRUE),
(1, 'billing', TRUE),
(1, 'accounting', TRUE),
(1, 'reports', TRUE),
(1, 'contracts', TRUE),
(1, 'custom_branding', TRUE),
(1, 'api_access', TRUE),
(1, 'multi_location', TRUE);

-- Admin user (password: admin123)
INSERT INTO usuario_identidad (id, tenant_id, nombre, correo_electronico, contrasena_hash, estado, verificado, intentos_fallidos, creado_en, version) VALUES
(1, 1, 'Admin Demo', 'admin@dentaldemo.com', '$2a$10$9PWmU/5U93P4FznFbMoWvuz55kpL9mj2QYD9ImWwNhjFFeiOcIui2', 'ACTIVE', TRUE, 0, CURRENT_TIMESTAMP, 0);

-- Create roles (NO tenant_id - RoleEntity doesn't have it)
INSERT INTO rol (id, tipo_rol, descripcion, estado, es_editable, es_eliminable, es_predeterminado, razon_estado) VALUES
(1, 'ADMINISTRATOR', 'Administrador de la clinica', 'ACTIVE', FALSE, FALSE, TRUE, NULL),
(2, 'RECEPTIONIST', 'Recepcionista', 'ACTIVE', FALSE, FALSE, TRUE, NULL),
(3, 'DENTIST', 'Odontologo', 'ACTIVE', FALSE, FALSE, TRUE, NULL),
(4, 'PATIENT', 'Paciente', 'ACTIVE', FALSE, FALSE, TRUE, NULL);

-- Assign admin role to admin user
INSERT INTO asignacion_rol_usuario (id_rol, id_usuario_identidad, es_principal, valido_desde) VALUES
(1, 1, TRUE, CURRENT_DATE);

-- Receptionist user (password: admin123)
INSERT INTO usuario_identidad (id, tenant_id, nombre, correo_electronico, contrasena_hash, estado, verificado, intentos_fallidos, creado_en, version) VALUES
(2, 1, 'Maria Recepcion', 'recepcion@dentaldemo.com', '$2a$10$9PWmU/5U93P4FznFbMoWvuz55kpL9mj2QYD9ImWwNhjFFeiOcIui2', 'ACTIVE', TRUE, 0, CURRENT_TIMESTAMP, 0);

INSERT INTO asignacion_rol_usuario (id_rol, id_usuario_identidad, es_principal, valido_desde) VALUES
(2, 2, TRUE, CURRENT_DATE);

-- Dentist user (password: admin123)
INSERT INTO usuario_identidad (id, tenant_id, nombre, correo_electronico, contrasena_hash, estado, verificado, intentos_fallidos, creado_en, version) VALUES
(3, 1, 'Dr. Carlos Odontologo', 'dentista@dentaldemo.com', '$2a$10$9PWmU/5U93P4FznFbMoWvuz55kpL9mj2QYD9ImWwNhjFFeiOcIui2', 'ACTIVE', TRUE, 0, CURRENT_TIMESTAMP, 0);

INSERT INTO asignacion_rol_usuario (id_rol, id_usuario_identidad, es_principal, valido_desde) VALUES
(3, 3, TRUE, CURRENT_DATE);

-- Patient user (password: admin123)
INSERT INTO usuario_identidad (id, tenant_id, nombre, correo_electronico, contrasena_hash, estado, verificado, intentos_fallidos, creado_en, version) VALUES
(4, 1, 'Juan Paciente', 'paciente@dentaldemo.com', '$2a$10$9PWmU/5U93P4FznFbMoWvuz55kpL9mj2QYD9ImWwNhjFFeiOcIui2', 'ACTIVE', TRUE, 0, CURRENT_TIMESTAMP, 0);

INSERT INTO asignacion_rol_usuario (id_rol, id_usuario_identidad, es_principal, valido_desde) VALUES
(4, 4, TRUE, CURRENT_DATE);

-- Dentist profile
INSERT INTO dentista (id, id_usuario_identidad, nombre_completo, tipo_documento, numero_documento, tipo_sangre, fecha_nacimiento, telefono, direccion, estado_disponibilidad, especialidades, ultima_actualizacion) VALUES
(1, 3, 'Dr. Carlos Odontologo', 'CC', '12345678', 'O+', '1985-03-15', '+57 300 111 2222', 'Calle 80 #20-30|Bogota|Cundinamarca|Colombia|110111', 'AVAILABLE', 'ORTHODONTICS,PROSTHODONTICS', CURRENT_TIMESTAMP);

-- Patient profile
INSERT INTO paciente (id, id_usuario_identidad, nombre_completo, tipo_documento, numero_documento, tipo_sangre, fecha_nacimiento, telefono, direccion, ultima_actualizacion) VALUES
(1, 4, 'Juan Paciente', 'CC', '87654321', 'A+', '1990-07-20', '+57 300 333 4444', 'Carrera 15 #40-50|Bogota|Cundinamarca|Colombia|110111', CURRENT_TIMESTAMP);

-- Dental services
INSERT INTO servicio_odontologico (id, nombre, categoria, codigo, tarifa_base, moneda_tarifa_base, duracion_minutos, requiere_autorizacion, descripcion, estado, tipo_servicio) VALUES
(1, 'Limpieza Dental', 'PREVENTIVE', 'SVC-001', 150000.0000, 'COP', 60, FALSE, 'Limpieza dental profesional', 'ACTIVE', 'ORTHODONTIC'),
(2, 'Blanqueamiento', 'AESTHETIC', 'SVC-002', 500000.0000, 'COP', 90, FALSE, 'Blanqueamiento dental con laser', 'ACTIVE', 'AESTHETICS'),
(3, 'Extraccion Simple', 'SURGERY', 'SVC-003', 200000.0000, 'COP', 45, FALSE, 'Extraccion de pieza dental simple', 'ACTIVE', 'SURGERY'),
(4, 'Ortodoncia Basica', 'ORTHODONTIC', 'SVC-004', 800000.0000, 'COP', 60, FALSE, 'Instalacion de brackets', 'ACTIVE', 'ORTHODONTIC'),
(5, 'Corona Porcelana', 'PROSTHETIC', 'SVC-005', 1200000.0000, 'COP', 120, TRUE, 'Corona de porcelana completa', 'ACTIVE', 'PROSTHETICS'),
(6, 'Implante Dental', 'IMPLANTOLOGY', 'SVC-006', 2500000.0000, 'COP', 180, TRUE, 'Implante dental con tornillo de titanio', 'ACTIVE', 'IMPLANTOLOGY');
