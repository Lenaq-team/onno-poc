import { Application, Request, Response, NextFunction } from 'express';
import { IConfigServer } from '@/shared/interfaces/general/IConfigServer';
import { IGatewayProcessorAdapter } from '@/shared/interfaces/services/IGatewayProcessorAdapter';

import { SqlLiteCardRepository } from '@/repositories/sql-card.repository';
import { SqlLiteUserRepository } from '@/repositories/sql-user.repository';
import { SqlLiteRentRepository } from '@/repositories/sql-rental.repository';
import { SqlLitePaymentRepository } from '@/repositories/sql-payment.repository';
import { SqlLiteBatteryRepository } from '@/repositories/sql-battery.repository';

import { UserService } from '@/services/user.service';
import { RentalService } from '@/services/rental.service';
import { MercadoPagoAdapterService } from '@/services/mercadopago-adapter.service';
import { PaymentService } from '@/services/payment.service';
import { BatteryService } from '@/services/battery.service';

import { getUserController } from '@/components/user/controllers/get-user.controller';
import { registerUserController } from '@/components/user/controllers/register-user.controller';
import { updateUserCustomerIdController } from '@/components/customer/controllers/update-user-customer-id.controller';
import { addUserCustomerCardController } from '@/components/customer/controllers/add-user-customer-card.controller';
import { startRentalController } from '@/components/rental/controllers/start-rental.controller';
import { completeRentalController } from '@/components/rental/controllers/complete-rental.controller';
import { missingBatteryRentalController } from '@/components/rental/controllers/missing-battery-rental.controller';
import { getRentalController } from '@/components/rental/controllers/get-rental.controller';
import { chargeForMissingBatteryController } from '@/components/payment/controllers/charge-for-missing-battery.controller';
import { chargeWithStoredCardController } from '@/components/payment/controllers/charge-with-stored-card.controller';
import { chargeWithTokenController } from '@/components/payment/controllers/charge-with-token.controller';
import { getBatteriesController } from '@/components/battery/controllers/get-batteries.controller';
import { getUserRentsController } from '@/components/user/controllers/get-user-rents.controller';

import { paymentRouter } from '@/components/payment/router';
import { userRouter } from '@/components/user/router';
import { customerRouter } from '@/components/customer/router';
import { rentalRouter } from '@/components/rental/router';
import { batteryRouter } from '@/components/battery/router';

import logger from '@/shared/utils/logger';

export const serverInit = ({ 
  app,
  config
}: {
  app: Application,
  config: IConfigServer
}): void => {
  const [ version1 ] = config.apiVersions;

  // Initialize Repositories
  const userRepository = new SqlLiteUserRepository();
  const cardRepository = new SqlLiteCardRepository();
  const rentRepository = new SqlLiteRentRepository();
  const paymentRepository = new SqlLitePaymentRepository();
  const batteryRepository = new SqlLiteBatteryRepository();

  // Initialize Services
  const gatewayProcessorAdapter: Partial<IGatewayProcessorAdapter> = new MercadoPagoAdapterService(config.mercadoPagoAccessToken, 5000);
  const userService = new UserService(userRepository, cardRepository, rentRepository, gatewayProcessorAdapter, logger);
  const rentalService = new RentalService(rentRepository, batteryRepository, userRepository, paymentRepository, cardRepository, gatewayProcessorAdapter, logger);
  const paymentService = new PaymentService(paymentRepository, cardRepository, gatewayProcessorAdapter, logger);
  const batteryService = new BatteryService(batteryRepository, logger);

  // Initialize Controllers
  const getUserControllerInstance = getUserController({ userService });
  const registerUserControllerInstance = registerUserController({ userService });
  const updateUserCustomerIdControllerInstance = updateUserCustomerIdController({ userService });
  const addUserCustomerCardControllerInstance = addUserCustomerCardController({ userService });
  const startRentalControllerInstance = startRentalController({ rentalService });
  const completeRentalControllerInstance = completeRentalController({ rentalService });
  const missingBatteryRentalControllerInstance = missingBatteryRentalController({ rentalService });
  const getRentalControllerInstance = getRentalController({ rentalService });
  const chargeForMissingBatteryControllerInstance = chargeForMissingBatteryController({ paymentService });
  const chargeWithStoredCardControllerInstance = chargeWithStoredCardController({ paymentService });
  const chargeWithTokenControllerInstance = chargeWithTokenController({ paymentService });
  const getBatteriesControllerInstance = getBatteriesController({ batteryService });
  const getUserRentsControllerInstance = getUserRentsController({ userService });

  // Initialize Routes
  const userRoutes = userRouter({
    getUserController: getUserControllerInstance,
    registerUserController: registerUserControllerInstance,
    getUserRentsController: getUserRentsControllerInstance,
  });

  const customerRoutes = customerRouter({
    updateUserCustomerIdController: updateUserCustomerIdControllerInstance,
    addUserCustomerCardController: addUserCustomerCardControllerInstance
  });

  const rentalRoutes = rentalRouter({
    startRentalController: startRentalControllerInstance,
    completeRentalController: completeRentalControllerInstance,
    missingBatteryRentalController: missingBatteryRentalControllerInstance,
    getRentalController: getRentalControllerInstance
  });

  const paymentRoutes = paymentRouter({
    chargeForMissingBatteryController: chargeForMissingBatteryControllerInstance,
    chargeWithStoredCardController: chargeWithStoredCardControllerInstance,
    chargeWithTokenController: chargeWithTokenControllerInstance
  });

  const batteryRoutes = batteryRouter({
    getBatteriesController: getBatteriesControllerInstance
  });

  // Initialize API Routes
  app.use(`/api/${version1}/users`, userRoutes);
  app.use(`/api/${version1}/customers`, customerRoutes);
  app.use(`/api/${version1}/rentals`, rentalRoutes);
  app.use(`/api/${version1}/payments`, paymentRoutes);
  app.use(`/api/${version1}/batteries`, batteryRoutes);

  // Initialize Health Check
  app.get('/health', (req, res) => {
    res.status(200).json({
      status: 'OK',
      message: 'Server is running',
      timestamp: new Date().toISOString()
    });
  });

  // Error Handling
  app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    console.error('Error:', err);
    res.status(500).json({
      error: 'Internal Server Error 🚨',
      details: err.message
    });
  });

  // Not Found Handling (only for API routes, static files are handled by express.static)
  app.use('/api', (req: Request, res: Response) => {
    res.status(404).json({
      error: 'Not Found 🚨',
      details: 'The requested API resource was not found'
    });
  });

  // Start Server
  app.listen(config.port, () => {
    console.log(`🚀 Server is running on port ${config.port}`);
    console.log(`📍 Health check: http://localhost:${config.port}/health`);
    console.log(`📍 API Base: http://localhost:${config.port}/api`);
  });
};