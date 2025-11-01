document.addEventListener('DOMContentLoaded', function() {
    
    // MENÚ DESPLEGABLE - Solo activo en móvil (< 768px)
    const botonMenu = document.getElementById('boton-menu');
    const menuLateral = document.getElementById('menu-lateral');
    const overlayMenu = document.getElementById('overlay-menu');
    const itemsMenu = document.querySelectorAll('.item-menu');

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
        botonMenu.addEventListener('click', function(e) {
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
        item.addEventListener('click', function(e) {
            itemsMenu.forEach(i => i.classList.remove('activo'));
            this.classList.add('activo');
            // Solo cerrar menú en móvil
            if (esMobile()) {
                cerrarMenu();
            }
            console.log('Navegando a:', this.textContent.trim());
        });
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && menuLateral.classList.contains('abierto') && esMobile()) {
            cerrarMenu();
        }
    });

    // Limpiar clases al cambiar tamaño de ventana
    window.addEventListener('resize', function() {
        if (!esMobile()) {
            cerrarMenu();
        }
    });

    // NOTIFICACIONES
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

    window.mostrarNotificacion = function(mensaje, tipo) {
        if (!notificacion || !mensajeEl) {
            alert(mensaje); 
            return;
        }

        if (timeoutId) {
            clearTimeout(timeoutId);
        }
        
        mensajeEl.textContent = mensaje;
        notificacion.classList.remove('success', 'error');
        notificacion.classList.add(tipo);
        notificacion.classList.add('mostrar');
        
        timeoutId = setTimeout(ocultarNotificacion, 5000);
    }

    if (cerrarBtn) {
        cerrarBtn.addEventListener('click', ocultarNotificacion);
    }

    // ANIMACIÓN ESTADÍSTICAS
    const tarjetasEstadistica = document.querySelectorAll('.tarjeta-estadistica');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 100);
            }
        });
    }, { threshold: 0.1 });
    
    tarjetasEstadistica.forEach(tarjeta => {
        tarjeta.style.opacity = '0';
        tarjeta.style.transform = 'translateY(20px)';
        tarjeta.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(tarjeta);
    });
});

// FUNCIONES GLOBALES DE EDICIÓN

// Variable para almacenar la sección actual en edición
let seccionActual = null;

window.activarEdicion = function(seccion) {
    const contenido = document.getElementById('contenido-' + seccion);
    const botones = document.getElementById('botones-' + seccion);
    
    if (!contenido || !botones) return;
    
    const valoresCampo = contenido.querySelectorAll('.valor-campo');
    const inputsEdicion = contenido.querySelectorAll('.input-edicion');
    
    valoresCampo.forEach(valor => {
        valor.style.display = 'none';
    });
    
    inputsEdicion.forEach(input => {
        input.style.display = 'block';
    });
    
    botones.style.display = 'flex';
    console.log('Modo de edición activado para: ' + seccion);
}

window.cancelarEdicion = function(seccion) {
    seccionActual = seccion;
    const modal = document.getElementById('modal-confirmacion');
    if (modal) {
        modal.classList.add('activo');
        document.body.style.overflow = 'hidden';
    }
}

// Función para confirmar la cancelación
function confirmarCancelacion() {
    const seccion = seccionActual;
    const contenido = document.getElementById('contenido-' + seccion);
    const botones = document.getElementById('botones-' + seccion);
    
    if (!contenido || !botones) return;
    
    const valoresCampo = contenido.querySelectorAll('.valor-campo');
    const inputsEdicion = contenido.querySelectorAll('.input-edicion');
    
    inputsEdicion.forEach(input => {
        const campo = input.getAttribute('data-campo');
        const valorOriginal = contenido.querySelector('.valor-campo[data-campo="' + campo + '"]');
        
        if (valorOriginal) {
            if (input.tagName === 'SELECT') {
                input.value = valorOriginal.textContent.trim();
            } else {
                input.value = valorOriginal.textContent.trim();
            }
        }
        
        input.style.display = 'none';
        input.style.borderColor = '#d1d1d1';
    });
    
    valoresCampo.forEach(valor => {
        valor.style.display = 'block';
    });
    
    botones.style.display = 'none';
    cerrarModal();
    console.log('Edición cancelada para: ' + seccion);
}

// Función para cerrar el modal
function cerrarModal() {
    const modal = document.getElementById('modal-confirmacion');
    if (modal) {
        modal.classList.remove('activo');
        document.body.style.overflow = '';
    }
    seccionActual = null;
}

// Event listeners para los botones del modal
document.addEventListener('DOMContentLoaded', function() {
    const btnVolver = document.getElementById('btn-volver');
    const btnConfirmarCancelar = document.getElementById('btn-confirmar-cancelar');
    const modal = document.getElementById('modal-confirmacion');
    
    if (btnVolver) {
        btnVolver.addEventListener('click', cerrarModal);
    }
    
    if (btnConfirmarCancelar) {
        btnConfirmarCancelar.addEventListener('click', confirmarCancelacion);
    }
    
    // Cerrar modal al hacer clic fuera
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                cerrarModal();
            }
        });
    }
    
    // Cerrar modal con tecla Escape
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal && modal.classList.contains('activo')) {
            cerrarModal();
        }
    });
});

window.guardarCambios = function(seccion) {
    const contenido = document.getElementById('contenido-' + seccion);
    const botones = document.getElementById('botones-' + seccion);
    
    if (!contenido || !botones) return;
    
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
    
    inputsEdicion.forEach(input => {
        const campo = input.getAttribute('data-campo');
        const valorElemento = contenido.querySelector('.valor-campo[data-campo="' + campo + '"]');
        
        if (valorElemento) {
            valorElemento.textContent = input.value.trim();
        }
    });
    
    const valoresCampo = contenido.querySelectorAll('.valor-campo');
    
    inputsEdicion.forEach(input => {
        input.style.display = 'none';
    });
    
    valoresCampo.forEach(valor => {
        valor.style.display = 'block';
    });
    
    botones.style.display = 'none';
    
    window.mostrarNotificacion('¡Cambios guardados exitosamente!', 'success');
    
    console.log('Datos guardados para ' + seccion + ':', datosActualizados);
}