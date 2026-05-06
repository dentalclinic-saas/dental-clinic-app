# 🚀 Guía Completa: Cómo Lanzar tu Plataforma SaaS

## Paso 1: Comprar Dominio ($10-15/año)

**Dónde comprar:**
- Namecheap (namecheap.com) - Recomendado
- Cloudflare Registrar
- Google Domains
- GoDaddy

**Qué comprar:**
- Ejemplo: `tudominio.com` o `plataformadental.com`
- Compra también wildcard: esto se configura después en DNS

---

## Paso 2: Contratar Servidor ($6-12/mes)

### Opción A: DigitalOcean (Recomendado)

1. Crear cuenta en digitalocean.com
2. Crear "Droplet" (servidor):
   - **Plan:** Basic $6/mes (1GB RAM, 1 CPU)
   - **OS:** Ubuntu 22.04 LTS
   - **Región:** La más cercana a tus clientes
3. Recibes IP pública: `123.45.67.89`

### Opción B: VPS Económico
- Hostinger VPS: ~$5/mes
- Contabo: ~$4/mes
- OVH: ~$5/mes

---

## Paso 3: Conectar Dominio al Servidor

### En tu registrador de dominio (Namecheap, etc.):

**Agregar estos registros DNS:**

| Tipo | Nombre | Valor | TTL |
|------|--------|-------|-----|
| A | @ | `TU_IP_PUBLICA` | 3600 |
| A | www | `TU_IP_PUBLICA` | 3600 |
| A | app | `TU_IP_PUBLICA` | 3600 |
| A | admin | `TU_IP_PUBLICA` | 3600 |
| A | * | `TU_IP_PUBLICA` | 3600 |

**El wildcard (*) es CLAVE:** permite que CUALQUIER subdominio funcione:
- `sonrisa.tudominio.com` → funciona
- `dentalpro.tudominio.com` → funciona
- `cualquiercosa.tudominio.com` → llega a tu servidor

---

## Paso 4: Configurar el Servidor

### 4.1 Conectarte por SSH
```bash
ssh root@TU_IP_PUBLICA
```

### 4.2 Instalar Nginx + Node.js + MySQL
```bash
# Actualizar
apt update && apt upgrade -y

# Instalar Nginx
apt install nginx -y

# Instalar Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install nodejs -y

# Instalar MySQL
apt install mysql-server -y

# Instalar PM2 (para mantener la app corriendo)
npm install -g pm2

# Instalar Certbot (para HTTPS gratis)
apt install certbot python3-certbot-nginx -y
```

### 4.3 Configurar MySQL
```bash
mysql -u root -p

CREATE DATABASE plataforma_dental;
CREATE USER 'app_user'@'localhost' IDENTIFIED BY 'tu_password_seguro';
GRANT ALL PRIVILEGES ON plataforma_dental.* TO 'app_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

---

## Paso 5: Deploy del Backend (Spring Boot)

### 5.1 Compilar el backend
```bash
# En tu máquina local
cd /mnt/c/Users/admin/ClinicaDefinitiva2
mvn clean package -DskipTests
```

### 5.2 Subir al servidor
```bash
# Copiar JAR al servidor
scp target/ClinicaDefinitiva2-0.0.1-SNAPSHOT.jar root@TU_IP:/opt/app/
```

### 5.3 Correr con PM2
```bash
# En el servidor
cd /opt/app
java -jar ClinicaDefinitiva2-0.0.1-SNAPSHOT.jar &

