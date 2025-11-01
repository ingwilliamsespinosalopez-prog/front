// Función para mostrar/ocultar contraseña (TU CÓDIGO ORIGINAL - ESTÁ PERFECTO)
function togglePassword() {
    const inputPassword = document.getElementById('password');
    const iconoOjo = document.getElementById('icono-ojo');
    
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
}

// Validación del formulario (VERSIÓN MODIFICADA)
document.addEventListener('DOMContentLoaded', function() {
    
    // Seleccionamos el formulario y el párrafo de error
    const formulario = document.getElementById('login-form'); // Usamos el ID del HTML
    const mensajeError = document.getElementById('mensaje-error'); // El párrafo de error

    if (formulario) {
        formulario.addEventListener('submit', function(evento) {
            
            // 1. Prevenimos el envío por defecto
            evento.preventDefault();
            
            // 2. Obtenemos los valores y los limpiamos (quitamos espacios)
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value.trim();
            
            // 3. Validación de campos vacíos
            if (email === "" || password === "") {
                mensajeError.textContent = 'Por favor, completa todos los campos.';
                return; // Detiene la función aquí
            }
            
            // 4. Validación de formato de email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                mensajeError.textContent = 'Por favor, ingresa un correo electrónico válido.';
                return; // Detiene la función aquí
            }

            // 5. Validación de contraseña (tuya)
            if (password.length < 8) {
                mensajeError.textContent = 'La contraseña debe tener al menos 8 caracteres.';
                return; // Detiene la función aquí
            }
            
            // 6. ¡TODO CORRECTO!
            
            // Limpia cualquier mensaje de error anterior
            mensajeError.textContent = ''; 

            // (Aquí es donde en el futuro irá la conexión a la Base de Datos)

            // Redirige al panel del administrador
            // (Usamos la URL que tenías en tu botón original)
            window.location.href = '../paginas/Perfil_Administrador.html';
        });
    }
});