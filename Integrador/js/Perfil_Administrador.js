// Tu código JS original tenía múltiples 'DOMContentLoaded', lo cual no es ideal.
// Los he combinado en uno solo.

// Variable global para la sección en edición (para el modal)
let seccionActual = null;

// --- FUNCIONES GLOBALES DE EDICIÓN ---
// (Las pongo aquí para que sean accesibles globalmente, como en tu código original)

function activarEdicion(seccion) {
    const contenido = document.getElementById('contenido-' + seccion);
    const botones = document.getElementById('botones-' + seccion);
    const botonEditar = document.getElementById('btn-editar-' + seccion); // ID corregido
    
    if (!contenido || !botones || !botonEditar) return;
    
    contenido.querySelectorAll('.valor-campo').forEach(valor => valor.style.display = 'none');
    contenido.querySelectorAll('.input-edicion').forEach(input => input.style.display = 'block');
    
    botones.style.display = 'flex';
    botonEditar.style.display = 'none'; // Ocultar el botón de editar
    console.log('Modo de edición activado para: ' + seccion);
}

function cancelarEdicion(seccion) {
    seccionActual = seccion;
    const modal = document.getElementById('modal-confirmacion');
    if (modal) {
        modal.classList.add('activo');
        document.body.style.overflow = 'hidden';
    }
}

function confirmarCancelacion() {
    const seccion = seccionActual;
    const contenido = document.getElementById('contenido-' + seccion);
    const botones = document.getElementById('botones-' + seccion);
    const botonEditar = document.getElementById('btn-editar-' + seccion); // ID corregido
    
    if (!contenido || !botones || !botonEditar) return;
    
    const valoresCampo = contenido.querySelectorAll('.valor-campo');
    const inputsEdicion = contenido.querySelectorAll('.input-edicion');
    
    inputsEdicion.forEach(input => {
        const campo = input.getAttribute('data-campo');
        const valorOriginal = contenido.querySelector('.valor-campo[data-campo="' + campo + '"]');
        
        if (valorOriginal) {
            input.value = valorOriginal.textContent.trim();
        }
        
        input.style.display = 'none';
        input.style.borderColor = '#d1d1d1';
    });
    
    valoresCampo.forEach(valor => valor.style.display = 'block');
    
    botones.style.display = 'none';
    botonEditar.style.display = 'block'; // Mostrar el botón de editar
    cerrarModal();
    console.log('Edición cancelada para: ' + seccion);
}

function cerrarModal() {
    const modal = document.getElementById('modal-confirmacion');
    if (modal) {
        modal.classList.remove('activo');
        document.body.style.overflow = '';
    }
    seccionActual = null;
}

function guardarCambios(seccion) {
    const contenido = document.getElementById('contenido-' + seccion);
    const botones = document.getElementById('botones-' + seccion);
    const botonEditar = document.getElementById('btn-editar-' + seccion); // ID corregido
    
    if (!contenido || !botones || !botonEditar) return;
    
    const inputsEdicion = contenido.querySelectorAll('.input-edicion');
    let todosValidos = true;
    let datosActualizados = {};
    
    inputsEdicion.forEach(input => {
        const valor = input.value.trim();
        const campo = input.getAttribute('data-campo');
        
        if (valor === '') {
            todosValidos = false;
            input.style.borderColor = '#e74c3c';
        } else {
            input.style.borderColor = '#d1d1d1';
            datosActualizados[campo] = valor;
        }
    });
    
    if (!todosValidos) {
        window.mostrarNotificacion('Por favor completa todos los campos marcados', 'error');
        return;
    }
    
    // Actualizar los <p> con los nuevos valores de los <input>
    inputsEdicion.forEach(input => {
        const campo = input.getAttribute('data-campo');
        const valorElemento = contenido.querySelector('.valor-campo[data-campo="' + campo + '"]');
        
        if (valorElemento) {
            valorElemento.textContent = input.value.trim();
        }
    });
    
    const valoresCampo = contenido.querySelectorAll('.valor-campo');
    
    inputsEdicion.forEach(input => input.style.display = 'none');
    valoresCampo.forEach(valor => valor.style.display = 'block');
    
    botones.style.display = 'none';
    botonEditar.style.display = 'block';
    
    window.mostrarNotificacion('¡Cambios guardados exitosamente!', 'success');
    console.log('Datos guardados para ' + seccion + ':', datosActualizados);
}

