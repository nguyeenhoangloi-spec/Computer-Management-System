#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-/backups/output}"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
DB_NAME="${POSTGRES_DB:-quan_ly_tai_san_benh_vien}"
DB_USER="${POSTGRES_USER:-qltsbv_app}"
DB_HOST="${POSTGRES_HOST:-postgres}"
PASSPHRASE="${BACKUP_PASSPHRASE:?Thieu BACKUP_PASSPHRASE de ma hoa ban sao luu}"

mkdir -p "$BACKUP_DIR"
OUT_FILE="$BACKUP_DIR/${DB_NAME}_${TIMESTAMP}.dump.enc"

pg_dump -h "$DB_HOST" -U "$DB_USER" -d "$DB_NAME" -F c -Z 9 | \
  openssl enc -aes-256-cbc -pbkdf2 -iter 100000 -salt -pass env:BACKUP_PASSPHRASE -out "$OUT_FILE"

sha256sum "$OUT_FILE" > "${OUT_FILE}.sha256"
echo "Da tao ban sao luu ma hoa: $OUT_FILE"