# O con PM2:
pm2 start "java -jar ClinicaDefinitiva2-0.0.1-SNAPSHOT.jar" --name backend
pm2 save
pm2 startup
```

---

## Paso 6: Deploy del Frontend (React)

### 6.1 Compilar
```bash
cd frontend
npm run build
```

### 6.2 Configurar Nginx

Crear archivo: `/etc/nginx/sites-available/plataforma`

```nginx
# ═══════════════════════════════════════════════════════════
# WEBSITE PÚBLICO - Lo que ven los pacientes
# *.tudominio.com → Website de la clínica correspondiente
# ═══════════════════════════════════════════════════════════
server {
    listen 80;
    server_name ~^(?<subdomain>[a-z0-9-]+)\.tudominio\.com$;
    
    # Si es app. → Panel Admin
    if ($subdomain = "app") {
        return 301 https://app.tudominio.com$request_uri;
    }
    
    # Si es admin. → Super Admin
    if ($subdomain = "admin") {
        return 301 https://admin.tudominio.com$request_uri;
    }
    
    # Si es www. → redirect a app
    if ($subdomain = "www") {
        return 301 https://app.tudominio.com$request_uri;
    }
    
    # Website público
    root /var/www/plataforma/frontend/dist;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
        
        # Pasar subdominio al frontend
        add_header X-Tenant-Subdomain $subdomain;
    }
    
    # Archivos estáticos
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}

# ═══════════════════════════════════════════════════════════
# PANEL ADMIN - Para clientes (dentistas)
# ═══════════════════════════════════════════════════════════
server {
    listen 80;
    server_name app.tudominio.com;
    
    root /var/www/plataforma/frontend/dist;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # API proxy
    location /api/ {
        proxy_pass http://localhost:8080/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Tenant-ID $host;
    }
    
    # Archivos subidos
    location /uploads/ {
        alias /var/www/plataforma/uploads/;
        expires 30d;
    }
}

