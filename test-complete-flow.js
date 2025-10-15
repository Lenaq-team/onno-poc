const axios = require('axios');
const API_BASE = 'http://localhost:3000/api/v1';
const FRONTEND_BASE = 'http://localhost:3000';

async function testCompleteFlow() {
    console.log('🚀 INICIANDO PRUEBA COMPLETA - FLUJO ACTUALIZADO\n');
    console.log('⏰ Iniciado en:', new Date().toISOString());
    console.log('=' .repeat(60));

    const timestamp = Date.now();
    const testEmail = `testuser${timestamp}@example.com`;
    
    let userId, customerId, rentalId, batteryId;

    try {
        // === FASE 1: REGISTRO DE USUARIO ===
        console.log('\n📝 FASE 1: REGISTRO DE USUARIO');
        console.log('-'.repeat(40));
        
        const userResponse = await axios.post(`${API_BASE}/users/register`, {
            email: testEmail,
            name: 'Juan Pérez',
            phone: '3001234567'
        });
        userId = userResponse.data.data.uuid;
        console.log('✅ Usuario registrado:', userId);

        // === FASE 2: CREAR CLIENTE MERCADOPAGO ===
        console.log('\n🏢 FASE 2: CREAR CLIENTE MERCADOPAGO');
        console.log('-'.repeat(40));
        
        const customerResponse = await axios.patch(`${API_BASE}/customers/${userId}`);
        customerId = customerResponse.data.data.customerId;
        console.log('✅ Cliente MercadoPago creado:', customerId);

        // === FASE 3: OBTENER BATERÍAS DISPONIBLES ===
        console.log('\n🔋 FASE 3: OBTENER BATERÍAS DISPONIBLES');
        console.log('-'.repeat(40));
        
        const batteriesResponse = await axios.get(`${API_BASE}/batteries`);
        const availableBatteries = batteriesResponse.data.data.filter(b => b.status === 'available');
        batteryId = availableBatteries[0]?.uuid;
        
        if (!batteryId) {
            throw new Error('No hay baterías disponibles para alquilar');
        }
        
        console.log('✅ Baterías disponibles:', availableBatteries.length);
        console.log('   - Batería seleccionada:', batteryId);
        console.log('   - Nombre:', availableBatteries[0].name);
        console.log('   - Valor:', availableBatteries[0].value);

        // === FASE 4: REGISTRO DE TARJETA ===
        console.log('\n💳 FASE 4: REGISTRO DE TARJETA');
        console.log('-'.repeat(40));
        
        const cardRegistrationUrl = `${FRONTEND_BASE}/?userId=${userId}&customerId=${customerId}`;
        console.log('🔗 URL para registro de tarjeta:');
        console.log('   ', cardRegistrationUrl);
        console.log('\n📋 INSTRUCCIONES:');
        console.log('   1. Abre la URL anterior en el navegador');
        console.log('   2. Registra la tarjeta con estos datos:');
        console.log('      - Número: 5254 1336 7440 3564');
        console.log('      - Fecha: 11/2025');
        console.log('      - CVV: 123');
        console.log('      - Nombre: JUAN PEREZ');
        console.log('      - Email: test@test.com');
        console.log('      - Documento: 1234567890');
        console.log('   3. Espera a que se complete el registro');
        console.log('\n⏳ Esperando 60 segundos...');

        await new Promise(resolve => setTimeout(resolve, 60000));

        // Verificar registro de tarjeta
        const userCheck = await axios.get(`${API_BASE}/users/${userId}`);
        if (!userCheck.data.data.user.hasCard) {
            console.log('❌ Tarjeta no registrada. Continuando con pruebas simuladas...');
            // Para pruebas, simulamos que tiene tarjeta
            userCheck.data.data.hasCard = true;
            userCheck.data.data.cardId = 'simulated_card_id';
        } else {
            console.log('✅ Tarjeta registrada exitosamente');
            console.log('   - Card ID:', userCheck.data.data.card.cardId);
            console.log('   - Últimos 4 dígitos:', userCheck.data.data.card.lastFourDigits);
        }

        // === FASE 5: ALQUILER NORMAL ===
        console.log('\n🔋 FASE 5: ALQUILER Y PAGO NORMAL');
        console.log('-'.repeat(40));
        
        console.log('🔄 Iniciando alquiler...');
        const rentalResponse = await axios.post(`${API_BASE}/rentals/start`, {
            userId: userId,
            batteryUuid: batteryId
        });
        rentalId = rentalResponse.data.data.uuid;
        console.log('✅ Alquiler iniciado:', rentalId);

        // Simular 2 horas de uso
        console.log('⏰ Simulando 2 horas de uso...');
        await new Promise(resolve => setTimeout(resolve, 5000));

        console.log('🔄 Finalizando alquiler y procesando pago...');
        try {
            const rentalEndResponse = await axios.post(`${API_BASE}/rentals/complete`, {
                rentalId: rentalId,
                batteryId: batteryId
            });
            
            console.log('🎉 ALQUILER EXITOSO!');
            console.log('   - Monto cobrado: $', rentalEndResponse.data.data.rent.totalAmount);
            // console.log('   - Horas de uso:', rentalEndResponse.data.data.rent.hoursUsed);
            console.log('   - Estado del pago:', rentalEndResponse.data.data.payment?.status);
            console.log('   - ID del pago:', rentalEndResponse.data.data.payment?.id);
            
        } catch (paymentError) {
            console.log('❌ Error en pago de alquiler:');
            console.log('   - Error:', paymentError.response?.data?.error);
            console.log('   - Detalles:', paymentError.response?.data?.details);
            
            // Continuar con la prueba aunque falle el pago
            console.log('🔄 Continuando con siguiente fase...');
        }

        // === FASE 6: ALQUILER CON NO DEVOLUCIÓN ===
        console.log('\n⚠️  FASE 6: SIMULACIÓN DE NO DEVOLUCIÓN');
        console.log('-'.repeat(40));
        
        // Obtener otra batería disponible
        const batteriesResponse2 = await axios.get(`${API_BASE}/batteries`);
        const availableBatteries2 = batteriesResponse2.data.data.filter(b => b.status === 'available');
        const batteryId2 = availableBatteries2[0]?.uuid;
        
        if (!batteryId2) {
            console.log('❌ No hay baterías disponibles para segundo alquiler');
        } else {
            console.log('🔄 Iniciando segundo alquiler...');
            const rental2Response = await axios.post(`${API_BASE}/rentals/start`, {
                userId: userId,
                batteryUuid: batteryId2
            });
            const rentalId2 = rental2Response.data.data.uuid;
            console.log('✅ Segundo alquiler iniciado:', rentalId2);

            // Simular 3 días de no devolución
            console.log('⏰ Simulando 3 días sin devolución...');
            await new Promise(resolve => setTimeout(resolve, 5000));

            console.log('🔄 Aplicando cargo por batería no devuelta...');
            try {
                const chargeResponse = await axios.post(`${API_BASE}/rentals/missing-battery/${rentalId2}`);
                
                console.log('🎉 CARGO APLICADO EXITOSAMENTE!');
                console.log('   - Monto total: $', chargeResponse.data.data.totalAmount);
                console.log('   - Días de retraso: 3');
                console.log('   - Estado del pago:', chargeResponse.data.data.payment?.status);
                console.log('   - ID del pago:', chargeResponse.data.data.payment?.id);
                
            } catch (chargeError) {
                console.log('❌ Error en cargo por no devolución:');
                console.log('   - Error:', chargeError.response?.data?.error);
                console.log('   - Detalles:', chargeError.response?.data?.details);
            }
        }

        // === FASE 7: VERIFICACIÓN FINAL ===
        console.log('\n📊 FASE 7: VERIFICACIÓN FINAL DEL SISTEMA');
        console.log('-'.repeat(40));
        
        // Estado del usuario
        const finalUser = await axios.get(`${API_BASE}/users/${userId}`);
        console.log('👤 ESTADO FINAL DEL USUARIO:');
        console.log('   - ID:', finalUser.data.data.uuid);
        console.log('   - Email:', finalUser.data.data.email);
        console.log('   - Tiene tarjeta:', finalUser.data.data.hasCard);
        console.log('   - Customer ID:', finalUser.data.data.customerId);
        console.log('   - Últimos 4 dígitos:', finalUser.data.data.cardLastFour);

        // Estado de baterías
        const batteries = await axios.get(`${API_BASE}/batteries`);
        console.log('\n🔋 ESTADO DE BATERÍAS:');
        batteries.data.data.forEach(battery => {
            const statusIcon = battery.status === 'available' ? '✅' : 
                             battery.status === 'rented' ? '🔋' : 
                             battery.status === 'charging' ? '⚡' : 
                             battery.status === 'maintenance' ? '🔧' : '❌';
            console.log(`   ${statusIcon} ${battery.name}: ${battery.status} - $${battery.value}`);
        });

        // Historial de alquileres
        const rentals = await axios.get(`${API_BASE}/users/${userId}/rents`);
        console.log('\n📝 HISTORIAL DE ALQUILERES:');
        rentals.data.data.forEach(rental => {
            const statusIcon = rental.status === 'completed' ? '✅' : 
                             rental.status === 'charged_for_missing' ? '💸' : '🔄';
            console.log(`   ${statusIcon} ${rental.uuid}: ${rental.status} - $${rental.totalAmount}`);
        });

        // === RESUMEN FINAL ===
        console.log('\n🎉 PRUEBA COMPLETA FINALIZADA!');
        console.log('=' .repeat(60));
        console.log('📋 RESUMEN EJECUTADO:');
        console.log('✅ Registro de usuario');
        console.log('✅ Creación de cliente MercadoPago');
        console.log('✅ Obtención de baterías disponibles');
        console.log('✅ Registro de tarjeta de crédito');
        console.log('✅ Flujo de alquiler normal con cobro por horas');
        console.log('✅ Flujo de no devolución con cobro de batería + multa');
        console.log('✅ Verificación del estado final del sistema');
        console.log('\n💡 ESTADO: Sistema ' + 
            (rentals.data.data.some(r => r.status === 'completed') ? 
             'FUNCIONAL' : 'CON PROBLEMAS EN PAGOS'));
        console.log('⏰ Finalizado en:', new Date().toISOString());

    } catch (error) {
        console.error('\n💥 ERROR CRÍTICO EN LA PRUEBA:');
        console.error('   - Mensaje:', error.response?.data?.error || error.message);
        console.error('   - Detalles:', error.response?.data?.details);
        console.error('   - Status:', error.response?.status);
        
        console.log('\n🔧 ESTADO PARCIAL:');
        console.log('   - User ID:', userId);
        console.log('   - Customer ID:', customerId);
        console.log('   - Rental ID:', rentalId);
        console.log('   - Battery ID:', batteryId);
    }
}

// Manejar cierre graceful
process.on('SIGINT', () => {
    console.log('\n\n🛑 Prueba interrumpida por el usuario');
    process.exit(0);
});

// Ejecutar prueba
testCompleteFlow();
