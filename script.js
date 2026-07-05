/* =======================================================
   Hotel Costa Azul — script.js
   Unidad 6: JavaScript — Reserva de habitaciones hoteleras
   ======================================================= */

/* ---------------------------------------------------------
   6.2 — JERARQUÍA DE OBJETOS
   Un objeto "Hotel" contiene un arreglo de objetos "habitaciones",
   y cada habitación contiene a su vez un arreglo "amenidades".
   Esa es la jerarquía: Hotel -> habitaciones[] -> amenidades[]
--------------------------------------------------------- */
const Hotel = {
  nombre: "Hotel Costa Azul",
  habitaciones: [
    { id: 101, tipo: "Individual", precio: 2200, capacidad: 1, disponible: true,  amenidades: ["WiFi", "TV", "Aire acondicionado"] },
    { id: 102, tipo: "Doble",      precio: 3500, capacidad: 2, disponible: true,  amenidades: ["WiFi", "TV", "Minibar", "Balcón"] },
    { id: 103, tipo: "Suite",      precio: 6800, capacidad: 4, disponible: false, amenidades: ["WiFi", "TV", "Jacuzzi", "Vista al mar"] },
    { id: 104, tipo: "Doble",      precio: 3500, capacidad: 2, disponible: true,  amenidades: ["WiFi", "TV", "Minibar"] },
    { id: 105, tipo: "Individual", precio: 2200, capacidad: 1, disponible: false, amenidades: ["WiFi", "TV"] },
    { id: 106, tipo: "Suite",      precio: 6800, capacidad: 4, disponible: true,  amenidades: ["WiFi", "TV", "Jacuzzi", "Cocina"] }
  ],

  // Función que recorre el arreglo y devuelve solo las disponibles
  buscarDisponibles() {
    return this.habitaciones.filter(h => h.disponible);
  },

  // Función que busca una habitación por su id
  buscarPorId(id) {
    return this.habitaciones.find(h => h.id === Number(id));
  },

  // Calcula el total de la reserva según noches
  calcularTotal(idHabitacion, noches) {
    const habitacion = this.buscarPorId(idHabitacion);
    if (!habitacion || noches <= 0) return 0;
    return habitacion.precio * noches;
  }
};

/* ---------------------------------------------------------
   MANIPULACIÓN DEL DOM: renderizar el catálogo de habitaciones
   a partir del objeto Hotel (sección 6.2)
--------------------------------------------------------- */
function renderizarCatalogo() {
  const contenedor = document.getElementById("listaHabitaciones");
  contenedor.innerHTML = "";

  Hotel.habitaciones.forEach(habitacion => {
    const tarjeta = document.createElement("div");
    tarjeta.className = "habitacion-card";

    const listaAmenidades = habitacion.amenidades
      .map(a => `<li>${a}</li>`)
      .join("");

    tarjeta.innerHTML = `
      <span class="estado-chip ${habitacion.disponible ? "disponible" : "ocupada"}">
        ${habitacion.disponible ? "Disponible" : "Ocupada"}
      </span>
      <h3>Habitación ${habitacion.id} — ${habitacion.tipo}</h3>
      <p class="precio">RD$ ${habitacion.precio} / noche · hasta ${habitacion.capacidad} huésped(es)</p>
      <ul>${listaAmenidades}</ul>
      <button class="btn-mini" data-id="${habitacion.id}" ${habitacion.disponible ? "" : "disabled"}>
        ${habitacion.disponible ? "Reservar esta" : "No disponible"}
      </button>
    `;
    contenedor.appendChild(tarjeta);
  });

  // Evento: al hacer clic en "Reservar esta", se llena el formulario
  contenedor.querySelectorAll(".btn-mini").forEach(boton => {
    boton.addEventListener("click", (evento) => {
      const id = evento.target.getAttribute("data-id");
      document.getElementById("habitacion").value = id;
      document.getElementById("reserva").scrollIntoView({ behavior: "smooth" });
    });
  });
}

