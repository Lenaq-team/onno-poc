// Configuración de MercadoPago
const mp = new MercadoPago('TEST-2d2a28d9-e853-4ef8-95e6-2e4b884e5d59', {
    locale: 'es-CO'
});

// Obtener parámetros de la URL
const urlParams = new URLSearchParams(window.location.search);
const userId = urlParams.get('userId');
const customerId = urlParams.get('customerId');

console.log('👤 Parámetros de usuario:', { userId, customerId });

// Mostrar información del usuario en la página
if (userId && customerId) {
    document.getElementById('user-info').textContent = 
        `Registrando tarjeta para usuario: ${userId}`;
}

// Inicializar el formulario de tarjeta
const cardForm = mp.cardForm({
    amount: '100.00',
    autoMount: true,
    form: {
        id: 'form-checkout',
        cardNumber: {
            id: 'form-checkout__cardNumber',
            placeholder: 'Número de la tarjeta',
        },
        expirationDate: {
            id: 'form-checkout__expirationDate',
            placeholder: 'MM/YYYY',
        },
        securityCode: {
            id: 'form-checkout__securityCode',
            placeholder: 'Código de seguridad',
        },
        cardholderName: {
            id: 'form-checkout__cardholderName',
            placeholder: 'Titular de la tarjeta',
        },
        cardholderEmail: {
            id: 'form-checkout__cardholderEmail',
            placeholder: 'E-mail',
        },
        identificationType: {
            id: 'form-checkout__identificationType',
            placeholder: 'Tipo de documento',
        },
        identificationNumber: {
            id: 'form-checkout__identificationNumber',
            placeholder: 'Número de documento',
        },
        installments: {
            id: 'form-checkout__installments',
            placeholder: 'Cuotas',
        },
        issuer: {
            id: 'form-checkout__issuer',
            placeholder: 'Banco emisor',
        },
    },
    callbacks: {
        onFormMounted: error => {
            if (error) {
                console.error('Error al montar el formulario:', error);
                showMessage('Error al inicializar el formulario de pago', 'error');
            } else {
                console.log('Formulario montado correctamente');
                showMessage('Formulario listo. Puede ingresar los datos de la tarjeta.', 'success');
            }
        },
        onSubmit: event => {
            event.preventDefault();
            
            console.log('Enviando formulario...');
            
            const {
                paymentMethodId: payment_method_id,
                issuerId: issuer_id,
                cardholderEmail: email,
                amount,
                token,
                installments,
                identificationNumber,
                identificationType,
            } = cardForm.getCardFormData();

            console.log('Datos del formulario:', {
                payment_method_id,
                issuer_id,
                email,
                amount,
                token,
                installments,
                identificationNumber,
                identificationType,
            });

            if (!token) {
                showMessage('Error: No se pudo generar el token de la tarjeta', 'error');
                return;
            }

            if (!userId || !customerId) {
                showMessage('Error: No se encontró información del usuario. Vuelva a escanear el QR.', 'error');
                return;
            }

            // Enviar token al backend
            registerCard(token, email, identificationNumber, identificationType);
        },
        onFetching: (resource) => {
            console.log('Fetching resource: ', resource);
            
            const submitButton = document.getElementById('form-checkout__submit');
            submitButton.disabled = true;
            submitButton.textContent = 'Procesando...';

            return () => {
                submitButton.disabled = false;
                submitButton.textContent = 'Registrar Tarjeta';
            };
        }
    },
});

// Función para registrar la tarjeta en el backend
function registerCard(token, email, identificationNumber, identificationType) {
    console.log('Enviando token al backend...', {
        userId,
        customerId,
        token: token.substring(0, 20) + '...' // Log parcial por seguridad
    });

    fetch(`/api/customers/${customerId}/cards`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            token: token,
            userId: userId,
            email: email,
            identificationNumber: identificationNumber,
            identificationType: identificationType
        })
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        console.log('Respuesta del backend:', data);
        
        if (data.success) {
            showMessage('¡Tarjeta registrada exitosamente! Ahora puedes alquilar baterías.', 'success');
            
            // Mostrar información de la tarjeta registrada
            if (data.card) {
                showMessage(`Tarjeta terminada en ${data.card.last_four_digits} registrada correctamente`, 'success');
            }
            
            // Redirigir después de 3 segundos
            setTimeout(() => {
                window.location.href = `/success.html?userId=${userId}`;
            }, 3000);
        } else {
            showMessage('Error al registrar tarjeta: ' + (data.error || 'Error desconocido'), 'error');
        }
    })
    .catch(error => {
        console.error('Error en la solicitud:', error);
        showMessage('Error de conexión con el servidor: ' + error.message, 'error');
    });
}

// Función para mostrar mensajes al usuario
function showMessage(message, type) {
    const messagesDiv = document.getElementById('messages');
    const messageElement = document.createElement('div');
    messageElement.className = type;
    messageElement.textContent = message;
    messagesDiv.appendChild(messageElement);
    
    // Auto-eliminar mensajes después de 5 segundos
    setTimeout(() => {
        if (messageElement.parentNode) {
            messageElement.parentNode.removeChild(messageElement);
        }
    }, 5000);
}

// Cargar tipos de documento al iniciar
document.addEventListener('DOMContentLoaded', function() {
    loadIdentificationTypes();
});

// Función para cargar tipos de documento
function loadIdentificationTypes() {
    const identificationTypeElement = document.getElementById('form-checkout__identificationType');
    
    // Agregar opciones básicas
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