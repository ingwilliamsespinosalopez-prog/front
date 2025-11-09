// Función para mostrar/ocultar contraseña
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

// Validación del formulario
document.addEventListener('DOMContentLoaded', function() {
    const formulario = document.querySelector('.formulario-login');
    
    if (formulario) {
        formulario.addEventListener('submit', function(evento) {
            evento.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            // Validaciones básicas
            if (!email || !password) {
                alert('Por favor completa todos los campos');
                return;
            }
            
            if (password.length < 6) {
                alert('La contraseña debe tener al menos 6 caracteres');
                return;
            }
            
            // Aquí iría la lógica de autenticación del asesor
            console.log('Iniciando sesión como Asesor:', {
                email: email,
                password: password,
                rol: 'asesor'
            });
            
            alert('Iniciando sesión como Asesor...');
            // Redirigir al panel del asesor
            // window.location.href = 'panel-asesor.html';
        });
    }
});