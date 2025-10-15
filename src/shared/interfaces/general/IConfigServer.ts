export interface IConfigServer {
  port: number;
  cors: {
    origin: string;
  };
  mercadoPagoPublicKey: string;
  mercadoPagoAccessToken: string;
  frontendBaseUrl: string;
  environment: string;
  apiVersions: string[];
}