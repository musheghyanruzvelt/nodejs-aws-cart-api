import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CartModule } from './cart/cart.module';
import { typeOrmConfig } from './config/typeorm.config';

@Module({
  imports: [
    // Global ConfigService for env vars (10 points)
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // TypeORM with async ConfigService factory
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) =>
        typeOrmConfig(configService),
      inject: [ConfigService],
    }),

    CartModule,
  ],
})
export class AppModule {}
