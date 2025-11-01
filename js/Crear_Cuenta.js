// Función para mostrar/ocultar contraseña
function togglePassword() {
    // Obtiene el elemento input de contraseña por su ID
    const inputContraseña = document.getElementById('contraseña');
    
    // Obtiene el elemento SVG del ícono
    const iconoOjo = document.getElementById('icono-ojo');
    
    // Verifica si el input está en modo 'password' (oculto)
    if (inputContraseña.type === 'password') {
        // Cambiar a tipo 'text' para mostrar la contraseña
        inputContraseña.type = 'text';
        
        // Cambiar el ícono a "ojo tachado" (indica que está visible)
        iconoOjo.innerHTML = `
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
            <line x1="1" y1="1" x2="23" y2="23"></line>
        `;
    } else {
        // Cambiar a tipo 'password' para ocultar la contraseña
        inputContraseña.type = 'password';
        
        // Cambiar el ícono a "ojo normal" (indica que está oculto)
        iconoOjo.innerHTML = `
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
            <circle cx="12" cy="12" r="3"></circle>
        `;
    }
}

// Opcional: Validación del formulario antes de enviar
document.addEventListener('DOMContentLoaded', function() {
    const formulario = document.querySelector('.formulario-registro');
    
    if (formulario) {
        formulario.addEventListener('submit', function(evento) {
            evento.preventDefault(); // Evita el envío por defecto
            
            // Obtener valores de los campos
            const email = document.getElementById('email').value;
            const nombre = document.getElementById('nombre').value;
            const contraseña = document.getElementById('contraseña').value;
            
            // Validaciones básicas
            if (contraseña.length < 6) {
                alert('La contraseña debe tener al menos 6 caracteres');
                return;
            }
            
            // Aquí puedes agregar más validaciones o enviar datos al servidor
            console.log('Datos del formulario:', {
                email: email,
                nombre: nombre,
                contraseña: contraseña
            });
            
            alert('Registro exitoso');
            // formulario.submit(); // Descomentar para enviar el formulario
        });
    }
});