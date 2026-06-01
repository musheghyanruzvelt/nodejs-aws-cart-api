import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { CartEntity } from '../cart/entities/cart.entity';
import { CartItemEntity } from '../cart/entities/cart-item.entity';
import * as AWS from 'aws-sdk';

async function getDbCredentials(configService: ConfigService): Promise<{
  username: string;
  password: string;
}> {
  const secretName = configService.get<string>('DB_SECRET_NAME');

  if (secretName) {
    const client = new AWS.SecretsManager({
      region: configService.get<string>('AWS_REGION', 'us-east-1'),
    });

    const data = await client
      .getSecretValue({ SecretId: secretName })
      .promise();

    const secret = JSON.parse(data.SecretString || '{}');
    return {
      username: secret.username,
      password: secret.password,
    };
  }

  return {
    username: configService.get<string>('DB_USERNAME', 'cartadmin'),
    password: configService.get<string>('DB_PASSWORD', ''),
  };
}

export async function typeOrmConfig(
  configService: ConfigService,
): Promise<TypeOrmModuleOptions> {
  const { username, password } = await getDbCredentials(configService);

  return {
    type: 'postgres',

    host: configService.get<string>('DB_HOST', 'localhost'),
    port: configService.get<number>('DB_PORT', 5432),
    username,
    password,
    database: configService.get<string>('DB_NAME', 'cartdb'),

    entities: [CartEntity, CartItemEntity],

    synchronize: true,

    ssl: {
      rejectUnauthorized: false,
    },

    logging: configService.get('NODE_ENV') !== 'production',
  };
}
