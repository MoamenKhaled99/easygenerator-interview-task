import { Module, ValidationPipe } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_PIPE } from '@nestjs/core';
import { MongooseModule } from '@nestjs/mongoose';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppConfigModule } from './shared/infrastructure/config/config.module';
import { AppConfigService } from './shared/infrastructure/config/app-config.service';
import { LoggingModule } from './shared/infrastructure/logging/logging.module';
import { DomainExceptionFilter } from './shared/infrastructure/filters/domain-exception.filter';
import { IdentityModule } from './modules/identity/identity.module';
import { AuthModule } from './modules/auth/auth.module';
import { HealthController } from './health.controller';

@Module({
  imports: [
    AppConfigModule,
    LoggingModule,
    MongooseModule.forRootAsync({
      imports: [AppConfigModule],
      inject: [AppConfigService],
      useFactory: (config: AppConfigService) => ({ uri: config.mongoUri }),
    }),
    // Baseline rate limiting; auth routes inherit this global throttle.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 60 }]),
    IdentityModule,
    AuthModule,
  ],
  controllers: [HealthController],
  providers: [
    { provide: APP_FILTER, useClass: DomainExceptionFilter },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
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
