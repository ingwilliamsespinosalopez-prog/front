document.addEventListener('DOMContentLoaded', function() {
    
    // ===== ELEMENTOS DEL DOM =====
    const botonHamburguesa = document.getElementById('boton-hamburguesa');
    const menuLateral = document.getElementById('menu-lateral');
    const overlayMenu = document.getElementById('overlay-menu');
    const enlacesMenu = document.querySelectorAll('.item-menu');
    
    // Calendario
    const calendarioDias = document.getElementById('calendario-dias');
    const mesAnio = document.getElementById('mes-anio');
    const btnMesAnterior = document.getElementById('mes-anterior');
    const btnMesSiguiente = document.getElementById('mes-siguiente');
    
    // Formulario
    const formularioCita = document.getElementById('formulario-cita');
    const tipoAsesoria = document.getElementById('tipo-asesoria');
    const horario = document.getElementById('horario');
    const asesor = document.getElementById('asesor');
    const notas = document.getElementById('notas');
    const btnAgendar = document.getElementById('btn-agendar');
    
    // Modal y notificación
    const modalConfirmar = document.getElementById('modal-confirmar');
    const btnCancelarModal = document.getElementById('btn-cancelar-modal');
    const btnAceptarModal = document.getElementById('btn-aceptar-modal');
    const notificacion = document.getElementById('notificacion');
    const cerrarNotificacion = document.getElementById('cerrar-notificacion');
    const nombreUsuario = document.getElementById('nombre-usuario');
    
    // Variables del calendario
    let fechaActual = new Date();
    let fechaSeleccionada = null;
    let datosFormulario = null;
    
    // ===== MENÚ HAMBURGUESA =====
    function esMobile() {
        return window.innerWidth <= 768;
    }
    
    function abrirMenu() {
        menuLateral.classList.add('abierto');
        overlayMenu.classList.add('activo');
        botonHamburguesa.classList.add('activo');
        document.body.style.overflow = 'hidden';
    }
    
    function cerrarMenu() {
        menuLateral.classList.remove('abierto');
        overlayMenu.classList.remove('activo');
        botonHamburguesa.classList.remove('activo');
        document.body.style.overflow = '';
    }
    
    if (botonHamburguesa) {
        botonHamburguesa.addEventListener('click', function(e) {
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
    
    enlacesMenu.forEach(enlace => {
        enlace.addEventListener('click', function() {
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
    
    // ===== CARGAR NOMBRE USUARIO =====
    function cargarNombreUsuario() {
        const datosGuardados = localStorage.getItem('afgcorporacion_cliente_perfil');
        if (datosGuardados) {
            const datos = JSON.parse(datosGuardados);
            if (nombreUsuario && datos.nombreCompleto) {
                nombreUsuario.textContent = datos.nombreCompleto;
            }
        }
    }
    
    // ===== CALENDARIO =====
    function renderizarCalendario() {
        calendarioDias.innerHTML = '';
        
        const anio = fechaActual.getFullYear();
        const mes = fechaActual.getMonth();
        
        // Actualizar título
        const nombresMeses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                             'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
        mesAnio.textContent = `${nombresMeses[mes]} ${anio}`;
        
        // Primer día del mes
        const primerDia = new Date(anio, mes, 1);
        const diaSemana = primerDia.getDay();
        
        // Último día del mes
        const ultimoDia = new Date(anio, mes + 1, 0);
        const diasEnMes = ultimoDia.getDate();
        
        // Días del mes anterior
        const ultimoDiaMesAnterior = new Date(anio, mes, 0).getDate();
        
        // Fecha actual para comparar
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        
        // Días del mes anterior
        for (let i = diaSemana - 1; i >= 0; i--) {
            const dia = crearDia(ultimoDiaMesAnterior - i, true, null);
            calendarioDias.appendChild(dia);
        }
        
        // Días del mes actual
        for (let dia = 1; dia <= diasEnMes; dia++) {
            const fechaDia = new Date(anio, mes, dia);
            fechaDia.setHours(0, 0, 0, 0);
            
            const esHoy = fechaDia.getTime() === hoy.getTime();
            const esSeleccionado = fechaSeleccionada && fechaDia.getTime() === fechaSeleccionada.getTime();
            const esPasado = fechaDia < hoy;
            
            const diaElement = crearDia(dia, false, fechaDia, esHoy, esSeleccionado, esPasado);
            calendarioDias.appendChild(diaElement);
        }
        
        // Días del siguiente mes
        const diasRestantes = 42 - calendarioDias.children.length;
        for (let dia = 1; dia <= diasRestantes; dia++) {
            const diaElement = crearDia(dia, true, null);
            calendarioDias.appendChild(diaElement);
        }
    }
    
    function crearDia(numero, otroMes, fecha, esHoy = false, esSeleccionado = false, esPasado = false) {
        const div = document.createElement('div');
        div.className = 'dia';
        div.textContent = numero;
        
        if (otroMes) {
            div.classList.add('otro-mes');
        } else {
            if (esHoy) {
                div.classList.add('hoy');
            }
            if (esSeleccionado) {
                div.classList.add('seleccionado');
            }
            if (esPasado) {
                div.classList.add('deshabilitado');
            }
            
            if (!esPasado) {
                div.addEventListener('click', function() {
                    fechaSeleccionada = fecha;
                    renderizarCalendario();
                });
            }
        }
        
        return div;
    }
    
    if (btnMesAnterior) {
        btnMesAnterior.addEventListener('click', function() {
            fechaActual.setMonth(fechaActual.getMonth() - 1);
            renderizarCalendario();
        });
    }
    
    if (btnMesSiguiente) {
        btnMesSiguiente.addEventListener('click', function() {
            fechaActual.setMonth(fechaActual.getMonth() + 1);
            renderizarCalendario();
        });
    }
    
    // ===== FORMULARIO =====
    function validarFormulario() {
        if (!fechaSeleccionada) {
            alert('Por favor selecciona una fecha del calendario');
            return false;
        }
        
        if (!tipoAsesoria.value) {
            alert('Por favor selecciona un tipo de asesoría');
            tipoAsesoria.focus();
            return false;
        }
        
        if (!horario.value) {
            alert('Por favor selecciona un horario');
            horario.focus();
            return false;
        }
        
        if (!asesor.value) {
            alert('Por favor selecciona un asesor');
            asesor.focus();
            return false;
        }
        
        return true;
    }
    
    if (formularioCita) {
        formularioCita.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (!validarFormulario()) {
                return;
            }
            
            // Guardar datos del formulario
            datosFormulario = {
                fecha: fechaSeleccionada,
                tipo: tipoAsesoria.value,
                horario: horario.value,
                asesor: asesor.value,
                notas: notas.value,
                estado: 'Pendiente'
            };
            
            // Abrir modal de confirmación
            abrirModal();
        });
    }
    
    // ===== MODAL DE CONFIRMACIÓN =====
    function abrirModal() {
        if (modalConfirmar) {
            modalConfirmar.classList.add('activo');
            document.body.style.overflow = 'hidden';
        }
    }
    
    function cerrarModalConfirmacion() {
        if (modalConfirmar) {
            modalConfirmar.classList.remove('activo');
            document.body.style.overflow = '';
        }
    }
    
    if (btnCancelarModal) {
        btnCancelarModal.addEventListener('click', cerrarModalConfirmacion);
    }
    
    if (btnAceptarModal) {
        btnAceptarModal.addEventListener('click', function() {
            cerrarModalConfirmacion();
            agendarCita();
        });
    }
    
    // Cerrar modal con ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modalConfirmar.classList.contains('activo')) {
            cerrarModalConfirmacion();
        }
    });
    
    // Cerrar modal al hacer click fuera
    if (modalConfirmar) {
        modalConfirmar.addEventListener('click', function(e) {
            if (e.target === modalConfirmar) {
                cerrarModalConfirmacion();
            }
        });
    }
    
    // ===== AGENDAR CITA =====
    function agendarCita() {
        // Formatear fecha
        const dia = String(datosFormulario.fecha.getDate()).padStart(2, '0');
        const mes = String(datosFormulario.fecha.getMonth() + 1).padStart(2, '0');
        const anio = datosFormulario.fecha.getFullYear();
        const fechaFormateada = `${dia}/${mes}/${anio}`;
        
        // Crear objeto de cita
        const cita = {
            fecha: fechaFormateada,
            hora: datosFormulario.horario,
            tipo: datosFormulario.tipo,
            asesor: datosFormulario.asesor,
            estado: 'Pendiente',
            notas: datosFormulario.notas || 'Sin notas adicionales'
        };
        
        // Guardar en localStorage
        let asesorias = [];
        const asesoríasGuardadas = localStorage.getItem('afgcorporacion_asesorias_cliente');
        if (asesoríasGuardadas) {
            asesorias = JSON.parse(asesoríasGuardadas);
        }
        
        asesorias.unshift(cita); // Agregar al inicio
        localStorage.setItem('afgcorporacion_asesorias_cliente', JSON.stringify(asesorias));
        
        // Mostrar notificación
        mostrarNotificacion();
        
        // Limpiar formulario
        formularioCita.reset();
        fechaSeleccionada = null;
        renderizarCalendario();
    }
    
    // ===== NOTIFICACIÓN =====
    function mostrarNotificacion() {
        if (notificacion) {
            notificacion.classList.add('mostrar');
            
            // Auto-ocultar después de 4 segundos
            setTimeout(() => {
                ocultarNotificacion();
            }, 4000);
        }
    }
    
    function ocultarNotificacion() {
        if (notificacion) {
            notificacion.classList.remove('mostrar');
        }
    }
    
    if (cerrarNotificacion) {
        cerrarNotificacion.addEventListener('click', ocultarNotificacion);
    }
    
    // ===== INICIALIZAR =====
    cargarNombreUsuario();
    renderizarCalendario();
    
    console.log('✅ Agendar Cita AFGCORPORACIÓN cargado correctamente');
});