/* ---------------------------------------------------------
   Llenar el <select> de habitaciones del formulario
--------------------------------------------------------- */
function poblarSelectHabitaciones() {
  const select = document.getElementById("habitacion");
  select.innerHTML = Hotel.buscarDisponibles()
    .map(h => `<option value="${h.id}">Habitación ${h.id} — ${h.tipo} (RD$ ${h.precio})</option>`)
    .join("");
}

/* ---------------------------------------------------------
   6.5 — DE APPLET A SOLUCIÓN MODERNA
   Mapa interactivo de habitaciones, hecho con JavaScript nativo
   en vez de un Applet de Java.
--------------------------------------------------------- */
function renderizarMapa() {
  const mapa = document.getElementById("mapaHabitaciones");
  mapa.innerHTML = "";

  Hotel.habitaciones.forEach(habitacion => {
    const celda = document.createElement("button");
    celda.className = `celda-mapa ${habitacion.disponible ? "disponible" : "ocupada"}`;
    celda.textContent = habitacion.id;
    celda.disabled = !habitacion.disponible;
    celda.addEventListener("click", () => {
      document.getElementById("habitacion").value = habitacion.id;
      document.getElementById("reserva").scrollIntoView({ behavior: "smooth" });
    });
    mapa.appendChild(celda);
  });
}

/* ---------------------------------------------------------
   6.3 — EXPRESIONES REGULARES
   Un patrón por campo. Cada uno se evalúa mientras el usuario escribe.
--------------------------------------------------------- */
const patrones = {
  nombre: /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]{3,50}$/,
  correo: /^[\w.+-]+@[\w-]+\.[a-zA-Z]{2,}$/,
  telefono: /^\d{3}-\d{3}-\d{4}$/
};

function validarCampo(idCampo, idAyuda, patron, mensajeValido) {
  const campo = document.getElementById(idCampo);
  const ayuda = document.getElementById(idAyuda);

  campo.addEventListener("input", () => {
    const valor = campo.value.trim();
    if (valor === "") {
      ayuda.textContent = ayuda.dataset.original;
      ayuda.className = "ayuda";
      return;
    }
    if (patron.test(valor)) {
      ayuda.textContent = mensajeValido;
      ayuda.className = "ayuda valido";
    } else {
      ayuda.textContent = "Formato no válido.";
      ayuda.className = "ayuda invalido";
    }
  });

  ayuda.dataset.original = ayuda.textContent;
}

/* ---------------------------------------------------------
   Validación de huéspedes vs. capacidad de la habitación
--------------------------------------------------------- */
function validarHuespedes() {
  const idHabitacion = document.getElementById("habitacion").value;
  const huespedes = Number(document.getElementById("huespedes").value);
  const ayuda = document.getElementById("ayudaHuespedes");
  const habitacion = Hotel.buscarPorId(idHabitacion);

  if (!habitacion) return true;

  if (huespedes > habitacion.capacidad) {
    ayuda.textContent = `Esta habitación admite máximo ${habitacion.capacidad} huésped(es).`;
    ayuda.className = "ayuda invalido";
    return false;
  }
  ayuda.textContent = "Capacidad correcta.";
  ayuda.className = "ayuda valido";
  return true;
}

/* ---------------------------------------------------------
   Validación de fechas
--------------------------------------------------------- */
function validarFechas() {
  const entrada = document.getElementById("entrada").value;
  const salida = document.getElementById("salida").value;
  const ayuda = document.getElementById("ayudaFechas");

  if (!entrada || !salida) return false;
  if (new Date(salida) <= new Date(entrada)) {
    ayuda.textContent = "La fecha de salida debe ser posterior a la entrada.";
    ayuda.className = "ayuda invalido";
    return false;
  }
  ayuda.textContent = "Fechas correctas.";
  ayuda.className = "ayuda valido";
  return true;
}

function calcularNoches(entrada, salida) {
  const unDia = 1000 * 60 * 60 * 24;
  return Math.round((new Date(salida) - new Date(entrada)) / unDia);
}

