<%--
  =======================================================
  Hotel Costa Azul — jsp-simulacion/reservar.jsp
  Unidad 6.6 — Java Server Pages (JSP)

  Qué es JSP:
  Java Server Pages permite mezclar HTML con código Java dentro de
  etiquetas especiales. Un servidor con motor de servlets (como Apache
  Tomcat) compila este archivo .jsp a un Servlet de Java la primera vez
  que se solicita, lo ejecuta, y envía el HTML resultante al navegador.

  Este archivo es una SIMULACIÓN de referencia: muestra cómo se vería la
  misma lógica de reserva del proyecto escrita en JSP. No se ejecuta en
  este entorno porque necesitaría un servidor Tomcat con Java instalado,
  pero la sintaxis y la lógica son reales y funcionarían en uno.
  =======================================================
--%>
<%@ page language="java" contentType="text/html; charset=UTF-8" %>
<%@ page import="java.util.HashMap" %>

<%
    // --- Scriptlet: código Java embebido, se ejecuta en el servidor ---
    // Simulamos el mismo catálogo de habitaciones que en Hotel (script.js)
    HashMap<Integer, Object[]> habitaciones = new HashMap<>();
    habitaciones.put(101, new Object[]{"Individual", 2200, 1, true});
    habitaciones.put(102, new Object[]{"Doble", 3500, 2, true});
    habitaciones.put(103, new Object[]{"Suite", 6800, 4, false});

    // Los datos llegarían por request.getParameter(), igual que req.body en Node
    String idParam = request.getParameter("habitacion");
    String nombre = request.getParameter("nombre");
    int idHabitacion = (idParam != null) ? Integer.parseInt(idParam) : 0;

    Object[] habitacion = habitaciones.get(idHabitacion);
    String mensaje;
    boolean exito = false;

    if (habitacion == null) {
        mensaje = "La habitación " + idHabitacion + " no existe.";
    } else if (!(Boolean) habitacion[3]) {
        mensaje = "La habitación " + idHabitacion + " no está disponible.";
    } else {
        String codigo = "JSP-" + System.currentTimeMillis() % 1000000;
        mensaje = "Reserva confirmada para " + nombre + ". Código: " + codigo;
        exito = true;
    }
%>

<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Confirmación de reserva — JSP</title>
</head>
<body>
    <h1>Hotel Costa Azul — Confirmación (JSP)</h1>

    <%-- Expresión JSP: inserta directamente el valor calculado arriba --%>
    <p style="color: <%= exito ? "green" : "red" %>;">
        <%= mensaje %>
    </p>

    <%-- También se puede repetir contenido con un bucle Java dentro de <% %> --%>
    <h2>Habitaciones registradas en este servidor</h2>
    <ul>
    <%
        for (Integer clave : habitaciones.keySet()) {
            Object[] datos = habitaciones.get(clave);
    %>
        <li>Habitación <%= clave %> — <%= datos[0] %> — RD$<%= datos[1] %></li>
    <%
        }
    %>
    </ul>
</body>
</html>
