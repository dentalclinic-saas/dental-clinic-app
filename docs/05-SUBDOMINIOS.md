# 🚀 Configuración Nginx para Subdominios Multi-Tenant

## Paso 1: DNS (Tu proveedor de dominios)

Configura un **registro DNS comodín (wildcard)** en tu proveedor de dominios:
```
*.tudominio.com    A    [IP-de-tu-servidor]
```

Esto hará que:
- `cualquiercosa.tudominio.com` apunte a tu servidor

---

## Paso 2: Configuración Nginx

Crea un archivo `/etc/nginx/sites-available/clinica-saas`:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name *.tudominio.com;
    
    # Extraer el subdominio (tenant ID)
    set $tenant_id "";
    if ($host ~ ^([^.]+)\.tudominio\.com$) {
        set $tenant_id $1;
    }
    
    # Frontend (React)
    location / {
        root /var/www/clinica-saas/frontend;
        try_files $uri $uri/ /index.html;
        
        # Pasar el tenant ID al frontend via header
        add_header X-Tenant-ID $tenant_id always;
    }
    
    # Backend API
    location /api {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Pasar el tenant ID al backend
        proxy_set_header X-Tenant-ID $tenant_id;
    }
}
```

---

## Paso 3: Activar la configuración

```bash
# En tu servidor
sudo ln -s /etc/nginx/sites-available/clinica-saas /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## 🎯 Resultado Final

| URL                     | Tenant ID  | Clínica               |
|-------------------------|------------|-----------------------|
| dentalcare.tudominio.com| dentalcare | DentalCare Plus       |
| sonrisa.tudominio.com  | sonrisa    | Sonrisa Perfecta      |
| clinicavida.tudominio.com| clinicavida| Clínica Vida          |

---

## 💡 Variante: Dominio Personalizado (Para clientes que pagan más)

Si un cliente quiere `https://suclinica.com`:

1. El cliente configura su DNS:
   ```
   suclinica.com    A    [IP-de-tu-servidor]
   www.suclinica.com CNAME suclinica.com
   ```

2. Añades una configuración Nginx específica:
```nginx
server {
    listen 80;
    server_name suclinica.com www.suclinica.com;
    
    set $tenant_id "suclinica";
    
    # Resto de la configuración igual...
}
```