/* ---------------------------------------------------------
   6.1 — VERIFICAR SI EL SERVIDOR NODE.JS ESTÁ DISPONIBLE
--------------------------------------------------------- */
async function verificarServidor() {
  const nota = document.getElementById("estadoServidor");
  try {
    const respuesta = await fetch("/estado");
    if (respuesta.ok) {
      nota.textContent = "Servidor Node.js conectado (server.js está corriendo).";
      nota.className = "nota-servidor ok";
      return true;
    }
    throw new Error("Sin respuesta OK");
  } catch (error) {
    nota.textContent = "Servidor Node.js no detectado — las reservas se simularán en el navegador. Corre \"node server.js\" para probar el procesamiento en servidor real.";
    nota.className = "nota-servidor local";
    return false;
  }
}

/* ---------------------------------------------------------
   6.1 — ENVÍO DEL FORMULARIO (cliente + intento de servidor)
--------------------------------------------------------- */
function inicializarFormulario() {
  const formulario = document.getElementById("formReserva");
  const resultado = document.getElementById("resultadoReserva");

  document.getElementById("habitacion").addEventListener("change", validarHuespedes);
  document.getElementById("huespedes").addEventListener("input", validarHuespedes);
  document.getElementById("salida").addEventListener("change", validarFechas);
  document.getElementById("entrada").addEventListener("change", validarFechas);

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const nombre = document.getElementById("nombre").value.trim();
    const correo = document.getElementById("correo").value.trim();
    const telefono = document.getElementById("telefono").value.trim();
    const idHabitacion = document.getElementById("habitacion").value;
    const huespedes = Number(document.getElementById("huespedes").value);
    const entrada = document.getElementById("entrada").value;
    const salida = document.getElementById("salida").value;

    // Validación completa en el cliente antes de enviar nada
    const errores = [];
    if (!patrones.nombre.test(nombre)) errores.push("nombre");
    if (!patrones.correo.test(correo)) errores.push("correo");
    if (!patrones.telefono.test(telefono)) errores.push("teléfono");
    if (!validarHuespedes()) errores.push("huéspedes");
    if (!validarFechas()) errores.push("fechas");

    if (errores.length > 0) {
      resultado.textContent = `Revisa estos campos antes de continuar: ${errores.join(", ")}.`;
      resultado.className = "resultado error";
      return;
    }

    const noches = calcularNoches(entrada, salida);
    const total = Hotel.calcularTotal(idHabitacion, noches);
    const datosReserva = { nombre, correo, telefono, idHabitacion, huespedes, entrada, salida, noches, total };

    // 6.1: intenta procesar en el servidor Node.js; si no existe, simula localmente
    try {
      const respuesta = await fetch("/reservar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datosReserva)
      });
      if (!respuesta.ok) throw new Error("El servidor respondió con error");
      const confirmacion = await respuesta.json();
      resultado.textContent = `Reserva confirmada por el servidor. Código: ${confirmacion.codigo}. Total: RD$ ${confirmacion.total}.`;
      resultado.className = "resultado exito";
    } catch (error) {
      const codigoSimulado = "SIM-" + Math.floor(Math.random() * 90000 + 10000);
      resultado.textContent = `(Simulado en el navegador, sin servidor) Reserva registrada. Código: ${codigoSimulado}. Total estimado: RD$ ${total} por ${noches} noche(s).`;
      resultado.className = "resultado exito";
    }
  });
}

/* ---------------------------------------------------------
   Inicialización general
--------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  renderizarCatalogo();
  renderizarMapa();
  poblarSelectHabitaciones();
  inicializarFormulario();
  verificarServidor();

  validarCampo("nombre", "ayudaNombre", patrones.nombre, "Nombre válido.");
  validarCampo("correo", "ayudaCorreo", patrones.correo, "Correo válido.");
  validarCampo("telefono", "ayudaTelefono", patrones.telefono, "Teléfono válido.");
});
