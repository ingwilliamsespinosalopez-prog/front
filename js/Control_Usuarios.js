document.addEventListener('DOMContentLoaded', function() {
    
    // ===== MENÚ LATERAL =====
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
            if (esMobile()) {
                cerrarMenu();
            }
        });
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && menuLateral.classList.contains('abierto') && esMobile()) {
            cerrarMenu();
        }
    });

    window.addEventListener('resize', function() {
        if (!esMobile()) {
            cerrarMenu();
        }
    });

    // ===== TABS =====
    const tabsBotones = document.querySelectorAll('.tab-boton');
    const tabsPaneles = document.querySelectorAll('.tab-panel');

    tabsBotones.forEach(boton => {
        boton.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // Desactivar todos los tabs
            tabsBotones.forEach(btn => btn.classList.remove('activo'));
            tabsPaneles.forEach(panel => panel.classList.remove('activo'));
            
            // Activar el tab seleccionado
            this.classList.add('activo');
            document.getElementById('panel-' + tabId).classList.add('activo');
            
            console.log('Tab cambiado a:', tabId);
        });
    });

    // ===== NOTIFICACIÓN BANNER =====
    const notificacionBanner = document.getElementById('notificacion-banner');
    const notificacionMensaje = document.getElementById('notificacion-mensaje');
    const cerrarNotificacion = document.getElementById('cerrar-notificacion');
    let timeoutNotificacion = null;

    function mostrarNotificacion(mensaje) {
        if (!notificacionBanner || !notificacionMensaje) return;
        
        if (timeoutNotificacion) {
            clearTimeout(timeoutNotificacion);
        }
        
        notificacionMensaje.textContent = mensaje;
        notificacionBanner.classList.add('mostrar');
        
        timeoutNotificacion = setTimeout(() => {
            ocultarNotificacion();
        }, 5000);
    }

    function ocultarNotificacion() {
        if (notificacionBanner) {
            notificacionBanner.classList.remove('mostrar');
        }
        if (timeoutNotificacion) {
            clearTimeout(timeoutNotificacion);
            timeoutNotificacion = null;
        }
    }

    if (cerrarNotificacion) {
        cerrarNotificacion.addEventListener('click', ocultarNotificacion);
    }

    // ===== MODALES =====
    const modalCrearUsuario = document.getElementById('modal-crear-usuario');
    const modalConfirmarCancelar = document.getElementById('modal-confirmar-cancelar');
    const modalDatosCorrectos = document.getElementById('modal-datos-correctos');
    
    const btnAgregarUsuario = document.getElementById('btn-agregar-usuario');
    const cerrarModalCrear = document.getElementById('cerrar-modal-crear');
    const btnCancelarCrear = document.getElementById('btn-cancelar-crear');
    const formCrearUsuario = document.getElementById('form-crear-usuario');
    
    const btnVolver = document.getElementById('btn-volver');
    const btnConfirmarCancelar = document.getElementById('btn-confirmar-cancelar');
    
    const btnRevisar = document.getElementById('btn-revisar');
    const btnConfirmarCrear = document.getElementById('btn-confirmar-crear');

    // Función para abrir modal
    function abrirModal(modal) {
        if (modal) {
            modal.classList.add('activo');
            document.body.style.overflow = 'hidden';
        }
    }

    // Función para cerrar modal
    function cerrarModal(modal) {
        if (modal) {
            modal.classList.remove('activo');
            document.body.style.overflow = '';
        }
    }

    // Abrir modal de crear usuario
    if (btnAgregarUsuario) {
        btnAgregarUsuario.addEventListener('click', function() {
            abrirModal(modalCrearUsuario);
        });
    }

    // Cerrar modal de crear usuario con X
    if (cerrarModalCrear) {
        cerrarModalCrear.addEventListener('click', function() {
            abrirModal(modalConfirmarCancelar);
        });
    }

    // Botón cancelar en formulario
    if (btnCancelarCrear) {
        btnCancelarCrear.addEventListener('click', function() {
            abrirModal(modalConfirmarCancelar);
        });
    }

    // Modal confirmar cancelar - Botón Volver
    if (btnVolver) {
        btnVolver.addEventListener('click', function() {
            cerrarModal(modalConfirmarCancelar);
        });
    }

    // Modal confirmar cancelar - Botón Sí, cancelar
    if (btnConfirmarCancelar) {
        btnConfirmarCancelar.addEventListener('click', function() {
            cerrarModal(modalConfirmarCancelar);
            cerrarModal(modalCrearUsuario);
            limpiarFormulario();
            console.log('Creación de usuario cancelada');
        });
    }

    // Submit del formulario
    if (formCrearUsuario) {
        formCrearUsuario.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const usuario = document.getElementById('input-usuario').value;
            const rol = document.getElementById('input-rol').value;
            const password = document.getElementById('input-password').value;
            
            if (!usuario || !password) {
                alert('Por favor completa todos los campos');
                return;
            }
            
            // Mostrar modal de confirmación de datos
            abrirModal(modalDatosCorrectos);
        });
    }

    // Modal datos correctos - Botón Revisar
    if (btnRevisar) {
        btnRevisar.addEventListener('click', function() {
            cerrarModal(modalDatosCorrectos);
        });
    }

    // Modal datos correctos - Botón Aceptar
    if (btnConfirmarCrear) {
        btnConfirmarCrear.addEventListener('click', function() {
            cerrarModal(modalDatosCorrectos);
            cerrarModal(modalCrearUsuario);
            
            // Obtener datos del formulario
            const usuario = document.getElementById('input-usuario').value;
            const rol = document.getElementById('input-rol').value;
            
            // Agregar usuario a la tabla correspondiente
            agregarUsuarioATabla(usuario, rol);
            
            // Mostrar notificación
            const tipoUsuario = rol === 'asesor' ? 'asesor' : 'cliente';
            mostrarNotificacion('Se agregó el ' + tipoUsuario + ' correctamente');
            
            // Limpiar formulario
            limpiarFormulario();
            
            console.log('Usuario creado exitosamente');
        });
    }

    // Función para limpiar formulario
    function limpiarFormulario() {
        if (formCrearUsuario) {
            document.getElementById('input-usuario').value = '';
            document.getElementById('input-rol').value = 'asesor';
            document.getElementById('input-password').value = '';
        }
    }

    // Función para agregar usuario a la tabla
    function agregarUsuarioATabla(nombreUsuario, rol) {
        const tablaId = rol === 'asesor' ? 'tbody-asesores' : 'tbody-clientes';
        const tbody = document.getElementById(tablaId);
        
        if (!tbody) return;
        
        // Generar ID
        const filas = tbody.querySelectorAll('tr').length;
        const prefijo = rol === 'asesor' ? 'A' : 'C';
        const nuevoId = prefijo + '-' + String(filas + 1).padStart(2, '0');
        
        // Generar iniciales
        const iniciales = nombreUsuario.split(' ').map(palabra => palabra[0]).join('').substring(0, 2).toUpperCase();
        
        // Generar color aleatorio
        const colores = ['#1a6b8a', '#0891b2', '#0e7490', '#155e75', '#059669', '#10b981', '#34d399'];
        const colorAleatorio = colores[Math.floor(Math.random() * colores.length)];
        
        // Crear fila
        const nuevaFila = document.createElement('tr');
        nuevaFila.innerHTML = `
            <td>${nuevoId}</td>
            <td>
                <div class="celda-usuario">
                    <div class="avatar-usuario" style="background-color: ${colorAleatorio};">${iniciales}</div>
                    <span>${nombreUsuario}</span>
                </div>
            </td>
            <td><span class="badge-rol ${rol === 'cliente' ? 'badge-cliente' : ''}">${rol === 'asesor' ? 'Asesor' : 'Cliente'}</span></td>
            <td><span class="badge-estado activo">Activo</span></td>
            <td>
                <div class="acciones">
                    <button class="btn-accion btn-ver" title="Ver">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                            <circle cx="12" cy="12" r="3"></circle>
                        </svg>
                    </button>
                    <button class="btn-accion btn-eliminar" title="Eliminar">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                </div>
            </td>
        `;
        
        tbody.appendChild(nuevaFila);
        
        // Actualizar estadísticas
        actualizarEstadisticas();
        
        // Agregar event listeners a los nuevos botones
        agregarEventListenersBotones(nuevaFila);
    }

    // Función para actualizar estadísticas
    function actualizarEstadisticas() {
        const totalAsesores = document.querySelectorAll('#tbody-asesores tr').length;
        const totalClientes = document.querySelectorAll('#tbody-clientes tr').length;
        const totalUsuarios = totalAsesores + totalClientes;
        
        const activosAsesores = document.querySelectorAll('#tbody-asesores .badge-estado.activo').length;
        const activosClientes = document.querySelectorAll('#tbody-clientes .badge-estado.activo').length;
        const totalActivos = activosAsesores + activosClientes;
        
        const totalInactivos = totalUsuarios - totalActivos;
        
        document.getElementById('total-usuarios').textContent = totalUsuarios;
        document.getElementById('usuarios-activos').textContent = totalActivos;
        document.getElementById('usuarios-inactivos').textContent = totalInactivos;
    }

    // Función para agregar event listeners a los botones de acción
    function agregarEventListenersBotones(fila) {
        const btnVer = fila.querySelector('.btn-ver');
        const btnEliminar = fila.querySelector('.btn-eliminar');
        
        if (btnVer) {
            btnVer.addEventListener('click', function() {
                const nombreUsuario = fila.querySelector('.celda-usuario span').textContent;
                alert('Ver detalles de: ' + nombreUsuario);
            });
        }
        
        if (btnEliminar) {
            btnEliminar.addEventListener('click', function() {
                const nombreUsuario = fila.querySelector('.celda-usuario span').textContent;
                if (confirm('¿Estás seguro de que deseas eliminar a ' + nombreUsuario + '?')) {
                    fila.remove();
                    actualizarEstadisticas();
                    mostrarNotificacion('Usuario eliminado correctamente');
                }
            });
        }
    }

    // Agregar event listeners a botones existentes
    document.querySelectorAll('.btn-ver').forEach(btn => {
        btn.addEventListener('click', function() {
            const fila = this.closest('tr');
            const nombreUsuario = fila.querySelector('.celda-usuario span').textContent;
            alert('Ver detalles de: ' + nombreUsuario);
        });
    });

    document.querySelectorAll('.btn-eliminar').forEach(btn => {
        btn.addEventListener('click', function() {
            const fila = this.closest('tr');
            const nombreUsuario = fila.querySelector('.celda-usuario span').textContent;
            if (confirm('¿Estás seguro de que deseas eliminar a ' + nombreUsuario + '?')) {
                fila.remove();
                actualizarEstadisticas();
                mostrarNotificacion('Usuario eliminado correctamente');
            }
        });
    });

    // ===== BUSCADOR =====
    const inputsBuscar = document.querySelectorAll('.input-buscar');
    
    inputsBuscar.forEach(input => {
        input.addEventListener('input', function() {
            const termino = this.value.toLowerCase();
            const panel = this.closest('.tab-panel');
            const filas = panel.querySelectorAll('tbody tr');
            
            filas.forEach(fila => {
                const texto = fila.textContent.toLowerCase();
                if (texto.includes(termino)) {
                    fila.style.display = '';
                } else {
                    fila.style.display = 'none';
                }
            });
        });
    });

    // ===== FILTRO DE ESTADO =====
    const filtrosEstado = document.querySelectorAll('.filtro-estado');
    
    filtrosEstado.forEach(select => {
        select.addEventListener('change', function() {
            const estado = this.value;
            const panel = this.closest('.tab-panel');
            const filas = panel.querySelectorAll('tbody tr');
            
            filas.forEach(fila => {
                if (estado === 'todos') {
                    fila.style.display = '';
                } else {
                    const badgeEstado = fila.querySelector('.badge-estado');
                    if (badgeEstado && badgeEstado.classList.contains(estado)) {
                        fila.style.display = '';
                    } else {
                        fila.style.display = 'none';
                    }
                }
            });
        });
    });

    // Cerrar modales con tecla Escape
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            if (modalDatosCorrectos && modalDatosCorrectos.classList.contains('activo')) {
                cerrarModal(modalDatosCorrectos);
            } else if (modalConfirmarCancelar && modalConfirmarCancelar.classList.contains('activo')) {
                cerrarModal(modalConfirmarCancelar);
            } else if (modalCrearUsuario && modalCrearUsuario.classList.contains('activo')) {
                abrirModal(modalConfirmarCancelar);
            }
        }
    });

    // Cerrar modales al hacer clic fuera
    [modalCrearUsuario, modalConfirmarCancelar, modalDatosCorrectos].forEach(modal => {
        if (modal) {
            modal.addEventListener('click', function(e) {
                if (e.target === modal) {
                    if (modal === modalCrearUsuario) {
                        abrirModal(modalConfirmarCancelar);
                    } else {
                        cerrarModal(modal);
                    }
                }
            });
        }
    });

    console.log('Control de Usuarios inicializado correctamente');
});