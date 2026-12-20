import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { LoggerModule } from 'nestjs-pino';
import { AuditLogModule } from './common/audit/audit-log.service';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { PermissionsGuard } from './common/guards/permissions.guard';
import { RequestIdInterceptor } from './common/interceptors/request-id.interceptor';
import { CsrfMiddleware } from './common/middleware/csrf.middleware';
import { RequestContextMiddleware } from './common/middleware/request-context.middleware';
import { PrismaModule } from './common/prisma/prisma.module';
import { CauHinhModule } from './modules/cau-hinh/cau-hinh.module';
import { DichVuCnttModule } from './modules/dich-vu-cntt/dich-vu-cntt.module';
import { GiamSatModule } from './modules/giam-sat/giam-sat.module';
import { HealthModule } from './modules/health/health.module';
import { KhoaPhongModule } from './modules/khoa-phong/khoa-phong.module';
import { MayTinhModule } from './modules/may-tinh/may-tinh.module';
import { NguoiDungModule } from './modules/nguoi-dung/nguoi-dung.module';
import { NhatKyModule } from './modules/nhat-ky/nhat-ky.module';
import { TaiSanModule } from './modules/tai-san/tai-san.module';
import { ThietBiCnttModule } from './modules/thiet-bi-cntt/thiet-bi-cntt.module';
import { TongQuanModule } from './modules/tong-quan/tong-quan.module';
import { VaiTroModule } from './modules/vai-tro/vai-tro.module';
import { XacThucModule } from './modules/xac-thuc/xac-thuc.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
    }),
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
        redact: {
          paths: [
            'req.headers.cookie',
            'req.headers.authorization',
            'res.headers["set-cookie"]',
            '*.matKhau',
            '*.matKhauMoi',
            '*.matKhauHienTai',
            '*.token',
            '*.accessToken',
            '*.refreshToken',
            '*.licenseKey',
            '*.password',
            '*.zabbixPassword',
            '*.apiToken',
            '*.zabbixApiToken',
            '*.zabbixToken',
            '*.biMat',
            '*.secret',
            '*.appPassword',
            '*.matKhauUngDung',
            '*.smtpPassword',
            '*.smtpAppPassword',
          ],
          censor: '[AN_BI_MAT]',
        },
      },
    }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 120 }]),
    PrismaModule,
    AuditLogModule,
    HealthModule,
    XacThucModule,
    NguoiDungModule,
    VaiTroModule,
    KhoaPhongModule,
    TaiSanModule,
    MayTinhModule,
    ThietBiCnttModule,
    DichVuCnttModule,
    TongQuanModule,
    GiamSatModule,
    NhatKyModule,
    CauHinhModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
    { provide: APP_INTERCEPTOR, useClass: RequestIdInterceptor },
    { provide: APP_FILTER, useClass: GlobalExceptionFilter },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestContextMiddleware, CsrfMiddleware).forRoutes('*');
  }
}