// --- LÓGICA PRINCIPAL ---
document.addEventListener('DOMContentLoaded', () => {

    // --- Lógica del Menú Hamburguesa ---
    const botonMenu = document.getElementById('boton-menu');
    const menuLateral = document.getElementById('menu-lateral');
    const overlayMenu = document.getElementById('overlay-menu');
    const itemsMenu = document.querySelectorAll('.item-menu');
    const btnLogout = document.getElementById('logout-button'); // <- BOTÓN LOGOUT

    function esMobile() {
        return window.innerWidth <= 768;
    }

    function abrirMenu() {
        if (esMobile()) {
            menuLateral.classList.add('abierto');
            overlayMenu.classList.add('activo');
            botonMenu.classList.add('activo');
            document.body.style.overflow = 'hidden';
        }
    }

    function cerrarMenu() {
        menuLateral.classList.remove('abierto');
        overlayMenu.classList.remove('activo');
        botonMenu.classList.remove('activo');
        document.body.style.overflow = '';
    }

    if (botonMenu) {
        botonMenu.addEventListener('click', (e) => {
            e.stopPropagation();
            if (menuLateral.classList.contains('abierto')) {
                cerrarMenu();
            } else {
                abrirMenu();
            }
        });
    }

    if (overlayMenu) {
        overlayMenu.addEventListener('click', cerrarMenu);
    }

    itemsMenu.forEach(item => {
        // No agregamos listener de navegación al botón de logout
        if (item.id !== 'logout-button') {
            item.addEventListener('click', (e) => {
                // Tu código original para la navegación
                itemsMenu.forEach(i => i.classList.remove('activo'));
                item.classList.add('activo');
                
                if (esMobile()) {
                    cerrarMenu();
                }
                // No prevenimos el default, para que el <a href="..."> funcione
            });
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menuLateral.classList.contains('abierto') && esMobile()) {
            cerrarMenu();
        }
    });

    window.addEventListener('resize', () => {
        if (!esMobile()) {
            cerrarMenu();
        }
    });

    // --- Lógica de Cerrar Sesión (NUEVO) ---
    if (btnLogout) {
        btnLogout.addEventListener('click', (e) => {
            e.preventDefault();
            if (confirm('¿Estás seguro de que deseas cerrar la sesión?')) {
                // Borra los datos de sesión del admin
                localStorage.removeItem('afgcorporacion_admin_perfil'); // (Ajusta esta 'key' si es necesario)
                // Redirige al login
                window.location.href = '../paginas/Rol_Usuario.html';
            }
        });
    }

    // --- Lógica de Notificaciones ---
    const notificacion = document.getElementById('mi-notificacion');
    const mensajeEl = document.getElementById('notificacion-mensaje');
    const cerrarBtn = document.getElementById('notificacion-cerrar');
    let timeoutId = null;

    function ocultarNotificacion() {
        if (notificacion) {
            notificacion.classList.remove('mostrar');
        }
        if (timeoutId) {
            clearTimeout(timeoutId);
            timeoutId = null;
        }
    }

    // Hacemos la función global para que la puedas llamar desde 'guardarCambios'
    window.mostrarNotificacion = function(mensaje, tipo = 'success') { // 'success' o 'error'
        if (!notificacion || !mensajeEl) {
            alert(mensaje); 
            return;
        }
        if (timeoutId) {
            clearTimeout(timeoutId);
        }
        
        mensajeEl.textContent = mensaje;
        notificacion.classList.remove('success', 'error');
        if (tipo === 'error') {
            notificacion.classList.add('error');
        } else {
            notificacion.classList.remove('error');
        }
        notificacion.classList.add('mostrar');
        
        timeoutId = setTimeout(ocultarNotificacion, 5000);
    }

    if (cerrarBtn) {
        cerrarBtn.addEventListener('click', ocultarNotificacion);
    }

    // --- Lógica de Edición de Perfil (Listeners) ---
    
    // Asignar IDs a los botones de editar si no los tienen
    const btnEditarDatosPersonales = document.querySelector('#contenido-datos-personales').parentElement.querySelector('.boton-editar');
    btnEditarDatosPersonales.id = 'btn-editar-datos-personales';

    const btnEditarInfoContacto = document.querySelector('#contenido-informacion-contacto').parentElement.querySelector('.boton-editar');
    btnEditarInfoContacto.id = 'btn-editar-informacion-contacto';
    
    // Referencias a elementos
    const btnCancelarDatosPersonales = document.getElementById('btn-cancelar-datos-personales');
    const btnGuardarDatosPersonales = document.getElementById('btn-guardar-datos-personales');
    const btnCancelarInfoContacto = document.getElementById('btn-cancelar-informacion-contacto');
    const btnGuardarInfoContacto = document.getElementById('btn-guardar-informacion-contacto');

    const modalConfirmacion = document.getElementById('modal-confirmacion');
    const btnVolverModal = document.getElementById('btn-volver');
    const btnConfirmarCancelarModal = document.getElementById('btn-confirmar-cancelar');

    // Botones de Editar
    if (btnEditarDatosPersonales) {
        btnEditarDatosPersonales.onclick = () => activarEdicion('datos-personales');
    }
    if (btnEditarInfoContacto) {
        btnEditarInfoContacto.onclick = () => activarEdicion('informacion-contacto');
    }
    // Botones de Cancelar
    if (btnCancelarDatosPersonales) {
        btnCancelarDatosPersonales.onclick = () => cancelarEdicion('datos-personales');
    }
    if (btnCancelarInfoContacto) {
        btnCancelarInfoContacto.onclick = () => cancelarEdicion('informacion-contacto');
    }
    // Botones de Guardar
    if (btnGuardarDatosPersonales) {
        btnGuardarDatosPersonales.onclick = () => guardarCambios('datos-personales');
    }
    if (btnGuardarInfoContacto) {
        btnGuardarInfoContacto.onclick = () => guardarCambios('informacion-contacto');
    }

    // Listeners del Modal de Cancelación
    if (btnVolverModal) {
        btnVolverModal.addEventListener('click', cerrarModal);
    }
    if (btnConfirmarCancelarModal) {
        btnConfirmarCancelarModal.addEventListener('click', confirmarCancelacion);
    }
    if (modalConfirmacion) {
        modalConfirmacion.addEventListener('click', (e) => {
            if (e.target === modalConfirmacion) cerrarModal();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modalConfirmacion && modalConfirmacion.classList.contains('activo')) {
            cerrarModal();
        }
    });

    // Lógica de Carga de Foto (simulada)
    const inputFoto = document.getElementById('input-foto');
    const imagenPerfil = document.getElementById('imagen-perfil');
    if (inputFoto && imagenPerfil) {
        inputFoto.addEventListener('change', (event) => {
            const file = event.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    imagenPerfil.src = e.target.result;
                    mostrarNotificacion('Foto de perfil actualizada.', 'success');
                };
                reader.readAsDataURL(file);
            }
        });
    }

    console.log('✅ Perfil Administrador cargado correctamente');
});