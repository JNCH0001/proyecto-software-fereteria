# Ferretería KateRey · Control de Inventario y Pedidos Anticipados

> **Confirma existencias en segundos y controla tus pedidos con adelanto desde el celular, para no perder clientes en mostrador ni olvidar entregas pactadas.**

---

## El problema que resuelve

En la Ferretería KateRey (Zona San Roque, Distrito 7 de El Alto), toda la atención diaria dependía de un único cuaderno físico sobre el mostrador. Cuando un cliente preguntaba por fierro corrugado o cemento, había que caminar hasta el patio trasero a contar material, perdiendo entre **5 y 10 clientes al día** por la demora. Además, los encargos con adelanto de Bs 100 se perdían entre hojas sueltas o se vendía por error material ya reservado, mientras el polvo de cemento y la lluvia amenazaban con arruinar todo el historial.

---

## Qué hace el sistema

- **Consulta** al instante el precio y la disponibilidad real de cada material desde el celular, sin dejar solo el mostrador.
- **Registra** pedidos anticipados con cinco datos esenciales, calculando automáticamente el saldo pendiente por cobrar.
- **Muestra** de un vistazo en el panel privado los pedidos comprometidos para hoy, el saldo por cobrar y las ventas del día.
- **Descuenta** automáticamente el inventario en ventas directas y bloquea la venta si no alcanza el stock físico.
- **Genera** recibos en PDF con código de pedido y mensaje listo para confirmar por WhatsApp con el cliente.
- **Respalda** toda la información del negocio en un clic para no depender nunca más de un cuaderno de papel.

---

## Cómo se usa

1. **En mostrador (catálogo y pedidos):** el cliente o dependiente busca el material por nombre o categoría, arma el pedido, ingresa nombre, teléfono, fecha de entrega y adelanto, y obtiene al instante su nota de venta en PDF y confirmación por WhatsApp.
2. **Para el propietario (panel privado):** inicia sesión con su usuario y contraseña para ver el resumen del día, despachar pedidos marcándolos como *Entregado*, registrar ventas directas de mostrador y descargar copias de respaldo.

---

## Estado actual y límites

- **Estado:** sistema web funcional y probado en entorno local (`pruebas.md`), con base de datos relacional normalizada, control de sesión privada y respaldo en SQL.
- **Límites declarados:**
  - No emite facturación electrónica del SIN (el negocio opera bajo Régimen Tributario Simplificado).
  - No incluye módulo de compras a proveedores ni cuentas por pagar.
  - No usa APIs pagas de mensajería automática (el envío por WhatsApp abre el chat directo con el resumen listo).
  - El filtro de entregas por rango de fechas (`RF-11`, prioridad baja) queda como mejora pendiente sobre el filtro diario actual.

---

## Cómo instalarlo (para puesta en marcha)

1. Clona o copia el proyecto en tu equipo y coloca la carpeta `Jhamil_Chino/` dentro de `C:\xampp\htdocs\`.
2. Inicia **Apache** y **MySQL** en el panel de **XAMPP** (PHP 8+ y MariaDB/MySQL).
3. Importa la base de datos ejecutando `Jhamil_Chino/esquema.sql` desde phpMyAdmin o consola (`mysql -u root < Jhamil_Chino/esquema.sql`).
4. Copia `Jhamil_Chino/conexion.ejemplo.php` como `Jhamil_Chino/conexion.php` y ajusta tus credenciales locales.
5. Abre `http://localhost/Jhamil_Chino/` para la tienda y `http://localhost/Jhamil_Chino/panel.html` para el panel del dueño.

---

## Documentación de ingeniería del proyecto

- Propuesta, objetivos, conclusiones y recomendaciones: [propuesta.md](propuesta.md)
- Marco teórico y estado del arte: [marco_teorico.md](marco_teorico.md)
- Trabajo de campo e instrumentos: [instrumento.md](instrumento.md)
- Especificación IEEE 830: [requerimientos.md](requerimientos.md)
- Historias de usuario: [historias_usuario.md](historias_usuario.md)
- Matriz de pruebas ejecutada: [pruebas.md](pruebas.md)
- Estimación de costos: [presupuesto.md](presupuesto.md)
- Plan de producción y respaldo: [deploy.md](deploy.md)
