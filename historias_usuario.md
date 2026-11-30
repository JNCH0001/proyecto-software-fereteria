# Historias de usuario y criterios de aceptación

## Sistema de gestión de inventario y pedidos anticipados - Ferretería KateRey

**Caso de estudio:** Ferretería KateRey (Zona San Roque, Distrito 7, El Alto)  
**Autor:** Jhamil Najum Chino Huarachi  
**Fecha:** 25 de noviembre de 2026  
**Documento base:** [propuesta.md](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/propuesta.md) y [requerimientos.md](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/requerimientos.md)  

---

## 1. Introducción y propósito

Mientras que la especificación de requerimientos (IEEE 830) establece formalmente *qué* debe hacer el sistema, las historias de usuario definen *para quién* y *para qué propósito operativo* se construye cada funcionalidad. Este enfoque asegura que el desarrollo responda directamente a las necesidades del mostrador y el resguardo del negocio.

Los criterios de aceptación redactados en formato estructurado (*Dado que / Cuando / Entonces*) constituyen la base técnica para la formulación de los casos de prueba de aceptación y verificación funcional del sistema.

### Roles identificados en el sistema
- **Dependiente de mostrador:** Personal que atiende directamente a los clientes sobre la avenida, consulta existencias de mercadería al instante, asienta ventas rápidas y registra pedidos por encargo con adelanto monetario.
- **Propietario / Administrador:** Responsable general del negocio que supervisa el cumplimiento de pedidos, revisa el estado del inventario y realiza los respaldos de seguridad de la base de datos.

---

## 2. Historias de usuario

### HU-01 · Consultar disponibilidad inmediata de existencias

> **Como** dependiente de mostrador  
> **quiero** consultar la cantidad disponible de un producto en menos de 2 segundos desde el celular  
> **para** confirmar la venta al instante sin abandonar al cliente ni trasladarme al patio trasero  

**Requerimientos relacionados:** RF-01, RNF-01, RNF-03, RNF-05  

#### Criterios de aceptación

| # | Dado que... | Cuando... | Entonces... |
|---|---|---|---|
| 1 | me encuentro en la pantalla de consulta rápida | ingreso las primeras letras del nombre o código del producto | el sistema filtra y muestra el stock disponible y precio unitario en menos de 2 segundos. |
| 2 | el producto consultado tiene existencia en cero | realizo la búsqueda | el sistema muestra el producto con etiqueta visible en rojo indicando "Sin existencias". |
| 3 | busco un producto que no existe en el catálogo | ingreso el término de búsqueda | el sistema muestra un mensaje informativo "Producto no encontrado", evitando una pantalla en blanco. |
| 4 | termino de responder la consulta del cliente | presiono el botón de limpieza rápida | el campo de búsqueda se vacía de inmediato y queda listo para la siguiente consulta. |

---

### HU-02 · Registrar pedido anticipado con adelanto de dinero

> **Como** dependiente de mostrador  
> **quiero** registrar un encargo con adelanto económico en un formulario de máximo cinco datos  
> **para** asegurar el compromiso comercial del cliente en menos de 45 segundos y sin usar papeles sueltos  

**Requerimientos relacionados:** RF-04, RF-05, RF-06, RNF-01, RNF-02, RNF-04  

#### Criterios de aceptación

| # | Dado que... | Cuando... | Entonces... |
|---|---|---|---|
| 1 | estoy en el formulario de registro de pedidos | ingreso cliente, celular, producto, cantidad, adelanto (Bs 100) y fecha de entrega, y confirmo | el sistema guarda el pedido, calcula el saldo restante por cobrar y muestra mensaje de registro exitoso. |
| 2 | dejo vacío el número de celular o el nombre del cliente | intento confirmar el registro | el sistema rechaza el guardado, resalta en rojo el campo faltante e impide el registro incompleto. |
| 3 | selecciono una fecha de entrega anterior al día en curso | intento confirmar el registro | el sistema bloquea el guardado e indica que la fecha comprometida no puede ser anterior a la actual. |
| 4 | ingreso un monto de adelanto igual o menor a cero | intento confirmar el registro | el sistema rechaza la operación solicitando un anticipo válido mayor a cero. |
| 5 | acabo de guardar un pedido exitosamente | miro la interfaz en el celular | el formulario queda limpio y el sistema actualiza automáticamente el contador de pedidos pendientes. |

---

### HU-03 · Verificar pedidos comprometidos para el día

> **Como** propietario o dependiente  
> **quiero** visualizar de un vistazo los pedidos que deben entregarse en la fecha actual  
> **para** verificar que los materiales estén apartados en el local antes de que el cliente llegue a recogerlos  

**Requerimientos relacionados:** RF-07, RF-10, RNF-03  

#### Criterios de aceptación

| # | Dado que... | Cuando... | Entonces... |
|---|---|---|---|
| 1 | existen pedidos pendientes con fecha de entrega para hoy | accedo a la bandeja principal de pedidos | visualizo en primer lugar los encargos del día, con nombre del cliente, producto, teléfono y saldo pendiente. |
| 2 | no existen pedidos programados para la fecha actual | accedo a la bandeja de pedidos | el sistema muestra un mensaje explícito "No hay pedidos pendientes para entrega hoy", evitando confusión. |
| 3 | necesito revisar las entregas comprometidas para días posteriores | selecciono una fecha futura en el filtro de calendario | el sistema lista exclusivamente los encargos correspondientes a dicha fecha. |

