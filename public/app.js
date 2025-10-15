// Configuración de MercadoPago
const mp = new MercadoPago('TEST-2d2a28d9-e853-4ef8-95e6-2e4b884e5d59', {
    locale: 'es-CO'
});

// Obtener parámetros de la URL
const urlParams = new URLSearchParams(window.location.search);
const userId = urlParams.get('userId');
const customerId = urlParams.get('customerId');

console.log('👤 Parámetros de usuario:', { userId, customerId });

// Mostrar información del usuario
if (userId && customerId) {
    document.getElementById('user-info').innerHTML = `
        <strong>Usuario:</strong> ${userId}<br>
        <strong>Customer ID:</strong> ${customerId}
    `;
} else {
    document.getElementById('user-info').innerHTML = `
        <div class="error">Error: No se encontró información del usuario.</div>
    `;
}

// Manejar el envío del formulario
document.getElementById('payment-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    
    const submitButton = document.getElementById('submit-btn');
    submitButton.disabled = true;
    submitButton.textContent = 'Procesando...';
    
    try {
        // Obtener datos del formulario
        const cardData = {
            cardNumber: document.getElementById('cardNumber').value,
            cardholderName: document.getElementById('cardholderName').value,
            cardExpirationMonth: document.getElementById('cardExpirationMonth').value,
            cardExpirationYear: document.getElementById('cardExpirationYear').value,
            securityCode: document.getElementById('securityCode').value,
            identificationType: document.getElementById('identificationType').value,
            identificationNumber: document.getElementById('identificationNumber').value
        };
        
        console.log('💳 Datos de tarjeta:', cardData);
        
        // Generar token con createCardToken
        const tokenResult = await mp.createCardToken({
            cardNumber: cardData.cardNumber.replace(/\s/g, ''),
            cardholderName: cardData.cardholderName,
            cardExpirationMonth: cardData.cardExpirationMonth,
            cardExpirationYear: cardData.cardExpirationYear,
            securityCode: cardData.securityCode,
            identificationType: cardData.identificationType,
            identificationNumber: cardData.identificationNumber
        });
        
        console.log('🔐 Resultado de createCardToken:', tokenResult);
        
        if (tokenResult.id) {
            console.log('✅ Token REAL generado:', tokenResult.id);
            console.log('✅ Longitud del token:', tokenResult.id.length);
            
            // Enviar token REAL al backend
            await registerCard(tokenResult.id, cardData.cardholderName, cardData.identificationNumber, cardData.identificationType);
        } else {
            throw new Error('No se pudo generar el token');
        }
        
    } catch (error) {
        console.error('❌ Error generando token:', error);
        showMessage('Error generando token: ' + error.message, 'error');
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = 'Registrar Tarjeta';
    }
});

// Función para registrar la tarjeta en el backend
async function registerCard(token, cardholderName, identificationNumber, identificationType) {
    console.log('📤 Enviando token REAL al backend...', {
        tokenLength: token.length,
        tokenStart: token.substring(0, 10) + '...'
    });

    try {
        const response = await fetch(`/api/customers/${customerId}/cards`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                token: token,
                userId: userId,
                cardholderName: cardholderName,
                identificationNumber: identificationNumber,
                identificationType: identificationType
            })
        });
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('📥 Respuesta del backend:', data);
        
        if (data.success) {
            showMessage('¡Tarjeta registrada exitosamente! Ahora puedes alquilar baterías.', 'success');
            
            // Redirigir después de 3 segundos
            setTimeout(() => {
                window.location.href = `/success.html?userId=${userId}`;
            }, 3000);
        } else {
            showMessage('Error al registrar tarjeta: ' + (data.error || 'Error desconocido'), 'error');
        }
    } catch (error) {
        console.error('❌ Error en la solicitud:', error);
        showMessage('Error de conexión con el servidor: ' + error.message, 'error');
    }
}

// Función para mostrar mensajes
function showMessage(message, type) {
    const messagesDiv = document.getElementById('messages');
    const messageElement = document.createElement('div');
    messageElement.className = type;
    messageElement.textContent = message;
    messagesDiv.appendChild(messageElement);
    
    setTimeout(() => {
        if (messageElement.parentNode) {
            messageElement.parentNode.removeChild(messageElement);
        }
    }, 5000);
}

// Cargar tipos de documento
document.addEventListener('DOMContentLoaded', function() {
    loadIdentificationTypes();
});

function loadIdentificationTypes() {
    const identificationTypeElement = document.getElementById('identificationType');
    const defaultTypes = [
        { id: 'CC', name: 'Cédula de Ciudadanía' },
        { id: 'CE', name: 'Cédula de Extranjería' },
        { id: 'NIT', name: 'NIT' },
        { id: 'PP', name: 'Pasaporte' }
    ];
    
    defaultTypes.forEach(type => {
        const option = document.createElement('option');
        option.value = type.id;
        option.textContent = type.name;
        identificationTypeElement.appendChild(option);
    });
}