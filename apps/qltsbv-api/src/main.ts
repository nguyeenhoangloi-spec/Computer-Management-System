import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const logger = app.get(Logger);
  app.useLogger(logger);

  const config = app.get(ConfigService);
  const port = Number(config.get('API_PORT') ?? 4000);
  const corsRaw = config.get<string>('CORS_ORIGINS') ?? 'http://localhost:3000';
  const allowList = corsRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          frameAncestors: ["'none'"],
        },
      },
    }),
  );
  app.use(cookieParser());
  app.enableCors({
    origin: allowList,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-CSRF-Token', 'X-Request-Id'],
    exposedHeaders: ['X-Request-Id', 'Content-Disposition'],
  });

  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      exceptionFactory: (errors) => {
        const danhSachLoi = errors.flatMap((e) =>
          e.constraints ? Object.values(e.constraints) : [`Trường "${e.property}" không hợp lệ`],
        );
        return new BadRequestException({
          maLoi: 'DU_LIEU_KHONG_HOP_LE',
          thongDiep: 'Dữ liệu đầu vào không hợp lệ.',
          chiTiet: { loiChiTiet: danhSachLoi },
        });
      },
    }),
  );

  if (config.get<string>('ENABLE_SWAGGER') === 'true') {
    const docConfig = new DocumentBuilder()
      .setTitle('QLHT-IT API — Quản lý Hạ tầng CNTT')
      .setDescription('API Enterprise quản trị hạ tầng, máy tính, thiết bị và dịch vụ CNTT bệnh viện')
      .setVersion('1.0.0')
      .build();
    const document = SwaggerModule.createDocument(app, docConfig);
    SwaggerModule.setup('api/docs', app, document);
  }

  await app.listen(port);
  logger.log(`qltsbv-api dang chay tren cong ${port}`);
}

void bootstrap();
