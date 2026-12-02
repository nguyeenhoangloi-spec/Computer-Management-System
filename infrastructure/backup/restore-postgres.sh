#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Cach dung: $0 <duong-dan-file.dump.enc>"
  exit 1
fi

ENC_FILE="$1"
DB_NAME="${POSTGRES_DB:-quan_ly_tai_san_benh_vien}"
DB_USER="${POSTGRES_USER:-qltsbv_app}"
DB_HOST="${POSTGRES_HOST:-postgres}"
: "${BACKUP_PASSPHRASE:?Thieu BACKUP_PASSPHRASE de giai ma ban sao luu}"

if [ -f "${ENC_FILE}.sha256" ]; then
  sha256sum -c "${ENC_FILE}.sha256"
fi

openssl enc -d -aes-256-cbc -pbkdf2 -iter 100000 -pass env:BACKUP_PASSPHRASE -in "$ENC_FILE" | \
  pg_restore -h "$DB_HOST" -U "$DB_USER" -d "$DB_NAME" --clean --if-exists --no-owner --single-transaction

echo "Da khoi phuc co so du lieu thanh cong tu: $ENC_FILE"