# ═══════════════════════════════════════════════════════════
# SUPER ADMIN - Para TI (dueño de plataforma)
# ═══════════════════════════════════════════════════════════
server {
    listen 80;
    server_name admin.tudominio.com;
    
    root /var/www/plataforma/frontend/dist;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    location /api/ {
        proxy_pass http://localhost:8080/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### 5.4 Activar Nginx
```bash
# Activar configuración
ln -s /etc/nginx/sites-available/plataforma /etc/nginx/sites-enabled/
rm /etc/nginx/sites-enabled/default
nginx -t
systemctl restart nginx
```

### 5.5 HTTPS Gratis con Let's Encrypt
```bash
# Certificado wildcard
certbot certonly --manual --preferred-challenges dns \
  -d tudominio.com -d *.tudominio.com

# Después de obtener el certificado, actualizar Nginx:
server {
    listen 443 ssl http2;
    server_name ~^(?<subdomain>[a-z0-9-]+)\.tudominio\.com$;
    
    ssl_certificate /etc/letsencrypt/live/tudominio.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/tudominio.com/privkey.pem;
    
    # ... resto de la configuración ...
}

# HTTP → HTTPS redirect
server {
    listen 80;
    server_name ~^.*\.tudominio\.com$;
    return 301 https://$host$request_uri;
}
```

---

## Paso 7: Subir Archivos Estáticos

```bash
# Copiar frontend compilado
scp -r frontend/dist/* root@TU_IP:/var/www/plataforma/frontend/dist/

# Crear carpeta para uploads
mkdir -p /var/www/plataforma/uploads
chmod 755 /var/www/plataforma/uploads
```

---

## Paso 8: Configurar Archivos Subidos

### En el backend (Spring Boot):
```java
@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/uploads/**")
            .addResourceLocations("file:/var/www/plataforma/uploads/");
    }
}
```

### Estructura de archivos:
```
/var/www/plataforma/uploads/
├── tenant_1/
│   ├── logo.png
│   └── hero.jpg
├── tenant_2/
│   ├── logo.png
│   └── hero.jpg
└── tenant_3/
    └── logo.png
```

### Al subir archivo (backend):
```java
@PostMapping("/api/tenants/{id}/upload-logo")
public ResponseEntity<String> uploadLogo(
    @PathVariable Long id,
    @RequestParam("file") MultipartFile file
) {
    // Crear carpeta del tenant si no existe
    String uploadDir = "/var/www/plataforma/uploads/tenant_" + id;
    Files.createDirectories(Paths.get(uploadDir));
    
    // Guardar archivo
    String filename = "logo_" + System.currentTimeMillis() + ".png";
    Path path = Paths.get(uploadDir + "/" + filename);
    Files.write(path, file.getBytes());
    
    // Guardar URL en BD
    String logoUrl = "/uploads/tenant_" + id + "/" + filename;
    tenantService.updateLogo(id, logoUrl);
    
    return ResponseEntity.ok(logoUrl);
}
```

---

## Flujo Completo en Producción

### Cuando un paciente entra a un website:
```
1. Paciente escribe: sonrisa.tudominio.com
2. DNS resuelve → TU_IP_PUBLICA
3. Nginx detecta subdominio: "sonrisa"
4. Nginx: try_files → React SPA
5. React app lee URL → extrae "sonrisa"
6. Frontend: GET /api/tenants?subdomain=sonrisa
7. Backend: SELECT * FROM tenants WHERE subdomain = 'sonrisa'
8. Backend responde con: colores, logo, servicios, etc.
9. React renderiza el website con esos datos
```

### Cuando un cliente crea su clínica:
```
1. Cliente va a: app.tudominio.com/onboarding
2. Llena formulario + elige subdominio: "micleanica"
3. Submit → POST /api/tenants
4. Backend:
   - Verifica que "micleanica" no existe
   - Crea tenant en BD
   - Crea admin user
   - Devuelve: tenant_id = 5
5. DNS wildcard ya funciona → micleanica.tudominio.com → TU_IP
6. Website listo inmediatamente
```

---

## Costos Mensuales (para empezar)

| Servicio | Costo/mes |
|----------|-----------|
| Dominio | ~$1/año ($0.08/mes) |
| DigitalOcean Droplet (1GB) | $6 |
| MySQL (en mismo servidor) | $0 |
| SSL (Let's Encrypt) | $0 |
| **TOTAL** | **~$6/mes** |

### Para escalar (100+ clientes):
| Servicio | Costo/mes |
|----------|-----------|
| DigitalOcean Droplet (4GB) | $24 |
| Managed MySQL | $15 |
| S3 para archivos | ~$5 |
| CDN (Cloudflare free) | $0 |
| **TOTAL** | **~$44/mes** |

---

## Checklist Antes de Lanzar

- [ ] Dominio comprado
- [ ] Servidor configurado (Ubuntu + Nginx + Node + MySQL)
- [ ] DNS configurado con wildcard (*)
- [ ] Backend compilado y corriendo
- [ ] Frontend compilado y en Nginx
- [ ] HTTPS activado (Let's Encrypt)
- [ ] Carpeta uploads creada con permisos
- [ ] Base de datos creada
- [ ] Super admin configurado (admin@tudominio.com)
- [ ] Email de recuperación configurado
- [ ] Backup automático de BD configurado
- [ ] PM2 configurado (auto-restart)
- [ ] Monitoreo básico (uptime robot)

---

## Estructura Final en el Servidor

```
/var/www/plataforma/
├── frontend/dist/          ← React compilado
│   ├── index.html
│   └── assets/
│       ├── index-xxx.js
│       └── index-xxx.css
├── backend/
│   └── ClinicaDefinitiva2.jar  ← Spring Boot
└── uploads/                ← Archivos de clientes
    ├── tenant_1/
    │   ├── logo.png
    │   └── hero.jpg
    └── tenant_2/
        └── logo.png

/etc/nginx/sites-available/plataforma   ← Configuración Nginx
```

---

## Resumen: Lo que Necesitas HOY

1. **Dominio** → $10-15/año (Namecheap)
2. **Servidor VPS** → $6/mes (DigitalOcean)
3. **Configurar DNS wildcard** → 5 minutos
4. **Deploy backend + frontend** → 1-2 horas
5. **HTTPS** → 10 minutos con Certbot
6. **Total para empezar:** ~$20 el primer mes

Después de eso, puedes empezar a buscar clientes inmediatamente.
