/* =======================================================
   Hotel Costa Azul — server.js
   Unidad 6.1 — Procesamiento básico en servidor con Node.js

   Cómo correrlo:
     1) npm init -y
     2) npm install express
     3) node server.js
     4) Abre http://localhost:3000 en el navegador
   ======================================================= */

const express = require("express");
const path = require("path");
const app = express();
const PUERTO = 3000;

app.use(express.json());
app.use(express.static(__dirname)); // sirve index.html, estilos.css y script.js

// Mismos datos que en script.js, ahora del lado del servidor,
// para poder validar precio y disponibilidad sin confiar solo en el cliente.
const habitaciones = [
  { id: 101, tipo: "Individual", precio: 2200, capacidad: 1, disponible: true },
  { id: 102, tipo: "Doble",      precio: 3500, capacidad: 2, disponible: true },
  { id: 103, tipo: "Suite",      precio: 6800, capacidad: 4, disponible: false },
  { id: 104, tipo: "Doble",      precio: 3500, capacidad: 2, disponible: true },
  { id: 105, tipo: "Individual", precio: 2200, capacidad: 1, disponible: false },
  { id: 106, tipo: "Suite",      precio: 6800, capacidad: 4, disponible: true }
];

// Endpoint que usa script.js para saber si el servidor está encendido
app.get("/estado", (peticion, respuesta) => {
  respuesta.json({ servidor: "Node.js activo", hotel: "Hotel Costa Azul" });
});

// Endpoint principal: recibe la reserva y la procesa en el servidor
app.post("/reservar", (peticion, respuesta) => {
  const { nombre, correo, telefono, idHabitacion, huespedes, entrada, salida, noches } = peticion.body;

  const habitacion = habitaciones.find(h => h.id === Number(idHabitacion));

  if (!habitacion || !habitacion.disponible) {
    return respuesta.status(400).json({ error: "Habitación no disponible." });
  }
  if (huespedes > habitacion.capacidad) {
    return respuesta.status(400).json({ error: "Excede la capacidad de la habitación." });
  }
  if (!nombre || !correo || !telefono || !entrada || !salida) {
    return respuesta.status(400).json({ error: "Faltan datos obligatorios." });
  }

  const total = habitacion.precio * noches;
  const codigo = "HCA-" + Date.now().toString().slice(-6);

  console.log(`Nueva reserva procesada en el servidor: ${codigo} — ${nombre} — Hab. ${idHabitacion}`);

  respuesta.json({
    codigo,
    total,
    mensaje: `Reserva confirmada para ${nombre} en la habitación ${idHabitacion}.`
  });
});

app.listen(PUERTO, () => {
  console.log(`Servidor de Hotel Costa Azul corriendo en http://localhost:${PUERTO}`);
});
