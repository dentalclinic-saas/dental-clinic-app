#!/bin/bash
# Script para inicializar la base de datos en Neon.tech
# Uso:
# 1. Crear cuenta en neon.tech (gratis, no pide tarjeta)
# 2. Crear proyecto y copiar la Connection String
# 3. Ejecutar: DATABASE_URL="postgres://..." ./setup-db.sh

if [ -z "$DATABASE_URL" ]; then
  echo "Error: DATABASE_URL no definida"
  echo "Ejemplo: DATABASE_URL='postgres://user:pass@ep-xxx.us-east-2.aws.neon.tech/neondb' ./setup-db.sh"
  exit 1
fi

echo "Conectando a la base de datos..."

# Download psql if needed
if ! command -v psql &> /dev/null; then
  echo "Instalando psql..."
  sudo apt-get install -y postgresql-client 2>/dev/null || echo "Instalar psql manualmente"
fi

# Run schema
psql "$DATABASE_URL" -f api/_lib/schema.sql

echo "Base de datos inicializada!"
echo ""
echo "Ahora crea las variables en Vercel:"
echo "  DATABASE_URL = tu connection string de Neon"
echo "  JWT_SECRET = openssl rand -hex 32"
echo "  VITE_SUPERADMIN_EMAIL = tu-email@tudominio.com"
echo "  VITE_SUPERADMIN_PASSWORD = tu-password"
