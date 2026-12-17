import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';

const REQUEST_ID_PATTERN = /^[a-zA-Z0-9_-]{8,64}$/;
const KHOA_NGUY_HIEM = new Set(['__proto__', 'constructor', 'prototype']);

function xoaNullByteChuoi(val: string): string {
  return val.includes('\u0000') ? val.split('\u0000').join('') : val;
}

function lamSachDuLieuDauVao(input: unknown, depth = 0): unknown {
  if (depth > 16 || input === null || input === undefined) return input;
  if (typeof input === 'string') {
    return xoaNullByteChuoi(input);
  }
  if (Array.isArray(input)) {
    return input.map((item) => lamSachDuLieuDauVao(item, depth + 1));
  }
  if (typeof input === 'object' && !(input instanceof Date) && !Buffer.isBuffer(input)) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (KHOA_NGUY_HIEM.has(k)) continue;
      const cleanKey = xoaNullByteChuoi(k);
      if (KHOA_NGUY_HIEM.has(cleanKey)) continue;
      out[cleanKey] = lamSachDuLieuDauVao(v, depth + 1);
    }
    return out;
  }
  return input;
}

function chuanHoaVaKiemTraQuery(
  rawQuery: unknown,
): { hopLe: true; query: Record<string, string> } | { hopLe: false } {
  if (!rawQuery || typeof rawQuery !== 'object' || Array.isArray(rawQuery)) {
    return { hopLe: true, query: {} };
  }

  const normalized: Record<string, string> = {};
  for (const [rawKey, rawVal] of Object.entries(rawQuery as Record<string, unknown>)) {
    const key = xoaNullByteChuoi(rawKey);
    if (
      KHOA_NGUY_HIEM.has(rawKey) ||
      KHOA_NGUY_HIEM.has(key) ||
      key.includes('[') ||
      key.includes(']')
    ) {
      return { hopLe: false };
    }
    if (rawVal === undefined || rawVal === null) continue;

    if (typeof rawVal === 'string') {
      normalized[key] = xoaNullByteChuoi(rawVal);
      continue;
    }

    if (typeof rawVal === 'number' || typeof rawVal === 'boolean') {
      normalized[key] = String(rawVal);
      continue;
    }

    if (Array.isArray(rawVal)) {
      const cleanedItems: string[] = [];
      for (const item of rawVal) {
        if (typeof item !== 'string' && typeof item !== 'number' && typeof item !== 'boolean') {
          return { hopLe: false };
        }
        cleanedItems.push(xoaNullByteChuoi(String(item)));
      }
      if (cleanedItems.length === 0) continue;
      normalized[key] = key.endsWith('Ids')
        ? cleanedItems.join(',')
        : cleanedItems[cleanedItems.length - 1]!;
      continue;
    }

    // Chan qs nested object injection (vi du: ?timKiem[ne]=admin)
    return { hopLe: false };
  }

  return { hopLe: true, query: normalized };
}

export function damBaoRequestId(
  req: Request & { requestId?: string },
  res?: Response,
): string {
  if (typeof req.requestId === 'string' && req.requestId.length > 0) {
    if (res && !res.headersSent && !res.getHeader('X-Request-Id')) {
      res.setHeader('X-Request-Id', req.requestId);
    }
    return req.requestId;
  }

  const incomingRaw = req.headers?.['x-request-id'];
  const incoming = Array.isArray(incomingRaw) ? incomingRaw[0] : incomingRaw;
  const requestId =
    typeof incoming === 'string' && REQUEST_ID_PATTERN.test(incoming)
      ? incoming
      : randomUUID();

  req.requestId = requestId;
  if (res && !res.headersSent) {
    res.setHeader('X-Request-Id', requestId);
  }
  return requestId;
}

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  use(req: Request & { requestId?: string }, res: Response, next: NextFunction): void {
    const requestId = damBaoRequestId(req, res);

    const queryCheck = chuanHoaVaKiemTraQuery(req.query);
    if (!queryCheck.hopLe) {
      res.status(400).json({
        thanhCong: false,
        maLoi: 'DU_LIEU_KHONG_HOP_LE',
        thongDiep: 'Tham số truy vấn chứa cấu trúc lồng nhau không hợp lệ.',
        requestId,
      });
      return;
    }

    Object.defineProperty(req, 'query', {
      value: queryCheck.query,
      writable: true,
      enumerable: true,
      configurable: true,
    });

    if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
      req.body = lamSachDuLieuDauVao(req.body);
    }
    if (req.params && typeof req.params === 'object') {
      req.params = lamSachDuLieuDauVao(req.params) as Record<string, string>;
    }

    next();
  }
}
