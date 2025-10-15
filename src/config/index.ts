import { IConfigServer } from '@/shared/interfaces/general/IConfigServer';
import dotenv from 'dotenv';

dotenv.config();

export const config: IConfigServer = {
  port: parseInt(process.env.PORT || '3000'),
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
  },
  mercadoPagoPublicKey: process.env.MERCADOPAGO_PUBLIC_KEY || 'TEST_PUBLIC_KEY',
  mercadoPagoAccessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || 'TEST_ACCESS_TOKEN',
  frontendBaseUrl: process.env.FRONTEND_BASE_URL || 'http://localhost:3000',
  environment: process.env.NODE_ENV || 'development',
  apiVersions: ['v1'],
};