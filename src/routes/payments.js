const express = require('express');
const router = express.Router();
const mercadoPagoService = require('../services/mercadoPagoService');

// Crear pago con tarjeta almacenada (para cobros automáticos) ***
router.post('/payments/charge-with-stored-card', async (req, res) => {
  try {
    const { customerId, cardId, amount, description } = req.body;
    
    if (!customerId || !cardId || !amount) {
      return res.status(400).json({
        error: 'customerId, cardId y amount son requeridos'
      });
    }

    const payment = await mercadoPagoService.createPaymentWithStoredCard(
      cardId, 
      customerId, 
      parseFloat(amount), 
      description || 'Cargo por batería no devuelta'
    );

    res.json({
      success: true,
      payment: {
        id: payment.body.id,
        status: payment.body.status,
        status_detail: payment.body.status_detail,
        amount: payment.body.transaction_amount,
        description: payment.body.description
      }
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      error: 'Error procesando pago',
      details: error.message
    });
  }
});

// Crear pago con token (para primer pago/frontend)
router.post('/payments/charge-with-token', async (req, res) => {
  try {
    const { token, amount, description, email } = req.body;
    
    if (!token || !amount || !email) {
      return res.status(400).json({
        error: 'token, amount y email son requeridos'
      });
    }

    const payment = await mercadoPagoService.createPaymentWithToken(
      token,
      parseFloat(amount),
      description || 'Alquiler de batería',
      email
    );

    res.json({
      success: true,
      payment: {
        id: payment.body.id,
        status: payment.body.status,
        status_detail: payment.body.status_detail,
        amount: payment.body.transaction_amount,
        description: payment.body.description
      }
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      error: 'Error procesando pago',
      details: error.message
    });
  }
});

// Simular escenario de no devolución de batería
router.post('/payments/charge-for-missing-battery', async (req, res) => {
  try {
    const { customerId, batteryValue, daysOverdue } = req.body;
    
    if (!customerId || !batteryValue) {
      return res.status(400).json({
        error: 'customerId y batteryValue son requeridos'
      });
    }

    // Obtener tarjetas del cliente
    const cards = await mercadoPagoService.getCustomerCards(customerId);
    
    if (cards.length === 0) {
      return res.status(400).json({
        error: 'El cliente no tiene tarjetas almacenadas'
      });
    }

    // Usar la primera tarjeta disponible
    const card = cards[0];
    const description = daysOverdue 
      ? `Cargo por batería no devuelta (${daysOverdue} días de retraso)`
      : 'Cargo por batería no devuelta';

    const payment = await mercadoPagoService.createPaymentWithStoredCard(
      card.id,
      customerId,
      parseFloat(batteryValue),
      description
    );

    res.json({
      success: true,
      message: 'Cargo aplicado por batería no devuelta',
      payment: {
        id: payment.body.id,
        status: payment.body.status,
        status_detail: payment.body.status_detail,
        amount: payment.body.transaction_amount,
        description: payment.body.description
      }
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      error: 'Error aplicando cargo por batería no devuelta',
      details: error.message
    });
  }
});

module.exports = router;