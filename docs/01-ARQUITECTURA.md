# 🏗️ Arquitectura del Boilerplate SaaS para Clínicas Dentales

## Estructura General del Proyecto

```
clinica-saas-boilerplate/
├── 📁 backend/                    # Backend Spring Boot (Core)
│   ├── 📁 src/main/java/
│   │   ├── 📁 com/clinica/core/       # Core del negocio (compartido)
│   │   │   ├── 📁 domain/             # Dominio (aggregates, VO, services)
│   │   │   ├── 📁 application/        # Casos de uso
│   │   │   └── 📁 ports/              # Interfaces (in/out)
│   │   └── 📁 com/clinica/multitenant/# Multi-Tenancy
│   │       ├── 📁 config/             # Configuración por tenant
│   │       ├── 📁 filter/             # Filtro de tenant
│   │       └── 📁 provider/           # Proveedor de Tenant
│   └── 📁 src/main/resources/
│       ├── 📁 tenants/                # Configuración por cliente
│       │   ├── dentalcare-plus.yml
│       │   └── sonrisa-perfecta.yml
│       └── application.yml
│
├── 📁 frontend/                   # Frontend (Multi-plantilla)
│   ├── 📁 src/
│   │   ├── 📁 core/                 # Core del frontend (compartido)
│   │   │   ├── 📁 components/         # Componentes reutilizables
│   │   │   ├── 📁 hooks/              # Hooks personalizados
│   │   │   ├── 📁 services/           # Servicios API
│   │   │   └── 📁 utils/              # Utilidades
│   │   ├── 📁 themes/               # Temas por cliente
│   │   │   ├── 📁 dentalcare-plus/
│   │   │   │   ├── theme.css
│   │   │   │   └── logo.svg
│   │   │   └── 📁 sonrisa-perfecta/
│   │   │       ├── theme.css
│   │   │       └── logo.png
│   │   └── 📁 features/             # Funcionalidades
│   │       ├── 📁 patients/
│   │       ├── 📁 appointments/
│   │       └── 📁 billing/
│
├── 📁 deployment/                 # Despliegue
│   ├── 📁 docker/
│   └── 📁 kubernetes/
│
├── 📁 scripts/                    # Scripts de automatización
│   ├── create-tenant.sh
│   ├── deploy-tenant.sh
│   └── backup-tenant.sh
│
└── README.md
```

## Principios Clave

### 1. Separación de Core vs Personalización
- **Core**: Todo lo que es igual para todas las clínicas (lógica de pacientes, citas, facturación)
- **Personalización**: Todo lo que cambia por cliente (colores, logos, textos, features)

### 2. Multi-Tenancy de Alto Nivel
Un solo código sirve para todas las clínicas, separando:
- Datos (en bases de datos o schemas separados)
- Configuración (temas, features)
- Customización (páginas específicas)
