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

    // ===== ACTUALIZAR ESTADÍSTICAS =====
    function actualizarEstadisticas() {
        const filas = document.querySelectorAll('#tbody-pagos tr:not([style*="display: none"])');
        
        let totalCobrado = 0;
        let pagadas = 0;
        let enProceso = 0;
        let pendientes = 0;
        
        filas.forEach(fila => {
            const estado = fila.getAttribute('data-estado');
            
            if (estado === 'pagado') {
                pagadas++;
                // Aquí podrías sumar el monto si tuvieras ese dato
                totalCobrado += 5000; // Ejemplo
            } else if (estado === 'en-proceso') {
                enProceso++;
            } else if (estado === 'pendiente') {
                pendientes++;
            }
        });
        
        document.getElementById('total-cobrado').textContent = '$' + totalCobrado.toLocaleString('es-MX');
        document.getElementById('pagadas').textContent = pagadas;
        document.getElementById('en-proceso').textContent = enProceso;
        document.getElementById('pendientes').textContent = pendientes;
    }

    // Actualizar al cargar
    actualizarEstadisticas();

    // ===== BUSCADOR =====
    const inputBuscar = document.getElementById('input-buscar');
    
    if (inputBuscar) {
        inputBuscar.addEventListener('input', function() {
            const termino = this.value.toLowerCase();
            const filas = document.querySelectorAll('#tbody-pagos tr');
            let filasVisibles = 0;
            
            filas.forEach(fila => {
                const texto = fila.textContent.toLowerCase();
                if (texto.includes(termino)) {
                    fila.style.display = '';
                    filasVisibles++;
                } else {
                    fila.style.display = 'none';
                }
            });
            
            actualizarInfoPaginacion(filasVisibles, filas.length);
        });
    }

    // ===== FILTROS =====
    const filtroEstado = document.getElementById('filtro-estado');
    const filtroServicio = document.getElementById('filtro-servicio');

    function aplicarFiltros() {
        const estadoSeleccionado = filtroEstado.value;
        const servicioSeleccionado = filtroServicio.value;
        const terminoBusqueda = inputBuscar.value.toLowerCase();
        
        const filas = document.querySelectorAll('#tbody-pagos tr');
        let filasVisibles = 0;
        
        filas.forEach(fila => {
            const estado = fila.getAttribute('data-estado');
            const servicio = fila.getAttribute('data-servicio');
            const texto = fila.textContent.toLowerCase();
            
            let mostrar = true;
            
            // Filtro por estado
            if (estadoSeleccionado !== 'todos' && estado !== estadoSeleccionado) {
                mostrar = false;
            }
            
            // Filtro por servicio
            if (servicioSeleccionado !== 'todos' && servicio !== servicioSeleccionado) {
                mostrar = false;
            }
            
            // Filtro por búsqueda
            if (terminoBusqueda && !texto.includes(terminoBusqueda)) {
                mostrar = false;
            }
            
            if (mostrar) {
                fila.style.display = '';
                filasVisibles++;
            } else {
                fila.style.display = 'none';
            }
        });
        
        actualizarInfoPaginacion(filasVisibles, filas.length);
        actualizarEstadisticas();
    }

    if (filtroEstado) {
        filtroEstado.addEventListener('change', aplicarFiltros);
    }

    if (filtroServicio) {
        filtroServicio.addEventListener('change', aplicarFiltros);
    }

    // ===== ORDENAR POR FECHA =====
    const btnOrdenar = document.getElementById('btn-ordenar');
    let ordenAscendente = true;

    if (btnOrdenar) {
        btnOrdenar.addEventListener('click', function() {
            const tbody = document.getElementById('tbody-pagos');
            const filas = Array.from(tbody.querySelectorAll('tr'));
            
            filas.sort((a, b) => {
                const fechaHoraA = a.cells[3].textContent + ' ' + a.cells[4].textContent;
                const fechaHoraB = b.cells[3].textContent + ' ' + b.cells[4].textContent;
                
                // Convertir fechas al formato Date para comparación correcta
                const dateA = convertirFechaHora(fechaHoraA);
                const dateB = convertirFechaHora(fechaHoraB);
                
                if (ordenAscendente) {
                    return dateA - dateB;
                } else {
                    return dateB - dateA;
                }
            });
            
            // Reordenar en el DOM
            filas.forEach(fila => tbody.appendChild(fila));
            
            ordenAscendente = !ordenAscendente;
            
            // Cambiar icono visual del botón
            this.style.transform = ordenAscendente ? 'rotate(0deg)' : 'rotate(180deg)';
            
            console.log('Tabla ordenada por fecha:', ordenAscendente ? 'Más antiguo primero' : 'Más reciente primero');
        });
    }

    // Función auxiliar para convertir fecha y hora a objeto Date
    function convertirFechaHora(fechaHoraStr) {
        // Formato: "13/05/2025 10:10 am"
        const partes = fechaHoraStr.split(' ');
        const fecha = partes[0]; // "13/05/2025"
        const hora = partes[1]; // "10:10"
        const ampm = partes[2]; // "am" o "pm"
        
        const [dia, mes, anio] = fecha.split('/');
        let [horas, minutos] = hora.split(':').map(Number);
        
        // Convertir a formato 24 horas
        if (ampm === 'pm' && horas !== 12) {
            horas += 12;
        } else if (ampm === 'am' && horas === 12) {
            horas = 0;
        }
        
        return new Date(anio, mes - 1, dia, horas, minutos);
    }

    // ===== EXPORTAR A EXCEL =====
    const btnExportar = document.getElementById('btn-exportar');
    const modalConfirmarExportar = document.getElementById('modal-confirmar-exportar');
    const btnCancelarExportar = document.getElementById('btn-cancelar-exportar');
    const btnConfirmarExportar = document.getElementById('btn-confirmar-exportar');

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

    if (btnExportar) {
        btnExportar.addEventListener('click', function() {
            // Verificar si hay datos para exportar
            const filasVisibles = document.querySelectorAll('#tbody-pagos tr:not([style*="display: none"])');
            
            if (filasVisibles.length === 0) {
                alert('No hay datos para exportar');
                return;
            }
            
            // Abrir modal de confirmación
            abrirModal(modalConfirmarExportar);
        });
    }

    // Cancelar exportación
    if (btnCancelarExportar) {
        btnCancelarExportar.addEventListener('click', function() {
            cerrarModal(modalConfirmarExportar);
        });
    }

    // Confirmar exportación
    if (btnConfirmarExportar) {
        btnConfirmarExportar.addEventListener('click', function() {
            cerrarModal(modalConfirmarExportar);
            exportarAExcel();
        });
    }

    // Cerrar modal con Escape
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modalConfirmarExportar && modalConfirmarExportar.classList.contains('activo')) {
            cerrarModal(modalConfirmarExportar);
        }
    });

    // Cerrar modal al hacer clic fuera
    if (modalConfirmarExportar) {
        modalConfirmarExportar.addEventListener('click', function(e) {
            if (e.target === modalConfirmarExportar) {
                cerrarModal(modalConfirmarExportar);
            }
        });
    }

    function exportarAExcel() {
        // Verificar si la librería XLSX está disponible
        if (typeof XLSX === 'undefined') {
            alert('Error: La librería de exportación no está disponible');
            return;
        }

        // Obtener todas las filas visibles
        const filas = document.querySelectorAll('#tbody-pagos tr:not([style*="display: none"])');
        
        if (filas.length === 0) {
            alert('No hay datos para exportar');
            return;
        }

        // Crear array de datos
        const datos = [];
        
        // Agregar encabezados
        datos.push(['Cliente', 'Servicio', 'No. Factura', 'Fecha Emisión', 'Hora', 'Estado']);
        
        // Agregar datos de cada fila
        filas.forEach(fila => {
            const celdas = fila.querySelectorAll('td');
            const fila_datos = [
                celdas[0].textContent.trim(), // Cliente
                celdas[1].textContent.trim(), // Servicio
                celdas[2].textContent.trim(), // No. Factura
                celdas[3].textContent.trim(), // Fecha
                celdas[4].textContent.trim(), // Hora
                celdas[5].textContent.trim()  // Estado
            ];
            datos.push(fila_datos);
        });

        // Crear libro de trabajo
        const libro = XLSX.utils.book_new();
        const hoja = XLSX.utils.aoa_to_sheet(datos);

        // Ajustar ancho de columnas
        const anchos = [
            { wch: 30 }, // Cliente
            { wch: 25 }, // Servicio
            { wch: 12 }, // No. Factura
            { wch: 15 }, // Fecha
            { wch: 12 }, // Hora
            { wch: 12 }  // Estado
        ];
        hoja['!cols'] = anchos;

        // Agregar hoja al libro
        XLSX.utils.book_append_sheet(libro, hoja, 'Pagos');

        // Generar nombre del archivo con fecha actual
        const fecha = new Date();
        const nombreArchivo = `Gestor_Pagos_${fecha.getFullYear()}-${(fecha.getMonth() + 1).toString().padStart(2, '0')}-${fecha.getDate().toString().padStart(2, '0')}.xlsx`;

        // Descargar archivo
        XLSX.writeFile(libro, nombreArchivo);

        console.log('Archivo Excel exportado:', nombreArchivo);
        console.log('Total de registros exportados:', filas.length);
    }

    // ===== DETALLES =====
    const botonesDetalles = document.querySelectorAll('.btn-detalles');
    
    botonesDetalles.forEach(boton => {
        boton.addEventListener('click', function() {
            const fila = this.closest('tr');
            const cliente = fila.cells[0].textContent;
            const servicio = fila.cells[1].textContent;
            const factura = fila.cells[2].textContent;
            const fecha = fila.cells[3].textContent;
            const hora = fila.cells[4].textContent;
            const estado = fila.cells[5].textContent.trim();
            
            console.log('Detalles del pago:');
            console.log('Cliente:', cliente);
            console.log('Servicio:', servicio);
            console.log('No. Factura:', factura);
            console.log('Fecha:', fecha);
            console.log('Hora:', hora);
            console.log('Estado:', estado);
            
            // Aquí podrías abrir un modal con los detalles completos
            alert(`Detalles del pago:\n\nCliente: ${cliente}\nServicio: ${servicio}\nNo. Factura: ${factura}\nFecha: ${fecha}\nHora: ${hora}\nEstado: ${estado}`);
        });
    });

    // ===== PAGINACIÓN =====
    function actualizarInfoPaginacion(visibles, total) {
        const infoPaginacion = document.getElementById('info-paginacion');
        if (infoPaginacion) {
            infoPaginacion.textContent = `Mostrando ${visibles} de ${total} registros`;
        }
    }

    // ===== ANIMACIONES =====
    const tarjetasEstadistica = document.querySelectorAll('.tarjeta-estadistica-pago');
    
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

    console.log('Gestor de Pagos inicializado correctamente');
});