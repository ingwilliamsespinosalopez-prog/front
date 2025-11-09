// Define la ruta de redirección al perfil del cliente
const RUTA_PERFIL_CLIENTE = '../paginas/Perfil_Cliente.html';

// Variable para prevenir envíos múltiples
let enviandoFormulario = false;

/**
 * Función segura para guardar en localStorage
 * @param {string} key - Clave del localStorage
 * @param {string} value - Valor a guardar
 * @returns {boolean} - true si se guardó exitosamente
 */
function guardarEnLocalStorage(key, value) {
    try {
        localStorage.setItem(key, value);
        return true;
    } catch (e) {
        console.error('Error al guardar en localStorage:', e);
        
        if (e.name === 'QuotaExceededError') {
            mostrarError('general', 'El almacenamiento está lleno. Por favor, limpia algunos datos.');
        } else if (e.name === 'SecurityError') {
            mostrarError('general', 'El almacenamiento no está disponible en modo incógnito.');
        } else {
            mostrarError('general', 'No se pudo guardar la información. Intenta de nuevo.');
        }
        return false;
    }
}

/**
 * Validar email con regex robusto
 * @param {string} email - Email a validar
 * @returns {boolean} - true si el email es válido
 */
function validarEmail(email) {
    const regex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    return regex.test(String(email).toLowerCase());
}

/**
 * Mostrar mensaje de error en el input
 * @param {string} inputId - ID del input
 * @param {string} mensaje - Mensaje de error a mostrar
 */
function mostrarError(inputId, mensaje) {
    const input = document.getElementById(inputId);
    const errorSpan = document.getElementById(`${inputId}-error`);
    
    if (input) {
        input.classList.add('error');
        input.setAttribute('aria-invalid', 'true');
    }
    
    if (errorSpan) {
        errorSpan.textContent = mensaje;
        errorSpan.classList.add('show');
    }
}

/**
 * Limpiar mensaje de error del input
 * @param {string} inputId - ID del input
 */
function limpiarError(inputId) {
    const input = document.getElementById(inputId);
    const errorSpan = document.getElementById(`${inputId}-error`);
    
    if (input) {
        input.classList.remove('error');
        input.setAttribute('aria-invalid', 'false');
    }
    
    if (errorSpan) {
        errorSpan.textContent = '';
        errorSpan.classList.remove('show');
    }
}

/**
 * Función para alternar la visibilidad de la contraseña
 */
function togglePassword() {
    try {
        const inputPassword = document.getElementById('password');
        const iconoOjo = document.getElementById('icono-ojo');
        
        // Validar que los elementos existan
        if (!inputPassword) {
            console.error('Input de contraseña no encontrado');
            return;
        }
        
        if (!iconoOjo) {
            console.error('Ícono de ojo no encontrado');
            return;
        }
        
        if (inputPassword.type === 'password') {
            inputPassword.type = 'text';
            iconoOjo.innerHTML = `
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                <line x1="1" y1="1" x2="23" y2="23"></line>
            `;
        } else {
            inputPassword.type = 'password';
            iconoOjo.innerHTML = `
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
            `;
        }
    } catch (error) {
        console.error('Error en togglePassword:', error);
    }
}

/**
 * Deshabilitar botón de envío
 * @param {HTMLElement} boton - Botón a deshabilitar
 */
function deshabilitarBoton(boton) {
    if (boton) {
        boton.disabled = true;
        boton.textContent = 'Iniciando sesión...';
        boton.setAttribute('aria-busy', 'true');
    }
}

/**
 * Habilitar botón de envío
 * @param {HTMLElement} boton - Botón a habilitar
 */
function habilitarBoton(boton) {
    if (boton) {
        boton.disabled = false;
        boton.textContent = 'Iniciar Sesión';
        boton.setAttribute('aria-busy', 'false');
    }
}

