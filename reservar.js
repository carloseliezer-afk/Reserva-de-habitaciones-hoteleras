/* =======================================================
   Hotel Costa Azul — cgi-bin/reservar.js
   Unidad 6.4 — Simulación de un script CGI

   Qué es CGI:
   Common Gateway Interface es un estándar antiguo (años 90) para que
   un servidor web (como Apache) ejecute un programa externo por cada
   solicitud. El programa NO usa un framework como Express: recibe los
   datos por variables de entorno (GET) o por la entrada estándar (POST),
   y debe imprimir ÉL MISMO las cabeceras HTTP y el cuerpo de la
   respuesta por la salida estándar (console.log en este caso).

   Cómo se probaría en un servidor Apache real:
     1) Copiar este archivo a la carpeta cgi-bin/ del servidor.
     2) Darle permisos de ejecución: chmod +x reservar.js
     3) Agregar en la primera línea: #!/usr/bin/env node
     4) Habilitar CGI en Apache: Options +ExecCGI, AddHandler cgi-script .js
     5) Apache pondría los datos del formulario en QUERY_STRING (GET)
        y ejecutaría este script, tomando su salida como respuesta.

   Cómo probarlo aquí mismo, sin Apache (simulación funcional):
     QUERY_STRING="habitacion=102&huespedes=2&nombre=Carlos" node cgi-bin/reservar.js
   ======================================================= */

const habitaciones = {
  101: { tipo: "Individual", precio: 2200, capacidad: 1, disponible: true },
  102: { tipo: "Doble",      precio: 3500, capacidad: 2, disponible: true },
  103: { tipo: "Suite",      precio: 6800, capacidad: 4, disponible: false },
  104: { tipo: "Doble",      precio: 3500, capacidad: 2, disponible: true },
  105: { tipo: "Individual", precio: 2200, capacidad: 1, disponible: false },
  106: { tipo: "Suite",      precio: 6800, capacidad: 4, disponible: true }
};

// Un CGI clásico lee la variable de entorno QUERY_STRING, así:
function leerQueryString() {
  const cadena = process.env.QUERY_STRING || "";
  const parametros = {};
  cadena.split("&").forEach(par => {
    if (!par) return;
    const [clave, valor] = par.split("=");
    parametros[decodeURIComponent(clave)] = decodeURIComponent(valor || "");
  });
  return parametros;
}

function procesarReserva() {
  const parametros = leerQueryString();
  const idHabitacion = parametros.habitacion;
  const nombre = parametros.nombre || "Huésped";
  const huespedes = Number(parametros.huespedes || 1);
  const habitacion = habitaciones[idHabitacion];

  let cuerpo;
  if (!habitacion) {
    cuerpo = `<h1>Error</h1><p>La habitación ${idHabitacion} no existe.</p>`;
  } else if (!habitacion.disponible) {
    cuerpo = `<h1>No disponible</h1><p>La habitación ${idHabitacion} ya está ocupada.</p>`;
  } else if (huespedes > habitacion.capacidad) {
    cuerpo = `<h1>Capacidad excedida</h1><p>La habitación ${idHabitacion} admite máximo ${habitacion.capacidad} huésped(es).</p>`;
  } else {
    const codigo = "CGI-" + Date.now().toString().slice(-6);
    cuerpo = `<h1>Reserva confirmada</h1><p>Gracias, ${nombre}. Código de reserva: ${codigo}. Habitación ${idHabitacion} (${habitacion.tipo}), RD$ ${habitacion.precio}/noche.</p>`;
  }

  // Un CGI real debe imprimir la cabecera, una línea en blanco, y luego el cuerpo:
  process.stdout.write("Content-Type: text/html\n\n");
  process.stdout.write(`<html><body>${cuerpo}</body></html>\n`);
}

procesarReserva();