---

### HU-04 · Despachar pedido y cobrar saldo restante

> **Como** dependiente de mostrador  
> **quiero** marcar un pedido como entregado registrando la cancelación de su saldo  
> **para** formalizar el cierre del compromiso comercial y retirarlo de la lista de pendientes activos  

**Requerimientos relacionados:** RF-07, RF-08  

#### Criterios de aceptación

| # | Dado que... | Cuando... | Entonces... |
|---|---|---|---|
| 1 | un cliente llega a recoger su material encargado | busco su pedido y presiono el botón "Marcar Entregado" confirmando el cobro del saldo | el estado cambia a "Entregado", se asienta la fecha/hora de despacho y desaparece de la lista de pendientes. |
| 2 | un dependiente presiona por equivocación el botón de entrega | visualiza el mensaje de confirmación emergente | puede cancelar la acción sin que el pedido sufra modificaciones. |
| 3 | se requiere constatar un encargo ya retirado | consulto el historial de entregas | el sistema permite visualizar los datos del pedido entregado y el saldo que fue cobrado. |

---

### HU-05 · Registrar venta directa de mostrador

> **Como** dependiente de mostrador  
> **quiero** asentar una venta inmediata deduciendo el stock de forma automática  
> **para** mantener actualizado el inventario en tiempo real sin conteos manuales posteriores  

**Requerimientos relacionados:** RF-02, RF-03, RNF-01  

#### Criterios de aceptación

| # | Dado que... | Cuando... | Entonces... |
|---|---|---|---|
| 1 | un cliente compra material disponible en estante | selecciono el producto, indico la cantidad y presiono "Registrar Venta" | el sistema descuenta inmediatamente la cantidad del stock disponible y emite confirmación en pantalla. |
| 2 | la cantidad que el cliente desea comprar excede el stock físico registrado | intento procesar la venta | el sistema bloquea la transacción y notifica que las existencias disponibles son insuficientes. |

---

### HU-06 · Generar respaldo de seguridad de la base de datos

> **Como** propietario de la ferretería  
> **quiero** descargar una copia de seguridad completa en formato SQL desde el panel administrativo  
> **para** proteger la información contable, de ventas y adelantos ante fallas del equipo o cortes de energía  

**Requerimientos relacionados:** RF-09, RNF-06, RNF-07  

#### Criterios de aceptación

| # | Dado que... | Cuando... | Entonces... |
|---|---|---|---|
| 1 | he iniciado sesión como administrador | presiono el botón "Descargar Respaldo BD" | el sistema genera y descarga de inmediato un archivo ejecutable con extensión `.sql` con fecha y hora. |
| 2 | un usuario intenta acceder a la ruta de respaldo sin haberse autenticado | introduce la URL directa en el navegador | el sistema deniega el acceso y redirige automáticamente al formulario de inicio de sesión. |
| 3 | se genera la copia de respaldo | finaliza la descarga | el sistema muestra un mensaje confirmando la exportación exitosa de todas las tablas y registros. |

---

## 3. Mapa de historias de usuario (Story Mapping)

Siguiendo el enfoque de ordenamiento por flujo de valor para el usuario, las historias se distribuyen secuencialmente a lo largo del recorrido operativo del mostrador:

```text
  FLUJO OPERATIVO →  Atención y consulta   Venta / Reserva     Control matinal      Despacho y cierre   Seguridad
  
  MÍNIMO VIABLE      HU-01 Consultar stock  HU-02 Registrar     HU-03 Ver pedidos    HU-04 Despachar     HU-06 Respaldo
  (Alcance Lab)      (< 2 s en móvil)       pedido (Bs 100)     de hoy               pedido y saldo      SQL descargable
                                            HU-05 Venta directa
                     ───────────────────────────────────────────────────────────────────────────────────────────────────
  MEJORAS            Búsqueda por código    Cálculo rápido de   Filtro cronológico   Historial por       Exportación de
  (Siguiente ciclo)  de barras              vuelto              por semanas          rango de fechas     resumen a Excel
                     ───────────────────────────────────────────────────────────────────────────────────────────────────
  FUTURO             Notificación SMS       Pago digital        Sugerencias de       Calificación de     Facturación
  (Fuera de alcance) o WhatsApp             QR interoperable    reabastecimiento     clientes            electrónica SIN
```

### Justificación del alcance mínimo viable (MVP)
La fila **Mínimo Viable** agrupa las historias de usuario estrictamente necesarias para erradicar las tres causas del problema central documentado en [propuesta.md](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/propuesta.md):
1. **HU-01 y HU-05** resuelven la fuga de 5 a 10 clientes al día por demoras en verificar existencias.
2. **HU-02, HU-03 y HU-04** eliminan los reclamos por pedidos con adelanto de Bs 100 olvidados o no preparados a tiempo.
3. **HU-06** protege el patrimonio comercial contra el riesgo crítico de pérdida física del cuaderno.