// ===== INICIALIZACIÓN AL CARGAR LA PÁGINA =====
document.addEventListener('DOMContentLoaded', function() {
    try {
        // ===== BOTÓN TOGGLE PASSWORD =====
        const toggleBtn = document.getElementById('toggle-password-btn');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', togglePassword);
        }
        
        // ===== FORMULARIO DE LOGIN =====
        const formulario = document.querySelector('.login-form');
        
        if (!formulario) {
            console.error('Formulario no encontrado');
            return;
        }
        
        formulario.addEventListener('submit', function(evento) {
            evento.preventDefault();
            
            // Prevenir envíos múltiples
            if (enviandoFormulario) {
                console.log('Formulario ya está siendo procesado');
                return;
            }
            
            // Limpiar errores previos
            limpiarError('email');
            limpiarError('password');
            
            // Obtener valores (con validación de existencia)
            const emailInput = document.getElementById('email');
            const passwordInput = document.getElementById('password');
            
            if (!emailInput || !passwordInput) {
                alert('Error: Campos del formulario no encontrados');
                return;
            }
            
            const email = emailInput.value?.trim() || '';
            const password = passwordInput.value || '';
            
            let hayErrores = false;
            
            // Validación de email
            if (!email) {
                mostrarError('email', 'El email es requerido');
                hayErrores = true;
            } else if (!validarEmail(email)) {
                mostrarError('email', 'Por favor ingresa un email válido');
                hayErrores = true;
            }
            
            // Validación de contraseña
            if (!password) {
                mostrarError('password', 'La contraseña es requerida');
                hayErrores = true;
            } else if (password.length < 6) {
                mostrarError('password', 'La contraseña debe tener al menos 6 caracteres');
                hayErrores = true;
            }
            
            // Si hay errores, detener
            if (hayErrores) {
                return;
            }
            
            // Marcar como enviando
            enviandoFormulario = true;
            
            // Deshabilitar botón
            const botonEnviar = document.getElementById('btn-submit');
            deshabilitarBoton(botonEnviar);
            
            try {
                // Guardar datos en localStorage (SIN la contraseña)
                const datosCliente = {
                    email: email,
                    metodoAuth: 'email',
                    fechaLogin: new Date().toISOString()
                };
                
                const guardadoExitoso = guardarEnLocalStorage(
                    'afgcorporacion_cliente_perfil', 
                    JSON.stringify(datosCliente)
                );
                
                if (!guardadoExitoso) {
                    throw new Error('No se pudo guardar la información');
                }
                
                guardarEnLocalStorage('afgcorporacion_auth_method', 'email');
                guardarEnLocalStorage('afgcorporacion_authenticated', 'true');
                
                // Log seguro (SIN contraseña)
                console.log('Usuario autenticado:', email);
                
                // Aquí iría tu lógica de verificación con el servidor
                // fetch('/api/login', { method: 'POST', body: JSON.stringify({ email, password }) })
                
                // Redirección con delay
                setTimeout(() => {
                    window.location.href = RUTA_PERFIL_CLIENTE;
                }, 500);
                
            } catch (error) {
                console.error('Error al iniciar sesión:', error);
                alert('Hubo un error al iniciar sesión. Por favor, intenta de nuevo.');
                
                // Rehabilitar botón
                habilitarBoton(botonEnviar);
                enviandoFormulario = false;
            }
        });
        
        // ===== VALIDACIÓN EN TIEMPO REAL =====
        const emailInput = document.getElementById('email');
        const passwordInput = document.getElementById('password');
        
        // Limpiar error al escribir en email
        if (emailInput) {
            emailInput.addEventListener('input', function() {
                if (this.classList.contains('error')) {
                    limpiarError('email');
                }
            });
            
            // Validar al salir del campo
            emailInput.addEventListener('blur', function() {
                const email = this.value.trim();
                if (email && !validarEmail(email)) {
                    mostrarError('email', 'Email inválido');
                }
            });
        }
        
        // Limpiar error al escribir en password
        if (passwordInput) {
            passwordInput.addEventListener('input', function() {
                if (this.classList.contains('error')) {
                    limpiarError('password');
                }
            });
        }
        
        console.log('✅ Formulario de inicio de sesión inicializado correctamente');
        
    } catch (error) {
        console.error('Error crítico al inicializar:', error);
        alert('Error al cargar la página. Por favor, recarga.');
    }
});

// ===== CLEANUP AL SALIR =====
window.addEventListener('beforeunload', function() {
    enviandoFormulario = false;
});

// ===== MANEJO DE TECLA ESC =====
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        // Limpiar errores si se presiona ESC
        limpiarError('email');
        limpiarError('password');
    }
});