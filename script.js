 // estado global
  let registros = [];
  let registroActual = crearRegistroVacio();
  let editIndex = -1;
  let currentPage = null;

  // índices de edición por sección
  let editFamIndex = -1;
  let editCondIndex = -1;
  let editIntIndex = -1;

  // referencias DOM (más seguras que usar variables globales implícitas)
  const fechaInicioEl = document.getElementById('fechaInicio');
  const fechaFinEl = document.getElementById('fechaFin');
  const centroEl = document.getElementById('centro');
  const diagnosticoEl = document.getElementById('diagnostico');
  const btnAgregarInternamientoEl = document.getElementById('btnAgregarInternamiento');

  const famNombreEl = document.getElementById('fam_nombre');
  const famParentescoEl = document.getElementById('fam_parentesco');
  const famEdadEl = document.getElementById('fam_edad');
  const btnAgregarFamiliarEl = document.getElementById('btnAgregarFamiliar');

  const enfermedadEl = document.getElementById('enfermedad');
  const inicioEnfermedadEl = document.getElementById('inicioEnfermedad');
  const tiempoEnfermedadEl = document.getElementById('tiempoEnfermedad');
  const btnAgregarCondicionEl = document.getElementById('btnAgregarCondicion');

  function crearRegistroVacio() {
      return { datosPersonales: {}, familiares: [], condiciones: [], internamientos: [] };
    }

  function showPageById(id) {
    document.querySelectorAll('.form-page').forEach(d => d.classList.remove('active'));
    const el = document.getElementById(id);
    if (el) el.classList.add('active');
    currentPage = id;
  }

  function nuevoRegistro() {
    registroActual = crearRegistroVacio();
    editIndex = -1;
    editFamIndex = editCondIndex = editIntIndex = -1;
    limpiarFormulario();
    limpiarTablas();
    showPageById('page1');
  }

  function limpiarFormulario() {
    document.getElementById('multiForm').reset();
    tiempoEnfermedadEl.textContent = '0 años';
    btnAgregarFamiliarEl.textContent = 'Agregar Familiar';
    btnAgregarCondicionEl.textContent = 'Agregar Condición';
    btnAgregarInternamientoEl.textContent = 'Agregar Internamiento';
  }

  function limpiarTablas() {
    ['tablaFamiliares','tablaCondiciones','tablaInternamientos'].forEach(id => {
      const tb = document.querySelector(`#${id} tbody`);
      if (tb) tb.innerHTML = '';
    });
  }

  function validarDatosPersonales() {
    const n = document.getElementById('nombre').value.trim();
    const a = document.getElementById('apellido').value.trim();
    const e = document.getElementById('edad').value;
    const t = document.getElementById('telefono').value.trim();
    if (!n || !a || !e || !t) { alert('Complete todos los campos de Datos Personales antes de continuar.'); return false; }
    registroActual.datosPersonales = { nombre:n, apellido:a, edad:e, telefono:t };
    return true;
  }

  function nextPage() {
    if (currentPage === 'page1' && !validarDatosPersonales()) return;
    const order = ['page1','page2','page3','page4','page5'];
    const idx = order.indexOf(currentPage);
    if (idx >= 0 && idx < order.length - 1) {
      if (order[idx+1] === 'page5') generarResumen();
      showPageById(order[idx+1]);
    }
  }

  function prevPage() {
    const order = ['page1','page2','page3','page4','page5'];
    const idx = order.indexOf(currentPage);
    if (idx > 0) showPageById(order[idx-1]);
  }

  function descartarRegistro() {
    if (!confirm('Descartar cambios y volver a la lista?')) return;
    registroActual = crearRegistroVacio();
    editIndex = -1;
    editFamIndex = editCondIndex = editIntIndex = -1;
    limpiarFormulario();
    limpiarTablas();
    showPageById('recordsPage');
    actualizarTablaRegistros();
  }

  /* -------------- FAMILIARES -------------- */
  function agregarFamiliar() {
    const nombre = famNombreEl.value.trim();
    const parentesco = famParentescoEl.value;
    const edad = famEdadEl.value;
    if (!nombre || !parentesco || !edad) { alert('Complete los datos del familiar.'); return; }
    const nuevo = { nombre, parentesco, edad };
    if (editFamIndex >= 0) {
      registroActual.familiares[editFamIndex] = nuevo;
      editFamIndex = -1;
      btnAgregarFamiliarEl.textContent = 'Agregar Familiar';
    } else {
      registroActual.familiares.push(nuevo);
    }
    famNombreEl.value = ''; famParentescoEl.value = ''; famEdadEl.value = '';
    actualizarTablaFamiliares();
  }

  function eliminarFamiliar(index) {
    if (!confirm('Eliminar familiar?')) return;
    registroActual.familiares.splice(index, 1);
    actualizarTablaFamiliares();
  }

  function actualizarTablaFamiliares() {
    const tbody = document.querySelector('#tablaFamiliares tbody');
    tbody.innerHTML = registroActual.familiares.map((f, idx) =>
      `<tr>
         <td>${f.nombre}</td><td>${f.parentesco}</td><td>${f.edad}</td>
         <td>
           <button onclick="eliminarFamiliar(${idx})">Borrar</button>
         </td>
       </tr>`
    ).join('') || '';
  }

  /* -------------- CONDICIONES -------------- */
  function calcularTiempo() {
    const inicio = inicioEnfermedadEl.value;
    if (!inicio) { tiempoEnfermedadEl.textContent = '0 años'; return; }
    const fi = new Date(inicio), hoy = new Date();
    let anos = hoy.getFullYear() - fi.getFullYear();
    let meses = hoy.getMonth() - fi.getMonth();
    if (meses < 0) { anos--; meses += 12; }
    tiempoEnfermedadEl.textContent = `${anos} años ${meses} meses`;
  }

  function agregarCondicion() {
    const enf = enfermedadEl.value;
    const inicio = inicioEnfermedadEl.value;
    const tiempo = tiempoEnfermedadEl.textContent;
    if (!enf || !inicio) { alert('Complete enfermedad e inicio.'); return; }
    const nuevo = { enfermedad: enf, inicio, tiempo };
    if (editCondIndex >= 0) {
      registroActual.condiciones[editCondIndex] = nuevo;
      editCondIndex = -1;
      btnAgregarCondicionEl.textContent = 'Agregar Condición';
    } else registroActual.condiciones.push(nuevo);
    enfermedadEl.value = ''; inicioEnfermedadEl.value = ''; tiempoEnfermedadEl.textContent = '0 años';
    actualizarTablaCondiciones();
  }

  function eliminarCondicion(index) {
    if (!confirm('Eliminar condición?')) return;
    registroActual.condiciones.splice(index, 1);
    actualizarTablaCondiciones();
  }

  function actualizarTablaCondiciones() {
    const tbody = document.querySelector('#tablaCondiciones tbody');
    tbody.innerHTML = registroActual.condiciones.map((c, idx) =>
      `<tr>
         <td>${c.enfermedad}</td><td>${c.inicio}</td><td>${c.tiempo}</td>
         <td>
           <button onclick="eliminarCondicion(${idx})">Borrar</button>
         </td>
       </tr>`
    ).join('') || '';
  }

  /* -------------- INTERNAMIENTOS (CORREGIDO) -------------- */
  function agregarInternamiento() {
    // obtenemos valores directamente desde los elementos DOM claros
    const inicio = fechaInicioEl.value;
    const fin = fechaFinEl.value;
    const centro = centroEl.value.trim();
    const diagnostico = diagnosticoEl.value.trim();

    if (!inicio || !fin || !centro || !diagnostico) { alert('Complete todos los campos de internamiento.'); return; }

    const nuevo = { inicio, fin, centro, diagnostico };

    if (editIntIndex >= 0) {
      // actualizar ítem existente
      registroActual.internamientos[editIntIndex] = nuevo;
      editIntIndex = -1;
      btnAgregarInternamientoEl.textContent = 'Agregar Internamiento';
    } else {
      // agregar nuevo
      registroActual.internamientos.push(nuevo);
    }

    // limpiar inputs
    fechaInicioEl.value = ''; fechaFinEl.value = ''; centroEl.value = ''; diagnosticoEl.value = '';

    // refrescar tabla
    actualizarTablaInternamientos();
  }

   function eliminarInternamiento(index) {
    if (!confirm('Eliminar internamiento?')) return;
    registroActual.internamientos.splice(index, 1);
    actualizarTablaInternamientos();
  }

  function actualizarTablaInternamientos() {
    const tbody = document.querySelector('#tablaInternamientos tbody');
    tbody.innerHTML = registroActual.internamientos.map((it, idx) =>
      `<tr>
         <td>${it.inicio}</td><td>${it.fin}</td><td>${it.centro}</td><td>${it.diagnostico}</td>
         <td>
           <button onclick="eliminarInternamiento(${idx})">Borrar</button>
         </td>
       </tr>`
    ).join('') || '';
  }

  /* -------------- RESUMEN / GUARDAR / TABLA PRINCIPAL -------------- */
  function generarResumen() {
    const d = registroActual.datosPersonales;
    const html = `
      <h4>Datos Personales</h4>
      <p><b>${d.nombre || ''} ${d.apellido || ''}</b> — Edad: ${d.edad || ''} — Tel: ${d.telefono || ''}</p>
      <h4>Familiares</h4>${crearTablaHTML(registroActual.familiares,['nombre','parentesco','edad'])}
      <h4>Condiciones</h4>${crearTablaHTML(registroActual.condiciones,['enfermedad','inicio','tiempo'])}
      <h4>Internamientos</h4>${crearTablaHTML(registroActual.internamientos,['inicio','fin','centro','diagnostico'])}
    `;
    document.getElementById('resumenHTML').innerHTML = html;
    showPageById('page5');
  }

  function guardarRegistro() {
    if (editIndex >= 0) registros[editIndex] = JSON.parse(JSON.stringify(registroActual));
    else registros.push(JSON.parse(JSON.stringify(registroActual)));
    registroActual = crearRegistroVacio();
    editIndex = -1; editFamIndex = editCondIndex = editIntIndex = -1;
    limpiarFormulario(); limpiarTablas(); actualizarTablaRegistros(); showPageById('recordsPage');
  }

  function actualizarTablaRegistros() {
    const tbody = document.querySelector('#tablaRegistros tbody');
    tbody.innerHTML = registros.map((r, idx) =>
      `<tr>
         <td>${r.datosPersonales.nombre || ''}</td>
         <td>${r.datosPersonales.apellido || ''}</td>
         <td>${r.datosPersonales.edad || ''}</td>
         <td>
           <button onclick="verRegistro(${idx})">Ver</button>
           <button onclick="editarRegistro(${idx})">Editar</button>
         </td>
       </tr>`
    ).join('') || '';
  }

  function crearTablaHTML(data, keys) {
    if (!data || !data.length) return '<p>Sin datos</p>';
    const thead = `<tr>${keys.map(k=>`<th>${k}</th>`).join('')}</tr>`;
    const filas = data.map(r => `<tr>${keys.map(k=>`<td>${r[k] || ''}</td>`).join('')}</tr>`).join('');
    return `<table style="width:100%;border-collapse:collapse;border:1px solid #ccc;">${thead}${filas}</table>`;
  }

  function verRegistro(i) {
    const r = registros[i];
    if (!r) return alert('Registro no encontrado');
    document.getElementById('detalleVista').innerHTML = `
      <h4>Datos Personales</h4>
      <p><b>${r.datosPersonales.nombre || ''} ${r.datosPersonales.apellido || ''}</b> — Edad: ${r.datosPersonales.edad || ''} — Tel: ${r.datosPersonales.telefono || ''}</p>
      <h4>Familiares</h4>${crearTablaHTML(r.familiares,['nombre','parentesco','edad'])}
      <h4>Condiciones</h4>${crearTablaHTML(r.condiciones,['enfermedad','inicio','tiempo'])}
      <h4>Internamientos</h4>${crearTablaHTML(r.internamientos,['inicio','fin','centro','diagnostico'])}
    `;
    showPageById('viewPage');
  }

  function editarRegistro(i) {
    const r = registros[i];
    if (!r) return alert('Registro no encontrado');
    registroActual = JSON.parse(JSON.stringify(r));
    editIndex = i;
    // rellenar personales
    document.getElementById('nombre').value = r.datosPersonales.nombre || '';
    document.getElementById('apellido').value = r.datosPersonales.apellido || '';
    document.getElementById('edad').value = r.datosPersonales.edad || '';
    document.getElementById('telefono').value = r.datosPersonales.telefono || '';
    // rellenar tablas
    actualizarTablaFamiliares();
    actualizarTablaCondiciones();
    actualizarTablaInternamientos();
    showPageById('page1');
  }

  function volverALista() { showPageById('recordsPage'); }

  // inicialización
  showPageById('recordsPage');