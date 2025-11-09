// ===== SESION ADMINISTRADOR - JAVASCRIPT CORREGIDO Y SEGURO =====

// Define la ruta de redirección al perfil del administrador
const RUTA_PERFIL_ADMIN = '../paginas/Perfil_Administrador.html';

// Variable para prevenir envíos múltiples
let enviandoFormulario = false;

/**
 * Función segura para guardar en localStorage
 */
function guardarEnLocalStorage(key, value) {
    try {
        localStorage.setItem(key, value);
        return true;
    } catch (e) {
        console.error('Error al guardar en localStorage:', e);
        
        if (e.name === 'QuotaExceededError') {
            mostrarErrorGeneral('El almacenamiento está lleno. Por favor, limpia algunos datos.');
        } else if (e.name === 'SecurityError') {
            mostrarErrorGeneral('El almacenamiento no está disponible en modo incógnito.');
        } else {
            mostrarErrorGeneral('No se pudo guardar la información. Intenta de nuevo.');
        }
        return false;
    }
}

/**
 * Validar email con regex robusto
 */
function validarEmail(email) {
    // Regex más robusto que el original
    const regex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    return regex.test(String(email).toLowerCase());
}

/**
 * Mostrar mensaje de error en el input específico
 */
function mostrarErrorCampo(inputId, mensaje) {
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
 * Limpiar mensaje de error del input específico
 */
function limpiarErrorCampo(inputId) {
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
 * Mostrar mensaje de error general
 */
function mostrarErrorGeneral(mensaje) {
    const mensajeError = document.getElementById('mensaje-error');
    if (mensajeError) {
        mensajeError.textContent = mensaje;
    }
}

/**
 * Limpiar mensaje de error general
 */
function limpiarErrorGeneral() {
    const mensajeError = document.getElementById('mensaje-error');
    if (mensajeError) {
        mensajeError.textContent = '';
    }
}

/**
 * Función para alternar la visibilidad de la contraseña
 */
function togglePassword() {
    try {
        const inputPassword = document.getElementById('password');
        const iconoOjo = document.getElementById('icono-ojo');
        
        // Validar que existan los elementos
        if (!inputPassword || !iconoOjo) {
            console.error('Elementos no encontrados');
            return;
        }
        
        if (inputPassword.type === 'password') {
            // Mostrar contraseña
            inputPassword.type = 'text';
            // Cambiar a ícono de ojo tachado
            iconoOjo.innerHTML = `
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                <line x1="1" y1="1" x2="23" y2="23"></line>
            `;
        } else {
            // Ocultar contraseña
            inputPassword.type = 'password';
            // Cambiar a ícono de ojo normal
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
        } else {
            console.warn('Botón toggle password no encontrado');
        }
        
        // ===== FORMULARIO DE LOGIN =====
        const formulario = document.getElementById('login-form');
        
        // Validar que el formulario exista
        if (!formulario) {
            console.error('Formulario no encontrado');
            return;
        }
        
        // ===== EVENT LISTENER DEL FORMULARIO =====
        formulario.addEventListener('submit', function(evento) {
            // 1. Prevenir envío por defecto
            evento.preventDefault();
            
            // 2. Prevenir envíos múltiples
            if (enviandoFormulario) {
                console.log('Formulario ya está siendo procesado');
                return;
            }
            
            // 3. Limpiar todos los errores previos
            limpiarErrorCampo('email');
            limpiarErrorCampo('password');
            limpiarErrorGeneral();
            
            // 4. Obtener valores
            const emailInput = document.getElementById('email');
            const passwordInput = document.getElementById('password');
            
            // Validar que existan los inputs
            if (!emailInput || !passwordInput) {
                alert('Error: Campos del formulario no encontrados');
                return;
            }
            
            const email = emailInput.value?.trim() || '';
            const password = passwordInput.value?.trim() || '';
            
            let hayErrores = false;
            
            // 5. VALIDACIÓN DE EMAIL
            if (!email) {
                mostrarErrorCampo('email', 'El email es requerido');
                hayErrores = true;
            } else if (!validarEmail(email)) {
                mostrarErrorCampo('email', 'Por favor ingresa un email válido');
                hayErrores = true;
            }
            
            // 6. VALIDACIÓN DE CONTRASEÑA
            if (!password) {
                mostrarErrorCampo('password', 'La contraseña es requerida');
                hayErrores = true;
            } else if (password.length < 8) {
                mostrarErrorCampo('password', 'La contraseña debe tener al menos 8 caracteres');
                hayErrores = true;
            }
            
            // 7. Si hay errores, detener
            if (hayErrores) {
                return;
            }
            
            // 8. Marcar como enviando
            enviandoFormulario = true;
            
            // 9. Deshabilitar botón
            const botonEnviar = document.getElementById('btn-submit');
            deshabilitarBoton(botonEnviar);
            
            // 10. SIMULACIÓN DE DELAY DEL SERVIDOR (quitar en producción)
            setTimeout(() => {
                try {
                    // 11. Guardar datos del administrador en localStorage
                    const datosAdmin = {
                        email: email,
                        rol: 'administrador',
                        metodoAuth: 'email',
                        fechaLogin: new Date().toISOString()
                    };
                    
                    // Guardar con manejo de errores
                    const guardadoExitoso = guardarEnLocalStorage(
                        'afgcorporacion_admin_perfil', 
                        JSON.stringify(datosAdmin)
                    );
                    
                    if (!guardadoExitoso) {
                        throw new Error('No se pudo guardar la información');
                    }
                    
                    // Guardar método de autenticación
                    guardarEnLocalStorage('afgcorporacion_auth_method', 'email');
                    guardarEnLocalStorage('afgcorporacion_authenticated', 'true');
                    guardarEnLocalStorage('afgcorporacion_user_role', 'administrador');
                    
                    // Log seguro (sin contraseña)
                    console.log('✅ Administrador autenticado:', email);
                    
                    // 12. Redirección con delay para mostrar feedback
                    setTimeout(() => {
                        window.location.href = RUTA_PERFIL_ADMIN;
                    }, 500);
                    
                } catch (error) {
                    console.error('Error al iniciar sesión:', error);
                    mostrarErrorGeneral('Hubo un error al iniciar sesión. Por favor, intenta de nuevo.');
                    
                    // Rehabilitar botón
                    habilitarBoton(botonEnviar);
                    enviandoFormulario = false;
                }
            }, 1000); // Simular 1 segundo de procesamiento
        });
        
        // ===== VALIDACIÓN EN TIEMPO REAL =====
        const emailInput = document.getElementById('email');
        const passwordInput = document.getElementById('password');
        
        // Limpiar error al escribir en email
        if (emailInput) {
            emailInput.addEventListener('input', function() {
                if (this.classList.contains('error')) {
                    limpiarErrorCampo('email');
                }
                limpiarErrorGeneral();
            });
            
            // Validar al salir del campo
            emailInput.addEventListener('blur', function() {
                const email = this.value.trim();
                if (email && !validarEmail(email)) {
                    mostrarErrorCampo('email', 'Email inválido');
                }
            });
        }
        
        // Limpiar error al escribir en password
        if (passwordInput) {
            passwordInput.addEventListener('input', function() {
                if (this.classList.contains('error')) {
                    limpiarErrorCampo('password');
                }
                limpiarErrorGeneral();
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
        limpiarErrorCampo('email');
        limpiarErrorCampo('password');
        limpiarErrorGeneral();
    }
});