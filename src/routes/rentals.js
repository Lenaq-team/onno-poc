const express = require('express');
const router = express.Router();
const mercadoPagoService = require('../services/mercadoPagoService');

// Simulamos una "base de datos" en memoria
const users = require('../shared/data').users;
const rentals = require('../shared/data').rentals;
const batteries = require('../shared/data').batteries;

// Iniciar proceso de alquiler (cuando escanea QR) ***
router.post('/rentals/start', async (req, res) => {
  try {
    const { userId, batteryId } = req.body;
    
    if (!userId || !batteryId) {
      return res.status(400).json({
        error: 'userId y batteryId son requeridos'
      });
    }

    // Verificar si el usuario existe y tiene tarjeta
    const user = users[userId];
    if (!user) {
      return res.status(404).json({
        error: 'Usuario no encontrado. Debe registrarse primero.'
      });
    }

    if (!user.customerId || !user.hasCard) {
      return res.status(400).json({
        error: 'El usuario debe tener una tarjeta registrada antes de alquilar'
      });
    }

    // Verificar batería disponible
    const battery = batteries[batteryId];
    if (!battery || battery.status !== 'available') {
      return res.status(400).json({
        error: 'Batería no disponible'
      });
    }

    // Crear registro de alquiler
    const rentalId = `rental-${Date.now()}`;
    rentals[rentalId] = {
      id: rentalId,
      userId,
      batteryId,
      startTime: new Date(),
      endTime: null,
      status: 'active',
      totalAmount: 0
    };

    // Marcar batería como alquilada
    battery.status = 'rented';

    res.json({
      success: true,
      message: 'Alquiler iniciado correctamente',
      rental: rentals[rentalId],
      battery
    });
  } catch (error) {
    console.error('Error iniciando alquiler:', error);
    res.status(500).json({
      error: 'Error iniciando alquiler',
      details: error.message
    });
  }
});

// Finalizar alquiler y cobrar - CORREGIDO ***
router.post('/rentals/end', async (req, res) => {
  try {
    const { rentalId, batteryId } = req.body;
    
    const rental = rentals[rentalId];
    if (!rental) {
      return res.status(404).json({
        error: 'Alquiler no encontrado'
      });
    }

    if (rental.status !== 'active') {
      return res.status(400).json({
        error: 'El alquiler ya fue finalizado'
      });
    }

    // Calcular tiempo y monto
    const endTime = new Date();
    const startTime = new Date(rental.startTime);
    const hours = Math.ceil((endTime - startTime) / (1000 * 60 * 60));
    const ratePerHour = 100;
    const rentalAmount = hours * ratePerHour;

    rental.hoursUsed = hours;

    // Obtener usuario y tarjetas
    const user = users[rental.userId];
    const cards = await mercadoPagoService.getCustomerCards(user.customerId);
    
    if (cards.length === 0) {
      return res.status(400).json({
        error: 'El usuario no tiene tarjetas disponibles'
      });
    }

    // ✅ CORREGIDO: Usar la primera tarjeta con su payment_method real
    const card = cards[0];
    const paymentMethod = card.payment_method?.id || 'visa';
    
    console.log('💳 Usando tarjeta para pago:');
    console.log('   - Card ID:', card.id);
    console.log('   - Payment Method:', paymentMethod);
    console.log('   - Últimos 4 dígitos:', card.last_four_digits);

    // Realizar cobro del alquiler - CORREGIDO
    const payment = await mercadoPagoService.createPaymentWithStoredCard(
      card.id,           // cardId real de MercadoPago
      user.customerId,   // customerId
      rentalAmount,      // monto
      `Alquiler de batería por ${hours} horas`,
    );

    // Actualizar alquiler
    rental.endTime = endTime;
    rental.status = 'completed';
    rental.totalAmount = rentalAmount;
    rental.paymentId = payment.id;

    // Liberar batería
    batteries[batteryId].status = 'available';

    res.json({
      success: true,
      message: `Alquiler finalizado. Se cobraron $${rentalAmount} por ${hours} horas.`,
      rental,
      payment: {
        id: payment.id,
        status: payment.status,
        status_detail: payment.status_detail,
        amount: payment.transaction_amount
      }
    });
  } catch (error) {
    console.error('Error finalizando alquiler:', error);
    res.status(500).json({
      error: 'Error finalizando alquiler',
      details: error.message
    });
  }
});

