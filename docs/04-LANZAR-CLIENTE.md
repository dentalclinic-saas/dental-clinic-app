# 🚀 Guía Rápida: Lanzar un Nuevo Cliente en 5 Minutos

## Checklist de Lanzamiento

### 🎯 Pre-requisitos
- [ ] Boilerplate SaaS listo
- [ ] Docker instalado
- [ ] Dominio o subdominio listo

---

## ⏱️ 5-Minutos Setup

### Paso 1: Crear configuración del tenant (1 minuto)
```bash
# Copia la plantilla
cp templates/tenant-template.yml tenants/nueva-clinica.yml

# Edita la configuración
nano tenants/nueva-clinica.yml
```

### Paso 2: Configurar variables de entorno (1 minuto)
```yaml
# tenants/nueva-clinica.yml
tenant:
  id: "nueva-clinica"
  name: "Nueva Clínica Dental"
  logo: "/tenants/nueva-clinica/logo.png"
  
theme:
  primaryColor: "#667eea"
  secondaryColor: "#764ba2"
  
features:
  - patients
  - appointments
  - dentists
  - billing
```

### Paso 3: Crear base de datos (1 minuto)
```sql
-- Ejecuta esto en tu servidor PostgreSQL
CREATE DATABASE clinica_nueva_clinica;
CREATE USER clinica_nueva_clinica WITH PASSWORD 'tu-password-seguro';
GRANT ALL PRIVILEGES ON DATABASE clinica_nueva_clinica TO clinica_nueva_clinica;
```

### Paso 4: Ejecutar migraciones (1 minuto)
```bash
# Usando Flyway o Liquibase
./mvnw flyway:migrate -Dflyway.tenant=nueva-clinica
```

### Paso 5: ¡Listo! (1 minuto)
- URL: `https://nueva-clinica.tudominio.com`
- Usuario admin: `admin@nueva-clinica.com`
- Contraseña temporal: Envía por email

---

## 🎨 Personalización Visual Rápida

### Cambiar colores
Edita `frontend/src/themes/nueva-clinica/theme.css`:
```css
:root {
  --primary-color: #667eea;
  --secondary-color: #764ba2;
  --accent-color: #10b981;
}
```

### Subir logo
Coloca el logo en:
`frontend/public/tenants/nueva-clinica/logo.png`

---

## 📋 Template Completo de Configuración

Guarda esto como `templates/tenant-template.yml`:

```yaml
# Plantilla para nuevas clínicas
tenant:
  id: "tenant-id"                      # Sin espacios, minúsculas
  name: "Nombre de la Clínica"
  slogan: "Tu slogan aquí"
  logo: "/tenants/tenant-id/logo.png"
  timezone: "America/Bogota"
  language: "es"

theme:
  primaryColor: "#667eea"
  secondaryColor: "#764ba2"
  accentColor: "#10b981"
  fontFamily: "Inter, sans-serif"

database:
  host: "localhost"
  port: 5432
  name: "clinica_tenant_id"
  username: "clinica_tenant_id"
  password: "secure-password-here"

features:
  - patients                    # Gestión de pacientes
  - appointments                # Citas
  - dentists                    # Odontólogos
  - billing                     # Facturación básica
  - invoices                    # Facturas avanzadas
  - reports                     # Reportes
  - notifications               # Notificaciones
  - inventory                   # Inventario (opcional)
  - accounting                  # Contabilidad (opcional)

billing:
  currency: "COP"
  taxRate: 0.19
  invoicePrefix: "FAC"

limits:
  maxPatients: 500
  maxDentists: 10
  storageGB: 5
```
