document.addEventListener('DOMContentLoaded', function() {
    
    // ===== ELEMENTOS DEL DOM =====
    const botonHamburguesa = document.getElementById('boton-hamburguesa');
    const menuLateral = document.getElementById('menu-lateral');
    const overlayMenu = document.getElementById('overlay-menu');
    const enlacesMenu = document.querySelectorAll('.item-menu');
    
    // Avatar y nombre
    const inicialesAvatar = document.getElementById('iniciales-avatar');
    const fotoPerfil = document.getElementById('foto-perfil');
    const nombreCompleto = document.getElementById('nombre-completo');
    const botonCambiarFoto = document.getElementById('boton-cambiar-foto');
    const inputFoto = document.getElementById('input-foto');
    
    // Botones principales
    const btnEditar = document.getElementById('btn-editar');
    const btnCancelarEdicion = document.getElementById('btn-cancelar-edicion');
    const btnGuardarCambios = document.getElementById('btn-guardar-cambios');
    const contenedorBotones = document.getElementById('contenedor-botones');
    const contenedorBotonesEdicion = document.getElementById('contenedor-botones-edicion');
    
    // Modales
    const modalCancelar = document.getElementById('modal-cancelar');
    const modalConfirmarGuardar = document.getElementById('modal-confirmar-guardar');
    const btnVolver = document.getElementById('btn-volver');
    const btnSiCancelar = document.getElementById('btn-si-cancelar');
    const btnCancelarModal = document.getElementById('btn-cancelar-modal');
    const btnAceptarModal = document.getElementById('btn-aceptar-modal');
    
    // Alerta
    const alertaExito = document.getElementById('alerta-exito');
    const cerrarAlerta = document.getElementById('cerrar-alerta');
    
    // Campos del formulario
    const campos = {
        nombre: {
            display: document.getElementById('display-nombre'),
            input: document.getElementById('input-nombre')
        },
        curp: {
            display: document.getElementById('display-curp'),
            input: document.getElementById('input-curp')
        },
        telefonoAlt: {
            display: document.getElementById('display-telefono-alt'),
            input: document.getElementById('input-telefono-alt')
        },
        telefonoPrin: {
            display: document.getElementById('display-telefono-prin'),
            input: document.getElementById('input-telefono-prin')
        },
        rfc: {
            display: document.getElementById('display-rfc'),
            input: document.getElementById('input-rfc')
        },
        cedula: {
            display: document.getElementById('display-cedula'),
            input: document.getElementById('input-cedula')
        },
        genero: {
            display: document.getElementById('display-genero'),
            input: document.getElementById('input-genero')
        },
        certificaciones: {
            display: document.getElementById('display-certificaciones'),
            input: document.getElementById('input-certificaciones')
        },
        titulo: {
            display: document.getElementById('display-titulo'),
            input: document.getElementById('input-titulo')
        },
        experiencia: {
            display: document.getElementById('display-experiencia'),
            input: document.getElementById('input-experiencia')
        },
        especializacion: {
            display: document.getElementById('display-especializacion'),
            input: document.getElementById('input-especializacion')
        }
    };
    
    // Variables de estado
    let modoEdicion = false;
    let datosOriginales = {};
    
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
    
    // ===== CARGAR DATOS GUARDADOS =====
    function cargarDatos() {
        const datosGuardados = localStorage.getItem('afgcorporacion_perfil_asesor');
        if (datosGuardados) {
            const datos = JSON.parse(datosGuardados);
            
            // Actualizar campos
            Object.keys(campos).forEach(key => {
                if (datos[key] && campos[key].display && campos[key].input) {
                    campos[key].display.textContent = datos[key];
                    campos[key].input.value = datos[key];
                }
            });
            
            // Actualizar nombre completo y avatar
            if (datos.nombre) {
                nombreCompleto.textContent = datos.nombre;
                actualizarIniciales(datos.nombre);
            }
            
            // Cargar foto de perfil
            if (datos.fotoPerfil) {
                cargarFotoPerfil(datos.fotoPerfil);
            }
        }
    }
    
    // ===== ACTUALIZAR INICIALES DEL AVATAR =====
    function actualizarIniciales(nombre) {
        const palabras = nombre.trim().split(' ');
        let iniciales = '';
        
        if (palabras.length >= 2) {
            iniciales = palabras[0][0] + palabras[palabras.length - 1][0];
        } else if (palabras.length === 1) {
            iniciales = palabras[0][0] + (palabras[0][1] || '');
        }
        
        if (inicialesAvatar) {
            inicialesAvatar.textContent = iniciales.toUpperCase();
        }
    }
    
    // ===== CARGAR FOTO DE PERFIL =====
    function cargarFotoPerfil(fotoBase64) {
        if (fotoPerfil && fotoBase64) {
            fotoPerfil.src = fotoBase64;
            fotoPerfil.style.display = 'block';
            inicialesAvatar.style.display = 'none';
        }
    }
    
    // ===== ELIMINAR FOTO DE PERFIL =====
    function eliminarFotoPerfil() {
        if (fotoPerfil) {
            fotoPerfil.src = '';
            fotoPerfil.style.display = 'none';
            inicialesAvatar.style.display = 'block';
        }
    }
    
    // ===== CAMBIAR FOTO DE PERFIL =====
    function cambiarFotoPerfil(event) {
        const archivo = event.target.files[0];
        
        if (archivo) {
            // Validar tipo de archivo
            if (!archivo.type.match('image.*')) {
                alert('Por favor selecciona una imagen válida');
                return;
            }
            
            // Validar tamaño (máximo 5MB)
            if (archivo.size > 5 * 1024 * 1024) {
                alert('La imagen es muy grande. Tamaño máximo: 5MB');
                return;
            }
            
            // Leer archivo
            const lector = new FileReader();
            
            lector.onload = function(e) {
                const fotoBase64 = e.target.result;
                
                // Mostrar foto
                cargarFotoPerfil(fotoBase64);
                
                // Guardar en datos
                const datosGuardados = localStorage.getItem('afgcorporacion_perfil_asesor');
                let datos = datosGuardados ? JSON.parse(datosGuardados) : {};
                datos.fotoPerfil = fotoBase64;
                localStorage.setItem('afgcorporacion_perfil_asesor', JSON.stringify(datos));
                
                // Mostrar alerta de éxito
                mostrarAlerta('Foto de perfil actualizada');
            };
            
            lector.onerror = function() {
                alert('Error al cargar la imagen. Por favor intenta de nuevo.');
            };
            
            lector.readAsDataURL(archivo);
        }
    }
    
    // ===== ACTIVAR MODO EDICIÓN =====
    function activarModoEdicion() {
        modoEdicion = true;
        
        // Guardar datos originales
        Object.keys(campos).forEach(key => {
            if (campos[key].display) {
                datosOriginales[key] = campos[key].display.textContent;
            }
        });
        
        // Mostrar inputs y ocultar displays
        Object.keys(campos).forEach(key => {
            if (campos[key].display && campos[key].input) {
                campos[key].display.style.display = 'none';
                campos[key].input.style.display = 'block';
            }
        });
        
        // Cambiar botones
        contenedorBotones.style.display = 'none';
        contenedorBotonesEdicion.style.display = 'flex';
    }
    
    // ===== DESACTIVAR MODO EDICIÓN =====
    function desactivarModoEdicion() {
        modoEdicion = false;
        
        // Ocultar inputs y mostrar displays
        Object.keys(campos).forEach(key => {
            if (campos[key].display && campos[key].input) {
                campos[key].display.style.display = 'block';
                campos[key].input.style.display = 'none';
            }
        });
        
        // Cambiar botones
        contenedorBotones.style.display = 'flex';
        contenedorBotonesEdicion.style.display = 'none';
    }
    
    // ===== RESTAURAR DATOS ORIGINALES =====
    function restaurarDatos() {
        Object.keys(campos).forEach(key => {
            if (campos[key].display && campos[key].input && datosOriginales[key]) {
                campos[key].input.value = datosOriginales[key];
            }
        });
    }
    
    // ===== GUARDAR CAMBIOS =====
    function guardarCambios() {
        const datos = {};
        
        // Recopilar datos de los inputs
        Object.keys(campos).forEach(key => {
            if (campos[key].input) {
                let valor = campos[key].input.value;
                
                // Para experiencia, agregar "años"
                if (key === 'experiencia') {
                    valor = valor + ' años';
                }
                
                datos[key] = valor;
                
                // Actualizar displays
                if (campos[key].display) {
                    campos[key].display.textContent = valor;
                }
            }
        });
        
        // Actualizar nombre completo y avatar
        if (datos.nombre) {
            nombreCompleto.textContent = datos.nombre;
            actualizarIniciales(datos.nombre);
        }
        
        // Guardar en localStorage
        localStorage.setItem('afgcorporacion_perfil_asesor', JSON.stringify(datos));
        
        // Desactivar modo edición
        desactivarModoEdicion();
        
        // Mostrar alerta de éxito
        mostrarAlerta();
    }
    
    // ===== MODALES =====
    function abrirModal(modal) {
        if (modal) {
            modal.classList.add('activo');
            document.body.style.overflow = 'hidden';
        }
    }
    
    function cerrarModal(modal) {
        if (modal) {
            modal.classList.remove('activo');
            document.body.style.overflow = '';
        }
    }
    
    // ===== ALERTA DE ÉXITO =====
    function mostrarAlerta(mensaje = 'Se Actualizaron tus datos') {
        if (alertaExito) {
            // Actualizar texto si existe
            const textoAlerta = alertaExito.querySelector('.alerta-titulo');
            if (textoAlerta) {
                textoAlerta.textContent = mensaje;
            }
            
            alertaExito.classList.add('mostrar');
            
            // Auto-ocultar después de 4 segundos
            setTimeout(() => {
                ocultarAlerta();
            }, 4000);
        }
    }
    
    function ocultarAlerta() {
        if (alertaExito) {
            alertaExito.classList.remove('mostrar');
        }
    }
    
    // ===== EVENT LISTENERS =====
    
    // Botón Cambiar Foto
    if (botonCambiarFoto) {
        botonCambiarFoto.addEventListener('click', function() {
            inputFoto.click();
        });
    }
    
    // Input de archivo
    if (inputFoto) {
        inputFoto.addEventListener('change', cambiarFotoPerfil);
    }
    
    // Botón Editar
    if (btnEditar) {
        btnEditar.addEventListener('click', activarModoEdicion);
    }
    
    // Botón Cancelar Edición
    if (btnCancelarEdicion) {
        btnCancelarEdicion.addEventListener('click', function() {
            abrirModal(modalCancelar);
        });
    }
    
    // Modal Cancelar - Volver
    if (btnVolver) {
        btnVolver.addEventListener('click', function() {
            cerrarModal(modalCancelar);
        });
    }
    
    // Modal Cancelar - Sí, cancelar
    if (btnSiCancelar) {
        btnSiCancelar.addEventListener('click', function() {
            restaurarDatos();
            desactivarModoEdicion();
            cerrarModal(modalCancelar);
        });
    }
    
    // Botón Guardar Cambios
    if (btnGuardarCambios) {
        btnGuardarCambios.addEventListener('click', function() {
            abrirModal(modalConfirmarGuardar);
        });
    }
    
    // Modal Confirmar Guardar - Cancelar
    if (btnCancelarModal) {
        btnCancelarModal.addEventListener('click', function() {
            cerrarModal(modalConfirmarGuardar);
        });
    }
    
    // Modal Confirmar Guardar - Aceptar
    if (btnAceptarModal) {
        btnAceptarModal.addEventListener('click', function() {
            cerrarModal(modalConfirmarGuardar);
            guardarCambios();
        });
    }
    
    // Cerrar alerta
    if (cerrarAlerta) {
        cerrarAlerta.addEventListener('click', ocultarAlerta);
    }
    
    // Cerrar modales con ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            if (modalCancelar.classList.contains('activo')) {
                cerrarModal(modalCancelar);
            }
            if (modalConfirmarGuardar.classList.contains('activo')) {
                cerrarModal(modalConfirmarGuardar);
            }
        }
    });
    
    // Cerrar modales al hacer click fuera
    [modalCancelar, modalConfirmarGuardar].forEach(modal => {
        if (modal) {
            modal.addEventListener('click', function(e) {
                if (e.target === modal) {
                    cerrarModal(modal);
                }
            });
        }
    });
    
    // ===== INICIALIZAR =====
    cargarDatos();
    
    console.log('✅ Perfil Asesor AFGCORPORACIÓN cargado correctamente');
});
if (btnLogout) {
        btnLogout.addEventListener('click', function(e) {
            e.preventDefault(); // Evita que el link '#' recargue la pág.
            
            const confirmar = confirm('¿Estás seguro de que deseas cerrar la sesión?');
            
            if (confirmar) {
                // Limpia los datos de la sesión del cliente
                localStorage.removeItem('afgcorporacion_cliente_perfil');
                localStorage.removeItem('afgcorporacion_asesorias_cliente');
                
                // Redirige a la página de login (ajusta esta ruta si es necesario)
                window.location.href = '../paginas/Rol_Usuario.html'; 
            }
        });
    }