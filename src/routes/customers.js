const express = require('express');
const router = express.Router();
const mercadoPagoService = require('../services/mercadoPagoService');

// "Base de datos" en memoria
const users = require('../shared/data').users;

// Update user with customerId ***
router.post('/customers', async (req, res) => {
  try {
    const { userId, email, name } = req.body;
    
    if (!email || !name || !userId) {
      return res.status(400).json({
        error: 'userId, email y nombre son requeridos'
      });
    }

    const user = users[userId];
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    const customer = await mercadoPagoService.createCustomer(email, name);
    
    // Actualizar usuario con customerId
    user.customerId = customer.id;

    res.json({
      success: true,
      customer: {
        id: customer.id,
        email: customer.email,
        name: customer.first_name
      },
      user
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      error: 'Error creando cliente',
      details: error.message
    });
  }
});

// En src/routes/customers.js ***
router.post('/customers/:customerId/cards', async (req, res) => {
  try {
    const { customerId } = req.params;
    const { token, userId, cardholderName, cardholderEmail, identificationNumber, identificationType } = req.body;

    console.log('🎯 Recibiendo solicitud para agregar tarjeta:');
    console.log('   - Customer ID:', customerId);
    console.log('   - User ID:', userId);
    console.log('   - Token length:', token?.length);
    console.log('   - Cardholder:', cardholderName);

    if (!token || !userId) {
      return res.status(400).json({
        error: 'Token y userId son requeridos'
      });
    }

    // Verificar usuario
    const user = users[userId];
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    // Agregar tarjeta usando el servicio
    console.log('🔐 Llamando al servicio de MercadoPago...');
    const card = await mercadoPagoService.addCardToCustomer(customerId, token);

    console.log('✅ Tarjeta agregada exitosamente:');
    console.log('   - ID de tarjeta REAL:', card.id);
    console.log('   - Tipo de ID:', typeof card.id);
    console.log('   - Longitud del ID:', card.id.length);
    console.log('   - Últimos 4 dígitos:', card.last_four_digits);

    // ACTUALIZAR USUARIO
    user.hasCard = true;
    user.cardId = card.id;
    user.cardLastFour = card.last_four_digits;
    user.cardholderName = cardholderName;
    user.cardUpdatedAt = new Date();
    
    console.log('✅ Usuario actualizado exitosamente:');
    console.log('   - hasCard:', user.hasCard);
    console.log('   - cardId:', user.cardId);
    console.log('   - cardLastFour:', user.cardLastFour);

    res.json({
      success: true,
      message: 'Tarjeta registrada exitosamente en MercadoPago',
      card: {
        id: card.id,
        last_four_digits: card.last_four_digits,
        expiration_month: card.expiration_month,
        expiration_year: card.expiration_year,
        payment_method: card.payment_method?.id || 'visa'
      },
      user: {
        id: user.id,
        email: user.email,
        hasCard: user.hasCard,
        cardLastFour: user.cardLastFour,
        cardholderName: user.cardholderName
      }
    });

  } catch (error) {
    console.error('💥 Error en endpoint /customers/:customerId/cards:', error);
    res.status(500).json({
      error: 'Error procesando tarjeta',
      details: error.message
    });
  }
});

// Obtener información del usuario ***
router.get('/users/:userId', (req, res) => {
  const { userId } = req.params;
  const user = users[userId];
  
  if (!user) {
    return res.status(404).json({ error: 'Usuario no encontrado' });
  }

  res.json({ success: true, user });
});

// Registrar usuario (cuando escanea QR por primera vez) ***
router.post('/users/register', async (req, res) => {
  try {
    const { email, name, phone } = req.body;
    
    if (!email || !name) {
      return res.status(400).json({
        error: 'Email y nombre son requeridos'
      });
    }

    // Crear usuario en nuestro sistema
    const userId = `user-${Date.now()}`;
    users[userId] = {
      id: userId,
      email,
      name,
      phone,
      customerId: null,
      hasCard: false,
      createdAt: new Date()
    };

    res.json({
      success: true,
      user: users[userId],
      message: 'Usuario registrado. Ahora debe agregar una tarjeta.'
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      error: 'Error registrando usuario',
      details: error.message
    });
  }
});

// Simular tokenización de tarjeta (SOLO PARA PRUEBAS)
router.post('/cards/simulate-token', async (req, res) => {
  try {
    const { cardNumber, cardholderName, identificationNumber, expirationMonth, expirationYear, securityCode } = req.body;
    
    // Validar que sea una tarjeta de prueba de MercadoPago
    const testCards = {
      '5031755734530604': 'Mastercard aprobada',
      '4013540682746260': 'Visa aprobada', 
      '5254133674403564': 'Mastercard',
      '4915112055246507': 'Visa Débito'
    };
    
    if (!testCards[cardNumber.replace(/\s/g, '')]) {
      return res.status(400).json({
        error: 'Solo se permiten tarjetas de prueba de MercadoPago'
      });
    }
    
    // Simular token (en producción esto lo hace el frontend)
    const simulatedToken = `tok_simulated_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    res.json({
      success: true,
      token: simulatedToken,
      message: 'Token simulado generado. EN PRODUCCIÓN usa el SDK de frontend.',
      cardInfo: {
        last_four_digits: cardNumber.slice(-4),
        payment_method: cardNumber.startsWith('4') ? 'visa' : 'master',
        cardholder_name: cardholderName
      }
    });
  } catch (error) {
    console.error('Error simulando token:', error);
    res.status(500).json({
      error: 'Error simulando token',
      details: error.message
    });
  }
});

// Endpoint para diagnóstico detallado de tarjetas
router.get('/debug/customer-cards/:customerId', async (req, res) => {
  try {
    const { customerId } = req.params;
    
    console.log('🔍 DIAGNÓSTICO DETALLADO - Customer:', customerId);
    
    // Obtener tarjetas directamente de MercadoPago
    const cards = await mercadoPagoService.getCustomerCards(customerId);
    
    console.log('📋 RESULTADO DETALLADO:');
    console.log('   - Total tarjetas:', cards.length);
    
    if (cards.length > 0) {
      cards.forEach((card, index) => {
        console.log(`   🃏 Tarjeta ${index + 1}:`);
        console.log(`      - ID: ${card.id}`);
        console.log(`      - Últimos 4: ${card.last_four_digits}`);
        console.log(`      - Método pago: ${card.payment_method?.id}`);
        console.log(`      - Fecha creación: ${card.date_created}`);
        console.log(`      - ¿ID válido? ${card.id.length > 10 ? '✅' : '❌'}`);
      });
    } else {
      console.log('   ❌ No se encontraron tarjetas');
    }
    
    res.json({
      success: true,
      customerId: customerId,
      cards: cards,
      cardCount: cards.length,
      firstCard: cards.length > 0 ? {
        id: cards[0].id,
        last_four: cards[0].last_four_digits,
        payment_method: cards[0].payment_method,
        id_length: cards[0].id.length,
        is_valid_id: cards[0].id.length > 10
      } : null
    });
  } catch (error) {
    console.error('❌ Error en diagnóstico:', error);
    res.status(500).json({
      error: 'Error en diagnóstico',
      details: error.message
    });
  }
});

module.exports = router;
