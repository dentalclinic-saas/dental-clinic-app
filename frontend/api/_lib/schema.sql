-- =====================================================
-- DentalClinic SaaS - PostgreSQL Schema for Vercel/Neon
-- =====================================================

CREATE TABLE IF NOT EXISTS tenant (
  id SERIAL PRIMARY KEY,
  subdomain VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(200) NOT NULL,
  legal_name VARCHAR(200),
  nit VARCHAR(50),
  email VARCHAR(200),
  phone VARCHAR(50),
  address TEXT,
  plan VARCHAR(20) DEFAULT 'BASIC',
  status VARCHAR(20) DEFAULT 'ACTIVE',
  max_patients INT DEFAULT 500,
  max_dentists INT DEFAULT 10,
  max_appointments_per_month INT DEFAULT 1000,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tenant_branding (
  tenant_id INT PRIMARY KEY REFERENCES tenant(id) ON DELETE CASCADE,
  primary_color VARCHAR(20) DEFAULT '#2563eb',
  secondary_color VARCHAR(20) DEFAULT '#1e40af',
  accent_color VARCHAR(20) DEFAULT '#10b981',
  background_color VARCHAR(20) DEFAULT '#ffffff',
  surface_color VARCHAR(20) DEFAULT '#f8fafc',
  text_color VARCHAR(20) DEFAULT '#1e293b',
  font_family VARCHAR(100) DEFAULT 'Inter, sans-serif',
  welcome_message VARCHAR(500),
  footer_message VARCHAR(500)
);

CREATE TABLE IF NOT EXISTS tenant_feature (
  tenant_id INT REFERENCES tenant(id) ON DELETE CASCADE,
  feature_key VARCHAR(50) NOT NULL,
  enabled BOOLEAN DEFAULT true,
  PRIMARY KEY (tenant_id, feature_key)
);

CREATE TABLE IF NOT EXISTS user_identity (
  id SERIAL PRIMARY KEY,
  tenant_id INT REFERENCES tenant(id) ON DELETE CASCADE,
  name VARCHAR(200) NOT NULL,
  email VARCHAR(200) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  status VARCHAR(20) DEFAULT 'ACTIVE',
  verified BOOLEAN DEFAULT false,
  failed_attempts INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  version INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS role (
  id SERIAL PRIMARY KEY,
  role_type VARCHAR(50) NOT NULL,
  description TEXT,
  status VARCHAR(20) DEFAULT 'ACTIVE',
  is_editable BOOLEAN DEFAULT true,
  is_deletable BOOLEAN DEFAULT true,
  is_default BOOLEAN DEFAULT false
);

CREATE TABLE IF NOT EXISTS user_role_assignment (
  role_id INT REFERENCES role(id) ON DELETE CASCADE,
  user_id INT REFERENCES user_identity(id) ON DELETE CASCADE,
  is_primary BOOLEAN DEFAULT true,
  valid_from DATE DEFAULT CURRENT_DATE,
  valid_until DATE,
  PRIMARY KEY (role_id, user_id)
);

CREATE TABLE IF NOT EXISTS dentist (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES user_identity(id) ON DELETE SET NULL,
  full_name VARCHAR(200) NOT NULL,
  document_type VARCHAR(10),
  document_number VARCHAR(50),
  blood_type VARCHAR(10),
  birth_date DATE,
  phone VARCHAR(50),
  address TEXT,
  availability_status VARCHAR(20) DEFAULT 'AVAILABLE',
  specialties TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS patient (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES user_identity(id) ON DELETE SET NULL,
  tenant_id INT REFERENCES tenant(id) ON DELETE CASCADE,
  full_name VARCHAR(200) NOT NULL,
  document_type VARCHAR(10),
  document_number VARCHAR(50),
  blood_type VARCHAR(10),
  birth_date DATE,
  phone VARCHAR(50),
  address TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS receptionist (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES user_identity(id) ON DELETE SET NULL,
  full_name VARCHAR(200) NOT NULL,
  document_type VARCHAR(10),
  document_number VARCHAR(50),
  phone VARCHAR(50),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS appointment (
  id SERIAL PRIMARY KEY,
  tenant_id INT REFERENCES tenant(id) ON DELETE CASCADE,
  patient_id INT REFERENCES patient(id) ON DELETE SET NULL,
  dentist_id INT REFERENCES dentist(id) ON DELETE SET NULL,
  appointment_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  status VARCHAR(20) DEFAULT 'SCHEDULED',
  reason TEXT,
  appointment_type VARCHAR(50),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS dental_service (
  id SERIAL PRIMARY KEY,
  tenant_id INT REFERENCES tenant(id) ON DELETE CASCADE,
  name VARCHAR(200) NOT NULL,
  category VARCHAR(50),
  code VARCHAR(20) UNIQUE,
  base_rate DECIMAL(10,2) DEFAULT 0,
  currency VARCHAR(10) DEFAULT 'COP',
  duration_minutes INT DEFAULT 60,
  requires_authorization BOOLEAN DEFAULT false,
  description TEXT,
  status VARCHAR(20) DEFAULT 'ACTIVE',
  service_type VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS invoice (
  id SERIAL PRIMARY KEY,
  tenant_id INT REFERENCES tenant(id) ON DELETE CASCADE,
  patient_id INT REFERENCES patient(id) ON DELETE SET NULL,
  invoice_number VARCHAR(50) UNIQUE,
  issue_date DATE DEFAULT CURRENT_DATE,
  due_date DATE,
  status VARCHAR(20) DEFAULT 'PENDING',
  total DECIMAL(10,2) DEFAULT 0,
  currency VARCHAR(10) DEFAULT 'COP',
  type VARCHAR(20),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invoice_item (
  id SERIAL PRIMARY KEY,
  invoice_id INT REFERENCES invoice(id) ON DELETE CASCADE,
  service_id INT REFERENCES dental_service(id) ON DELETE SET NULL,
  description TEXT,
  quantity INT DEFAULT 1,
  unit_price DECIMAL(10,2),
  total DECIMAL(10,2)
);

CREATE TABLE IF NOT EXISTS website_design (
  tenant_id INT PRIMARY KEY REFERENCES tenant(id) ON DELETE CASCADE,
  design_json JSONB,
  theme_json JSONB,
  is_published BOOLEAN DEFAULT false,
  custom_css TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  published_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS contact_submission (
  id SERIAL PRIMARY KEY,
  tenant_id INT REFERENCES tenant(id) ON DELETE CASCADE,
  name VARCHAR(200) NOT NULL,
  email VARCHAR(200),
  phone VARCHAR(50),
  message TEXT,
  status VARCHAR(20) DEFAULT 'NEW',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public_booking (
  id SERIAL PRIMARY KEY,
  tenant_id INT REFERENCES tenant(id) ON DELETE CASCADE,
  patient_name VARCHAR(200) NOT NULL,
  patient_email VARCHAR(200),
  patient_phone VARCHAR(50),
  service_id INT REFERENCES dental_service(id) ON DELETE SET NULL,
  preferred_date DATE,
  preferred_time TIME,
  notes TEXT,
  status VARCHAR(20) DEFAULT 'PENDING_CONFIRMATION',
  confirmation_token VARCHAR(255) UNIQUE,
  confirmed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS website_media (
  id SERIAL PRIMARY KEY,
  tenant_id INT REFERENCES tenant(id) ON DELETE CASCADE,
  filename VARCHAR(500),
  original_name VARCHAR(500),
  mime_type VARCHAR(100),
  size_bytes INT,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_tenant_subdomain ON tenant(subdomain);
CREATE INDEX IF NOT EXISTS idx_user_email ON user_identity(email);
CREATE INDEX IF NOT EXISTS idx_user_tenant ON user_identity(tenant_id);
CREATE INDEX IF NOT EXISTS idx_appointment_date ON appointment(appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointment_tenant ON appointment(tenant_id);
CREATE INDEX IF NOT EXISTS idx_patient_tenant ON patient(tenant_id);
CREATE INDEX IF NOT EXISTS idx_dentist_user ON dentist(user_id);
CREATE INDEX IF NOT EXISTS idx_public_booking_token ON public_booking(confirmation_token);
CREATE INDEX IF NOT EXISTS idx_public_booking_tenant ON public_booking(tenant_id);
CREATE INDEX IF NOT EXISTS idx_contact_tenant ON contact_submission(tenant_id);
