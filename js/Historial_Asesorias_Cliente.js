document.addEventListener('DOMContentLoaded', function() {
    
    // ===== ELEMENTOS DEL DOM =====
    const botonHamburguesa = document.getElementById('boton-hamburguesa');
    const menuLateral = document.getElementById('menu-lateral');
    const overlayMenu = document.getElementById('overlay-menu');
    const enlacesMenu = document.querySelectorAll('.item-menu');
    const tbodyAsesorias = document.getElementById('tbody-asesorias');
    const filtroBuscar = document.getElementById('filtro-buscar');
    const filtroEstado = document.getElementById('filtro-estado');
    const nombreUsuario = document.getElementById('nombre-usuario');
    
    // ===== DATOS DE EJEMPLO =====
    let asesorias = [
        {
            fecha: '10/01/2024',
            hora: '10:00 AM',
            tipo: 'Declaración Anual',
            asesor: 'Lic. María González',
            estado: 'Completada',
            notas: 'Revisión de deducciones personales'
        },
        {
            fecha: '25/02/2024',
            hora: '3:00 PM',
            tipo: 'Facturación Electrónica',
            asesor: 'Lic. Carlos Méndez',
            estado: 'Completada',
            notas: 'Configuración de sistema de facturación'
        },
        {
            fecha: '15/02/2024',
            hora: '11:30 AM',
            tipo: 'Planeación Fiscal',
            asesor: 'Lic. María González',
            estado: 'Completada',
            notas: 'Estrategias de optimización fiscal'
        },
        {
            fecha: '05/02/2024',
            hora: '2:00 PM',
            tipo: 'Consulta General',
            asesor: 'Lic. Ana Rodríguez',
            estado: 'Completada',
            notas: 'Dudas sobre régimen fiscal'
        },
        {
            fecha: '20/01/2024',
            hora: '4:30 PM',
            tipo: 'Declaración Mensual',
            asesor: 'Lic. Carlos Méndez',
            estado: 'Completada',
            notas: 'Revisión de declaración provisional'
        }
    ];
    
    let asesoriasOriginales = [...asesorias];
    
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
    
    // Cerrar menú al hacer click en enlaces (solo móvil)
    enlacesMenu.forEach(enlace => {
        enlace.addEventListener('click', function() {
            if (esMobile()) {
                cerrarMenu();
            }
        });
    });
    
    // Cerrar menú con ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && menuLateral.classList.contains('abierto') && esMobile()) {
            cerrarMenu();
        }
    });
    
    // Ajustar menú al cambiar tamaño de ventana
    window.addEventListener('resize', function() {
        if (!esMobile()) {
            cerrarMenu();
        }
    });
    
    // ===== CARGAR NOMBRE DE USUARIO =====
    function cargarNombreUsuario() {
        const datosGuardados = localStorage.getItem('afgcorporacion_cliente_perfil');
        if (datosGuardados) {
            const datos = JSON.parse(datosGuardados);
            if (nombreUsuario && datos.nombreCompleto) {
                nombreUsuario.textContent = datos.nombreCompleto;
            }
        }
    }
    
    // ===== RENDERIZAR ASESORÍAS =====
    function renderizarAsesorias() {
        if (!tbodyAsesorias) return;
        
        tbodyAsesorias.innerHTML = '';
        
        if (asesorias.length === 0) {
            tbodyAsesorias.innerHTML = `
                <tr class="fila-vacia">
                    <td colspan="6">
                        <div class="mensaje-vacio">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                                <line x1="16" y1="2" x2="16" y2="6"></line>
                                <line x1="8" y1="2" x2="8" y2="6"></line>
                                <line x1="3" y1="10" x2="21" y2="10"></line>
                            </svg>
                            <p>📅 No se encontraron asesorías</p>
                            <p class="texto-secundario">Intenta ajustar los filtros de búsqueda</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }
        
        asesorias.forEach(asesoria => {
            const fila = crearFilaAsesoria(asesoria);
            tbodyAsesorias.appendChild(fila);
        });
    }
    
    // ===== CREAR FILA DE ASESORÍA =====
    function crearFilaAsesoria(asesoria) {
        const tr = document.createElement('tr');
        
        const estadoClase = asesoria.estado.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        
        tr.innerHTML = `
            <td><strong>${asesoria.fecha}</strong></td>
            <td>${asesoria.hora}</td>
            <td><strong>${asesoria.tipo}</strong></td>
            <td>${asesoria.asesor}</td>
            <td>
                <span class="badge-estado ${estadoClase}">${asesoria.estado}</span>
            </td>
            <td>${asesoria.notas}</td>
        `;
        
        return tr;
    }
    
    // ===== FILTRAR ASESORÍAS =====
    function filtrarAsesorias() {
        const textoBusqueda = filtroBuscar.value.toLowerCase().trim();
        const estadoSeleccionado = filtroEstado.value;
        
        asesorias = asesoriasOriginales.filter(asesoria => {
            // Filtro de búsqueda
            const cumpleBusqueda = textoBusqueda === '' || 
                asesoria.tipo.toLowerCase().includes(textoBusqueda) ||
                asesoria.asesor.toLowerCase().includes(textoBusqueda) ||
                asesoria.notas.toLowerCase().includes(textoBusqueda);
            
            // Filtro de estado
            const cumpleEstado = estadoSeleccionado === '' || 
                asesoria.estado === estadoSeleccionado;
            
            return cumpleBusqueda && cumpleEstado;
        });
        
        renderizarAsesorias();
    }
    
    // ===== EVENT LISTENERS FILTROS =====
    if (filtroBuscar) {
        filtroBuscar.addEventListener('input', filtrarAsesorias);
    }
    
    if (filtroEstado) {
        filtroEstado.addEventListener('change', filtrarAsesorias);
    }
    
    // ===== ANIMACIONES DE ENTRADA =====
    function animarFilas() {
        const filas = document.querySelectorAll('.tabla-asesorias tbody tr:not(.fila-vacia)');
        filas.forEach((fila, index) => {
            fila.style.opacity = '0';
            fila.style.transform = 'translateX(-20px)';
            setTimeout(() => {
                fila.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
                fila.style.opacity = '1';
                fila.style.transform = 'translateX(0)';
            }, index * 50);
        });
    }
    
    // ===== CARGAR DESDE LOCALSTORAGE (OPCIONAL) =====
    function cargarAsesorias() {
        const asesoríasGuardadas = localStorage.getItem('afgcorporacion_asesorias_cliente');
        if (asesoríasGuardadas) {
            try {
                const datos = JSON.parse(asesoríasGuardadas);
                if (Array.isArray(datos) && datos.length > 0) {
                    asesorias = datos;
                    asesoriasOriginales = [...datos];
                }
            } catch (e) {
                console.log('Error al cargar asesorías:', e);
            }
        }
    }
    
    // ===== INICIALIZAR =====
    cargarNombreUsuario();
    cargarAsesorias();
    renderizarAsesorias();
    setTimeout(animarFilas, 100);
    
    console.log('✅ Historial de Asesorías AFGCORPORACIÓN cargado correctamente');
    console.log('📊 Asesorías cargadas:', asesorias.length);
});