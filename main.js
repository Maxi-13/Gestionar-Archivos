const formSubir = document.getElementById('formSubir');
  const inputArchivo = document.getElementById('inputArchivo');
  const inputCarpeta = document.getElementById('inputCarpeta');
  const listaCarpetas = document.getElementById('listaCarpetas');
  const listaArchivos = document.getElementById('listaArchivos');
  const btnCopiar = document.getElementById('btnCopiar');
  const btnPegar = document.getElementById('btnPegar');
  const btnMover = document.getElementById('btnMover');
  const btnEliminar = document.getElementById('btnEliminar');
  const mensaje = document.getElementById('mensaje');

  let archivos = JSON.parse(localStorage.getItem('misArchivos')) || [];
  let carpetaSeleccionada = null;
  let archivoSeleccionadoIndex = null;
  let portapapeles = null;

  function guardar() {
    localStorage.setItem('misArchivos', JSON.stringify(archivos));
  }

  function obtenerCarpetasUnicas() {
    const carpetas = archivos.map(a => a.carpeta);
    return [...new Set(carpetas)].sort();
  }

  function mostrarCarpetas() {
    const carpetas = obtenerCarpetasUnicas();
    listaCarpetas.innerHTML = '';
    if (carpetas.length === 0) {
      listaCarpetas.textContent = 'No hay carpetas.';
      carpetaSeleccionada = null;
      mostrarArchivos();
      return;
    }
    carpetas.forEach(carpeta => {
      const div = document.createElement('div');
      div.textContent = carpeta;
      div.classList.toggle('selected', carpeta === carpetaSeleccionada);
      div.onclick = () => {
        carpetaSeleccionada = carpeta;
        archivoSeleccionadoIndex = null;
        mostrarCarpetas();
        mostrarArchivos();
        mensaje.textContent = `Carpeta seleccionada: ${carpetaSeleccionada}`;
        btnEliminar.disabled = true;
        btnCopiar.disabled = true;
        btnMover.disabled = true;
      };
      listaCarpetas.appendChild(div);
    });

    // Si no hay carpeta seleccionada, seleccionamos la primera
    if (!carpetaSeleccionada && carpetas.length > 0) {
      carpetaSeleccionada = carpetas[0];
      mostrarCarpetas();
      mostrarArchivos();
    }
  }

  function mostrarArchivos() {
    listaArchivos.innerHTML = '';
    if (!carpetaSeleccionada) {
      listaArchivos.textContent = 'Selecciona una carpeta';
      btnEliminar.disabled = true;
      btnCopiar.disabled = true;
      btnMover.disabled = true;
      btnPegar.disabled = portapapeles ? false : true;
      return;
    }

    const archivosCarpeta = archivos.filter(a => a.carpeta === carpetaSeleccionada);

    if (archivosCarpeta.length === 0) {
      listaArchivos.textContent = 'No hay archivos en esta carpeta.';
      btnEliminar.disabled = true;
      btnCopiar.disabled = true;
      btnMover.disabled = true;
      btnPegar.disabled = portapapeles ? false : true;
      return;
    }

    archivosCarpeta.forEach((archivo, index) => {
      const div = document.createElement('div');
      div.textContent = archivo.nombre;
      div.classList.toggle('selected', index === archivoSeleccionadoIndex);
      div.onclick = () => {
        archivoSeleccionadoIndex = index;
        mostrarArchivos();
        btnEliminar.disabled = false;
        btnCopiar.disabled = false;
        btnMover.disabled = false;
        btnPegar.disabled = portapapeles ? false : true;
        mensaje.textContent = `Archivo seleccionado: ${archivo.nombre}`;
      };
      listaArchivos.appendChild(div);
    });
  }

  formSubir.onsubmit = function(e) {
    e.preventDefault();
    const archivo = inputArchivo.files[0];
    const carpeta = inputCarpeta.value.trim();
    if (!archivo) {
      alert('Selecciona un archivo');
      return;
    }
    if (!carpeta) {
      alert('Escribe el nombre de la carpeta');
      return;
    }
    const reader = new FileReader();
    reader.onload = function(e) {
      archivos.push({
        nombre: archivo.name,
        carpeta,
        contenido: e.target.result,
      });
      guardar();
      carpetaSeleccionada = carpeta;
      archivoSeleccionadoIndex = null;
      mostrarCarpetas();
      mostrarArchivos();
      mensaje.textContent = `Archivo "${archivo.name}" guardado en carpeta "${carpeta}"`;
      inputArchivo.value = '';
      inputCarpeta.value = '';
      btnEliminar.disabled = true;
      btnCopiar.disabled = true;
      btnMover.disabled = true;
      btnPegar.disabled = portapapeles ? false : true;
    };
    reader.onerror = () => {
      mensaje.textContent = 'Error leyendo el archivo';
    };
    reader.readAsDataURL(archivo);
  };

  btnEliminar.onclick = function() {
    if (archivoSeleccionadoIndex === null || carpetaSeleccionada === null) return;
    const archivosCarpeta = archivos.filter(a => a.carpeta === carpetaSeleccionada);
    const archivoAEliminar = archivosCarpeta[archivoSeleccionadoIndex];
    if (!archivoAEliminar) return;

    if (!confirm(`¿Eliminar archivo "${archivoAEliminar.nombre}"?`)) return;

    const realIndex = archivos.findIndex(a => a.nombre === archivoAEliminar.nombre && a.carpeta === archivoAEliminar.carpeta);
    if (realIndex >= 0) {
      archivos.splice(realIndex, 1);
      guardar();
      archivoSeleccionadoIndex = null;

      mostrarCarpetas();
      mostrarArchivos();

      mensaje.textContent = 'Archivo eliminado';
      btnEliminar.disabled = true;
      btnCopiar.disabled = true;
      btnMover.disabled = true;
    }
  };

  btnCopiar.onclick = function() {
    if (archivoSeleccionadoIndex === null || carpetaSeleccionada === null) return alert('Selecciona un archivo para copiar');
    const archivosCarpeta = archivos.filter(a => a.carpeta === carpetaSeleccionada);
    portapapeles = { ...archivosCarpeta[archivoSeleccionadoIndex] };
    btnPegar.disabled = false;
    mensaje.textContent = `Archivo "${portapapeles.nombre}" copiado al portapapeles`;
  };

  btnPegar.onclick = function() {
    if (!portapapeles) return alert('No hay archivo copiado para pegar');
    const carpetaDestino = prompt('Nombre carpeta donde pegar:');
    if (!carpetaDestino) return alert('Debes indicar una carpeta para pegar');
    archivos.push({ ...portapapeles, carpeta: carpetaDestino });
    guardar();
    carpetaSeleccionada = carpetaDestino;
    archivoSeleccionadoIndex = null;
    mostrarCarpetas();
    mostrarArchivos();
    mensaje.textContent = `Archivo pegado en carpeta "${carpetaDestino}"`;
  };

  btnMover.onclick = function() {
    if (archivoSeleccionadoIndex === null || carpetaSeleccionada === null) return alert('Selecciona un archivo para mover');
    const carpetaDestino = prompt('Nombre carpeta donde mover:');
    if (!carpetaDestino) return alert('Debes indicar una carpeta para mover');
    const archivosCarpeta = archivos.filter(a => a.carpeta === carpetaSeleccionada);
    const archivoAMover = archivosCarpeta[archivoSeleccionadoIndex];
    if (!archivoAMover) return;

    const realIndex = archivos.findIndex(a => a.nombre === archivoAMover.nombre && a.carpeta === archivoAMover.carpeta);
    if (realIndex >= 0) {
      archivos[realIndex].carpeta = carpetaDestino;
      guardar();
      carpetaSeleccionada = carpetaDestino;
      archivoSeleccionadoIndex = null;
      mostrarCarpetas();
      mostrarArchivos();
      mensaje.textContent = `Archivo movido a carpeta "${carpetaDestino}"`;
    }
  };

  mostrarCarpetas();