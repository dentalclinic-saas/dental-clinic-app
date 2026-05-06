# 🏗️ Arquitectura Final - Separación Completa

## Estructura de Rutas

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           PLATAFORMA COMPLETA                                │
│                                                                              │
│  ┌─────────────────────────┐  ┌──────────────────────────────────────────┐  │
│  │  WEBSITE PÚBLICO        │  │  SISTEMA INTERNO                         │  │
│  │  /w/:subdomain          │  │                                          │  │
│  │                         │  │  ┌──────────────┐  ┌──────────────────┐  │  │
│  │  LO QUE VE EL PACIENTE: │  │  │ PANEL ADMIN  │  │ SUPER ADMIN      │  │  │
│  │  ✅ Hero section        │  │  │ /admin/*     │  │ /superadmin/*    │  │  │
│  │  ✅ Servicios           │  │  │              │  │                  │  │  │
│  │  ✅ Sobre nosotros      │  │  │ Para CLIENTES│  │ Para TI (dueño) │  │  │
│  │  ✅ Testimonios         │  │  │ (dentistas)  │  │                  │  │  │
│  │  ✅ Contacto            │  │  │              │  │                  │  │  │
│  │  ✅ Agendar cita        │  │  │ Ve SOLO su   │  │ Ve TODAS las     │  │  │
│  │  ✅ WhatsApp            │  │  │ clínica      │  │ clínicas         │  │  │
│  │  ✅ Redes sociales      │  │  │              │  │                  │  │  │
│  │  ❌ NO login            │  │  │ ❌ NO ve     │  │                  │  │  │
│  │  ❌ NO crear clínica    │  │  │ otras clínicas│  │                  │  │  │
│  │  ❌ NO sistema interno  │  │  │ ❌ NO ve     │  │                  │  │  │
│  │                         │  │  │ pacientes de │  │                  │  │  │
│  │  Ejemplo:               │  │  │ otras clínicas│  │                  │  │  │
│  │  tudominio.com/w/       │  │  │              │  │                  │  │  │
│  │  sonrisa                │  │  │              │  │                  │  │  │
│  └─────────────────────────┘  └──────────────┘  └──────────────────┘  │  │
└─────────────────────────────────────────────────────────────────────────┘
```

## Separación Completa

### 1. Website Público (`/w/:subdomain`)
- **Quién lo ve:** Pacientes del cliente
- **Qué ve:** Landing page de la clínica (servicios, contacto, agendar cita)
- **NO ve:** Login, dashboard, crear clínica, otros pacientes, sistema interno
- **URL ejemplo:** `tudominio.com/w/sonrisa`
- **Datos que carga:** SOLO configuración pública (colores, logo, servicios, redes)

### 2. Panel Admin (`/admin/*`)
- **Quién lo ve:** Tu cliente (el dentista)
- **Qué ve:** SOLO su clínica (pacientes, citas, settings, etc.)
- **NO ve:** Otras clínicas, super admin, datos globales
- **URL ejemplo:** `tudominio.com/admin` (dashboard), `tudominio.com/admin/patients`
- **Datos que carga:** TODO de su clínica, NADA de otras clínicas

### 3. Super Admin (`/superadmin/*`)
- **Quién lo ve:** TÚ (dueño de la plataforma)
- **Qué ve:** TODAS las clínicas, estadísticas globales, pagos
- **NO ve:** Acceso directo a datos sensibles de pacientes (solo metadata)
- **URL ejemplo:** `tudominio.com/superadmin`
- **Datos que carga:** Metadata de todas las clínicas

## Flujo del Paciente

```
Paciente → Entra a tudominio.com/w/sonrisa
    ↓
Ve: Hero, Servicios, Testimonios, Contacto
    ↓
Clic en "Agendar Cita" → Modal de reserva
    ↓
Llena: nombre, email, teléfono, servicio, fecha, hora
    ↓
Submit → Se guarda en localStorage['clinic_bookings'] con clinicId
    ↓
Ve: "¡Cita agendada!" → Fin
```

**El paciente NUNCA ve:**
- ❌ `/admin/login`
- ❌ `/onboarding`
- ❌ `/superadmin`
- ❌ Dashboard
- ❌ Lista de pacientes
- ❌ Sistema de gestión

## Flujo del Cliente (Dentista)

```
Cliente → Entra a tudominio.com/onboarding
    ↓
Crea su clínica: nombre, colores, logo, redes sociales
    ↓
Submit → Se guarda en localStorage['all_clinics'] con ID único
    ↓
Redirige a /admin (dashboard de su clínica)
    ↓
Ve: SOLO sus pacientes, sus citas, sus settings
    ↓
Puede: Ver su website público (/w/su-subdominio)
```

## Flujo del Super Admin (Tú)

```
Tú → Entra a tudominio.com/superadmin/login
    ↓
Login: admin@platform.com / superadmin2024
    ↓
Dashboard: Ve TODAS las clínicas registradas
    ↓
Puede: Activar/suspender/eliminar clínicas
       Ver estadísticas globales
       Ver historial de pagos
```

## Aislamiento de Datos

### localStorage Keys

| Key | Contenido | Quién lo usa |
|-----|-----------|--------------|
| `all_clinics` | Array de todas las clínicas | Super Admin |
| `currentClinic` | Clínica actual del usuario | Panel Admin |
| `clinic_admin` | Credenciales del admin | Login |
| `clinic_bookings` | Reservas de todas las clínicas | Panel Admin + Super Admin |
| `super_admin_token` | Token de super admin | Super Admin |

### Multi-Tenant en Backend (Producción)

```sql
-- Cada tabla tiene tenant_id
-- TODAS las queries filtran por tenant_id

-- Paciente ve website público
SELECT colors, logo, services, hero, social_media, contact 
FROM tenants 
WHERE subdomain = 'sonrisa' AND active = true;
-- SOLO datos públicos, NO patients, NO appointments

-- Admin ve su clínica
SELECT * FROM patients WHERE tenant_id = 5;
-- Filtra SIEMPRE por tenant_id del JWT

-- Super Admin ve todas
SELECT id, name, subdomain, email, status, created_at FROM tenants;
-- Metadata, NO datos sensibles de pacientes
```

## URLs en Producción

### Opción A: Mismo dominio, rutas separadas (actual)
```
tudominio.com/w/sonrisa       → Website público (paciente)
tudominio.com/admin           → Panel admin (cliente)
tudominio.com/superadmin      → Super admin (tú)
```

### Opción B: Subdominios separados (producción)
```
sonrisa.tudominio.com         → Website público (paciente)
app.tudominio.com             → Panel admin (cliente)
admin.tudominio.com           → Super admin (tú)
```

### Cómo configurar subdominios en Nginx:
```nginx
# Website público por subdominio
server {
    server_name ~^(?<clinic>[a-z0-9-]+)\.tudominio\.com$;
    
    location / {
        proxy_pass http://frontend/w/$clinic;
    }
}

# Panel admin
server {
    server_name app.tudominio.com;
    
    location / {
        proxy_pass http://frontend/admin;
    }
}

# Super admin
server {
    server_name admin.tudominio.com;
    
    location / {
        proxy_pass http://frontend/superadmin;
    }
}
```

## Seguridad

### 1. Website Público
- NO tiene rutas de login
- NO tiene rutas de onboarding
- NO tiene links al sistema interno
- SOLO carga datos públicos del tenant

### 2. Panel Admin
- Requiere autenticación
- JWT con tenant_id obligatorio
- TODAS las API calls filtran por tenant_id
- NO puede acceder a datos de otros tenants

### 3. Super Admin
- Login separado con credenciales diferentes
- Token separado
- Ve metadata de clínicas, NO datos sensibles de pacientes

## Checklist Producción

- [ ] Nginx con subdominios wildcard
- [ ] SSL/TLS para todos los subdominios
- [ ] CORS configurado por subdominio
- [ ] Rate limiting por tenant
- [ ] JWT con tenant_id obligatorio
- [ ] Middleware de tenant en TODOS los endpoints
- [ ] Índices en tenant_id en todas las tablas
- [ ] Backups automáticos
- [ ] Monitoring y alertas
- [ ] Stripe para pagos recurrentes
