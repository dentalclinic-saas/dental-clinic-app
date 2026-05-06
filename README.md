# DentalClinic SaaS - Sistema Multi-Tenant para Clínicas Dentales

[![Java](https://img.shields.io/badge/Java-17+-blue.svg)](https://adoptium.net/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE.md)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://react.dev/)

> **Plataforma SaaS white-label para gestión de clínicas dentales.**  
> Un solo código, múltiples clínicas, branding personalizado por cliente.

---

## 🚀 Características Principales

### 🏢 Multi-Tenant Architecture
- **Subdominios automáticos**: `clinica1.tudominio.com`, `clinica2.tudominio.com`
- **Datos aislados**: Cada clínica tiene su propio espacio
- **Branding dinámico**: Colores, logo y tipografía personalizada por cliente
- **Feature flags**: Activa/desactiva módulos según el plan

### 💰 Modelo de Negocio por Planes

| Característica | Básico ($49/mes) | Pro ($99/mes) | Enterprise (Custom) |
|----------------|------------------|---------------|---------------------|
| Pacientes | 500 | 2,000 | Ilimitados |
| Odontólogos | 10 | 50 | Ilimitados |
| Citas/mes | 1,000 | 5,000 | Ilimitadas |
| Facturación | ✅ | ✅ | ✅ |
| Contabilidad | ❌ | ✅ | ✅ |
| Reportes | ❌ | ✅ | ✅ |
| Custom branding | ❌ | ✅ | ✅ |
| API access | ❌ | ❌ | ✅ |
| Multi-sede | ❌ | ❌ | ✅ |

### 🦷 Funcionalidades Clínicas
- **Gestión de pacientes** - Historial clínico, datos personales
- **Agenda de citas** - Turnos, disponibilidad, conflictos
- **Odontólogos** - Especialidades, horarios, vacaciones
- **Facturación** - Tarifas, snapshot inmutable, pagos
- **Contabilidad** - Plan de cuentas, asientos contables
- **Tratamientos** - Fases, seguimiento clínico

---

## 🏗️ Arquitectura

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (React)                      │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐   │
│  │  Dashboard  │  │  Pacientes   │  │    Citas     │   │
│  └─────────────┘  └──────────────┘  └──────────────┘   │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │        ClinicContext (Dynamic Branding)         │   │
│  │  • Colors  • Logo  • Features  • Limits        │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                          ↓ API
┌─────────────────────────────────────────────────────────┐
│                   Backend (Spring Boot)                  │
│  ┌──────────────────────────────────────────────────┐   │
│  │              Tenant Filter                        │   │
│  │  • Detects subdomain or X-Tenant-ID header       │   │
│  └──────────────────────────────────────────────────┘   │
│                                                         │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐   │
│  │   Tenant    │  │   Patients   │  │  Appointments│   │
│  │   Service   │  │   Service    │  │   Service    │   │
│  └─────────────┘  └──────────────┘  └──────────────┘   │
│                                                         │
│  ┌──────────────────────────────────────────────────┐   │
│  │         Feature Flags System                     │   │
│  │  • Per-tenant feature toggles                    │   │
│  │  • Plan-based access control                     │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│                   Database (MySQL)                       │
│  ┌──────────────────────────────────────────────────┐   │
│  │  tenant | tenant_branding | tenant_feature       │   │
│  └──────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────┐   │
│  │  All tables include tenant_id for isolation      │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tecnologías

### Backend
- **Java 17** + **Spring Boot 3.5**
- **MySQL** - Base de datos
- **JWT** - Autenticación
- **Stripe** - Pagos
- **Arquitectura Hexagonal** - Domain-Driven Design

### Frontend
- **React 18** + **Vite**
- **React Router** - Navegación
- **Axios** - HTTP client
- **CSS Variables** - Temas dinámicos

---

## 🚀 Cómo Ejecutar

### Backend
```bash
# Configurar MySQL
mysql -u root -p
CREATE DATABASE dentalclinic;

# Ejecutar schema
mysql -u root -p dentalclinic < src/main/resources/database/clinica.sql

# Ejecutar backend
./mvnw spring-boot:run
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Acceder
- **Onboarding**: http://localhost:5173/onboarding
- **Login**: http://localhost:5173/login
- **Demo tenant**: admin@dentaldemo.com / admin123

---

## 📡 API Endpoints Clave

### Tenant Management
```
GET    /api/tenant/config          - Obtiene config del tenant actual
POST   /api/tenant                 - Crea nuevo tenant
GET    /api/tenant                 - Lista todos los tenants
PUT    /api/tenant/{id}/branding   - Actualiza branding
GET    /api/tenant/{id}/features   - Obtiene features
PUT    /api/tenant/{id}/features/{key} - Toggle feature
```

### Autenticación
```
POST   /api/auth/login             - Login
```

---

## 🎨 Personalización por Tenant

Cada clínica puede personalizar:
- **Colores**: Primary, secondary, accent, background, surface, text
- **Tipografía**: Font family
- **Logo**: URL del logo
- **Mensajes**: Welcome message, footer text
- **Features**: Módulos activados según plan

---

## 📦 Estructura del Proyecto

```
ClinicaDefinitiva2/
├── src/main/java/com/example/ClinicaDefinitiva/
│   ├── domain/
│   │   ├── tenant/              # NEW - Tenant domain
│   │   │   ├── model/
│   │   │   └── port/
│   │   ├── actor/               # Patients, Dentists, etc.
│   │   ├── schedule/            # Appointments
│   │   ├── billing/             # Invoices
│   │   └── ...
│   ├── application/
│   │   └── tenant/
│   │       └── service/         # TenantApplicationService
│   ├── infrastructure/
│   │   ├── persistence/
│   │   │   └── tenant/          # Tenant adapters
│   │   └── rest/
│   │       └── tenant/          # TenantController
│   └── multitenant/             # TenantFilter, TenantContext
│
├── frontend/src/
│   ├── contexts/
│   │   └── ClinicContext.jsx    # Dynamic branding loader
│   ├── pages/
│   │   ├── Onboarding.jsx       # NEW - Create clinic wizard
│   │   ├── Dashboard.jsx        # Modern metrics dashboard
│   │   └── ...
│   └── services/
│       └── api.js               # Tenant-aware API client
│
└── src/main/resources/database/
    └── clinica.sql              # Clean schema + seed data
```

---

## 💼 Modelo de Negocio

### Cómo vender este SaaS:

1. **Despliega la plataforma** en un servidor cloud (AWS, GCP, DigitalOcean)
2. **Configura wildcard DNS**: `*.tudominio.com` → tu servidor
3. **Crea clínicas** via onboarding o panel admin
4. **Cobra mensualmente** con Stripe (ya integrado)
5. **Cada clínica** accede desde `su-nombre.tudominio.com`

### Ventajas competitivas:
- ✅ **White-label completo**: Cada clínica ve su propia marca
- ✅ **Aislamiento de datos**: tenant_id en todas las tablas
- ✅ **Feature flags**: Control granular por plan
- ✅ **Onboarding self-service**: Creación automática en 3 pasos
- ✅ **Arquitectura escalable**: Un solo deploy, N clientes

---

## 📄 Licencia

MIT License - Ver [LICENSE.md](LICENSE.md)

---

## 👤 Autor

**David Stiven Sanclemente**  
📧 davidrsmos434@gmail.com  
🐙 github.com/DavidSanclementeRamos

---

> *"La arquitectura no es sobre frameworks, es sobre decisiones justificables."*
