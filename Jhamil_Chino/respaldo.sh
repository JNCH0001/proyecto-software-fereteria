#!/usr/bin/env bash
# ══════════════════════════════════════════════════════════════════════════════
# Respaldo automático de la base de datos - Ferretería KateRey
# Proyecto Integrador · UMSA Colquencha · Día 16
# Autor: Jhamil Najum Chino Huarachi
# ══════════════════════════════════════════════════════════════════════════════

set -euo pipefail

# ── Configuración ────────────────────────────────────────────────────────────
BASE="ferreteria_katerey"
CARPETA="respaldos"
DIAS_A_CONSERVAR=30
USUARIO_MYSQL="${MYSQL_USER:-root}"

# Detectar mysqldump del sistema o de XAMPP en Windows (Git Bash)
if command -v mysqldump >/dev/null 2>&1; then
  MYSQLDUMP_BIN="mysqldump"
elif [[ -x "/c/xampp/mysql/bin/mysqldump.exe" ]]; then
  MYSQLDUMP_BIN="/c/xampp/mysql/bin/mysqldump.exe"
else
  echo "ERROR: No se encontró mysqldump en el PATH ni en /c/xampp/mysql/bin/mysqldump.exe" >&2
  exit 1
fi

FECHA=$(date +%Y-%m-%d-%H%M)
ARCHIVO="$CARPETA/${BASE}_${FECHA}.sql"

# ── Crear respaldo seguro (primero .parcial, luego renombrar) ─────────────────
mkdir -p "$CARPETA"
echo "Respaldando '$BASE' en $ARCHIVO ..."

"$MYSQLDUMP_BIN" -u "$USUARIO_MYSQL" --single-transaction "$BASE" > "$ARCHIVO.parcial"
mv "$ARCHIVO.parcial" "$ARCHIVO"

# ── Verificar que el respaldo no esté vacío ──────────────────────────────────
if [[ ! -s "$ARCHIVO" ]]; then
  echo "ERROR: el respaldo salió vacío. Algo falló." >&2
  exit 1
fi

TAMANO=$(du -h "$ARCHIVO" | cut -f1)
echo "Respaldo creado correctamente: $TAMANO"

# ── Limpiar respaldos antiguos (> 30 días) solo si el nuevo salió bien ───────
echo "Borrando respaldos de más de $DIAS_A_CONSERVAR días ..."
find "$CARPETA" -name "${BASE}_*.sql" -type f -mtime +$DIAS_A_CONSERVAR -delete

echo "Listo."
