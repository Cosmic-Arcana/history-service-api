import { Module, ValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { BullModule } from '@nestjs/bullmq';
import { configuration, type AppConfig } from './config/configuration.js';
import { validationSchema } from './config/validation.schema.js';
import { DatabaseModule } from './database/database.module.js';
import { HealthModule } from './health/health.module.js';
import { SpreadHistoryModule } from './spread-history/spread-history.module.js';
import { AUTH_GUARDS, AuthModule } from '@cosmic-arcana/sdk';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      load: [configuration],
      validationSchema,
      validationOptions: { libraryOptions: { abortEarly: false, allowUnknown: true } },
    }),
    // Must stay after ConfigModule.forRoot: it loads .env, which is read while this array is evaluated.
    AuthModule.forRoot({
      issuer: process.env.ISSUER_URL!,
      audiences: process.env.AUTH_AUDIENCES!.split(','),
    }),
    DatabaseModule,
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: config.getOrThrow<AppConfig['redis']>('redis'),
      }),
    }),
    SpreadHistoryModule,
    HealthModule,
  ],
  providers: [
    ...AUTH_GUARDS,
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    },
  ],
})
export class AppModule {}
