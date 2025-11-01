document.addEventListener('DOMContentLoaded', function() {
    
    // ===== CONSTANTES =====
    const STORAGE_KEY_SOLICITUDES = 'afgcorporacion_solicitudes';
    
    // ===== ELEMENTOS DEL DOM =====
    const botonMenu = document.getElementById('boton-menu');
    const menuLateral = document.getElementById('menu-lateral');
    const overlayMenu = document.getElementById('overlay-menu');
    const itemsMenu = document.querySelectorAll('.item-menu');
    
    const pestanas = document.querySelectorAll('.pestana');
    const indicador = document.getElementById('indicador');
    const contenedorPestanas = document.querySelector('.contenedor-pestanas');
    const tbody = document.getElementById('tbody-citas');
    const mensajeVacio = document.getElementById('mensaje-vacio');
    
    const modalDetalles = document.getElementById('modal-detalles');
    const cerrarModal = document.getElementById('cerrar-modal');
    const contenidoModalDetalles = document.getElementById('contenido-modal-detalles');
    const modalFooterAcciones = document.getElementById('modal-footer-acciones');
    const badgeEstadoModal = document.getElementById('badge-estado-modal');
    
    let solicitudActual = null;

    // ===== MENÚ LATERAL =====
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
        item.addEventListener('click', function() {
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
        posicionarIndicador();
    });

    // ===== GESTIÓN DE SOLICITUDES =====
    
    function cargarSolicitudes() {
        const solicitudesGuardadas = localStorage.getItem(STORAGE_KEY_SOLICITUDES);
        return solicitudesGuardadas ? JSON.parse(solicitudesGuardadas) : [];
    }

    function guardarSolicitudes(solicitudes) {
        localStorage.setItem(STORAGE_KEY_SOLICITUDES, JSON.stringify(solicitudes));
    }

    function actualizarEstadoSolicitud(idSolicitud, nuevoEstado, notasAdmin = '') {
        const solicitudes = cargarSolicitudes();
        const solicitud = solicitudes.find(s => s.id === idSolicitud);
        
        if (solicitud) {
            solicitud.estado = nuevoEstado;
            solicitud.fechaRespuesta = new Date().toISOString();
            solicitud.notasAdmin = notasAdmin;
            guardarSolicitudes(solicitudes);
            return true;
        }
        return false;
    }

    // ===== RENDERIZAR TABLA =====
    function renderizarSolicitudes() {
        const solicitudes = cargarSolicitudes();
        tbody.innerHTML = '';
        
        if (solicitudes.length === 0) {
            tbody.style.display = 'none';
            mensajeVacio.style.display = 'block';
            actualizarEstadisticas();
            return;
        }
        
        tbody.style.display = '';
        mensajeVacio.style.display = 'none';
        
        // Ordenar por fecha (más recientes primero)
        solicitudes.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
        
        solicitudes.forEach(solicitud => {
            const fila = crearFilaSolicitud(solicitud);
            tbody.appendChild(fila);
        });
        
        actualizarEstadisticas();
        filtrarTabla('todas');
    }

    function crearFilaSolicitud(solicitud) {
        const tr = document.createElement('tr');
        tr.setAttribute('data-estado', solicitud.estado);
        tr.setAttribute('data-tipo', solicitud.tipo);
        tr.setAttribute('data-id', solicitud.id);
        
        const fechaObj = new Date(solicitud.fecha);
        const fechaFormateada = fechaObj.toLocaleDateString('es-MX', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
        
        const horaFormateada = fechaObj.toLocaleTimeString('es-MX', {
            hour: '2-digit',
            minute: '2-digit'
        });
        
        const tiposNombres = {
            'fiscal': 'Fiscal',
            'contable': 'Contable',
            'nomina': 'Nómina'
        };
        
        const nivelesNombres = {
            'ninguno': 'Sin conocimiento',
            'basico': 'Básico',
            'intermedio': 'Intermedio',
            'avanzado': 'Avanzado'
        };
        
        const estadosClases = {
            'pendiente': 'pendiente',
            'aceptada': 'confirmada',
            'rechazada': 'reagendada'
        };
        
        const estadosTexto = {
            'pendiente': 'Pendiente',
            'aceptada': 'Aceptada',
            'rechazada': 'Rechazada'
        };
        
        tr.innerHTML = `
            <td><span style="font-family: monospace; font-size: 12px; background: #f0f0f0; padding: 2px 6px; border-radius: 4px;">${solicitud.id}</span></td>
            <td>${solicitud.nombre}</td>
            <td>${solicitud.email}</td>
            <td>${tiposNombres[solicitud.tipo] || solicitud.tipo}</td>
            <td>${nivelesNombres[solicitud.nivelConocimiento] || solicitud.nivelConocimiento}</td>
            <td>${fechaFormateada} ${horaFormateada}</td>
            <td><span class="badge-estado ${estadosClases[solicitud.estado]}">${estadosTexto[solicitud.estado]}</span></td>
            <td>
                <div class="botones-accion-tabla">
                    ${solicitud.estado === 'pendiente' ? `
                        <button class="btn-aceptar-tabla" data-id="${solicitud.id}" title="Aceptar solicitud">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                        </button>
                        <button class="btn-rechazar-tabla" data-id="${solicitud.id}" title="Rechazar solicitud">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                        </button>
                    ` : `
                        <span style="font-size: 12px; color: #999;">Sin acciones</span>
                    `}
                </div>
            </td>
            <td>
                <button class="btn-detalles" data-id="${solicitud.id}" title="Ver detalles">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                </button>
            </td>
        `;
        
        // Event listener para el botón de detalles
        const btnDetalles = tr.querySelector('.btn-detalles');
        btnDetalles.addEventListener('click', function() {
            mostrarDetallesSolicitud(solicitud.id);
        });
        
        // Event listeners para botones de acción en tabla
        if (solicitud.estado === 'pendiente') {
            const btnAceptarTabla = tr.querySelector('.btn-aceptar-tabla');
            const btnRechazarTabla = tr.querySelector('.btn-rechazar-tabla');
            
            btnAceptarTabla.addEventListener('click', function(e) {
                e.stopPropagation();
                aceptarSolicitud(solicitud.id);
            });
            
            btnRechazarTabla.addEventListener('click', function(e) {
                e.stopPropagation();
                rechazarSolicitud(solicitud.id);
            });
        }
        
        return tr;
    }

    // ===== MODAL DE DETALLES =====
    function mostrarDetallesSolicitud(idSolicitud) {
        const solicitudes = cargarSolicitudes();
        const solicitud = solicitudes.find(s => s.id === idSolicitud);
        
        if (!solicitud) return;
        
        solicitudActual = solicitud;
        
        const fechaObj = new Date(solicitud.fecha);
        const fechaFormateada = fechaObj.toLocaleDateString('es-MX', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        const tiposNombres = {
            'fiscal': 'Asesoría Fiscal',
            'contable': 'Asesoría Contable',
            'nomina': 'Asesoría en Nómina'
        };
        
        const nivelesNombres = {
            'ninguno': 'Sin conocimiento del tema',
            'basico': 'Conocimiento básico',
            'intermedio': 'Conocimiento intermedio',
            'avanzado': 'Conocimiento avanzado'
        };
        
        const estadosTexto = {
            'pendiente': 'Pendiente',
            'aceptada': 'Aceptada',
            'rechazada': 'Rechazada'
        };
        
        const estadosClases = {
            'pendiente': 'pendiente',
            'aceptada': 'confirmada',
            'rechazada': 'reagendada'
        };
        
        // Actualizar badge de estado
        badgeEstadoModal.className = `badge-estado-modal ${estadosClases[solicitud.estado]}`;
        badgeEstadoModal.textContent = estadosTexto[solicitud.estado];
        
        // Contenido del modal
        contenidoModalDetalles.innerHTML = `
            <div class="grupo-info-modal">
                <div class="label-info-modal">ID de Solicitud</div>
                <div class="valor-info-modal" style="font-family: monospace; background: #f0f0f0; padding: 4px 8px; border-radius: 4px; display: inline-block;">${solicitud.id}</div>
            </div>
            
            <div class="grupo-info-modal">
                <div class="label-info-modal">Tipo de Asesoría</div>
                <div class="valor-info-modal">${tiposNombres[solicitud.tipo]}</div>
            </div>
            
            <div class="grupo-info-modal">
                <div class="label-info-modal">Nombre Completo</div>
                <div class="valor-info-modal">${solicitud.nombre}</div>
            </div>
            
            <div class="grupo-info-modal">
                <div class="label-info-modal">Correo Electrónico</div>
                <div class="valor-info-modal">${solicitud.email}</div>
            </div>
            
            <div class="grupo-info-modal">
                <div class="label-info-modal">Teléfono</div>
                <div class="valor-info-modal">${solicitud.telefono}</div>
            </div>
            
            <div class="grupo-info-modal">
                <div class="label-info-modal">Empresa</div>
                <div class="valor-info-modal">${solicitud.empresa || 'No especificado'}</div>
            </div>
            
            <div class="grupo-info-modal">
                <div class="label-info-modal">Nivel de Conocimiento</div>
                <div class="valor-info-modal">${nivelesNombres[solicitud.nivelConocimiento]}</div>
            </div>
            
            <div class="grupo-info-modal">
                <div class="label-info-modal">Fecha de Solicitud</div>
                <div class="valor-info-modal">${fechaFormateada}</div>
            </div>
            
            ${solicitud.mensaje ? `
                <div class="grupo-info-modal grupo-mensaje-destacado">
                    <div class="label-info-modal">📝 Mensaje del Cliente</div>
                    <div class="valor-info-modal mensaje-cliente-destacado">${solicitud.mensaje}</div>
                </div>
            ` : `
                <div class="grupo-info-modal">
                    <div class="label-info-modal">📝 Mensaje del Cliente</div>
                    <div class="valor-info-modal" style="color: #999; font-style: italic;">El cliente no dejó ningún mensaje</div>
                </div>
            `}
            
            ${solicitud.notasAdmin ? `
                <div class="grupo-info-modal">
                    <div class="label-info-modal">Notas del Administrador</div>
                    <div class="valor-info-modal" style="white-space: pre-wrap; background: #fff8e1; padding: 12px; border-radius: 8px;">${solicitud.notasAdmin}</div>
                </div>
            ` : ''}
            
            ${solicitud.fechaRespuesta ? `
                <div class="grupo-info-modal">
                    <div class="label-info-modal">Fecha de Respuesta</div>
                    <div class="valor-info-modal">${new Date(solicitud.fechaRespuesta).toLocaleDateString('es-MX', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                    })}</div>
                </div>
            ` : ''}
        `;
        
        // Botones de acción según el estado
        if (solicitud.estado === 'pendiente') {
            modalFooterAcciones.innerHTML = `
                <button class="boton-rechazar-modal" id="btn-rechazar-solicitud">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="15" y1="9" x2="9" y2="15"></line>
                        <line x1="9" y1="9" x2="15" y2="15"></line>
                    </svg>
                    Rechazar
                </button>
                <button class="boton-aceptar-modal" id="btn-aceptar-solicitud">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    Aceptar
                </button>
            `;
            
            // Event listeners para los botones
            document.getElementById('btn-aceptar-solicitud').addEventListener('click', function() {
                aceptarSolicitud(solicitud.id);
            });
            
            document.getElementById('btn-rechazar-solicitud').addEventListener('click', function() {
                rechazarSolicitud(solicitud.id);
            });
        } else {
            modalFooterAcciones.innerHTML = `
                <button class="boton-cerrar-modal" onclick="document.getElementById('modal-detalles').classList.remove('activo'); document.body.style.overflow = '';">
                    Cerrar
                </button>
            `;
        }
        
        modalDetalles.classList.add('activo');
        document.body.style.overflow = 'hidden';
    }

    function cerrarModalDetalles() {
        modalDetalles.classList.remove('activo');
        document.body.style.overflow = '';
        solicitudActual = null;
    }

    if (cerrarModal) {
        cerrarModal.addEventListener('click', cerrarModalDetalles);
    }

    if (modalDetalles) {
        modalDetalles.addEventListener('click', function(e) {
            if (e.target === modalDetalles) {
                cerrarModalDetalles();
            }
        });
    }

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modalDetalles.classList.contains('activo')) {
            cerrarModalDetalles();
        }
    });

    // ===== ACEPTAR/RECHAZAR SOLICITUD =====
    function aceptarSolicitud(idSolicitud) {
        const solicitudes = cargarSolicitudes();
        const solicitud = solicitudes.find(s => s.id === idSolicitud);
        
        if (!solicitud) {
            mostrarNotificacion('Solicitud no encontrada', 'error');
            return;
        }
        
        mostrarModalConfirmacion(solicitud, 'aceptar');
    }

    function rechazarSolicitud(idSolicitud) {
        const solicitudes = cargarSolicitudes();
        const solicitud = solicitudes.find(s => s.id === idSolicitud);
        
        if (!solicitud) {
            mostrarNotificacion('Solicitud no encontrada', 'error');
            return;
        }
        
        mostrarModalConfirmacion(solicitud, 'rechazar');
    }

    // ===== MODAL DE CONFIRMACIÓN =====
    function mostrarModalConfirmacion(solicitud, accion) {
        const modalConfirmacion = document.getElementById('modal-confirmacion');
        const iconoConfirmacion = document.getElementById('icono-confirmacion');
        const tituloConfirmacion = document.getElementById('titulo-confirmacion');
        const infoClienteConfirmacion = document.getElementById('info-cliente-confirmacion');
        const labelNotas = document.getElementById('label-notas-admin');
        const textareaNotas = document.getElementById('textarea-notas-admin');
        const btnConfirmar = document.getElementById('btn-confirmar-accion');
        
        const tiposNombres = {
            'fiscal': 'Asesoría Fiscal',
            'contable': 'Asesoría Contable',
            'nomina': 'Asesoría en Nómina'
        };
        
        // Configurar según la acción
        if (accion === 'aceptar') {
            iconoConfirmacion.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
            `;
            iconoConfirmacion.className = 'icono-confirmacion icono-aceptar';
            tituloConfirmacion.textContent = '¿Aceptar Solicitud?';
            labelNotas.textContent = 'Notas para el cliente (opcional):';
            textareaNotas.placeholder = 'Ej: Te contactaremos en 24 horas para agendar tu cita...';
            btnConfirmar.textContent = 'Sí, Aceptar';
            btnConfirmar.className = 'btn-confirmar-accion btn-aceptar-confirmacion';
        } else {
            iconoConfirmacion.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="15" y1="9" x2="9" y2="15"></line>
                    <line x1="9" y1="9" x2="15" y2="15"></line>
                </svg>
            `;
            iconoConfirmacion.className = 'icono-confirmacion icono-rechazar';
            tituloConfirmacion.textContent = '¿Rechazar Solicitud?';
            labelNotas.textContent = 'Motivo del rechazo (opcional):';
            textareaNotas.placeholder = 'Ej: En este momento no contamos con disponibilidad...';
            btnConfirmar.textContent = 'Sí, Rechazar';
            btnConfirmar.className = 'btn-confirmar-accion btn-rechazar-confirmacion';
        }
        
        // Información del cliente
        infoClienteConfirmacion.innerHTML = `
            <div class="info-item-confirmacion">
                <span class="label-info-confirmacion">Cliente:</span>
                <span class="valor-info-confirmacion">${solicitud.nombre}</span>
            </div>
            <div class="info-item-confirmacion">
                <span class="label-info-confirmacion">Email:</span>
                <span class="valor-info-confirmacion">${solicitud.email}</span>
            </div>
            <div class="info-item-confirmacion">
                <span class="label-info-confirmacion">Teléfono:</span>
                <span class="valor-info-confirmacion">${solicitud.telefono}</span>
            </div>
            <div class="info-item-confirmacion">
                <span class="label-info-confirmacion">Tipo de Asesoría:</span>
                <span class="valor-info-confirmacion tipo-asesoria">${tiposNombres[solicitud.tipo]}</span>
            </div>
        `;
        
        // Limpiar textarea
        textareaNotas.value = '';
        
        // Mostrar modal
        modalConfirmacion.classList.add('activo');
        document.body.style.overflow = 'hidden';
        
        // Event listener para confirmar
        btnConfirmar.onclick = function() {
            const notas = textareaNotas.value.trim();
            const nuevoEstado = accion === 'aceptar' ? 'aceptada' : 'rechazada';
            
            if (actualizarEstadoSolicitud(solicitud.id, nuevoEstado, notas)) {
                const mensaje = accion === 'aceptar' 
                    ? `Solicitud ${solicitud.id} aceptada correctamente` 
                    : `Solicitud ${solicitud.id} rechazada`;
                
                mostrarNotificacion(mensaje, 'exito');
                cerrarModalConfirmacion();
                cerrarModalDetalles();
                renderizarSolicitudes();
            } else {
                mostrarNotificacion(`Error al ${accion} la solicitud`, 'error');
            }
        };
    }

    function cerrarModalConfirmacion() {
        const modalConfirmacion = document.getElementById('modal-confirmacion');
        modalConfirmacion.classList.remove('activo');
        document.body.style.overflow = '';
    }

    // Event listeners para modal de confirmación
    const btnCancelarConfirmacion = document.getElementById('btn-cancelar-confirmacion');
    const cerrarModalConfirmacionBtn = document.getElementById('cerrar-modal-confirmacion');
    const modalConfirmacionOverlay = document.getElementById('modal-confirmacion');

    if (btnCancelarConfirmacion) {
        btnCancelarConfirmacion.addEventListener('click', cerrarModalConfirmacion);
    }

    if (cerrarModalConfirmacionBtn) {
        cerrarModalConfirmacionBtn.addEventListener('click', cerrarModalConfirmacion);
    }

    if (modalConfirmacionOverlay) {
        modalConfirmacionOverlay.addEventListener('click', function(e) {
            if (e.target === modalConfirmacionOverlay) {
                cerrarModalConfirmacion();
            }
        });
    }

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modalConfirmacionOverlay.classList.contains('activo')) {
            cerrarModalConfirmacion();
        }
    });

    // ===== NOTIFICACIONES =====
    function mostrarNotificacion(mensaje, tipo = 'exito') {
        const colores = {
            'exito': 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            'error': 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
            'info': 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
        };
        
        const notificacion = document.createElement('div');
        notificacion.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${colores[tipo]};
            color: white;
            padding: 16px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 10000;
            animation: slideIn 0.3s ease;
            font-size: 14px;
            font-weight: 500;
        `;
        
        notificacion.textContent = mensaje;
        document.body.appendChild(notificacion);
        
        setTimeout(() => {
            notificacion.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(notificacion);
            }, 300);
        }, 3000);
    }

    // ===== PESTAÑAS =====
    function posicionarIndicador() {
        const pestanaActiva = document.querySelector('.pestana.activa');
        if (pestanaActiva && indicador && !esMobile()) {
            const rect = pestanaActiva.getBoundingClientRect();
            const contenedorRect = contenedorPestanas.getBoundingClientRect();
            
            indicador.style.width = rect.width + 'px';
            indicador.style.left = (rect.left - contenedorRect.left) + 'px';
        }
    }

    function cambiarPestana(pestana) {
        const filtro = pestana.getAttribute('data-filtro');
        
        pestanas.forEach(p => p.classList.remove('activa'));
        pestana.classList.add('activa');
        contenedorPestanas.setAttribute('data-activa', filtro);
        
        posicionarIndicador();
        filtrarTabla(filtro);
    }

    pestanas.forEach(pestana => {
        pestana.addEventListener('click', function() {
            cambiarPestana(this);
        });
    });

    // ===== FILTRAR TABLA =====
    function filtrarTabla(filtro) {
        const filas = tbody.querySelectorAll('tr');
        let filasVisibles = 0;
        
        filas.forEach(fila => {
            const estado = fila.getAttribute('data-estado');
            
            if (filtro === 'todas') {
                fila.style.display = '';
                filasVisibles++;
            } else if (estado === filtro) {
                fila.style.display = '';
                filasVisibles++;
            } else {
                fila.style.display = 'none';
            }
        });
        
        actualizarInfoPaginacion(filasVisibles, filas.length);
    }

    function actualizarInfoPaginacion(visibles, total) {
        const infoPaginacion = document.getElementById('info-paginacion');
        if (infoPaginacion) {
            infoPaginacion.textContent = `Mostrando ${visibles} de ${total} registros`;
        }
    }

    // ===== ACTUALIZAR ESTADÍSTICAS =====
    function actualizarEstadisticas() {
        const solicitudes = cargarSolicitudes();
        
        let totalCitas = solicitudes.length;
        let pendientes = solicitudes.filter(s => s.estado === 'pendiente').length;
        let confirmadas = solicitudes.filter(s => s.estado === 'aceptada').length;
        let reagendadas = solicitudes.filter(s => s.estado === 'rechazada').length;
        
        document.getElementById('total-citas').textContent = totalCitas;
        document.getElementById('pendientes').textContent = pendientes;
        document.getElementById('confirmadas').textContent = confirmadas;
        document.getElementById('reagendadas').textContent = reagendadas;
    }

    // ===== ANIMACIONES =====
    const tarjetasEstadistica = document.querySelectorAll('.tarjeta-estadistica-cita');
    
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

    // Agregar estilos de animación
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);

    // ===== INICIALIZACIÓN =====
    setTimeout(() => {
        posicionarIndicador();
    }, 100);

    renderizarSolicitudes();
    contenedorPestanas.setAttribute('data-activa', 'todas');

    // Escuchar cambios en localStorage (sincronización)
    window.addEventListener('storage', function(e) {
        if (e.key === STORAGE_KEY_SOLICITUDES) {
            renderizarSolicitudes();
        }
    });

    console.log('Control de Solicitudes inicializado correctamente');
    console.log('Solicitudes cargadas:', cargarSolicitudes().length);
});