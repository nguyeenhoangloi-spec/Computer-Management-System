'use client';

import jsQR from 'jsqr';
import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { thongBao } from '@/lib/thong-bao';
import {
  AlertTriangle,
  Flashlight,
  ImagePhoto,
  Loader2,
  ShieldCheck,
} from '@/components/icons/qltsbv-icons';
import { Button } from '@/components/ui/button';
import { RefreshSpinIcon } from '@/components/ui/refresh-spin-icon';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  useDialogSessionKey,
} from '@/components/ui/dialog';
import { Kbd } from '@/components/ui/kbd';
import { NavIconButton } from '@/components/ui/nav-icon-button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

type TrangThaiCamera = 'dang-mo' | 'hoat-dong' | 'khong-ho-tro' | 'bi-tu-choi' | 'loi';

export interface QuetQrCccdModalProps {
  open: boolean;
  onClose: () => void;
  onQuetThanhCong: (chuoiQr: string, nguon: 'camera' | 'thu-vien') => void;
}

interface NativeBarcodeDetector {
  detect(source: CanvasImageSource): Promise<Array<{ rawValue?: string }>>;
}

type NativeBarcodeDetectorCtor = new (options?: { formats?: string[] }) => NativeBarcodeDetector;

function taoNativeQrDetector(): NativeBarcodeDetector | null {
  if (typeof window === 'undefined') return null;
  const ctor = (window as unknown as { BarcodeDetector?: NativeBarcodeDetectorCtor })
    .BarcodeDetector;
  if (typeof ctor !== 'function') return null;
  try {
    return new ctor({ formats: ['qr_code'] });
  } catch {
    return null;
  }
}

async function giaiMaQrTuFileAnh(file: File): Promise<string | null> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Không thể đọc tệp hình ảnh.'));
      el.src = objectUrl;
    });

    const nativeDetector = taoNativeQrDetector();
    if (nativeDetector) {
      try {
        const codes = await nativeDetector.detect(img);
        const first = codes.find((c) => c.rawValue?.trim())?.rawValue?.trim();
        if (first) return first;
      } catch {
        // Fallback sang jsQR bên dưới
      }
    }

    const maxSizes = [1200, Math.max(img.naturalWidth, img.naturalHeight, 1), 640];
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;

    for (const limit of maxSizes) {
      const scale =
        Math.max(img.naturalWidth, img.naturalHeight) > limit
          ? limit / Math.max(img.naturalWidth, img.naturalHeight)
          : 1;
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      canvas.width = w;
      canvas.height = h;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const imageData = ctx.getImageData(0, 0, w, h);
      const decoded = jsQR(imageData.data, w, h, { inversionAttempts: 'attemptBoth' });
      if (decoded?.data) {
        return decoded.data.trim();
      }
    }

    return null;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

const DARK_QR_SURFACE_STYLE = {
  '--glass-modal': 'var(--qr-bg)',
  width: '100vw',
  maxWidth: '100vw',
  height: '100dvh',
  maxHeight: '100dvh',
} as CSSProperties;

