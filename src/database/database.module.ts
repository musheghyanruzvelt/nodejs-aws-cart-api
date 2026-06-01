import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CartEntity } from '../cart/entities/cart.entity';
import { CartItemEntity } from '../cart/entities/cart-item.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '5432', 10),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      entities: [CartEntity, CartItemEntity],
      synchronize: true, // Auto-creates tables; DEV ONLY
      ssl: {
        rejectUnauthorized: false, // RDS requires SSL
      },
      // Connection pool settings important for Lambda
      extra: {
        max: 1, // Limit connections in Lambda
        connectionTimeoutMillis: 5000,
      },
    }),
    TypeOrmModule.forFeature([CartEntity, CartItemEntity]),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