// Cobrar por batería no devuelta - CORREGIDO ***
router.post('/rentals/charge-missing-battery', async (req, res) => {
  try {
    const { rentalId, daysOverdue = 3 } = req.body;
    
    const rental = rentals[rentalId];
    if (!rental) {
      return res.status(404).json({
        error: 'Alquiler no encontrado'
      });
    }

    if (rental.status !== 'active') {
      return res.status(400).json({
        error: 'El alquiler no está activo'
      });
    }

    const user = users[rental.userId];
    const battery = batteries[rental.batteryId];
    
    // Calcular montos
    const batteryValue = battery.value;
    const fineAmount = daysOverdue * 5000;
    const totalAmount = batteryValue + fineAmount;

    // Obtener tarjetas del usuario
    const cards = await mercadoPagoService.getCustomerCards(user.customerId);
    
    if (cards.length === 0) {
      return res.status(400).json({
        error: 'No se puede cobrar: usuario sin tarjetas registradas'
      });
    }

    // ✅ CORREGIDO: Usar la primera tarjeta con su payment_method real
    const card = cards[0];
    const paymentMethod = card.payment_method?.id || 'visa';
    
    console.log('💳 Cobrando por no devolución con tarjeta:');
    console.log('   - Card ID:', card.id);
    console.log('   - Payment Method:', paymentMethod);

    // Realizar cobro - CORREGIDO
    const payment = await mercadoPagoService.createPaymentWithStoredCard(
      card.id,
      user.customerId,
      totalAmount,
      `Cargo por batería no devuelta (${daysOverdue} días de retraso)`,
    );

    // Marcar alquiler como cobrado por no devolución
    rental.status = 'charged_for_missing';
    rental.totalAmount = totalAmount;
    rental.paymentId = payment.id;

    res.json({
      success: true,
      message: `Cargo aplicado por batería no devuelta: $${totalAmount} (Batería: $${batteryValue} + Multa: $${fineAmount})`,
      rental,
      payment: {
        id: payment.id,
        status: payment.status,
        status_detail: payment.status_detail,
        amount: payment.transaction_amount
      }
    });
  } catch (error) {
    console.error('Error cobrando por batería no devuelta:', error);
    res.status(500).json({
      error: 'Error aplicando cargo',
      details: error.message
    });
  }
});

// Obtener estado de alquileres ***
router.get('/rentals/:rentalId', (req, res) => {
  const { rentalId } = req.params;
  const rental = rentals[rentalId];
  
  if (!rental) {
    return res.status(404).json({ error: 'Alquiler no encontrado' });
  }

  res.json({ success: true, rental });
});

// Obtener alquileres de un usuario
router.get('/rentals/user/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const userRentals = Object.values(rentals).filter(rental => rental.userId === userId);
    
    res.json({
      success: true,
      rentals: userRentals
    });
  } catch (error) {
    console.error('Error obteniendo alquileres:', error);
    res.status(500).json({
      error: 'Error obteniendo alquileres',
      details: error.message
    });
  }
});

// Obtener estado de todas las baterías ***
router.get('/batteries', (req, res) => {
  try {
    const batteryList = Object.values(batteries).map(battery => ({
      id: battery.id,
      name: battery.name,
      value: battery.value,
      status: battery.status
    }));

    res.json({
      success: true,
      batteries: batteryList
    });
  } catch (error) {
    console.error('Error obteniendo baterías:', error);
    res.status(500).json({
      error: 'Error obteniendo baterías',
      details: error.message
    });
  }
});

module.exports = router;