function QuetQrCccdNoiDung({
  open,
  onClose,
  onQuetThanhCong,
}: {
  open: boolean;
  onClose: () => void;
  onQuetThanhCong: (chuoiQr: string, nguon: 'camera' | 'thu-vien') => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastScanTsRef = useRef<number>(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const daXuLyKetQuaRef = useRef<boolean>(false);
  const dangGiaiMaNativeRef = useRef<boolean>(false);
  const laLanThuLaiRef = useRef<boolean>(false);

  const [lanThuCamera, setLanThuCamera] = useState(0);
  const [dangThuLaiCamera, setDangThuLaiCamera] = useState(false);
  const [huongCamera, setHuongCamera] = useState<'environment' | 'user'>('environment');
  const [coNhieuCamera, setCoNhieuCamera] = useState(false);
  const [trangThaiCamera, setTrangThaiCamera] = useState<TrangThaiCamera>('dang-mo');
  const [thongBaoLoi, setThongBaoLoi] = useState<string | null>(null);
  const [hoTroDenPin, setHoTroDenPin] = useState(false);
  const [batDenPin, setBatDenPin] = useState(false);
  const [dangDocAnh, setDangDocAnh] = useState(false);
  const [dangKeoTha, setDangKeoTha] = useState(false);

  const dungLuonMedia = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const xuLyKetQua = useCallback(
    (chuoi: string, nguon: 'camera' | 'thu-vien') => {
      if (daXuLyKetQuaRef.current) return;
      daXuLyKetQuaRef.current = true;
      dungLuonMedia();
      onQuetThanhCong(chuoi, nguon);
      onClose();
    },
    [dungLuonMedia, onClose, onQuetThanhCong],
  );

  const xuLyFileAnh = useCallback(
    async (file: File | null) => {
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        thongBao.loi('Tệp đã chọn chưa đúng định dạng ảnh.', {
          description: 'Vui lòng chọn ảnh PNG, JPG hoặc WebP.',
        });
        return;
      }
      setDangDocAnh(true);
      try {
        const data = await giaiMaQrTuFileAnh(file);
        if (!data) {
          thongBao.loi('Không nhận diện được mã QR trong ảnh.', {
            description: 'Vui lòng chọn ảnh rõ nét hơn.',
          });
          return;
        }
        xuLyKetQua(data, 'thu-vien');
      } catch {
        thongBao.loi('Không thể đọc tệp ảnh đã chọn.', {
          description: 'Vui lòng chọn lại tệp ảnh khác.',
        });
      } finally {
        setDangDocAnh(false);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    },
    [xuLyKetQua],
  );

  // Dán trực tiếp ảnh mã QR từ bộ nhớ tạm (Ctrl+V / Cmd+V) khi khung quét đang mở
  useEffect(() => {
    if (!open) return;
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            void xuLyFileAnh(file);
            return;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [open, xuLyFileAnh]);

  // Mở camera ngay khi hộp thoại mở; tắt sạch track khi đóng
  useEffect(() => {
    if (!open) {
      dungLuonMedia();
      return;
    }

    let daHuy = false;
    daXuLyKetQuaRef.current = false;
    dangGiaiMaNativeRef.current = false;
    const nativeDetector = taoNativeQrDetector();

    const batCamera = async () => {
      const dangThuLai = laLanThuLaiRef.current;
      laLanThuLaiRef.current = false;

      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== 'function'
      ) {
        await Promise.resolve();
        if (daHuy) return;
        setDangThuLaiCamera(false);
        setTrangThaiCamera('khong-ho-tro');
        setThongBaoLoi('Kéo thả ảnh vào khung hoặc chọn ảnh QR bên dưới');
        if (dangThuLai) {
          thongBao.loi('Không tìm thấy camera trên thiết bị.', {
            id: 'qr-camera-retry',
            description: 'Vui lòng tải ảnh chứa mã QR bên dưới.',
          });
        }
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: huongCamera },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        if (daHuy) {
          for (const track of stream.getTracks()) track.stop();
          return;
        }

        streamRef.current = stream;

        if (typeof navigator.mediaDevices.enumerateDevices === 'function') {
          void navigator.mediaDevices
            .enumerateDevices()
            .then((devices) => {
              if (daHuy) return;
              const videoInputs = devices.filter((d) => d.kind === 'videoinput');
              setCoNhieuCamera(videoInputs.length > 1);
            })
            .catch(() => {
              // Bỏ qua nếu trình duyệt hạn chế liệt kê thiết bị
            });
        }

        const videoTrack = stream.getVideoTracks()[0];
        if (videoTrack && typeof videoTrack.getCapabilities === 'function') {
          const caps = videoTrack.getCapabilities() as MediaTrackCapabilities & { torch?: boolean };
          setHoTroDenPin(Boolean(caps.torch));
        } else {
          setHoTroDenPin(false);
        }
        setBatDenPin(false);

        const videoEl = videoRef.current;
        if (!videoEl) return;
        videoEl.srcObject = stream;
        videoEl.setAttribute('playsinline', 'true');
        await videoEl.play();
        if (daHuy) return;

        setDangThuLaiCamera(false);
        setTrangThaiCamera('hoat-dong');
        setThongBaoLoi(null);

        const quetKhungHinh = (ts: number) => {
          if (daHuy || daXuLyKetQuaRef.current || !streamRef.current) return;
          const vid = videoRef.current;
          const cvs = canvasRef.current;
          if (vid && cvs && vid.readyState >= 2 && ts - lastScanTsRef.current >= 90) {
            lastScanTsRef.current = ts;

            if (nativeDetector && !dangGiaiMaNativeRef.current) {
              dangGiaiMaNativeRef.current = true;
              void nativeDetector
                .detect(vid)
                .then((codes) => {
                  if (daHuy || daXuLyKetQuaRef.current) return;
                  const val = codes.find((c) => c.rawValue?.trim())?.rawValue?.trim();
                  if (val) {
                    xuLyKetQua(val, 'camera');
                  }
                })
                .catch(() => {
                  // Fallback tiếp bằng jsQR ở chu kỳ kế tiếp
                })
                .finally(() => {
                  dangGiaiMaNativeRef.current = false;
                });
            }

            const vw = vid.videoWidth;
            const vh = vid.videoHeight;
            if (vw > 0 && vh > 0) {
              const scale = Math.min(1, 680 / Math.max(vw, vh));
              const sw = Math.max(1, Math.round(vw * scale));
              const sh = Math.max(1, Math.round(vh * scale));
              if (cvs.width !== sw || cvs.height !== sh) {
                cvs.width = sw;
                cvs.height = sh;
              }
              const ctx = cvs.getContext('2d', { willReadFrequently: true });
              if (ctx) {
                ctx.drawImage(vid, 0, 0, sw, sh);
                const imgData = ctx.getImageData(0, 0, sw, sh);
                const result = jsQR(imgData.data, sw, sh, {
                  inversionAttempts: 'dontInvert',
                });
                if (result?.data) {
                  xuLyKetQua(result.data.trim(), 'camera');
                  return;
                }
              }
            }
          }
          rafRef.current = requestAnimationFrame(quetKhungHinh);
        };

        rafRef.current = requestAnimationFrame(quetKhungHinh);
      } catch (err) {
        if (daHuy) return;
        setDangThuLaiCamera(false);
        const errorName = err instanceof Error ? err.name : '';
        if (errorName === 'NotAllowedError' || errorName === 'PermissionDeniedError') {
          setTrangThaiCamera('bi-tu-choi');
          setThongBaoLoi('Cấp quyền camera trên trình duyệt hoặc chọn ảnh QR bên dưới');
          if (dangThuLai) {
            thongBao.loi('Trình duyệt vẫn đang chặn quyền camera.', {
              id: 'qr-camera-retry',
              description: 'Vui lòng cấp quyền camera trên thanh địa chỉ rồi thử lại.',
            });
          }
        } else if (errorName === 'NotFoundError' || errorName === 'DevicesNotFoundError') {
          setTrangThaiCamera('khong-ho-tro');
          setThongBaoLoi('Kéo thả ảnh vào khung hoặc chọn ảnh QR bên dưới');
          if (dangThuLai) {
            thongBao.loi('Không tìm thấy camera trên thiết bị.', {
              id: 'qr-camera-retry',
              description: 'Vui lòng tải ảnh chứa mã QR bên dưới.',
            });
          }
        } else {
          setTrangThaiCamera('loi');
          setThongBaoLoi('Thử bật lại camera hoặc chọn ảnh QR bên dưới');
          if (dangThuLai) {
            thongBao.loi('Không thể mở camera.', {
              id: 'qr-camera-retry',
              description: 'Vui lòng kiểm tra kết nối camera trên thiết bị.',
            });
          }
        }
      }
    };

    void batCamera();

    return () => {
      daHuy = true;
      dungLuonMedia();
    };
  }, [open, lanThuCamera, huongCamera, dungLuonMedia, xuLyKetQua]);

  const xuLyThuMoLaiCamera = () => {
    if (dangThuLaiCamera) return;
    dungLuonMedia();
    laLanThuLaiRef.current = true;
    setDangThuLaiCamera(true);
    setBatDenPin(false);
    setHoTroDenPin(false);
    setLanThuCamera((n) => n + 1);
  };

  const xuLyDoiCamera = () => {
    dungLuonMedia();
    setTrangThaiCamera('dang-mo');
    setThongBaoLoi(null);
    setBatDenPin(false);
    setHoTroDenPin(false);
    setHuongCamera((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  const xuLyBatTatDenPin = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track || !hoTroDenPin) return;
    const nextState = !batDenPin;
    try {
      await track.applyConstraints({
        advanced: [{ torch: nextState } as MediaTrackConstraintSet],
      });
      setBatDenPin(nextState);
    } catch {
      thongBao.loi('Không thể bật hoặc tắt đèn pin trên thiết bị này.');
    }
  };

  const cameraLoi =
    trangThaiCamera === 'bi-tu-choi' ||
    trangThaiCamera === 'khong-ho-tro' ||
    trangThaiCamera === 'loi';

  const nhanTrangThaiDinh = dangDocAnh
    ? 'Đang giải mã ảnh QR...'
    : trangThaiCamera === 'hoat-dong'
      ? 'Sẵn sàng quét CCCD'
      : trangThaiCamera === 'dang-mo'
        ? 'Đang kết nối camera...'
        : trangThaiCamera === 'bi-tu-choi'
          ? 'Chưa cấp quyền camera'
          : trangThaiCamera === 'khong-ho-tro'
            ? 'Không tìm thấy camera'
            : 'Camera không khả dụng';

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!dangKeoTha) setDangKeoTha(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setDangKeoTha(false);
        }
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDangKeoTha(false);
        const file = e.dataTransfer.files?.[0] ?? null;
        void xuLyFileAnh(file);
      }}
      className="mac-qr-surface relative h-full w-full overflow-hidden bg-[var(--qr-bg)] text-[var(--qr-text)] select-none"
    >
      {/* Nền quang học dịu nhẹ chuẩn Graphite × xanh bệnh viện khi camera chưa bật */}
      {trangThaiCamera !== 'hoat-dong' ? (
        <div
          aria-hidden="true"
          className="mac-qr-ambient-stage pointer-events-none absolute inset-0"
        />
      ) : null}

      {/* Luồng camera trực tiếp làm nền */}
      <video
        ref={videoRef}
        muted
        playsInline
        autoPlay
        className={cn(
          'pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-[var(--duration-normal)]',
          trangThaiCamera === 'hoat-dong' ? 'opacity-100' : 'opacity-0',
        )}
      />
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        aria-label="Chọn ảnh chứa mã QR CCCD từ máy"
        onChange={(e) => {
          void xuLyFileAnh(e.target.files?.[0] ?? null);
        }}
      />

      <div className="relative z-10 flex h-full w-full flex-col overflow-x-hidden overflow-y-auto">
        {/* Thanh đỉnh 3 cột cân đối: NavIconButton chuẩn hệ thống | viên trạng thái kính lỏng | đèn pin */}
        <header className="relative z-20 grid shrink-0 grid-cols-[44px_minmax(0,1fr)_44px] items-center gap-2 px-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6 sm:pt-5">
          <NavIconButton
            huong="lui"
            nhan="Đóng trình quét QR"
            phimTat="Esc"
            size="md"
            tooltipSide="bottom"
            onClick={onClose}
          />

          <div
            role="status"
            aria-live="polite"
            className={cn(
              'inline-flex max-w-full items-center gap-2 justify-self-center rounded-full px-3.5 py-1.5 text-[length:var(--text-caption)] font-normal',
              cameraLoi && !dangDocAnh
                ? 'mac-qr-error-pill'
                : 'mac-qr-glass-dock text-[var(--qr-text)]',
            )}
          >
            {dangDocAnh || trangThaiCamera === 'dang-mo' ? (
              <Loader2
                className="h-3.5 w-3.5 shrink-0 animate-spin text-[var(--qr-beam)] motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : cameraLoi ? (
              <AlertTriangle
                className="h-3.5 w-3.5 shrink-0 text-[var(--qr-error-text)]"
                aria-hidden="true"
              />
            ) : (
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[var(--qr-beam)] shadow-[var(--qr-beam-dot-shadow)]"
              />
            )}
            <span className="truncate">{nhanTrangThaiDinh}</span>
          </div>

          {trangThaiCamera === 'hoat-dong' && hoTroDenPin ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => void xuLyBatTatDenPin()}
                  aria-label={batDenPin ? 'Tắt đèn pin' : 'Bật đèn pin'}
                  aria-pressed={batDenPin}
                  className={cn(
                    'mac-btn-glass-press inline-flex h-11 w-11 cursor-pointer items-center justify-center justify-self-end rounded-full transition-[background-color,color,transform] duration-[var(--duration-fast)] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--qr-beam)]',
                    batDenPin
                      ? 'bg-[var(--primary-solid)] text-[var(--text-on-primary)]'
                      : 'mac-qr-glass-dock text-[var(--qr-text)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--qr-glass-hover)]',
                  )}
                >
                  <Flashlight filled={batDenPin} className="h-5 w-5" aria-hidden="true" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" sideOffset={8} size="sm">
                {batDenPin ? 'Tắt đèn pin' : 'Bật đèn pin'}
              </TooltipContent>
            </Tooltip>
          ) : (
            <div aria-hidden="true" />
          )}
        </header>

        {/* Khu vực trung tâm: tiêu đề + khung ngắm quang học không viền + tia laser luôn chuyển động */}
        <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center px-5 py-4">
          <DialogTitle
            id="tieu-de-quet-qr-cccd"
            className="relative z-20 text-center text-[length:var(--text-kpi)] font-medium leading-tight tracking-[-0.02em] text-[var(--qr-text)] text-balance drop-shadow-[var(--qr-title-shadow)] sm:text-[length:var(--text-page-title)]"
          >
            Quét mã QR CCCD
          </DialogTitle>
          <DialogDescription className="relative z-20 mt-1.5 mb-6 max-w-[460px] text-center text-[length:var(--text-label)] leading-relaxed text-[var(--qr-text)] opacity-75 text-balance sm:mb-7">
            Đặt mã QR góc phải mặt trước thẻ CCCD vào khung ngắm
          </DialogDescription>

          {/* Khung ngắm quang học 4 góc bo trắng + tâm ngắm mảnh + tia laser quét liên tục */}
          <div className="relative z-10 h-[min(64vw,248px)] w-[min(64vw,248px)] sm:h-[264px] sm:w-[264px]">
            {trangThaiCamera === 'hoat-dong' ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[var(--radius-popover)] shadow-[var(--qr-aperture-scrim)]"
              />
            ) : (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[2px] rounded-[var(--radius-12)] bg-[var(--qr-aperture-bg)]"
              />
            )}

            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute left-0 top-0 h-9 w-9 rounded-tl-[var(--radius-12)] border-l-[3px] border-t-[3px] transition-colors duration-[var(--duration-fast)]',
                dangKeoTha ? 'border-[var(--qr-beam)]' : 'border-[var(--qr-text)]',
              )}
            />
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute right-0 top-0 h-9 w-9 rounded-tr-[var(--radius-12)] border-r-[3px] border-t-[3px] transition-colors duration-[var(--duration-fast)]',
                dangKeoTha ? 'border-[var(--qr-beam)]' : 'border-[var(--qr-text)]',
              )}
            />
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute bottom-0 left-0 h-9 w-9 rounded-bl-[var(--radius-12)] border-b-[3px] border-l-[3px] transition-colors duration-[var(--duration-fast)]',
                dangKeoTha ? 'border-[var(--qr-beam)]' : 'border-[var(--qr-text)]',
              )}
            />
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute bottom-0 right-0 h-9 w-9 rounded-br-[var(--radius-12)] border-b-[3px] border-r-[3px] transition-colors duration-[var(--duration-fast)]',
                dangKeoTha ? 'border-[var(--qr-beam)]' : 'border-[var(--qr-text)]',
              )}
            />

            {dangKeoTha ? (
              <div className="mac-qr-drop-overlay absolute inset-3 flex flex-col items-center justify-center gap-2 rounded-[var(--radius-item)] px-4 text-center">
                <ImagePhoto className="h-6 w-6 text-[var(--qr-beam)]" aria-hidden="true" />
                <p className="text-[length:var(--text-label)] font-medium text-[var(--qr-text)]">
                  Thả ảnh mã QR vào đây
                </p>
              </div>
            ) : (
              <>
                {/* Dấu thập tâm ngắm mảnh kiểu ống kính quang học */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                >
                  <span className="relative block h-3.5 w-3.5 opacity-20">
                    <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-[var(--qr-text)]" />
                    <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-[var(--qr-text)]" />
                  </span>
                </div>

                {/* Tia laser xanh lục thương hiệu QLTSBV quét mượt liên tục lên-xuống (tự dừng khi reduced-motion / mức 0) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 overflow-hidden rounded-[var(--radius-6)]"
                >
                  <div className="mac-qr-scan-line absolute inset-x-0 top-0 h-full">
                    <div className="relative h-7 w-full">
                      <div className="mac-qr-scan-glow absolute inset-0" />
                      <div className="mac-qr-scan-bar absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 rounded-full" />
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Hướng dẫn thao tác tiếp theo ngắn gọn ngay dưới khung ngắm */}
          <div className="relative z-20 mt-5 flex min-h-[24px] w-full max-w-[420px] items-center justify-center">
            {cameraLoi ? (
              <p className="text-center text-[length:var(--text-label)] leading-snug text-[var(--qr-text)] opacity-75 text-balance">
                {thongBaoLoi ?? 'Thử bật lại camera hoặc chọn ảnh QR bên dưới'}
              </p>
            ) : null}
          </div>
        </div>

        {/* Cụm điều khiển nổi dạng Kính lỏng không viền (chuẩn Button QLTSBV) */}
        <footer className="relative z-20 flex shrink-0 flex-col items-center gap-3 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2">
          <div className="mac-qr-glass-dock inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-[var(--radius-window)] p-1.5">
            <Button
              type="button"
              variant="ghost"
              dangTai={dangDocAnh}
              onClick={() => fileInputRef.current?.click()}
              aria-label="Chọn ảnh chứa mã QR CCCD từ thiết bị"
              className="min-h-[44px] bg-[var(--qr-surface-pill)] px-5 text-[length:var(--text-label)] font-medium text-[var(--qr-text)] md:min-h-[44px] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--qr-surface-pill-hover)] focus-visible:outline-[var(--qr-beam)]"
            >
              <ImagePhoto className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              <span>Chọn ảnh QR</span>
            </Button>

            {cameraLoi ? (
              <Button
                type="button"
                variant="ghost"
                disabled={dangThuLaiCamera}
                onClick={xuLyThuMoLaiCamera}
                className="min-h-[44px] px-4 text-[length:var(--text-label)] font-medium text-[var(--qr-text)] opacity-90 md:min-h-[44px] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--qr-surface-pill)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 focus-visible:outline-[var(--qr-beam)]"
              >
                <RefreshSpinIcon dangTai={dangThuLaiCamera} className="h-4 w-4 shrink-0" />
                <span>Thử lại camera</span>
              </Button>
            ) : trangThaiCamera === 'hoat-dong' && coNhieuCamera ? (
              <Button
                type="button"
                variant="ghost"
                onClick={xuLyDoiCamera}
                aria-label="Chuyển đổi giữa camera trước và camera sau"
                className="min-h-[44px] px-4 text-[length:var(--text-label)] font-medium text-[var(--qr-text)] opacity-90 md:min-h-[44px] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--qr-surface-pill)] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100 focus-visible:outline-[var(--qr-beam)]"
              >
                <RefreshSpinIcon className="h-4 w-4 shrink-0" />
                <span>Đổi camera</span>
              </Button>
            ) : null}
          </div>

          <p className="inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-center text-[length:var(--text-caption)] text-[var(--qr-text)] opacity-75">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Xử lý trên máy</span>
            </span>
            <span
              aria-hidden="true"
              className="hidden h-3.5 w-px shrink-0 bg-[var(--qr-divider)] sm:inline-block"
            />
            <span className="hidden items-center gap-1.5 sm:inline-flex">
              <span className="sr-only"> — </span>
              <span>Kéo thả hoặc dán</span>
              <span className="inline-flex items-center gap-1">
                <Kbd className="bg-[var(--qr-surface-pill)] px-1.5 py-0.5 text-[var(--qr-text)]">
                  Ctrl
                </Kbd>
                <span aria-hidden="true">+</span>
                <Kbd className="bg-[var(--qr-surface-pill)] px-1.5 py-0.5 text-[var(--qr-text)]">
                  V
                </Kbd>
              </span>
            </span>
          </p>
        </footer>
      </div>
    </div>
  );
}

export function QuetQrCccdModal({ open, onClose, onQuetThanhCong }: QuetQrCccdModalProps) {
  const sessionKey = useDialogSessionKey(open, 'quet-qr-cccd');

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent
        khongTruotPhai
        cheDoMobile="full"
        anNutDong
        style={DARK_QR_SURFACE_STYLE}
        className="h-[100dvh] max-h-none w-screen max-w-none overflow-hidden rounded-none p-0 text-[var(--qr-text)] shadow-none sm:w-screen md:max-h-none"
      >
        <QuetQrCccdNoiDung
          key={sessionKey}
          open={open}
          onClose={onClose}
          onQuetThanhCong={onQuetThanhCong}
        />
      </DialogContent>
    </Dialog>
  );
}
