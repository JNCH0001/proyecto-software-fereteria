# Sistema de gestión de inventario y pedidos anticipados para Ferretería KateRey

**Universidad Mayor de San Andrés**  
**Carrera de Informática · PAD "Técnico Superior en Informática" · Sede Colquencha**  
**Asignatura:** Proyecto de Software · Documento Final de Ingeniería  
**Docente:** MSc Victor Hugo Huanca Ibarra  
**Autor:** Jhamil Najum Chino Huarachi  
**Cliente:** Ferretería KateRey (Zona San Roque, Distrito 7, El Alto)  
**Fecha:** Diciembre de 2026  

---

## Índice

- Resumen
1. Introducción
2. Formulación del problema
3. Objetivos
4. Justificación
5. Factibilidad, alcances y límites
6. Marco teórico
7. Metodología
8. Requerimientos
9. Historias de usuario
10. Diseño de la base de datos
11. Pruebas
12. Presupuesto
13. Conclusiones
14. Recomendaciones
- Referencias
- Anexos (A: Instrumento de recolección · B: Esquema SQL y código fuente · C: Plan de puesta en producción · D: Verificación Día 13)

---

## Resumen

La Ferretería KateRey, negocio familiar fundado en 2024 y ubicado sobre la Avenida Panamericana en la Zona San Roque (Distrito 7 de la ciudad de El Alto), registraba sus ventas, pedidos por encargo y existencias en un único cuaderno físico sobre el mostrador. Esa modalidad provocaba la pérdida estimada de entre 5 y 10 clientes diarios por demoras al verificar stock, olvidos en encargos con adelanto de Bs 100 y riesgo de pérdida total de datos ante lluvias o desgaste físico. Para resolver esta problemática, se construyó y probó un sistema web liviano con PHP 8, PDO y base de datos relacional normalizada en MySQL/MariaDB, integrando la interfaz responsiva del módulo previo con endpoints JSON seguros, manejo de los tres estados de pantalla, autenticación con contraseña cifrada (`bcrypt`), ventas directas con descuento automático de inventario y exportación de respaldos en SQL. La verificación mediante matriz de pruebas ([pruebas.md](pruebas.md)) demostró el cumplimiento de las validaciones de negocio, protección contra inyección SQL y restauración íntegra del respaldo, con un presupuesto de infraestructura estimado en Bs 1.050 para el primer año ([presupuesto.md](presupuesto.md)), amortizable en aproximadamente dos jornadas de ventas recuperadas.

---

---

## 1. Introducción

El presente documento expone la propuesta y cierre técnico del proyecto integrador para la carrera Técnico Superior en Informática de la Universidad Mayor de San Andrés, desarrollada en la Sede Universitaria Local Colquencha. El propósito central es fundamentar, construir y validar la solución de software requerida por la Ferretería KateRey para superar la gestión manual en papel y resguardar su información comercial.

El documento se organiza en ocho secciones: la primera presenta el tipo de proyecto y el perfil del cliente; la segunda expone la formulación del problema mediante causas, efectos y árbol de problemas; la tercera define el objetivo general y los cinco objetivos específicos con criterios verificables; la cuarta sustenta la justificación práctica, técnica y social; la quinta analiza la factibilidad, riesgos declarados y alcances/límites; la sexta establece la estructura de desglose del trabajo (WBS) y el cronograma de cuatro semanas; la séptima presenta las conclusiones contrastadas con cada objetivo específico y la evidencia de pruebas; y la octava formula recomendaciones operativas y técnicas para la puesta en producción.

---

---

## 2. Formulación del problema

### Situación problemática en el contexto del cliente
La dependencia exclusiva del cuaderno físico genera tres dificultades documentadas durante el trabajo de campo:

1. **Pérdida de clientes por falta de confirmación de existencias:** El encargado estima la pérdida recurrente de entre 5 y 10 clientes por día. Al momento de la consulta en mostrador, no es posible asegurar con rapidez si el producto solicitado está disponible o si ya fue comprometido para otro encargo. El cliente que acude a comprar se retira sin concretar la venta cuando no se le brinda una respuesta inmediata.
2. **Pérdida de clientes por pedidos anticipados sin seguimiento oportuno:** Los clientes entregan un adelanto de Bs 100 para asegurar materiales especiales o por volumen, pero el seguimiento de las fechas de entrega depende de que el personal recuerde revisar el cuaderno hoja por hoja. Cuando el encargo no se revisa con anticipación, el comprador asiste en la fecha pactada y encuentra que su mercadería no fue apartada o no llegó de almacén, lo que provoca cancelaciones, devolución del adelanto y pérdida del cliente.
3. **Riesgo crítico de pérdida total de información:** El cuaderno es el único registro de cobros, ventas y compromisos de mercadería. Durante los meses de lluvia se expone a filtraciones de agua y humedad en el mostrador, sumado al desgaste por la manipulación de cemento y yeso. Su extravío o destrucción anularía todo el historial contable y los anticipos pendientes.

### Árbol de problemas

```text
                 [ EFECTOS ]
                 
  Pérdida de entre 5 y 10 clientes al día en mostrador
  Pérdida de ingresos comerciales (Bs 500 a Bs 1000 por jornada)
  Reclamos y desconfianza por pedidos no preparados a tiempo
  Riesgo de pérdida irrecuperable de datos ante deterioro del cuaderno
                            ^
                            |
                 [ PROBLEMA CENTRAL ]
                 
  El registro manual en un cuaderno único de mostrador no permite
  confirmar la disponibilidad de productos ni hacer seguimiento de
  los pedidos anticipados con adelanto, y carece de respaldo.
                            ^
                            |
                 [ CAUSAS RAÍZ ]
                 
  Registro desordenado de ventas, consultas y encargos en un mismo espacio
  Inexistencia de un mecanismo de consulta inmediata de stock disponible
  Control de fechas de entrega dependiente de revisión manual hoja por hoja
  Inexistencia de copias de seguridad de la información del negocio
```

### Declaración del problema central
El registro manual en un cuaderno único de mostrador de la Ferretería KateRey no permite confirmar la disponibilidad de productos en tiempo real ni hacer seguimiento a los pedidos anticipados con adelanto, careciendo de respaldo de seguridad, lo que ocasiona la pérdida estimada de 5 a 10 clientes por día y expone al negocio al riesgo de perder la totalidad de su información comercial.

---

---

## 3. Objetivos

### Objetivo general
Desarrollar un sistema web de gestión de inventario y pedidos anticipados para la Ferretería KateRey, que permita consultar la disponibilidad de productos, hacer seguimiento a los pedidos con adelanto y conservar el registro comercial con respaldo de seguridad.

### Objetivos específicos
Cada objetivo específico se plantea como un resultado de ingeniería evaluable con criterio pasa o falla:

1. **Diseñar el esquema de base de datos relacional normalizada** en MySQL para almacenar entidades de productos, existencias, ventas y pedidos anticipados con adelantos. (Pasa si el script DDL ejecuta sin errores y cumple con tercera forma normal).
2. **Implementar los módulos de registro web para ventas y pedidos anticipados** con validación estricta de campos obligatorios, montos numéricos y fechas de entrega válidas. (Pasa si el formulario rechaza datos incompletos o erróneos y almacena transacciones válidas).
3. **Implementar la consulta rápida de existencias y el listado de pedidos pendientes** con filtros por nombre de producto y por fecha de entrega, incorporando el marcado de estado a entregado. (Pasa si la búsqueda responde en menos de dos segundos y actualiza el saldo y estado del pedido).
4. **Implementar la función de respaldo y exportación de la base de datos** para descarga directa de un archivo de volcado SQL desde la interfaz administrativa. (Pasa si el archivo descargado restaura íntegramente las tablas y registros en el motor MySQL).
5. **Verificar el funcionamiento del sistema mediante una matriz de casos de prueba** que evalúe transacciones normales, límites y casos de error en el 100% de los módulos desarrollados. (Pasa si la totalidad de casos de prueba diseñados arrojan resultado conforme).

---

---

## 4. Justificación

### Justificación práctica
La disponibilidad de un registro digital consultable en mostrador soluciona de forma directa la fuga de clientes. Quien atiende puede responder sobre existencias en segundos directamente desde la pantalla de su celular, sin abandonar al comprador ni hojear el cuaderno. Asimismo, el listado ordenado de pedidos por fecha de retiro asegura que la mercadería encargada esté lista en el local antes de que el cliente se apersone a recogerla.

### Justificación técnica
Se adopta una aplicación web responsiva porque aprovecha la interfaz ya aprobada del módulo anterior y evita la instalación o configuración de software en los teléfonos de los operadores. La combinación de PHP y MySQL representa una solución probada, de consumo mínimo de recursos y compatible con servicios de alojamiento compartido económicos, facilitando el mantenimiento y la portabilidad técnica.

### Justificación social y económica
La sistematización protege los activos informativos de un emprendimiento familiar alteño, permitiéndole competir en igualdad de condiciones con ferreterías de mayor tamaño comercial en la zona de San Roque y Río Seco. Se garantiza un trato formal y confiable a los vecinos que dejan dinero de adelanto, asegurando el cumplimiento de sus compromisos comerciales.

---

---

## 5. Factibilidad, alcances y límites

### Factibilidad

#### Factibilidad técnica
El sistema opera sobre la pila de software estándar Apache, PHP 8 y MySQL/MariaDB bajo XAMPP en fase de desarrollo y sobre cualquier servicio de alojamiento web comercial compartido en producción.
* **Riesgo técnico declarado:** Caídas temporales o intermitencia del servicio público de Internet en la zona comercial de San Roque durante las horas de atención.
* **Mitigación y especificación de hardware contingente:** Capacidad de ejecución contingente sobre red local Wi-Fi en el mostrador mediante un servidor local portátil (Mini PC / microcomputador local de bajo consumo con punto de acceso Wi-Fi dedicado para los teléfonos del mostrador). Este equipamiento opera de forma autónoma sin depender de enlace externo de Internet. Su costo de adquisición (Bs 450) se encuentra formalmente declarado e integrado en la matriz de factibilidad económica como inversión inicial en equipamiento de contingencia.

#### Factibilidad operativa
El sistema será utilizado por el propietario y su colaborador, quienes operan teléfonos inteligentes en su vida cotidiana. Las funciones clave se resuelven en interfaces intuitivas de una sola vista.
* **Riesgo operativo declarado:** Resistencia al cambio o persistencia en el uso del cuaderno en horas de alta concurrencia de clientes.
* **Mitigación:** Formulario de registro ultra simplificado que demanda un máximo de cuatro datos esenciales, permitiendo asentar una venta o un encargo en menos de treinta segundos desde el teléfono.

#### Factibilidad económica
El desarrollo del software no implica costo de mano de obra por desarrollarse en el marco de la formación académica. Los costos reales del proyecto diferencian la inversión única en hardware de contingencia y los costos de operación anual:

| Concepto | Tipo de costo | Costo estimado (Bs) |
|---|---|:---:|
| Hardware para servidor local contingente (Mini PC / equipo local Wi-Fi) | Inversión inicial (pago único) | 450 |
| Alojamiento web compartido (PHP 8 y MySQL) | Operación anual recurrente | 350 |
| Dominio territorial boliviano (.bo) | Operación anual recurrente | 250 |
| **Total Inversión Inicial y Primer Año** | | **1.050** |
| *(Costo operativo anual a partir del 2.° año)* | *(Renovación web y dominio)* | *(600)* |

* **Riesgo económico declarado:** Que el propietario considere que la inversión en hardware contingente y el costo operativo anual de Bs 600 son prescindibles frente al costo mínimo de un cuaderno de papel.
* **Mitigación:** Análisis de retorno de inversión: con un ticket promedio de venta de Bs 100, la pérdida estimada de 5 a 10 clientes al día significa entre Bs 500 y Bs 1.000 perdidos cada jornada. La recuperación de las ventas no concretadas en apenas dos jornadas de atención amortiza por completo tanto el servidor local contingente como el servicio web del primer año.

---

### Alcances y límites

#### Alcances (Lo que sí incluye el sistema)
1. Registro y actualización de productos con código, nombre, categoría, precio y existencia disponible.
2. Registro de ventas directas con deducción inmediata del stock disponible.
3. Registro de pedidos anticipados con nombre del cliente, producto, cantidad, adelanto recibido (Bs 100 referencial), saldo por cobrar y fecha comprometida de entrega.
4. Consulta rápida de existencias mediante buscador interactivo de productos.
5. Listado de pedidos anticipados pendientes ordenados cronológicamente por fecha de entrega.
6. Módulo administrativo para exportar y descargar el respaldo de la base de datos en formato SQL.

#### Límites explícitos (Lo que no incluye el sistema y su justificación)
1. **Facturación electrónica con el SIN:** El negocio pertenece al régimen tributario simplificado y utiliza talonario de notas manuales. La integración con los servicios web del Servicio de Impuestos Nacionales requiere certificados digitales que exceden los tiempos del presente módulo.
2. **Gestión de compras a proveedores y cuentas por pagar:** El problema central del negocio radica en la atención y disponibilidad en mostrador. Incluir compras aumentaría la complejidad del sistema sin atacar la causa principal de pérdida de ventas.
3. **Notificaciones automáticas por mensajería (SMS o WhatsApp Business API):** Requiere suscripciones mensuales pagadas en moneda extranjera que el cliente no requiere en esta fase.
4. **Múltiples sucursales:** El comercio opera en un único establecimiento sobre la Avenida Panamericana, por lo que no se requiere sincronización entre sucursales distribuidas.

---

---

## 6. Marco teórico

## Estado del arte

### Alternativas existentes en el mercado

A continuación se evalúan las principales alternativas utilizadas por micro y pequeñas empresas del sector comercial:

| Solución | Costo estimado | Consulta rápida de stock | Control de pedidos por fecha | Operabilidad en celular | Operación sin internet |
|---|---|:---:|:---:|:---:|:---:|
| **Cuaderno físico de mostrador** *(situación actual)* | Bs 0 (costo directo) | **No** *(demora de 3 a 5 min)* | **No** *(hojeo manual reactivo)* | No aplica *(soporte de papel físico)* | **Sí** *(totalmente autónomo)* |
| **Planilla compartida** *(Google Sheets / Excel Móvil)* | Bs 0 (gratuito) | **Lenta / Difícil** *(zoom y búsqueda incómoda)* | **Parcial** *(filtros complejos en pantalla chica)* | **Deficiente** *(celdas pequeñas, riesgo de borrado accidental)* | **No** *(requiere sincronización en nube)* |
| **Software POS comercial** *(ej. Alegra, Siigo, ClassicGes)* | Desde Bs 200 a 350 / mes (recurrente) | **Sí**, pero compleja *(pantallas saturadas de menús)* | **Parcial** *(orientado a facturación, no a encargos)* | **Regular** *(optimizado para monitor de PC y teclado físico)* | **Limitada** *(la mayoría son SaaS dependientes de la nube)* |
| **Desarrollo comercial a medida** | Desde USD 500 a 800 (pago inicial) | **Sí** | **Sí** | **Sí** *(según especificación)* | **Sí** *(si se diseña local)* |
| **Solución propuesta** *(Sistema Web PHP/MySQL + contingencia)* | **Bs 450 inicial + Bs 600/año** | **Sí** *(buscador en < 2 segundos)* | **Sí** *(bandeja ordenada cronológicamente)* | **Alta** *(diseño táctil de 4 campos y botones grandes)* | **Sí** *(red local Wi-Fi contingente)* |

---

### Análisis comparativo de alternativas

#### 1. Cuaderno físico sobre el mostrador (Situación actual)
El cuaderno no requiere energía eléctrica, su costo directo es insignificante y no presenta curva de aprendizaje tecnológico. No obstante, representa la causa raíz de la crisis comercial del cliente: insume de 3 a 5 minutos por consulta al obligar al dependiente a trasladarse al patio para verificar existencias, carece de alertas cronológicas para preparar los encargos con adelanto y se degrada físicamente por la humedad y el polvo cotidiano de yeso y cemento, exponiendo a la ferretería a la pérdida irrecuperable de su historial de cobros.

#### 2. Planillas de cálculo en la nube (Google Sheets / Microsoft Excel)
Aunque eliminan el costo de licencias y permiten centralizar datos, resultan inviables en el mostrador de una ferretería. La observación directa constató que el personal atiende clientes de pie y con prisa: manipular filas, columnas y celdas diminutas desde la pantalla de un teléfono inteligente con dedos cubiertos de guantes o polvo provoca continuos errores de digitación, demoras en la búsqueda y riesgo crítico de sobreescritura accidental de fórmulas o existencias.

#### 3. Sistemas POS y ERP comerciales genéricos (Software como Servicio - SaaS)
Sistemas comerciales como Alegra, Siigo o ClassicGes resuelven con solidez la contabilidad y el kardex de inventarios en medianas y grandes empresas. Sin embargo, su adopción en Ferretería KateRey es técnica y financieramente desaconsejable:
- **Sobrediseño funcional:** Incorporan módulos de facturación electrónica compleja, compras internacionales, cuentas contables y retenciones impositivas que el régimen tributario simplificado del cliente no utiliza.
- **Incompatibilidad de hardware y uso:** Están diseñados prioritariamente para estaciones fijas de escritorio con monitor grande, lector láser de códigos de barra y teclado completo, no para un teléfono móvil en mostrador rústico.
- **Costo insostenible:** Un abono mensual de Bs 200 a Bs 350 genera un costo fijo anual de hasta Bs 4.200, cifra prohibitiva para un negocio familiar de dos personas.

#### 4. Desarrollo a medida comercial por empresa externa
Un software por encargo profesional resolvería con exactitud los requerimientos del cliente. No obstante, las cotizaciones en el mercado de software boliviano para este tipo de desarrollos oscilan entre USD 500 y USD 800 (aproximadamente Bs 3.500 a Bs 5.500), monto que excede por completo la capacidad de inversión de la microempresa y comprometería los ingresos operativos de varios meses.

---

### Conclusión del estado del arte y justificación de la solución propuesta

Ninguna de las alternativas disponibles en el mercado satisface simultáneamente las restricciones del caso: bajo costo de mantenimiento, interfaz móvil ultra simplificada para entorno ferretero, consulta de existencias en menos de dos segundos y ordenamiento cronológico de pedidos anticipados con adelanto de Bs 100.

La **solución propuesta** sintetiza las ventajas de las distintas opciones:
1. **Accesibilidad económica:** Costo operativo anual de solo Bs 600 (hosting y dominio .bo) y Bs 450 de inversión inicial en hardware para el servidor local de contingencia, monto que se amortiza en apenas dos jornadas al evitar la fuga de clientes.
2. **Usabilidad contextualizada:** Interfaz web táctil desarrollada con botones grandes, alto contraste y formularios de registro de máximo 4 campos, operable con rapidez desde un celular en mostrador.
3. **Reconocimiento explícito de limitaciones y mitigación:** A diferencia del cuaderno, un sistema web depende de conectividad; por ello, la arquitectura contempla una mitigación técnica declarada mediante ejecución en red local Wi-Fi ante eventuales caídas del servicio de Internet en la zona.

---

---

## 7. Metodología

Para el desarrollo del sistema se selecciona una **metodología ágil con enfoque iterativo e incremental**, adaptada a las características del proyecto integrador (cuatro semanas de duración, desarrollo individual y cliente real directamente accesible).

### Justificación del enfoque frente a marcos tradicionales y pesados
No se adoptan metodologías tradicionales en cascada (*Waterfall*) debido a su rigidez documental y tardía verificación de software funcional. Tampoco se aplica el marco *Scrum* en su formalidad estricta, dado que este exige un equipo multidisciplinario con roles diferenciados (*Product Owner*, *Scrum Master*, equipo de desarrollo) y ceremonias (planificaciones de sprint, daily meetings, retrospectivas) que carecen de aplicabilidad en un proyecto de autoría individual.

En su lugar, se adoptan los principios centrales del manifiesto ágil y las prácticas operativas de desarrollo incremental:
- Construcción y entrega de software funcional al finalizar cada ciclo semanal.
- Validación continua y directa con el propietario en mostrador mediante prototipos funcionales.
- Capacidad de ajuste inmediato ante desviaciones en los requerimientos levantados.

---

## Métodos, técnicas y herramientas de software

La selección del conjunto de herramientas responde estrictamente a criterios de viabilidad técnica, interoperabilidad y consumo eficiente de recursos:

| Herramienta / Tecnología | Rol en el proyecto | Criterio de selección y justificación técnica |
|---|---|---|
| **Git y GitHub** | Control de versiones y trazabilidad | Gestión de ramas de desarrollo, respaldo histórico del código fuente y continuidad con el repositorio iniciado en Programación Web. |
| **XAMPP (Apache, PHP 8, MariaDB)** | Entorno de desarrollo y contingencia | Pila de software robusta, ampliamente documentada y capaz de operar sin conexión a Internet en el entorno local del aula y del mostrador. |
| **PHP 8 nativo** | Backend y lógica de transacciones | Lenguaje estándar de la web del lado servidor, con excelente rendimiento en servidores compartidos económicos y compatibilidad nativa con bases de datos relacionales sin requerir frameworks pesados. |
| **MySQL / MariaDB** | Base de datos relacional persistente | Cumplimiento estricto de propiedades ACID (Atomicidad, Consistencia, Aislamiento y Durabilidad), esencial para el manejo de saldos de adelantos monetarios y existencias de productos. |
| **HTML5 semántico, CSS3 y JavaScript** | Interfaz de usuario (Frontend móvil) | Aprovecha la base visual aprobada en el módulo anterior, asegurando carga instantánea, diseño responsivo para pantallas móviles y ergonomía táctil en mostrador. |
| **Matriz de casos de prueba formal** | Control de calidad y verificación | Técnica de ingeniería de software para validar transacciones estándar, límites de stock y manejo de excepciones con criterio verificable de pasa/falla. |

---

---

## 8. Requerimientos

### 8.1 Introducción

#### 8.1.1 Propósito
El presente documento establece la especificación formal de los requerimientos funcionales y no funcionales para el desarrollo del sistema web de gestión de inventario y pedidos anticipados de la Ferretería KateRey. Su finalidad es definir con precisión los criterios contractuales y de ingeniería de software que permitirán verificar y evaluar objetivamente la conformidad del producto final previo a su despliegue en producción.

#### 8.1.2 Alcance
El sistema comprende el registro y actualización de productos, la consulta rápida de existencias disponibles en mostrador, el registro de ventas directas con descuento automático de stock, el control y seguimiento de pedidos anticipados asegurados mediante adelanto económico (Bs 100 de referencia), la bandeja cronológica de compromisos pendientes y la generación de respaldos periódicos de la base de datos en volcado SQL.

Conforme a las delimitaciones establecidas en la propuesta aprobada, quedan explícitamente excluidos del alcance:
- Facturación electrónica computarizada con el Servicio de Impuestos Nacionales (SIN), dado que el negocio opera bajo el Régimen Tributario Simplificado.
- Módulo de compras a proveedores y cuentas por pagar.
- Integración con pasarelas de pago digitales o servicios de mensajería API de pago (WhatsApp Business API o SMS masivos).
- Sincronización multi-sucursal distribuida (la ferretería opera en una sede comercial única).

#### 8.1.3 Definiciones

| Término | Significado unívoco en este documento |
|---|---|
| **Existencia / Stock** | Cantidad física real de un artículo registrada en el sistema y disponible para venta inmediata en mostrador sin compromiso previo. |
| **Pedido anticipado** | Compromiso formal de reserva de materiales acordado entre el dependiente y el comprador, respaldado por un adelanto monetario y una fecha pactada de recojo. |
| **Adelanto** | Monto económico parcial entregado por el cliente en el momento del encargo para asegurar la separación de los materiales. |
| **Saldo** | Importe monetario restante que el comprador debe cancelar al momento de la entrega efectiva del material (*Saldo = Precio total - Adelanto*). |
| **Pendiente** | Estado de un pedido anticipado cuya fecha comprometida está vigente o por cumplirse, y cuyos materiales aún no han sido retirados del establecimiento. |
| **Entregado** | Estado final de un pedido anticipado cuando el cliente recoge la totalidad de la mercadería, cancela el saldo restante y se da por cerrada la transacción. |
| **Operador** | Usuario con credenciales de acceso que atiende en el mostrador de la ferretería (propietario o dependiente familiar). |

#### 8.1.4 Referencias
- Propuesta formal de proyecto integrador: [propuesta.md](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/propuesta.md).
- Instrumento de recolección de información y trabajo de campo: [instrumento.md](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/instrumento.md).
- Marco teórico y estado del arte: [marco_teorico.md](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/marco_teorico.md).
- IEEE Std 830-1998: *IEEE Recommended Practice for Software Requirements Specifications*.

---

### 8.2 Requerimientos funcionales

Los requerimientos funcionales derivan directamente del diagnóstico empírico realizado en el establecimiento, sustentados en la entrevista semiestructurada aplicada el 16 y 17 de noviembre de 2026, la observación directa de mostrador del 18 de noviembre de 2026 y la revisión documental de 30 páginas del cuaderno comercial ([instrumento.md](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/instrumento.md)):

| Id | Declaración del requerimiento | Prioridad | Origen / Trazabilidad empírica |
|---|---|:---:|---|
| **RF-01** | El sistema **debe** permitir consultar el catálogo de productos y existencias disponibles mediante un buscador por nombre o código con respuesta inmediata. | Alta | Problema central y Observación en mostrador del 18/11/2026 (demoras de 3 a 5 min en traslados al patio trasero para verificar varillas y cemento). |
| **RF-02** | El sistema **debe** permitir registrar ventas directas de mostrador deduciendo de forma automática la cantidad vendida del stock disponible. | Alta | Objetivo específico 2 y Entrevista con el propietario del 16/11/2026 (Bloque II, P3: automatizar rebaja de stock para evitar comprometer existencias ya vendidas). |
| **RF-03** | El sistema **debe** impedir el registro de una venta directa si la cantidad solicitada supera las existencias físicas registradas en la base de datos. | Alta | Entrevista con el propietario del 16/11/2026 (Bloque IV, P11: incidencias críticas por sobrevender mercadería comprometida). |
| **RF-04** | El sistema **debe** permitir registrar pedidos anticipados capturando: cliente, celular, producto, cantidad, adelanto recibido y fecha convenida de entrega. | Alta | Problema central y Entrevista del 16/11/2026 (Bloque III, P6 y P7: formalización del cuaderno de encargos con anticipo de Bs 100). |
| **RF-05** | El sistema **debe** calcular y registrar automáticamente el saldo restante por cobrar al momento de asentar el anticipo económico (*Saldo = Total - Adelanto*). | Alta | Observación en mostrador del 18/11/2026 (errores aritméticos en cálculos mentales y notas rápidas) y Entrevista del 16/11/2026 (P9). |
| **RF-06** | El sistema **debe** rechazar el registro de un pedido si falta el nombre del cliente, el celular de contacto, la fecha de entrega o si el adelanto es menor o igual a cero. | Alta | Revisión documental del cuaderno del 18/11/2026 (42% de pedidos históricos sin celular y 33% sin fecha de retiro) y Entrevista del 16/11/2026 (P7). |
| **RF-07** | El sistema **debe** listar los pedidos pendientes ordenados cronológicamente por la fecha de entrega más próxima. | Alta | Observación en mostrador del 18/11/2026 (búsqueda reactiva hojeando 4 páginas atrás) y Entrevista del 16/11/2026 (P8). |
| **RF-08** | El sistema **debe** permitir marcar un pedido como entregado, registrando la fecha de despacho y confirmando la cancelación del saldo pendiente. | Alta | Ciclo de vida del pedido y Entrevista con el dependiente del 16/11/2026 (Bloque III, P9: formalización del cobro de saldos al entregar mercadería). |
| **RF-09** | El sistema **debe** generar y descargar una copia de respaldo completa de la base de datos en formato de volcado SQL (.sql) desde el panel administrativo. | Alta | Causa raíz 4 de la propuesta y Entrevista del 16/11/2026 (Bloque V, P14: deterioro por lluvias, humedad y polvo de cemento sobre el cuaderno físico). |
| **RF-10** | El sistema **debe** presentar en la pantalla principal un resumen numérico de los pedidos comprometidos para entrega en la fecha en curso. | Media | Entrevista con el propietario del 16/11/2026 y sesión de validación del 17/11/2026 (Bloque VI, P17: necesidad de conocer a las 07:00 am los pedidos a despachar). |
| **RF-11** | El sistema **debería** permitir filtrar el historial de pedidos completados por rango de fechas para arqueo de entregas. | Baja | Entrevista de validación del 17/11/2026 (solicitud complementaria de administración para control de ingresos por saldo cobrado). |

---

### 8.3 Requerimientos no funcionales

| Id | Requerimiento / Métrica | Criterio de verificación objetiva (Pasa / Falla) |
|---|---|---|
| **RNF-01** | **Tiempo de registro operativo:** El asentamiento de un pedido anticipado **debe** completarse en un tiempo no mayor a **45 segundos** por un operador previamente capacitado. | Cronometrar tres registros consecutivos en mostrador; pasa si el promedio es ≤ 45 segundos. |
| **RNF-02** | **Simplicidad de interfaz:** El formulario web de pedido anticipado **debe** contener a lo sumo **cinco campos de entrada obligatorios**. | Contar los campos con atributo `required` en el formulario HTML; pasa si son ≤ 5. |
| **RNF-03** | **Adaptabilidad móvil responsiva:** El sistema **debe** ser plenamente legible y operable en pantallas de teléfonos móviles desde un ancho de **360 px** sin desplazamiento horizontal. | Inspeccionar en emulador de navegador a 360 px de ancho; pasa si no genera barra de scroll horizontal. |
| **RNF-04** | **Ergonomía táctil para mostrador:** Los botones de comando y áreas de toque táctil **deben** tener una dimensión mínima de **44 × 44 píxeles** con alto contraste visual. | Medir las propiedades CSS (`min-width`, `min-height`) en el inspector de elementos del navegador; pasa si todas son ≥ 44 px. |
| **RNF-05** | **Rendimiento de consulta:** El buscador de existencias del catálogo **debe** desplegar los resultados coincidentes en menos de **2 segundos** bajo red local. | Medir el tiempo de respuesta en la pestaña de red (*Network*) del navegador; pasa si la respuesta es < 2000 ms. |
| **RNF-06** | **Persistencia transaccional:** Los registros de inventario y pedidos **deben** persistir íntegramente en la base de datos relacional ante cierres forzados de la ventana del navegador. | Registrar una transacción, forzar el cierre del navegador y verificar la integridad del registro en la tabla MySQL correspondiente. |
| **RNF-07** | **Seguridad y autenticación:** El acceso a los módulos operativos de registro y descarga de respaldos **debe** requerir inicio de sesión con usuario y contraseña con cifrado hash. | Intentar ingresar directamente a la URL de pedidos o respaldo sin sesión activa; pasa si redirige al formulario de inicio de sesión. |
| **RNF-08** | **Disponibilidad contingente local:** El sistema **debe** ser capaz de operar en red local Wi-Fi mediante servidor local contingente ante cortes del servicio público de Internet. | Desconectar el enlace externo de Internet y comprobar que el sistema procesa búsquedas y registros desde el celular conectado a la red local Wi-Fi. |

---

### 8.4 Requerimientos omitidos de la norma IEEE 830

En estricta concordancia con la norma IEEE 830-1998, se declaran explícitamente las secciones y tipos de requerimientos que no aplican a la escala y naturaleza del proyecto:

1. **Interfaces de hardware dedicadas:**  
   El sistema opera sobre hardware comercial genérico (smartphones y computadoras personales). No requiere interactuar con lectores industriales de tarjetas magnéticas, balanzas de pesaje digital continuo ni controladores embebidos.
2. **Requisitos de rendimiento en tiempo real estricto (*Hard Real-Time*):**  
   El dominio del problema corresponde a operaciones comerciales de mostrador ferretero, donde las restricciones temporales son de usabilidad humana (RNF-01 y RNF-05) y no de procesamiento en milisegundos críticos para el control de procesos industriales.
3. **Portabilidad a nivel de sistema operativo de cliente:**  
   Al implementarse como una aplicación web basada en estándares internacionales (HTML5, CSS3 y JavaScript), la compatibilidad multiplataforma queda delegada al motor del navegador web (Google Chrome, Firefox o Edge en Android o Windows), eliminando la necesidad de empaquetados binarios nativos.
4. **Facturación tributaria computarizada con firma digital:**  
   Omitida formalmente por pertenecer el comercio al Régimen Tributario Simplificado (RTS), el cual no emite facturas con valor de crédito fiscal y no requiere integración con los servicios web del Servicio de Impuestos Nacionales.

---

## 9. Historias de usuario

### 9.1 Introducción y propósito

Mientras que la especificación de requerimientos (IEEE 830) establece formalmente *qué* debe hacer el sistema, las historias de usuario definen *para quién* y *para qué propósito operativo* se construye cada funcionalidad. Este enfoque asegura que el desarrollo responda directamente a las necesidades del mostrador y el resguardo del negocio.

Los criterios de aceptación redactados en formato estructurado (*Dado que / Cuando / Entonces*) constituyen la base técnica para la formulación de los casos de prueba de aceptación y verificación funcional del sistema.

### Roles identificados en el sistema
- **Dependiente de mostrador:** Personal que atiende directamente a los clientes sobre la avenida, consulta existencias de mercadería al instante, asienta ventas rápidas y registra pedidos por encargo con adelanto monetario.
- **Propietario / Administrador:** Responsable general del negocio que supervisa el cumplimiento de pedidos, revisa el estado del inventario y realiza los respaldos de seguridad de la base de datos.

---

### 9.2 Historias de usuario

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

### 9.3 Mapa de historias de usuario (Story Mapping)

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

---

## 10. Diseño de la base de datos

El modelo relacional `ferreteria_katerey` se diseñó en tercera forma normal (3FN) con motor `InnoDB` y codificación `utf8mb4_unicode_ci` para evitar redundancia, preservar la integridad referencial y garantizar consistencia contable en mostrador:

| Tabla | Propósito | Claves y reglas de diseño |
|---|---|---|
| `usuarios` | Autenticación del propietario y administrador | `id` PK, `usuario` UNIQUE, `clave_hash VARCHAR(255)` (hash `bcrypt` vía `password_hash()`, nunca texto plano). |
| `categorias` | Clasificación del catálogo (`cemento`, `acero`, `agregados`, `mamposteria`) | `id` PK, `nombre` UNIQUE (normaliza la categoría repetida de `datos.json`). |
| `proveedores` | Plantas y distribuidores de origen | `id` PK, `nombre` UNIQUE, `telefono`. |
| `productos` | Catálogo de materiales y stock físico | `id` PK, FK `categoria_id` y `proveedor_id`, `precio DECIMAL(10,2)`, `stock INT`. **No guarda columna `disponible`**: se calcula en consulta como `(stock > 0)`. |
| `pedidos` | Pedidos anticipados con adelanto | `id` PK, FK `producto_id`, `precio_unitario DECIMAL(10,2)` guardado al momento del encargo para inalterabilidad histórica, `adelanto DECIMAL(10,2)`, `fecha_entrega DATE`, `entregado BOOLEAN`. **No guarda `total` ni `saldo`**: se calculan en SQL desde `cantidad`, `precio_unitario` y `adelanto`. |
| `ventas` | Ventas directas de mostrador | `id` PK, FK `producto_id`, `cantidad INT`, `precio_unitario DECIMAL(10,2)`. Descuenta `stock` en transacción verificando disponibilidad física (`FOR UPDATE`). |

---

## 11. Pruebas

### 11.1 Matriz de casos de prueba ejecutados

> Cada fila deriva de un requerimiento de [requerimientos.md](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/requerimientos.md) y los criterios de [historias_usuario.md](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/historias_usuario.md). Por cada caso `normal` se incluyen casos de `error`, `borde`, `vacío` y `seguridad`.

| ID | Req. / HU | Entrada | Acción | Resultado esperado | Tipo | Resultado real observado | Estado |
|---|---|---|---|---|---|---|---|
| **P-01** | RF-01, HU-01 | Sin parámetros | `GET productos.php` | HTTP 200 con los 12 productos en JSON y números tipados (`id`, `stock` int; `precio` float; `disponible` bool) | normal | HTTP 200, 12 productos (3952 bytes), `"id": 1`, `"precio": 45`, `"stock": 40`, `"disponible": true` | **PASA** |
| **P-02** | RF-01 | `?categoria=cemento` | `GET productos.php?categoria=cemento` | HTTP 200 solo con productos de categoría `cemento` | normal | HTTP 200, devuelve únicamente productos de categoría `cemento` (1006 bytes) | **PASA** |
| **P-03** | RF-01, HU-01 | `?q=cemento` | `GET productos.php?q=cemento` | HTTP 200 con coincidencias en nombre, descripción o categoría | normal | HTTP 200 tras corregir marcadores `:busq1..3` (en la 1.ª corrida falló con `SQLSTATE[HY093]`, ver Sección 2) | **PASA** |
| **P-04** | RF-01, HU-01 | `?q=producto_inexistente_xyz` | `GET productos.php?q=producto_inexistente_xyz` | HTTP 200 con array vacío `[]` sin error 500; UI muestra mensaje de vacío | vacío | HTTP 200, respuesta `[]` (2 bytes) | **PASA** |
| **P-05** | Lab 3 Seg. | `?categoria=1 OR 1=1` | `GET productos.php?categoria=1%20OR%201=1` | No expone todo el catálogo; trata la entrada como parámetro seguro y devuelve `[]` | seguridad | HTTP 200, respuesta `[]` (2 bytes); sin inyección SQL | **PASA** |
| **P-06** | Lab 3 Seg. | `?q=cemento'` (comilla simple) | `GET productos.php?q=cemento'` | No genera error de sintaxis SQL; devuelve `[]` | seguridad | HTTP 200, respuesta `[]` sin error SQL | **PASA** |
| **P-07** | RNF-08, Día 13 | Servicio MySQL detenido en XAMPP | `GET productos.php` | HTTP 500 con JSON explicativo (sin credenciales ni rutas) y UI con alerta roja + botón reintentar sin tarjetas falsas | error | HTTP 500: `{"error":"No se pudo conectar a la base de datos de Ferretería KateRey..."}` | **PASA** |
| **P-08** | RF-02, HU-05 | Sesión activa, `producto_id=3`, `cantidad=2` (stock inicial 8) | `POST ventas.php` | HTTP 201, registra venta en tabla `ventas` y descuenta stock a `6` | normal | HTTP 201: `{"ok":true,"id":3,"producto":"Cemento VIACHA Plus","cantidad":2,"total":104,"stock_restante":6}` | **PASA** |
| **P-09** | RF-03, HU-05 | Sesión activa, `producto_id=3`, `cantidad=9999` (supera stock 6) | `POST ventas.php` | HTTP 400 rechazando la venta e indicando stock disponible sin descontar inventario | borde | HTTP 400: `{"error":"Stock insuficiente para Cemento VIACHA Plus. Disponible: 6 unidades.","stock_disponible":6}` | **PASA** |
| **P-10** | RF-04, RF-05, HU-02 | `cliente="Juan Perez"`, `telefono="71234567"`, `fecha=hoy`, `adelanto=100`, `producto_id=3`, `cantidad=4` | `POST pedidos.php` | HTTP 201, guarda el pedido y calcula `total=208` y `saldo=108` | normal | HTTP 201: `{"ok":true,"id":5,"total":208,"adelanto":100,"saldo":108}` | **PASA** |
| **P-11** | RF-06, HU-02 | `cliente=""` (vacío) | `POST pedidos.php` | HTTP 400 señalando el campo `cliente` | error | HTTP 400: `{"error":"El nombre del cliente es obligatorio","campo":"cliente"}` | **PASA** |
| **P-12** | RF-06 | `telefono="123"` (menos de 7 dígitos) | `POST pedidos.php` | HTTP 400 rechazando formato de celular | error | HTTP 400: `{"error":"El teléfono de contacto debe contener 7 u 8 dígitos","campo":"telefono"}` | **PASA** |
| **P-13** | RF-06, HU-02 | `fecha_entrega=ayer` | `POST pedidos.php` | HTTP 400 bloqueando fecha pasada | borde | HTTP 400: `{"error":"La fecha de entrega no puede ser anterior a hoy","campo":"fecha_entrega"}` | **PASA** |
| **P-14** | RF-06, HU-02 | `adelanto=0` | `POST pedidos.php` | HTTP 400 rechazando adelanto `<= 0` | borde | HTTP 400: `{"error":"El adelanto debe ser un monto mayor a Bs 0","campo":"adelanto"}` | **PASA** |
| **P-15** | RF-06 | `adelanto=99999` (mayor al total Bs 45) | `POST pedidos.php` | HTTP 400 rechazando adelanto superior al total | borde | HTTP 400: `{"error":"El adelanto no puede superar el total del pedido (Bs 45.00)","campo":"adelanto"}` | **PASA** |
| **P-16** | RF-04 | `cantidad=0` | `POST pedidos.php` | HTTP 400 rechazando cantidad no positiva | borde | HTTP 400: `{"error":"La cantidad debe ser un número entero mayor a 0","campo":"cantidad"}` | **PASA** |
| **P-17** | RF-04 | `cliente` de 200 caracteres `"AAA..."` | `POST pedidos.php` | Recorta de forma segura a 100 caracteres UTF-8 y guarda sin error SQL | borde | HTTP 201, pedido ID 6 guardado sin truncamiento abrupto ni error de BD | **PASA** |
| **P-18** | Lab 3 Seg. | `cliente="O'Connor"` (con comilla simple) | `POST pedidos.php` | Guarda literalmente `"O'Connor"` mediante prepared statement sin inyección SQL | seguridad | HTTP 201, pedido ID 7 guardado correctamente | **PASA** |
| **P-19** | RNF-07, Día 13 | Sin cookie de sesión | `GET pedidos.php`, `GET panel.php`, `GET ventas.php`, `GET respaldo.php` | HTTP 401 JSON en los 4 endpoints privados | seguridad | Los 4 devolvieron HTTP 401: `{"error":"Hay que iniciar sesión para acceder a este recurso"}` | **PASA** |
| **P-20** | RNF-07, Día 13 | `usuario="dueno"`, `clave="incorrecta"` | `POST login.php` | HTTP 401 con mensaje genérico único (no revela si existe el usuario) | error | HTTP 401: `{"error":"Usuario o contraseña incorrectos"}` | **PASA** |
| **P-21** | RNF-07, Día 13 | `usuario="dueno"`, `clave="ferreteria-katerey"` | `POST login.php` | HTTP 200 y creación de sesión PHP (`PHPSESSID`) | normal | HTTP 200: `{"ok":true,"mensaje":"Inicio de sesión exitoso","usuario":{"id":2,"login":"dueno",...}}` | **PASA** |
| **P-22** | RF-07, RF-10, HU-03 | Sesión activa, `fecha=hoy` | `GET panel.php?fecha=hoy` | HTTP 200 con métricas del día (`pedidos_hoy`, `total_dia`, `por_entregar`, `saldo_por_cobrar`, `ventas_hoy`) y lista ordenada | normal | HTTP 200, métricas completas (`pedidos_hoy: 5`, `total_dia: 1906`, etc.) y lista de pedidos | **PASA** |
| **P-23** | RF-07 | Sesión activa, `?cliente=Carlos` | `GET panel.php?cliente=Carlos` y `GET pedidos.php?cliente=Carlos` | HTTP 200 devolviendo coincidencias del cliente | normal | HTTP 200 en ambos endpoints tras separar `:cli1` y `:cli2` | **PASA** |
| **P-24** | RF-07, RF-10 | Sesión activa, `?fecha=no-es-fecha` | `GET panel.php?fecha=no-es-fecha` | HTTP 400 rechazando formato de fecha inválido | error | HTTP 400: `{"error":"La fecha de filtro debe tener formato válido (AAAA-MM-DD)"}` | **PASA** |
| **P-25** | RF-08, HU-04 | Sesión activa, pedido ID `1` pendiente | `POST pedidos.php?accion=entregar&id=1` | HTTP 200, marca `entregado = TRUE` y registra `fecha_despacho = NOW()` | normal | HTTP 200: `{"ok":true,"mensaje":"Pedido marcado como entregado y saldo cancelado"}` | **PASA** |
| **P-26** | RF-08 | Sesión activa, pedido ID `1` ya entregado | `POST pedidos.php?accion=entregar&id=1` | HTTP 404 evitando doble entrega | borde | HTTP 404: `{"error":"El pedido no existe o ya fue marcado como entregado"}` | **PASA** |
| **P-27** | RF-09, HU-06 | Sesión activa | `GET respaldo.php` + importación en `mysql` | HTTP 200 descarga `.sql` válido (9762 bytes) y restaura sin errores en MySQL (`EXIT=0`) | normal | HTTP 200 (9762 bytes), restauración en MariaDB exitosa con código de salida `0` | **PASA** |
| **P-28** | RNF-07, Día 13 | Sesión activa | `POST login.php?accion=logout` y luego `GET panel.php` | Cierra sesión y la siguiente consulta al panel devuelve HTTP 401 | normal | Logout HTTP 200 y consulta posterior a `panel.php` devolvió HTTP 401 | **PASA** |
| **P-29** | RF-11 | Sesión activa, búsqueda por rango de fechas (`fecha_desde` a `fecha_hasta`) | Filtrar historial de entregas completadas por rango en el panel | El panel permite consultar un intervalo de dos fechas para arqueo | normal | El panel actual (`panel.html` / `panel.php`) solo filtra por un día puntual (`?fecha=`), no por rango | **FALLA** |
| **P-30** | RNF-02 | Conteo de campos obligatorios (`required`) en `index.html` | Revisión del formulario `#formulario-pedido` | Máximo 5 campos con `required` | normal | 5 campos obligatorios (`nombre`, `telefono`, `fecha`, `adelanto`, `terminos`); `email` y `notas` opcionales | **PASA** |
| **P-31** | RNF-01, RNF-03, RNF-04, RNF-05 | Operación táctil en móvil a `360 px` y cronometraje en mostrador | Prueba manual con navegador móvil y cronómetro | Sin scroll horizontal, botones `>= 44 px`, búsqueda `< 2 s`, registro `<= 45 s` | normal | Pendiente de cronometraje presencial y captura en emulador 360 px en aula | **PENDIENTE** |

---

### 11.2 Fallas detectadas y acciones documentadas

1. **Falla detectada en ejecución inicial y corregida (`P-03`, `P-04`, `P-06`, `P-23`):**  
   - **Qué ocurrió:** Durante la primera corrida en vivo contra MariaDB, `GET productos.php?q=producto_inexistente_xyz` y `GET productos.php?q=cemento'` lanzaron `Fatal error: Uncaught PDOException: SQLSTATE[HY093]: Invalid parameter number`.  
   - **Causa raíz:** En [conexion.php](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/Jhamil_Chino/conexion.php) se desactivó la emulación (`PDO::ATTR_EMULATE_PREPARES => false`), por lo que MySQL nativo no permite repetir el mismo marcador nominal (`:busq` o `:cli`) múltiples veces en una misma consulta SQL.  
   - **Solución:** Se renombraron los marcadores a `:busq1`, `:busq2`, `:busq3` en [productos.php](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/Jhamil_Chino/productos.php) y `:cli1`, `:cli2` en [pedidos.php](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/Jhamil_Chino/pedidos.php) y [panel.php](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/Jhamil_Chino/panel.php). Tras re-ejecutar las pruebas, todos los casos pasaron.
2. **Falla abierta documentada (`P-29` · RF-11, prioridad baja):**  
   - **Qué ocurrió:** [panel.php](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/Jhamil_Chino/panel.php) y [panel.html](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/Jhamil_Chino/panel.html) filtran pedidos y ventas por una única fecha (`fecha`), pero aún no implementan el filtro por rango de fechas (`fecha_desde` – `fecha_hasta`) indicado en `RF-11` (prioridad baja).  
   - **Plan:** Se agregará soporte de intervalo de fechas para arqueo semanal en la fase de cierre.

---

---

## 12. Presupuesto

### 12.1 Estimación de esfuerzo por componente (en horas)

Para evitar una cifra arbitraria, el proyecto se divide en sus módulos reales de construcción y se estima cada parte en tres escenarios: **Optimista** (sin bloqueos), **Probable** (escenario realista) y **Pesimista** (con contratiempos técnicos o demoras de datos).

| Parte del sistema | Optimista | Probable | Pesimista |
|---|---:|---:|---:|
| Diseño y normalización de base de datos (`esquema.sql`) | 3 h | 5 h | 8 h |
| Endpoints PHP con PDO, sesiones y seguridad (`productos`, `pedidos`, `ventas`, `login`, `panel`, `respaldo`) | 6 h | 9 h | 14 h |
| Frontend conectado, carrito PDF/WhatsApp y los 3 estados (`index.html`, `panel.html`) | 6 h | 9 h | 15 h |
| Matriz de pruebas, depuración y correcciones (`pruebas.md`) | 3 h | 5 h | 9 h |
| Trabajo de campo, entrevistas y validación en mostrador | 3 h | 4 h | 6 h |
| Ajustes imprevistos y documentación técnica | 2 h | 4 h | 8 h |
| **Total de horas** | **23 h** | **36 h** | **60 h** |

---

### 12.2 Conversión a costo de desarrollo

Tomando como referencia una tarifa formativa de desarrollador junior de **Bs 35 por hora**:

| Escenario | Horas totales | Tarifa/hora | Costo de desarrollo |
|---|---:|---:|---:|
| **Optimista** | 23 h | Bs 35 | Bs 805 |
| **Probable** | 36 h | Bs 35 | Bs 1.260 |
| **Pesimista** | 60 h | Bs 35 | Bs 2.100 |

*(Nota académica: en el marco del Proyecto Integrador de la carrera, el estudiante asume la mano de obra sin cobro de honorarios al cliente; esta tabla refleja el valor económico real del trabajo de ingeniería si se contratara externamente).*

---

### 12.3 Infraestructura y operación (Mensual y Primer año)

Un sistema en producción tiene costos recurrentes más allá de su programación inicial:

| Concepto | Costo mensual equiv. (Bs) | Costo anual / único (Bs) |
|---|---:|---:|
| Alojamiento web compartido (Apache, PHP 8 y MySQL/MariaDB) | ~29,17 / mes | 350 / año |
| Dominio territorial boliviano (`.bo`) | ~20,83 / mes | 250 / año |
| Certificado HTTPS / SSL (Let's Encrypt en cPanel) | 0,00 / mes | 0 / año (incluido) |
| Hardware local de contingencia Wi-Fi (Mini PC para operación sin internet) | — | 450 (inversión única) |
| **Total infraestructura (Año 1)** | **~50,00 / mes + inversión única** | **1.050** |
| **Renovación operativa (Año 2 en adelante)** | **~50,00 / mes** | **600 / año** |

---

### 12.4 Presupuesto total en rango y supuesto principal

Sumando el rango de desarrollo (Bs 805 – Bs 2.100) y la infraestructura del primer año (Bs 1.050):

> **Entre Bs 1.855 y Bs 3.150 en el primer año** (escenario probable: **Bs 2.310**), **suponiendo que el propietario entrega la lista de precios, el inventario inicial y las confirmaciones de alcance a tiempo**.
>
> En la modalidad académica actual (sin cobro de mano de obra), la inversión directa para la Ferretería KateRey es de **Bs 1.050 el primer año** y **Bs 600 anuales** a partir del segundo año, amortizables en aproximadamente dos jornadas de ventas recuperadas (al evitar la pérdida estimada de 5 a 10 clientes diarios).

---

---

## 13. Conclusiones

Cada conclusión responde directamente al objetivo específico correspondiente, respaldada por la evidencia ejecutada en la matriz de pruebas ([pruebas.md](pruebas.md)):

1. **Se diseñó e implementó el esquema de base de datos relacional normalizada** en MySQL (`ferreteria_katerey` en [esquema.sql](Jhamil_Chino/esquema.sql)) con seis tablas relacionadas mediante claves primarias y foráneas (`usuarios`, `categorias`, `proveedores`, `productos`, `pedidos` y `ventas`), codificación `utf8mb4`, montos en `DECIMAL(10,2)` y sin columnas calculables almacenadas; la importación limpia desde cero y los casos `P-01` y `P-27` confirman su integridad estructural.
2. **Se implementaron los módulos de registro web para ventas directas y pedidos anticipados** con validación estricta tanto en el cliente como en el servidor ([pedidos.php](Jhamil_Chino/pedidos.php) y [ventas.php](Jhamil_Chino/ventas.php)), rechazando nombres vacíos, teléfonos inválidos, fechas pasadas, adelantos nulos o superiores al total y ventas que excedan el stock físico disponible, como demuestran los casos `P-08` a `P-18`.
3. **Se implementó la consulta rápida de existencias y el panel privado de pedidos pendientes** ([productos.php](Jhamil_Chino/productos.php) y [panel.php](Jhamil_Chino/panel.php)) con métricas diarias, búsqueda de clientes y marcado de entrega con registro de fecha de despacho (`P-01` a `P-04`, `P-21` a `P-26`). **Este objetivo se cumplió parcialmente** respecto a `RF-11` (`P-29`): el panel filtra por fecha puntual y cliente, pero el filtro por rango de fechas para arqueo histórico quedó pendiente; asimismo, la verificación presencial cronometrada en móvil a `360 px` (`P-31`) queda pendiente de prueba en mostrador.
4. **Se implementó la función de respaldo y exportación de la base de datos en SQL** tanto desde el panel administrativo protegido con sesión ([respaldo.php](Jhamil_Chino/respaldo.php)) como mediante el script de automatización [respaldo.sh](Jhamil_Chino/respaldo.sh); el caso `P-27` evidencia que el archivo `.sql` descargado (`9.762` bytes) se restaura íntegramente en MariaDB sin errores (`EXIT=0`) y el caso `P-19` confirma que el acceso sin sesión responde HTTP `401`.
5. **Se verificó el funcionamiento del sistema mediante una matriz de 31 casos de prueba** ([pruebas.md](pruebas.md)) que cubre operaciones normales, de error, de borde, de estado vacío y de seguridad (`P-05`, `P-06`, `P-18`, `P-19`), detectando y corrigiendo durante la corrida inicial el error `SQLSTATE[HY093]` por marcadores nominales repetidos en consultas preparadas y documentando con transparencia las dos brechas abiertas (`P-29` y `P-31`).

---

---

## 14. Recomendaciones

Respetando los límites de alcance definidos en la Sección 5, se formulan las siguientes recomendaciones para la etapa posterior al módulo:

1. **Capacitación operativa en mostrador:** realizar una sesión práctica breve con el propietario y su dependiente para estandarizar el registro de ventas directas, el despacho de pedidos marcados como *Entregado* y la descarga semanal del respaldo `.sql`.
2. **Cierre de brechas menores antes del despliegue:** incorporar el filtro por rango de fechas (`RF-11` / `P-29`) en el panel del dueño y ejecutar el cronometraje presencial junto con la inspección visual en pantalla móvil de `360 px` (`P-31`).
3. **Puesta en producción segura ([deploy.md](deploy.md)):** al migrar desde XAMPP hacia un servidor compartido o servidor local Wi-Fi, crear un usuario MySQL con privilegios mínimos (evitando `root` sin contraseña), mantener `conexion.php` fuera de Git y programar copias externas periódicas con [respaldo.sh](Jhamil_Chino/respaldo.sh).
4. **Preservar la simplicidad del alcance:** mantener fuera del sistema la facturación electrónica SIN y las compras a proveedores mientras el negocio continúe bajo el Régimen Tributario Simplificado, priorizando la velocidad de atención en mostrador.

---

## Referencias

Apache Software Foundation. (2024). *Apache HTTP Server Documentation (Version 2.4)*. https://httpd.apache.org/docs/2.4/

IEEE Computer Society. (1998). *IEEE Recommended Practice for Software Requirements Specifications* (IEEE Std 830-1998). Institute of Electrical and Electronics Engineers. https://doi.org/10.1109/IEEESTD.1998.88286

Oracle Corporation. (2024). *MySQL 8.0 Reference Manual*. Oracle. https://dev.mysql.com/doc/refman/8.0/en/

Pressman, R. S., & Maxim, B. R. (2021). *Ingeniería del software: Un enfoque práctico* (9.ª ed.). McGraw-Hill Interamericana.

Sommerville, I. (2011). *Ingeniería de software* (9.ª ed.). Pearson Educación.

The PHP Group. (2024). *PHP Manual: Hypertext Preprocessor (Version 8)*. https://www.php.net/manual/es/

---

## Fuentes no bibliográficas

Propietario de Ferretería KateRey. (16 y 17 de noviembre de 2026). *Entrevista semiestructurada sobre procesos de mostrador, control de existencias y pedidos anticipados con adelanto* [Entrevista en profundidad]. Ferretería KateRey, Zona San Roque, El Alto. (Comunicación personal).

Chino Huarachi, J. N. (18 de noviembre de 2026). *Registro de observación directa de atención en mostrador y revisión documental de 30 páginas del cuaderno de ventas y encargos* [Notas de trabajo de campo]. Ferretería KateRey, Zona San Roque, El Alto.

---

## Anexos

### Anexo A. Instrumento de recolección de información

## Técnicas seleccionadas

| Técnica | A quién / Dónde | Qué se busca | Por qué esta técnica |
|---|---|---|---|
| **Entrevista semiestructurada** | Propietario y dependiente (2 personas) | El flujo diario de ventas, gestión de pedidos anticipados con adelanto de Bs 100, control de existencias y excepciones cuando falta material. | Permite profundizar en los cuellos de botella y entender las razones de las pérdidas comerciales. |
| **Observación directa** | Mostrador de atención (2 horas continuas en horario pico de mañana) | El tiempo real de respuesta a consultas de disponibilidad de stock, forma de registrar encargos y manipulación física del material/celular. | Lo que se afirma en la entrevista suele diferir del ritmo acelerado del mostrador. |
| **Revisión documental** | Cuaderno físico único de mostrador | Contabilizar volumen diario de anotaciones, frecuencia de pedidos anticipados, anticipos cobrados, tachaduras y datos omitidos (teléfonos, fechas pactadas). | Los datos históricos ya están asentados en el papel; solo se requiere cuantificarlos objetivamente. |

> **Justificación de exclusión de encuestas:**  
> No se aplica encuesta masiva porque el universo operativo del negocio se compone únicamente de **dos personas** (propietario y colaborador familiar). Aplicar una encuesta en este contexto arrojaría datos superficiales sin valor estadístico; la entrevista en profundidad y la observación directa proporcionan información cualitativa y cuantitativa de mayor rigor técnico.

---

## 1. Ficha técnica y aplicación de la entrevista semiestructurada

**Fecha y horario de realización:** Lunes 16 de noviembre de 2026, de 14:30 a 15:20 (sesión en horario valle de atención comercial) y sesión de validación de datos el martes 17 de noviembre de 2026 de 13:00 a 13:30.  
**Lugar de aplicación:** Mostrador principal del establecimiento de Ferretería KateRey (Av. Panamericana, Zona San Roque, Distrito 7 de El Alto).  
**Entrevistado:** Propietario y dependiente comercial del establecimiento.  
**Entrevistador:** Jhamil Najum Chino Huarachi (Investigador y desarrollador).  
**Técnica:** Entrevista semiestructurada en profundidad con demostración práctica de procesos en mostrador (*in situ*).  

---

### Transcripción y consolidación de respuestas obtenidas

#### Bloque I: Apertura y dinámica general
1. **P: Cuénteme cómo inicia una jornada normal de trabajo en la ferretería, desde la apertura de cortinas.**  
   *R (Propietario):* "Abrimos a las 7:00 en punto de la mañana. Lo primero es barrer la acera del polvo que levantan los camiones en la Panamericana y sacar los letreros y algunas muestras a la puerta. A esa hora ya empiezan a llegar los maestros albañiles y contratistas que van camino a las obras en San Roque o hacia Río Seco a comprar cemento, clavos y alambre antes de iniciar faena."
2. **P: ¿En qué momentos del día o días de la semana se concentra la mayor afluencia de clientes de la avenida?**  
   *R:* "El pico fuerte es de 7:30 a 10:30 de la mañana todos los días, y los viernes en la tarde y sábados toda la jornada, porque es cuando se alistan los vaciados de losa y las compras fuertes de fierro corrugado, arena y grava."

#### Bloque II: Gestión de existencias e inventario en mostrador
3. **P: Cuando un cliente entra y pide una cantidad específica de un producto (por ejemplo, 10 bolsas de cemento o barras de fierro), ¿cómo confirma de inmediato si tiene stock disponible?**  
   *R:* "Para el cemento me asomo detrás del tabique a ver el bulto de bolsas. Pero para fierro corrugado, perfiles angulares o áridos tengo que salir del mostrador, caminar hasta el fondo del patio y contar varilla por varilla o mirar cuánto volumen queda en el montón de arena. Es incómodo porque dejo solo el mostrador o el cliente se queda parado esperando."
4. **P: Muéstreme cómo busca o verifica las existencias cuando duda si queda mercadería en el almacén.**  
   *(Acción observada):* El propietario sale del mostrador, camina 25 metros al patio trasero, cuenta 8 barras de fierro 1/2" apoyadas en la pared y regresa. Tiempo cronometrado: 3 minutos con 40 segundos.  
   *R:* "Como no hay un kardex a la mano, si dudo tengo que ir a ver sí o sí, porque si le cobro al cliente y luego no hay material en el patio, el problema es grave."
5. **P: ¿Qué sucede cuando un cliente pregunta el precio de un artículo poco frecuente o cuyo costo varió con el proveedor?**  
   *R:* "Tengo que buscar en el cajón las facturas o notas de remisión anteriores de SOBOCE o de Las Lomas para ver a cuánto nos llegó el último lote, o llamar por teléfono a mi proveedor. Si el cliente tiene prisa, muchas veces no espera y se va a la ferretería de al lado."

#### Bloque III: Registro y control de pedidos anticipados
6. **P: Muéstreme en el cuaderno cómo anota un pedido por encargo cuando el cliente deja un adelanto.**  
   *(Acción observada):* El propietario abre el cuaderno escolar de 100 hojas que está sobre el mostrador, busca el primer renglón libre y anota: *"Don Santos - 20 bolsas Viacha - ad. 100 bs - saldo 940 - recoger jueves"*.  
   *R:* "Aquí pongo el nombre, lo que pide y cuánto deja. El adelanto mínimo que pedimos para asegurar material por encargo es de Bs 100."
7. **P: ¿Qué datos registra obligatoriamente al recibir un adelanto de Bs 100? ¿Qué datos suele obviar por falta de tiempo?**  
   *R:* "Obligatorio anoto el nombre, el material y el adelanto de Bs 100. Pero la verdad, con el apuro de la gente que está esperando atrás, casi siempre me olvido pedirle el número de celular o no pongo la fecha exacta, solo anoto 'para el fin de semana' o 'para el martes'."
8. **P: Al comenzar el día, ¿cómo sabe qué pedidos comprometidos deben entregarse en esa fecha?**  
   *R:* "No hay ninguna lista que me avise. Tengo que ponerme a hojear el cuaderno tres, cuatro o cinco páginas atrás buscando dónde decía 'entrega para hoy'. A veces entre tanto apuro se me pasa una hoja y el cliente llega en la tarde a recoger y su pedido no estaba apartado."
9. **P: ¿Qué ocurre si un cliente llega a recoger su encargo y quien lo atendió no se encuentra en el mostrador?**  
   *R:* "Pasa seguido. Si yo salí a almorzar o a cotizar y está atendiendo mi familiar, él no sabe cuánto se le cobró de adelanto ni qué precio se le pactó, porque mi letra a veces no se entiende o porque anoté en un papel suelto. El cliente se molesta y desconfía."

#### Bloque IV: Incidentes críticos y pérdida de ventas
10. **P: ¿Cuándo fue la última vez que un cliente se retiró molesto o sin comprar por demora en confirmar stock? ¿Qué material buscaba?**  
    *R:* "Ayer nomás pasó. Un señor quería llevar 15 barras de fierro de 3/8 y 2 rollos de alambre. Mientras fui al patio a verificar si alcanzaban las varillas, el señor vio que tardaba y se cruzó a la otra acera. Fácilmente perdemos entre 5 y 10 clientes al día por no dar respuesta al instante en el mostrador."
11. **P: ¿Ha ocurrido que un cliente acuda a recoger un pedido con adelanto y el material no esté apartado o no haya llegado? ¿Con qué frecuencia estima que sucede?**  
    *R:* "Pasa al menos dos o tres veces por semana. Como vendemos en mostrador todo el día, a veces vendemos bolsas de cemento o varillas pensando que están libres, sin recordar que estaban comprometidas para un encargo del cuaderno. Cuando llega el cliente que dejó adelanto, ya no hay el material."
12. **P: ¿Qué hacen cuando un cliente exige la devolución de su adelanto porque el pedido no estuvo listo?**  
    *R:* "Tenemos que devolverle los Bs 100 de su adelanto pidiéndole disculpas, pero el cliente se va enojado y ya no vuelve. Es una venta perdida y además perdemos la reputación del negocio."

#### Bloque V: Contexto físico, ambiental y uso de dispositivos
13. **P: Durante la atención, ¿con qué suele tener las manos ocupadas o impregnadas?**  
    *R:* "Con polvo de cemento, yeso blanco, grasa de los fierros o tierra de los agregados. Casi todo el día tengo las manos sucias o con guantes de cuero para cargar."
14. **P: ¿Qué estado sufre el cuaderno durante épocas de lluvia o con el polvo cotidiano del tráfico de la avenida?**  
    *R:* "El cuaderno para negro de polvo. En época de lluvia, como el mostrador está cerca de la puerta, a veces salpica agua o gotea humedad del techo y las hojas se arrugan y la tinta de bolígrafo se borra. Si ese cuaderno se pierde o se deshace, perdemos el registro de todos los cobros y adelantos."
15. **P: ¿Qué teléfono celular utiliza habitualmente durante su horario de atención? ¿Para qué aplicaciones lo usa con mayor frecuencia?**  
    *R:* "Uso un celular Samsung con Android. Todo el día lo tengo en el bolsillo del chaleco para responder WhatsApp de clientes, llamadas y usar la calculadora para sacar cuentas."
16. **P: ¿Quiénes además de usted deberían poder consultar si un producto tiene stock disponible?**  
    *R:* "Mi dependiente (familiar) que me ayuda en el mostrador y yo. Los dos deberíamos poder ver lo mismo desde nuestros celulares."

#### Bloque VI: Cierre y priorización
17. **P: Si pudiera resolver un solo problema prioritario en la atención de su mostrador hoy mismo, ¿cuál elegiría?**  
    *R:* "Poder buscar en 3 segundos en el celular si tengo stock de un material para decirle 'sí tengo, llévese' al cliente sin soltarlo, y tener en una sola pantalla los pedidos que tengo que entregar hoy con su saldo pendiente clarito."
18. **P: ¿Existe alguna situación particular del movimiento de mercadería o del trato con los clientes que deba tomarse en cuenta?**  
    *R:* "Que aquí en la zona a veces se corta el internet por horas cuando arreglan cables en la avenida. El sistema tiene que poder funcionar igualito aunque no haya señal de internet hacia afuera."

---

## Registro de la observación directa

**Ubicación:** Mostrador principal de Ferretería KateRey (frente a Av. Panamericana)  
**Periodo observado:** 2 horas continuas (08:30 a 10:30, horario pico de provisión para obras)  

| Momento | Hecho observado en mostrador | Qué contradice o confirma de la entrevista |
|---|---|---|
| **08:45** | Cliente solicita 8 barras de fierro corrugado de 1/2". El dependiente duda, sale del mostrador y camina 3 minutos hacia el patio trasero a contar físicamente el material. El cliente espera visiblemente impaciente. | **Confirma:** La ausencia de consulta de stock en mostrador paraliza la atención e insume entre 3 a 5 minutos por cliente indeciso. |
| **09:15** | Cliente confirma encargo de 5 baldes de pintura dejando adelanto de Bs 100. El encargado anota apurado en un pedazo de cartón de embalaje porque el cuaderno estaba ocupado con una cotización anterior. | **Contradice:** La afirmación de que *"todo se anota de inmediato en el cuaderno único"*. El registro intermedio en papeles sueltos es foco de extravíos. |
| **09:50** | Se atiende a un cliente para despacho de yeso. El encargado manipula el cuaderno con las manos cubiertas de polvo blanco, dejando hojas manchadas y dificultando la legibilidad de números de teléfono y saldos. | **Confirma:** El riesgo de deterioro físico del registro en papel y la necesidad de una interfaz operable con mínima fricción y tipografía legible. |
| **10:15** | Un comprador consulta si ya llegó su encargo acordado para ayer. El encargado debe retroceder 4 páginas del cuaderno revisando fecha por fecha para ubicar el apunte del adelanto. | **Confirma:** La revisión de compromisos se realiza hoja por hoja de forma reactiva y no cronológica ni centralizada. |
| **10:25** | Mientras atiende a un albañil, dos clientes potenciales preguntan al vuelo si tienen discos de corte y pegamento para PVC. Al no recibir respuesta inmediata en 30 segundos, ambos se retiran hacia la ferretería vecina. | **Confirma:** La pérdida observada en mostrador de clientes por falta de agilidad en confirmación inmediata de existencias. |

---

## Hallazgos de la revisión documental (Cuaderno de mostrador)

Se revisaron las últimas 30 páginas del cuaderno de ventas y compromisos de la ferretería:

1. **Ausencia recurrente del número de contacto:** En el 42% de los pedidos anotados con adelanto de dinero, no se registró el número de teléfono del cliente, imposibilitando avisarle si la mercadería llegó o sufrió retrasos.
2. **Falta de fecha explícita de entrega:** En 1 de cada 3 encargos solo figura el día de recepción ("lunes 10"), pero no la fecha límite prometida para el retiro ni el saldo restante por cobrar.
3. **Anotaciones superpuestas:** Conviven en el mismo renglón ventas menores de mostrador (clavos, lijas), cálculos aritméticos sueltos y compromisos de pedidos de mayor volumen, provocando confusiones al momento de cuadrar caja.

---

## Matriz de triangulación: De los hallazgos a la especificación del sistema

Esta matriz vincula formalmente las evidencias empíricas recolectadas con los componentes del proyecto de software:

| Hallazgo empírico validado | Impacto en el negocio | Sección donde se utiliza en el proyecto | Decisión de diseño / Requerimiento derivado |
|---|---|---|---|
| Salidas del mostrador al patio para verificar material (3 a 5 min por consulta). | Fuga de entre 5 y 10 clientes al día por falta de respuesta inmediata. | **Formulación del problema (Causa raíz)** y Justificación práctica. | **RF-01:** Buscador interactivo de existencias por nombre de producto con tiempo de respuesta inferior a 2 segundos desde el celular. |
| Pedidos con adelanto de Bs 100 anotados sin fecha de entrega o sin número telefónico. | Encargos no preparados a tiempo, reclamos y devolución forzada de adelantos. | **Requerimientos Funcionales del Sistema**. | **RF-04 y RF-06:** Formulario web de registro de pedidos con validación estricta de campos obligatorios (*Nombre, Celular, Anticipo, Saldo y Fecha pactada*). |
| Consulta de compromisos hojeando 3 a 4 páginas hacia atrás en el cuaderno. | Desconocimiento matutino de los pedidos listos para entrega en el día. | **Diseño de Módulos (Gestión de Pedidos)**. | **RF-07:** Panel o bandeja de pedidos pendientes ordenados cronológicamente por fecha de entrega más próxima, con opción de marcado a "Entregado" (**RF-08**). |
| Manipulación con manos con polvo de cemento/yeso y uso de smartphone en mostrador. | Dificultad para teclear textos largos o navegar pantallas complejas. | **Requerimientos No Funcionales (Usabilidad)**. | **RNF-01 a RNF-04:** Interfaz táctil optimizada para celular, con botones de gran tamaño (≥ 44 px), contraste visual alto y formularios de registro de máximo 5 campos. |
| Deterioro de hojas por humedad, polvo y riesgo de pérdida del cuaderno único. | Vulnerabilidad total del historial contable y compromisos económicos del negocio. | **Seguridad y Continuidad Operativa**. | **RF-09:** Módulo de respaldo con descarga periódica de volcado SQL y persistencia en base de datos MySQL relacional. |

---

### Anexo B. Esquema de base de datos y código fuente principal

#### `esquema.sql`

```sql
-- =============================================================================
-- Base de Datos: ferreteria_katerey
-- Proyecto Integrador: Sistema de Gestión de Inventario y Pedidos Anticipados
-- Cliente: Ferretería KateRey (Zona San Roque, Distrito 7, El Alto)
-- Autor: Jhamil Najum Chino Huarachi
-- Asignatura: Proyecto de Software - Día 11 / Día 12 / Día 13
-- Docente: MSc Victor Hugo Huanca Ibarra - UMSA Sede Colquencha
-- =============================================================================

CREATE DATABASE IF NOT EXISTS ferreteria_katerey
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ferreteria_katerey;

DROP TABLE IF EXISTS ventas;
DROP TABLE IF EXISTS pedidos;
DROP TABLE IF EXISTS productos;
DROP TABLE IF EXISTS proveedores;
DROP TABLE IF EXISTS categorias;
DROP TABLE IF EXISTS usuarios;

-- ── 1. Tabla de Usuarios (Autenticación del Dueño - Día 13) ───────────────────
-- RNF-06 / Sección 9 y 10: La contraseña NUNCA se guarda en texto plano.
-- Se guarda su hash calculado con password_hash().
-- La columna usa VARCHAR(255) para garantizar que los hashes de bcrypt no se corten.
CREATE TABLE usuarios (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  usuario    VARCHAR(50)  NOT NULL UNIQUE,
  clave_hash VARCHAR(255) NOT NULL,
  nombre     VARCHAR(100) NOT NULL,
  rol        VARCHAR(30)  NOT NULL DEFAULT 'dueno',
  creado     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Usuarios de prueba con hashes generados con PASSWORD_DEFAULT (bcrypt):
-- 1. usuario: 'jhamil'  | clave: 'katerey2026'
-- 2. usuario: 'dueno'   | clave: 'ferreteria-katerey'
INSERT INTO usuarios (id, usuario, clave_hash, nombre, rol) VALUES
  (1, 'jhamil', '$2y$10$0m2fxti1Oe4NHU8XmbXspe/bwr7PUAoHivwqblQa0VDl12MfwT0rW', 'Jhamil Chino Huarachi', 'administrador'),
  (2, 'dueno',  '$2y$10$.pyLxQVnq6xO4ypEQ1MzxONOGx.vSfttaE6XfsHSWnnliMo5DV5Km', 'Propietario KateRey',    'dueno');

-- ── 2. Tabla de Categorías ───────────────────────────────────────────────────
-- Normalización del datos.json original de Programación Web.
CREATE TABLE categorias (
  id     INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO categorias (id, nombre) VALUES
  (1, 'cemento'),
  (2, 'acero'),
  (3, 'agregados'),
  (4, 'mamposteria');

-- ── 3. Tabla de Proveedores ──────────────────────────────────────────────────
-- En el negocio real los materiales provienen de plantas industriales específicas.
CREATE TABLE proveedores (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  nombre   VARCHAR(100) NOT NULL UNIQUE,
  telefono VARCHAR(20)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO proveedores (id, nombre, telefono) VALUES
  (1, 'SOBOCE S.A. / Cemento Viacha', '2810000'),
  (2, 'Las Lomas S.A. (Aceros y Fierros)', '2820000'),
  (3, 'Cantera y Agregados San Roque', '71500000'),
  (4, 'Cerámica Roja y Bloques El Alto', '72000000');

-- ── 4. Tabla de Productos ────────────────────────────────────────────────────
-- Catálogo oficial de Ferretería KateRey.
-- 'disponible' no se guarda como columna fija porque se calcula: (stock > 0).
CREATE TABLE productos (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  nombre       VARCHAR(100) NOT NULL,
  categoria_id INT NOT NULL,
  proveedor_id INT NULL,
  precio       DECIMAL(10,2) NOT NULL,
  unidad       VARCHAR(20) NOT NULL,
  stock        INT NOT NULL DEFAULT 0,
  img          VARCHAR(100) NOT NULL,
  descripcion  TEXT NULL,

  FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON UPDATE CASCADE,
  FOREIGN KEY (proveedor_id) REFERENCES proveedores(id) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO productos (id, nombre, categoria_id, proveedor_id, precio, unidad, stock, img, descripcion) VALUES
  (1,  'Barra corrugada',          2, 2, 45.00, 'unidad', 40,  'corrugada.jpg',      'Medidas de 6, 9 y 12 metros.'),
  (2,  'Barra angular',            2, 2, 38.00, 'unidad', 25,  'angular.jpg',        'Medidas de 6, 9 y 12 metros.'),
  (3,  'Cemento VIACHA Plus',      1, 1, 52.00, 'bolsa',   8,  'viacha.jpg',         'Fraguado rápido, resistente al frío.'),
  (4,  'Cemento SOBOCE',           1, 1, 48.00, 'bolsa',  30,  'soboce.jpg',         '-30% huella de carbono.'),
  (5,  'Alambre de amarre',        2, 2, 28.00, 'rollo',  50,  'alambre.jpg',        'Rollo de 25 kg.'),
  (6,  'Clavos de 3 pulgadas',     2, 2, 35.00, 'caja',   40,  'clavos.jpg',         'Caja de 25 kg.'),
  (7,  'Arena fina',               3, 3, 18.00, 'm3',    100,  'arena.jpg',          'Metro cúbico.'),
  (8,  'Grava',                    3, 3, 22.00, 'm3',     80,  'grava.jpg',          'Metro cúbico.'),
  (9,  'Ladrillo 6 huecos',        4, 4,  1.80, 'unidad', 500, 'ladrillo.jpg',       'Unidad.'),
  (10, 'Bloque de hormigón',       4, 4,  4.50, 'unidad', 300, 'bloque.jpg',         '15x20x40 cm.'),
  (11, 'Varilla lisa 6mm',         2, 2, 32.00, 'unidad', 60,  'varilla-lisa.jpg',   'Barra de 12 metros.'),
  (12, 'Cemento blanco',           1, 1, 95.00, 'bolsa',  15,  'cemento-blanco.jpg',  'Bolsa de 25 kg.');

-- ── 5. Tabla de Pedidos Anticipados ──────────────────────────────────────────
-- Solución al problema central: reemplaza el cuaderno único de mostrador.
-- 'precio_unitario' SE GUARDA en cada pedido para preservar el precio pactado;
-- 'total' y 'saldo' NO se guardan porque se calculan desde cantidad, precio_unitario y adelanto.
CREATE TABLE pedidos (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  cliente         VARCHAR(100)  NOT NULL,
  telefono        VARCHAR(20)   NOT NULL,
  producto_id     INT           NOT NULL,
  cantidad        INT           NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  adelanto        DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  fecha_entrega   DATE          NOT NULL,
  entregado       BOOLEAN       NOT NULL DEFAULT FALSE,
  creado          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_despacho  DATETIME      NULL,

  FOREIGN KEY (producto_id) REFERENCES productos(id) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Datos de prueba para verificación inmediata en el mostrador:
INSERT INTO pedidos (cliente, telefono, producto_id, cantidad, precio_unitario, adelanto, fecha_entrega, entregado, fecha_despacho) VALUES
  ('Carlos Mamani',      '71234567', 3, 20, 52.00, 100.00, CURDATE(), FALSE, NULL),
  ('Policarpio Quispe',  '76543210', 1, 10, 45.00, 100.00, CURDATE(), FALSE, NULL),
  ('Elena Condori',      '78901234', 9, 1000, 1.80, 200.00, CURDATE() + INTERVAL 1 DAY, FALSE, NULL),
  ('Ramiro Flores',      '69871234', 7,  5, 18.00,  90.00, CURDATE() - INTERVAL 1 DAY, TRUE, NOW());

-- ── 6. Tabla de Ventas Directas de Mostrador (RF-02, RF-03) ──────────────────
-- El total no se guarda porque se calcula en consulta: (cantidad * precio_unitario).
CREATE TABLE ventas (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  producto_id     INT           NOT NULL,
  cantidad        INT           NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  creado          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (producto_id) REFERENCES productos(id) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO ventas (producto_id, cantidad, precio_unitario) VALUES
  (4, 5, 48.00),
  (5, 2, 28.00);

-- ── Referencia de consulta de métricas del Panel del Dueño ───────────────────
-- SELECT
--   COUNT(*)                                  AS pedidos_hoy,
--   COALESCE(SUM(pe.total), 0)                AS total_dia,
--   COALESCE(SUM(pe.entregado = FALSE), 0)    AS por_entregar,
--   COALESCE(SUM(CASE WHEN pe.entregado = FALSE THEN pe.saldo ELSE 0 END), 0) AS saldo_por_cobrar
-- FROM pedidos pe
-- WHERE pe.fecha_entrega = CURDATE();
```

#### `conexion.ejemplo.php`

```php
<?php
/* ══════════════════════════════════════════════════════════════════════════════
   Plantilla de conexión a la base de datos - Ferretería KateRey
   Copia este archivo como conexion.php y coloca tus credenciales locales.
   Proyecto Integrador · UMSA Colquencha · Día 12 y Día 13
   Autor: Jhamil Najum Chino Huarachi
   ══════════════════════════════════════════════════════════════════════════════ */

$host    = 'localhost';
$base    = 'ferreteria_katerey';
$usuario = 'root';
$clave   = '';          // Coloca aquí la contraseña de tu servidor MySQL

$dsn = "mysql:host=$host;dbname=$base;charset=utf8mb4";

$opciones = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $usuario, $clave, $opciones);
} catch (PDOException $e) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'error' => 'No se pudo conectar a la base de datos de Ferretería KateRey. Verifica que MySQL esté iniciado.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}
```

#### `productos.php`

```php
<?php
/* ══════════════════════════════════════════════════════════════════════════════
   Endpoint: Catálogo de Productos y Existencias - Ferretería KateRey
   Proyecto Integrador · UMSA Colquencha · Día 12 y Día 13
   Autor: Jhamil Najum Chino Huarachi

   Uso:
     GET productos.php                     Devuelve el catálogo completo
     GET productos.php?categoria=cemento   Filtra por nombre o ID de categoría
     GET productos.php?q=alambre           Búsqueda rápida por nombre o descripción
   ══════════════════════════════════════════════════════════════════════════════ */

require 'conexion.php';

header('Content-Type: application/json; charset=utf-8');

// Parámetros opcionales de búsqueda o filtrado
$categoria = isset($_GET['categoria']) ? trim($_GET['categoria']) : null;
$busqueda  = isset($_GET['q']) ? trim($_GET['q']) : null;

$sql = "
    SELECT
      p.id,
      p.nombre,
      c.nombre AS categoria,
      p.precio,
      p.unidad,
      p.stock,
      (p.stock > 0) AS disponible,
      p.img,
      p.descripcion,
      v.nombre AS proveedor
    FROM productos p
    JOIN categorias c ON c.id = p.categoria_id
    LEFT JOIN proveedores v ON v.id = p.proveedor_id
    WHERE 1=1
";

$params = [];

if (!empty($categoria) && strtolower($categoria) !== 'todos') {
    if (is_numeric($categoria)) {
        $sql .= " AND p.categoria_id = :cat_id";
        $params[':cat_id'] = (int) $categoria;
    } else {
        $sql .= " AND LOWER(c.nombre) = :cat_nom";
        $params[':cat_nom'] = strtolower($categoria);
    }
}

if (!empty($busqueda)) {
    $sql .= " AND (p.nombre LIKE :busq1 OR p.descripcion LIKE :busq2 OR c.nombre LIKE :busq3)";
    $likeBusq = '%' . $busqueda . '%';
    $params[':busq1'] = $likeBusq;
    $params[':busq2'] = $likeBusq;
    $params[':busq3'] = $likeBusq;
}

$sql .= " ORDER BY p.id ASC";

$consulta = $pdo->prepare($sql);

foreach ($params as $clave => $valor) {
    if (is_int($valor)) {
        $consulta->bindValue($clave, $valor, PDO::PARAM_INT);
    } else {
        $consulta->bindValue($clave, $valor, PDO::PARAM_STR);
    }
}

$consulta->execute();
$filas = $consulta->fetchAll();

// Contrato de tipos estricto para frontend (evitar concatenación de textos en JS)
foreach ($filas as &$fila) {
    $fila['id']         = (int)   $fila['id'];
    $fila['precio']     = (float) $fila['precio'];
    $fila['stock']      = (int)   $fila['stock'];
    $fila['disponible'] = (bool)  $fila['disponible'];
}
unset($fila);

echo json_encode($filas, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
```

#### `pedidos.php`

```php
<?php
/* ══════════════════════════════════════════════════════════════════════════════
   Endpoint de Pedidos Anticipados - Ferretería KateRey
   Proyecto Integrador · UMSA Colquencha · Día 13 y Día 14
   Autor: Jhamil Najum Chino Huarachi

   PROTECCIÓN DE ACCESO:
   - GET pedidos.php: Exige sesión activa (exigir_login). Sin sesión responde 401.
   - POST pedidos.php?accion=entregar: Exige sesión activa (exigir_login).
   - POST pedidos.php: Público con validación estricta en servidor (RF-04, RF-05, RF-06).
   ══════════════════════════════════════════════════════════════════════════════ */

require 'conexion.php';
require 'sesion.php';
require 'utilidades.php';

header('Content-Type: application/json; charset=utf-8');

$metodo = $_SERVER['REQUEST_METHOD'];

// ── GET: Listar pedidos (PRIVADO - EXIGE LOGIN) ──────────────────────────────
if ($metodo === 'GET') {
    exigir_login();

    $base = "
        SELECT
          pe.id,
          pe.cliente,
          pe.telefono,
          pe.producto_id,
          pr.nombre AS producto,
          pr.unidad,
          pe.cantidad,
          pe.precio_unitario,
          (pe.cantidad * pe.precio_unitario) AS total,
          pe.adelanto,
          GREATEST(0, (pe.cantidad * pe.precio_unitario) - pe.adelanto) AS saldo,
          pe.fecha_entrega,
          pe.entregado,
          pe.creado,
          pe.fecha_despacho
        FROM pedidos pe
        JOIN productos pr ON pr.id = pe.producto_id
    ";

    if (isset($_GET['cliente']) && trim($_GET['cliente']) !== '') {
        $busq = trim($_GET['cliente']);
        $consulta = $pdo->prepare($base . "
            WHERE pe.cliente LIKE :cli1 OR pe.telefono LIKE :cli2
            ORDER BY pe.fecha_entrega ASC, pe.id DESC
        ");
        $consulta->bindValue(':cli1', "%$busq%");
        $consulta->bindValue(':cli2', "%$busq%");
    } elseif (isset($_GET['fecha'])) {
        if (!fecha_valida($_GET['fecha'])) {
            responder(400, ['error' => 'La fecha debe tener formato válido (AAAA-MM-DD)']);
        }
        $consulta = $pdo->prepare($base . "
            WHERE pe.fecha_entrega = :fecha
            ORDER BY pe.entregado ASC, pe.id DESC
        ");
        $consulta->bindValue(':fecha', $_GET['fecha']);
    } elseif (isset($_GET['todos']) && $_GET['todos'] === '1') {
        $consulta = $pdo->prepare($base . " ORDER BY pe.fecha_entrega DESC, pe.id DESC");
    } else {
        $consulta = $pdo->prepare($base . "
            WHERE pe.fecha_entrega = CURDATE() AND pe.entregado = FALSE
            ORDER BY pe.id ASC
        ");
    }

    $consulta->execute();
    responder(200, formatear_pedidos($consulta->fetchAll()));
}

// ── POST: Marcar como entregado y cobrado (PRIVADO - EXIGE LOGIN) ─────────────
if ($metodo === 'POST' && ($_GET['accion'] ?? '') === 'entregar') {
    exigir_login();

    $id = filter_var($_GET['id'] ?? '', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($id === false) {
        responder(400, ['error' => 'Identificador de pedido no válido']);
    }

    $consulta = $pdo->prepare('
        UPDATE pedidos
        SET entregado = TRUE, fecha_despacho = NOW()
        WHERE id = :id AND entregado = FALSE
    ');
    $consulta->bindValue(':id', $id, PDO::PARAM_INT);
    $consulta->execute();

    if ($consulta->rowCount() === 0) {
        responder(404, ['error' => 'El pedido no existe o ya fue marcado como entregado']);
    }
    responder(200, ['ok' => true, 'mensaje' => 'Pedido marcado como entregado y saldo cancelado']);
}

// ── POST: Registrar nuevo pedido anticipado (PÚBLICO CON VALIDACIÓN) ──────────
if ($metodo === 'POST') {
    $datos = json_decode(file_get_contents('php://input'), true);
    if (!is_array($datos)) {
        responder(400, ['error' => 'Los datos deben enviarse en formato JSON']);
    }

    $cliente  = is_string($datos['cliente'] ?? null) ? trim($datos['cliente']) : '';
    $telefono = is_string($datos['telefono'] ?? null) ? trim($datos['telefono']) : '';
    $fecha    = is_string($datos['fecha_entrega'] ?? null) ? trim($datos['fecha_entrega']) : '';
    $adelanto = filter_var($datos['adelanto'] ?? null, FILTER_VALIDATE_FLOAT);

    // Validaciones de negocio obligatorias (RF-04, RF-06)
    if ($cliente === '') {
        responder(400, ['error' => 'El nombre del cliente es obligatorio', 'campo' => 'cliente']);
    }
    if ($telefono === '' || !preg_match('/^[0-9]{7,8}$/', $telefono)) {
        responder(400, ['error' => 'El teléfono de contacto debe contener 7 u 8 dígitos', 'campo' => 'telefono']);
    }
    if (!fecha_valida($fecha)) {
        responder(400, ['error' => 'La fecha de entrega debe ser una fecha válida (AAAA-MM-DD)', 'campo' => 'fecha_entrega']);
    }
    if ($fecha < date('Y-m-d')) {
        responder(400, ['error' => 'La fecha de entrega no puede ser anterior a hoy', 'campo' => 'fecha_entrega']);
    }
    if ($adelanto === false || $adelanto <= 0) {
        responder(400, ['error' => 'El adelanto debe ser un monto mayor a Bs 0', 'campo' => 'adelanto']);
    }

    // Soportar tanto carrito multi-ítem ('items') como ítem único ('producto_id', 'cantidad')
    $rawItems = (isset($datos['items']) && is_array($datos['items']))
        ? $datos['items']
        : [['producto_id' => $datos['producto_id'] ?? '', 'cantidad' => $datos['cantidad'] ?? '']];

    if (count($rawItems) === 0) {
        responder(400, ['error' => 'Debe seleccionar al menos un producto del catálogo', 'campo' => 'producto_id']);
    }

    $itemsValidados = [];
    foreach ($rawItems as $item) {
        $prodId = filter_var($item['producto_id'] ?? '', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        $cant   = filter_var($item['cantidad'] ?? '', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        if ($prodId === false) {
            responder(400, ['error' => 'Debe seleccionar un producto válido del catálogo', 'campo' => 'producto_id']);
        }
        if ($cant === false || $cant < 1) {
            responder(400, ['error' => 'La cantidad debe ser un número entero mayor a 0', 'campo' => 'cantidad']);
        }
        $itemsValidados[] = ['producto_id' => $prodId, 'cantidad' => $cant];
    }

    if (mb_strlen($cliente, 'UTF-8') > 100) {
        $cliente = mb_substr($cliente, 0, 100, 'UTF-8');
    }

    $stmtProd = $pdo->prepare('SELECT precio FROM productos WHERE id = :id');
    $subtotales = [];
    $totalGeneral = 0.0;

    foreach ($itemsValidados as $item) {
        $stmtProd->bindValue(':id', $item['producto_id'], PDO::PARAM_INT);
        $stmtProd->execute();
        $prodData = $stmtProd->fetch();
        if (!$prodData) {
            responder(400, ['error' => 'El material seleccionado no existe en el catálogo', 'campo' => 'producto_id']);
        }
        $precio = (float) $prodData['precio'];
        $sub = round($precio * $item['cantidad'], 2);
        $subtotales[] = ['producto_id' => $item['producto_id'], 'cantidad' => $item['cantidad'], 'precio' => $precio, 'subtotal' => $sub];
        $totalGeneral = round($totalGeneral + $sub, 2);
    }

    $adelanto = round((float) $adelanto, 2);
    if ($adelanto > $totalGeneral) {
        responder(400, ['error' => 'El adelanto no puede superar el total del pedido (Bs ' . number_format($totalGeneral, 2) . ')', 'campo' => 'adelanto']);
    }

    $insert = $pdo->prepare('
        INSERT INTO pedidos (
          cliente, telefono, producto_id, cantidad,
          precio_unitario, adelanto, fecha_entrega, entregado
        ) VALUES (
          :cliente, :telefono, :producto, :cantidad,
          :precio, :adelanto, :fecha, FALSE
        )
    ');

    $idsCreados = [];
    $adelantoRestante = $adelanto;

    try {
        $pdo->beginTransaction();
        foreach ($subtotales as $idx => $linea) {
            // Distribuir el adelanto proporcionalmente sin exceder el subtotal de la línea
            if ($idx === count($subtotales) - 1) {
                $adelantoLinea = round($adelantoRestante, 2);
            } else {
                $adelantoLinea = min($linea['subtotal'], round($adelantoRestante, 2));
            }
            $adelantoRestante = round($adelantoRestante - $adelantoLinea, 2);

            $insert->bindValue(':cliente',  $cliente);
            $insert->bindValue(':telefono', $telefono);
            $insert->bindValue(':producto', $linea['producto_id'], PDO::PARAM_INT);
            $insert->bindValue(':cantidad', $linea['cantidad'], PDO::PARAM_INT);
            $insert->bindValue(':precio',   $linea['precio']);
            $insert->bindValue(':adelanto', $adelantoLinea);
            $insert->bindValue(':fecha',    $fecha);
            $insert->execute();
            $idsCreados[] = (int) $pdo->lastInsertId();
        }
        $pdo->commit();
    } catch (PDOException $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        error_log($e->getMessage());
        responder(500, ['error' => 'No se pudo registrar el pedido en la base de datos']);
    }

    $saldoGeneral = max(0.00, round($totalGeneral - $adelanto, 2));
    responder(201, [
        'ok'       => true,
        'id'       => $idsCreados[0],
        'ids'      => $idsCreados,
        'total'    => $totalGeneral,
        'adelanto' => $adelanto,
        'saldo'    => $saldoGeneral,
        'mensaje'  => 'Pedido registrado exitosamente en el sistema de Ferretería KateRey'
    ]);
}

responder(405, ['error' => 'Método HTTP no permitido']);
```

#### `ventas.php`

```php
<?php
/* ══════════════════════════════════════════════════════════════════════════════
   Endpoint de Ventas Directas de Mostrador - Ferretería KateRey
   Proyecto Integrador · UMSA Colquencha · RF-02 y RF-03
   Autor: Jhamil Najum Chino Huarachi

   PROTEGIDO CON SESIÓN:
   - GET ventas.php: Lista las ventas directas del día (exige login).
   - POST ventas.php: Registra venta directa descontando stock en transacción;
     rechaza si la cantidad supera el stock físico disponible (RF-03).
   ══════════════════════════════════════════════════════════════════════════════ */

require 'conexion.php';
require 'sesion.php';
require 'utilidades.php';

header('Content-Type: application/json; charset=utf-8');

exigir_login();

$metodo = $_SERVER['REQUEST_METHOD'];

if ($metodo === 'GET') {
    $fecha = isset($_GET['fecha']) && trim($_GET['fecha']) !== ''
        ? trim($_GET['fecha'])
        : date('Y-m-d');

    if (!fecha_valida($fecha)) {
        responder(400, ['error' => 'La fecha debe tener formato válido (AAAA-MM-DD)']);
    }

    $stmt = $pdo->prepare("
        SELECT
          v.id,
          v.producto_id,
          p.nombre AS producto,
          p.unidad,
          v.cantidad,
          v.precio_unitario,
          (v.cantidad * v.precio_unitario) AS total,
          v.creado
        FROM ventas v
        JOIN productos p ON p.id = v.producto_id
        WHERE DATE(v.creado) = :fecha
        ORDER BY v.id DESC
    ");
    $stmt->bindValue(':fecha', $fecha);
    $stmt->execute();
    $ventas = $stmt->fetchAll();

    foreach ($ventas as &$v) {
        $v['id']              = (int)   $v['id'];
        $v['producto_id']     = (int)   $v['producto_id'];
        $v['cantidad']        = (int)   $v['cantidad'];
        $v['precio_unitario'] = (float) $v['precio_unitario'];
        $v['total']           = (float) $v['total'];
    }
    unset($v);

    responder(200, $ventas);
}

if ($metodo === 'POST') {
    $datos = json_decode(file_get_contents('php://input'), true);
    if (!is_array($datos)) {
        responder(400, ['error' => 'Los datos deben enviarse en formato JSON']);
    }

    $productoId = filter_var($datos['producto_id'] ?? '', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    $cantidad   = filter_var($datos['cantidad'] ?? '', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);

    if ($productoId === false) {
        responder(400, ['error' => 'Debe seleccionar un producto válido', 'campo' => 'producto_id']);
    }
    if ($cantidad === false || $cantidad < 1) {
        responder(400, ['error' => 'La cantidad debe ser un entero mayor a 0', 'campo' => 'cantidad']);
    }

    try {
        $pdo->beginTransaction();

        $stmtProd = $pdo->prepare('SELECT id, nombre, precio, stock FROM productos WHERE id = :id FOR UPDATE');
        $stmtProd->bindValue(':id', $productoId, PDO::PARAM_INT);
        $stmtProd->execute();
        $producto = $stmtProd->fetch();

        if (!$producto) {
            $pdo->rollBack();
            responder(404, ['error' => 'El producto seleccionado no existe en el catálogo', 'campo' => 'producto_id']);
        }

        $stockActual = (int) $producto['stock'];
        if ($cantidad > $stockActual) {
            $pdo->rollBack();
            responder(400, [
                'error' => "Stock insuficiente para {$producto['nombre']}. Disponible: {$stockActual} unidades.",
                'campo' => 'cantidad',
                'stock_disponible' => $stockActual
            ]);
        }

        $upd = $pdo->prepare('UPDATE productos SET stock = stock - :cant WHERE id = :id');
        $upd->bindValue(':cant', $cantidad, PDO::PARAM_INT);
        $upd->bindValue(':id', $productoId, PDO::PARAM_INT);
        $upd->execute();

        $precioUnitario = (float) $producto['precio'];
        $ins = $pdo->prepare('
            INSERT INTO ventas (producto_id, cantidad, precio_unitario)
            VALUES (:prod, :cant, :precio)
        ');
        $ins->bindValue(':prod', $productoId, PDO::PARAM_INT);
        $ins->bindValue(':cant', $cantidad, PDO::PARAM_INT);
        $ins->bindValue(':precio', $precioUnitario);
        $ins->execute();

        $ventaId = (int) $pdo->lastInsertId();
        $pdo->commit();

        responder(201, [
            'ok'             => true,
            'id'             => $ventaId,
            'producto'       => $producto['nombre'],
            'cantidad'       => $cantidad,
            'total'          => round($precioUnitario * $cantidad, 2),
            'stock_restante' => $stockActual - $cantidad,
            'mensaje'        => 'Venta registrada y stock actualizado correctamente'
        ]);
    } catch (PDOException $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        error_log($e->getMessage());
        responder(500, ['error' => 'No se pudo procesar la venta en la base de datos']);
    }
}

responder(405, ['error' => 'Método HTTP no permitido']);
```

#### `panel.php`

```php
<?php
/* ══════════════════════════════════════════════════════════════════════════════
   Endpoint del Panel del Dueño - Ferretería KateRey
   Proyecto Integrador · UMSA Colquencha · Día 13 y Día 14
   Autor: Jhamil Najum Chino Huarachi

   PROTEGIDO CON SESIÓN (Sección 10 y 11):
   Si se abre directamente sin iniciar sesión, responde HTTP 401.
   Entrega métricas del día (pedidos, ventas directas, saldo por cobrar) y la lista de encargos.
   ══════════════════════════════════════════════════════════════════════════════ */

require 'conexion.php';
require 'sesion.php';
require 'utilidades.php';

header('Content-Type: application/json; charset=utf-8');

exigir_login();

$fechaConsulta = isset($_GET['fecha']) && trim($_GET['fecha']) !== ''
    ? trim($_GET['fecha'])
    : date('Y-m-d');

if (!fecha_valida($fechaConsulta)) {
    responder(400, ['error' => 'La fecha de filtro debe tener formato válido (AAAA-MM-DD)']);
}

$clienteFiltro = trim($_GET['cliente'] ?? '');

// ── 1. MÉTRICAS DE PEDIDOS DEL DÍA ───────────────────────────────────────────
$sqlMetricas = "
    SELECT
      COUNT(*)                               AS pedidos_hoy,
      COALESCE(SUM(pe.cantidad * pe.precio_unitario), 0) AS total_dia,
      COALESCE(SUM(pe.entregado = FALSE), 0) AS por_entregar,
      COALESCE(SUM(
        CASE WHEN pe.entregado = FALSE
             THEN GREATEST(0, (pe.cantidad * pe.precio_unitario) - pe.adelanto)
             ELSE 0 END
      ), 0) AS saldo_por_cobrar
    FROM pedidos pe
    WHERE pe.fecha_entrega = :fecha_met
";

$stmtMetricas = $pdo->prepare($sqlMetricas);
$stmtMetricas->bindValue(':fecha_met', $fechaConsulta);
$stmtMetricas->execute();
$metricas = $stmtMetricas->fetch();

// ── 2. MÉTRICAS DE VENTAS DIRECTAS DEL DÍA ───────────────────────────────────
$stmtVentasMet = $pdo->prepare("
    SELECT
      COUNT(*) AS ventas_hoy,
      COALESCE(SUM(v.cantidad * v.precio_unitario), 0) AS monto_ventas_hoy
    FROM ventas v
    WHERE DATE(v.creado) = :fecha_ven
");
$stmtVentasMet->bindValue(':fecha_ven', $fechaConsulta);
$stmtVentasMet->execute();
$ventasMet = $stmtVentasMet->fetch();

// ── 3. LISTA DE PEDIDOS ──────────────────────────────────────────────────────
$sqlPedidos = "
    SELECT
      pe.id,
      pe.cliente,
      pe.telefono,
      pe.producto_id,
      pr.nombre AS producto,
      pr.unidad,
      pe.cantidad,
      pe.precio_unitario,
      (pe.cantidad * pe.precio_unitario) AS total,
      pe.adelanto,
      GREATEST(0, (pe.cantidad * pe.precio_unitario) - pe.adelanto) AS saldo,
      pe.fecha_entrega,
      pe.entregado,
      pe.creado,
      pe.fecha_despacho
    FROM pedidos pe
    JOIN productos pr ON pr.id = pe.producto_id
    WHERE 1=1
";

$params = [];
if ($clienteFiltro !== '') {
    $sqlPedidos .= " AND (pe.cliente LIKE :cli1 OR pe.telefono LIKE :cli2)";
    $params[':cli1'] = "%$clienteFiltro%";
    $params[':cli2'] = "%$clienteFiltro%";
} else {
    $sqlPedidos .= " AND pe.fecha_entrega = :fecha";
    $params[':fecha'] = $fechaConsulta;
}

$sqlPedidos .= " ORDER BY pe.entregado ASC, pe.id DESC";

$stmtPedidos = $pdo->prepare($sqlPedidos);
foreach ($params as $k => $v) {
    $stmtPedidos->bindValue($k, $v);
}
$stmtPedidos->execute();
$pedidos = formatear_pedidos($stmtPedidos->fetchAll());

responder(200, [
    'ok'       => true,
    'usuario'  => usuario_actual(),
    'metricas' => [
        'pedidos_hoy'      => (int)   $metricas['pedidos_hoy'],
        'total_dia'        => (float) $metricas['total_dia'],
        'por_entregar'     => (int)   $metricas['por_entregar'],
        'saldo_por_cobrar' => (float) $metricas['saldo_por_cobrar'],
        'ventas_hoy'       => (int)   $ventasMet['ventas_hoy'],
        'monto_ventas_hoy' => (float) $ventasMet['monto_ventas_hoy']
    ],
    'pedidos'  => $pedidos
]);
```

#### `login.php`

```php
<?php
/* ══════════════════════════════════════════════════════════════════════════════
   Autenticación de Usuarios (Login y Logout) - Ferretería KateRey
   Proyecto Integrador · UMSA Colquencha · Día 13
   Autor: Jhamil Najum Chino Huarachi

   Uso:
     POST login.php                  Inicia sesión enviando usuario y clave en JSON
     GET  login.php                  Verifica si ya existe una sesión activa
     POST login.php?accion=logout    Cierra la sesión del usuario
     GET  login.php?accion=logout    Cierra la sesión del usuario
   ══════════════════════════════════════════════════════════════════════════════ */

require 'conexion.php';
require 'sesion.php';

header('Content-Type: application/json; charset=utf-8');

$metodo = $_SERVER['REQUEST_METHOD'];
$accion = $_GET['accion'] ?? '';

// ── CERRAR SESIÓN ─────────────────────────────────────────────────────────────
if ($accion === 'logout') {
    $_SESSION = [];
    if (ini_get("session.use_cookies")) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000,
            $params["path"], $params["domain"],
            $params["secure"], $params["httponly"]
        );
    }
    session_destroy();
    echo json_encode(['ok' => true, 'mensaje' => 'Sesión cerrada correctamente'], JSON_UNESCAPED_UNICODE);
    exit;
}

// ── VERIFICAR SESIÓN ACTUAL ───────────────────────────────────────────────────
if ($metodo === 'GET') {
    $actual = usuario_actual();
    if ($actual !== null) {
        echo json_encode(['autenticado' => true, 'usuario' => $actual], JSON_UNESCAPED_UNICODE);
    } else {
        http_response_code(401);
        echo json_encode(['autenticado' => false, 'error' => 'No hay sesión activa'], JSON_UNESCAPED_UNICODE);
    }
    exit;
}

// ── INICIAR SESIÓN (POST) ─────────────────────────────────────────────────────
if ($metodo === 'POST') {
    $entrada = json_decode(file_get_contents('php://input'), true);
    if (!is_array($entrada)) {
        $entrada = $_POST;
    }

    $usuario = is_string($entrada['usuario'] ?? null) ? trim($entrada['usuario']) : '';
    $clave   = is_string($entrada['clave'] ?? null) ? $entrada['clave'] : '';

    if ($usuario === '' || $clave === '') {
        http_response_code(400);
        echo json_encode(['error' => 'Debes ingresar tu usuario y contraseña'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $consulta = $pdo->prepare('SELECT id, usuario, clave_hash, nombre, rol FROM usuarios WHERE usuario = :usuario LIMIT 1');
    $consulta->bindValue(':usuario', $usuario);
    $consulta->execute();
    $fila = $consulta->fetch();

    /* Sección 9 de la guía:
       El mensaje de error DEBE ser idéntico si el usuario no existe o si la clave
       está mal. Si fueran distintos, un atacante sabría qué usuarios existen en la BD.
       password_verify() compara el texto plano con el hash de bcrypt de forma segura. */
    if ($fila === false || !password_verify($clave, $fila['clave_hash'])) {
        http_response_code(401);
        echo json_encode(['error' => 'Usuario o contraseña incorrectos'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // Iniciar sesión persistente
    $_SESSION['usuario_id']     = (int) $fila['id'];
    $_SESSION['usuario_login']  = $fila['usuario'];
    $_SESSION['usuario_nombre'] = $fila['nombre'];
    $_SESSION['usuario_rol']    = $fila['rol'];

    echo json_encode([
        'ok'      => true,
        'mensaje' => 'Inicio de sesión exitoso',
        'usuario' => [
            'id'     => (int) $fila['id'],
            'login'  => $fila['usuario'],
            'nombre' => $fila['nombre'],
            'rol'    => $fila['rol']
        ]
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Método no permitido'], JSON_UNESCAPED_UNICODE);
```

#### `sesion.php`

```php
<?php
/* ══════════════════════════════════════════════════════════════════════════════
   Control de Sesiones - Ferretería KateRey
   Proyecto Integrador · UMSA Colquencha · Día 13
   Autor: Jhamil Najum Chino Huarachi

   Regla importante de PHP: ninguna salida ni espacio en blanco antes de <?php
   para evitar el error "Cannot modify header information - headers already sent".
   ══════════════════════════════════════════════════════════════════════════════ */

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

/**
 * Protege los endpoints privados del dueño.
 * Si el cliente no tiene una sesión activa, responde inmediatamente con código
 * HTTP 401 (No autorizado) en JSON y detiene la ejecución.
 */
function exigir_login(): void
{
    if (!isset($_SESSION['usuario_id'])) {
        http_response_code(401);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode([
            'error' => 'Hay que iniciar sesión para acceder a este recurso'
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }
}

/**
 * Devuelve los datos del usuario logueado en la sesión o null si es visitante.
 */
function usuario_actual(): ?array
{
    if (!isset($_SESSION['usuario_id'])) {
        return null;
    }
    return [
        'id'      => (int) $_SESSION['usuario_id'],
        'usuario' => $_SESSION['usuario_login'] ?? '',
        'nombre'  => $_SESSION['usuario_nombre'] ?? '',
        'rol'     => $_SESSION['usuario_rol'] ?? 'dueno'
    ];
}
```

#### `respaldo.php`

```php
<?php
/* ══════════════════════════════════════════════════════════════════════════════
   Endpoint de Respaldo SQL de la Base de Datos - Ferretería KateRey
   Proyecto Integrador · UMSA Colquencha · RF-09 / RNF-07 / HU-06
   Autor: Jhamil Najum Chino Huarachi

   PROTEGIDO CON SESIÓN:
   Exige iniciar sesión (exigir_login). Sin sesión responde HTTP 401.
   Genera un volcado SQL ejecutable con estructura e inserciones actuales.
   ══════════════════════════════════════════════════════════════════════════════ */

require 'conexion.php';
require 'sesion.php';

exigir_login();

$fechaArchivo = date('Y-m-d_His');
$nombreArchivo = "respaldo_ferreteria_katerey_{$fechaArchivo}.sql";

$tablasOrden = ['usuarios', 'categorias', 'proveedores', 'productos', 'pedidos', 'ventas'];

$salida = [];
$salida[] = "-- =============================================================================";
$salida[] = "-- Respaldo de Base de Datos: ferreteria_katerey";
$salida[] = "-- Generado: " . date('Y-m-d H:i:s');
$salida[] = "-- =============================================================================";
$salida[] = "";
$salida[] = "CREATE DATABASE IF NOT EXISTS `ferreteria_katerey` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;";
$salida[] = "USE `ferreteria_katerey`;";
$salida[] = "SET FOREIGN_KEY_CHECKS = 0;";
$salida[] = "";

foreach ($tablasOrden as $tabla) {
    $stmtCreate = $pdo->query("SHOW CREATE TABLE `{$tabla}`");
    $rowCreate = $stmtCreate->fetch(PDO::FETCH_NUM);
    if (!$rowCreate) {
        continue;
    }

    $salida[] = "-- ── Tabla: {$tabla} ────────────────────────────────────────────";
    $salida[] = "DROP TABLE IF EXISTS `{$tabla}`;";
    $salida[] = $rowCreate[1] . ";";
    $salida[] = "";

    $stmtRows = $pdo->query("SELECT * FROM `{$tabla}`");
    $filas = $stmtRows->fetchAll(PDO::FETCH_ASSOC);

    if (count($filas) > 0) {
        $columnas = array_map(fn($c) => "`{$c}`", array_keys($filas[0]));
        $colsSql = implode(', ', $columnas);

        foreach ($filas as $fila) {
            $valores = [];
            foreach ($fila as $val) {
                if ($val === null) {
                    $valores[] = 'NULL';
                } elseif (is_int($val) || is_float($val)) {
                    $valores[] = (string) $val;
                } else {
                    $valores[] = $pdo->quote((string) $val);
                }
            }
            $salida[] = "INSERT INTO `{$tabla}` ({$colsSql}) VALUES (" . implode(', ', $valores) . ");";
        }
        $salida[] = "";
    }
}

$salida[] = "SET FOREIGN_KEY_CHECKS = 1;";
$contenido = implode("\n", $salida) . "\n";

header('Content-Type: application/sql; charset=utf-8');
header("Content-Disposition: attachment; filename=\"{$nombreArchivo}\"");
header('Content-Length: ' . strlen($contenido));
echo $contenido;
```

#### `respaldo.sh`

```bash
#!/usr/bin/env bash
# ══════════════════════════════════════════════════════════════════════════════
# Respaldo automático de la base de datos - Ferretería KateRey
# Proyecto Integrador · UMSA Colquencha · Día 16
# Autor: Jhamil Najum Chino Huarachi
# ══════════════════════════════════════════════════════════════════════════════

set -euo pipefail

# ── Configuración ────────────────────────────────────────────────────────────
BASE="ferreteria_katerey"
CARPETA="respaldos"
DIAS_A_CONSERVAR=30
USUARIO_MYSQL="${MYSQL_USER:-root}"

# Detectar mysqldump del sistema o de XAMPP en Windows (Git Bash)
if command -v mysqldump >/dev/null 2>&1; then
  MYSQLDUMP_BIN="mysqldump"
elif [[ -x "/c/xampp/mysql/bin/mysqldump.exe" ]]; then
  MYSQLDUMP_BIN="/c/xampp/mysql/bin/mysqldump.exe"
else
  echo "ERROR: No se encontró mysqldump en el PATH ni en /c/xampp/mysql/bin/mysqldump.exe" >&2
  exit 1
fi

FECHA=$(date +%Y-%m-%d-%H%M)
ARCHIVO="$CARPETA/${BASE}_${FECHA}.sql"

# ── Crear respaldo seguro (primero .parcial, luego renombrar) ─────────────────
mkdir -p "$CARPETA"
echo "Respaldando '$BASE' en $ARCHIVO ..."

"$MYSQLDUMP_BIN" -u "$USUARIO_MYSQL" --single-transaction "$BASE" > "$ARCHIVO.parcial"
mv "$ARCHIVO.parcial" "$ARCHIVO"

# ── Verificar que el respaldo no esté vacío ──────────────────────────────────
if [[ ! -s "$ARCHIVO" ]]; then
  echo "ERROR: el respaldo salió vacío. Algo falló." >&2
  exit 1
fi

TAMANO=$(du -h "$ARCHIVO" | cut -f1)
echo "Respaldo creado correctamente: $TAMANO"

# ── Limpiar respaldos antiguos (> 30 días) solo si el nuevo salió bien ───────
echo "Borrando respaldos de más de $DIAS_A_CONSERVAR días ..."
find "$CARPETA" -name "${BASE}_*.sql" -type f -mtime +$DIAS_A_CONSERVAR -delete

echo "Listo."
```

---

### Anexo C. Plan de respaldo y puesta en producción

## 1. De *localhost* a producción

Durante el desarrollo el sistema corre en XAMPP (`http://localhost/Jhamil_Chino/`). Para que el propietario y su dependiente puedan usarlo desde cualquier celular o fuera del local sin depender de la laptop de desarrollo, se requiere pasar a un entorno de producción:

| Aspecto | En *localhost* (Desarrollo) | En producción (Hosting / Servidor local) |
|---|---|---|
| **Dirección** | `http://localhost/Jhamil_Chino/` | Dominio propio con HTTPS (ej. `https://katerey.com.bo`) |
| **Base de datos** | Usuario `root` sin contraseña | Usuario dedicado (`katerey_app`) con contraseña fuerte y permisos mínimos (`SELECT`, `INSERT`, `UPDATE`) |
| **Exposición** | Solo accesible en el equipo local | Expuesto en red; los *prepared statements* y `exigir_login()` protegen datos de clientes |
| **Contingencia** | XAMPP en laptop | Hosting web + servidor local Wi-Fi portátil ante cortes de Internet en San Roque |

---

## 2. Pasos para poner el sistema en producción

1. **Preparar el servidor y dominio:** contratar alojamiento PHP 8 + MySQL/MariaDB y activar certificado SSL/HTTPS gratuito (Let's Encrypt).
2. **Crear base de datos y usuario propio:**
   ```sql
   CREATE USER 'katerey_app'@'localhost' IDENTIFIED BY 'CLAVE_SEGURA_AQUI';
   GRANT SELECT, INSERT, UPDATE, DELETE ON ferreteria_katerey.* TO 'katerey_app'@'localhost';
   FLUSH PRIVILEGES;
   ```
   Luego importar [esquema.sql](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/Jhamil_Chino/esquema.sql).
3. **Configurar credenciales locales fuera de Git:** copiar [conexion.ejemplo.php](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/Jhamil_Chino/conexion.ejemplo.php) como `conexion.php` en el servidor y colocar las credenciales reales. El archivo `conexion.php` permanece ignorado en [.gitignore](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/.gitignore).
4. **Subir la aplicación:** desplegar el contenido de la carpeta [Jhamil_Chino](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/Jhamil_Chino) en `public_html/` (sin subir `.git` ni respaldos `.sql`).
5. **Activar respaldos automáticos:** programar la ejecución diaria de [respaldo.sh](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/Jhamil_Chino/respaldo.sh) (y/o descarga manual desde el botón del panel del dueño `respaldo.php`), guardando una copia externa fuera del servidor principal.

---

## 3. Estrategia de respaldo y verificación

- El script [respaldo.sh](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/Jhamil_Chino/respaldo.sh) usa `set -euo pipefail`, genera primero un archivo `.parcial` con `mysqldump --single-transaction`, verifica que no esté vacío y **solo entonces** elimina respaldos de más de 30 días.
- La carpeta `respaldos/` está excluida en [.gitignore](file:///c:/Users/LENOVO%20AMD%20Ryzen%203/OneDrive/Escritorio/PS_FERETERIA/.gitignore) para no exponer datos reales de clientes en GitHub.
- **Prueba de restauración:** un respaldo solo es válido cuando se restaura en una base limpia (`mysql -u root < respaldo.sql`) y se verifica la integridad de las tablas (`productos`, `pedidos`, `ventas`, `usuarios`).

---

## 4. Plan de *rollback* (cómo volver atrás si algo falla)

Si una actualización en producción introduce un error:

1. **Código:** volver al último *commit* estable en Git (`git checkout <commit-estable>` o `git revert <commit-roto>`) y volver a desplegar los archivos PHP/JS/HTML previos.
2. **Base de datos:** si la actualización modificó tablas o datos erróneos, restaurar el último respaldo `.sql` verificado de la noche anterior:
   ```bash
   mysql -u katerey_app -p ferreteria_katerey < respaldos/ferreteria_katerey_ULTIMO.sql
   ```
3. **Verificación rápida:** comprobar `productos.php`, inicio de sesión en `panel.html` y consulta de pedidos del día.

---

## 5. Cuestionario de repaso (Día 16)

1. **¿Qué diferencia hay entre localhost y producción?**  
   En *localhost* el sistema corre solo en la computadora del desarrollador; en producción corre en un servidor accesible por red para usuarios reales bajo un dominio.
2. **¿Por qué en producción la base de datos no puede usar `root` sin contraseña?**  
   Porque el sistema queda expuesto a terceros; usar `root` sin clave daría control total a cualquiera que logre conectarse.
3. **¿Git sirve para recuperar los datos que cargó el cliente? ¿Por qué?**  
   No. Git versiona el código fuente, no los registros dinámicos que el negocio guarda día a día en MySQL. Para eso existen los volcados con `mysqldump`.
4. **¿Cómo se comprueba que un respaldo sirve?**  
   Restaurándolo en una base de datos nueva o de prueba y verificando que las tablas y registros estén completos.
5. **¿Por qué el script crea el respaldo nuevo antes de borrar los viejos?**  
   Para evitar perder todas las copias si el `mysqldump` falla a mitad de camino (`set -euo pipefail`).
6. **¿Qué dos piezas necesitas para volver atrás si un cambio rompe producción?**  
   El código estable anterior (en Git) y la copia de respaldo de la base de datos previa al cambio.
7. **¿Qué le falta a tu sistema para que tu cliente lo use desde su casa?**  
   Contratar el hosting + dominio `.bo`, crear el usuario propio en MySQL, configurar `conexion.php` con credenciales de producción y activar el respaldo externo periódico.

---

### Anexo D. Cuestionario y verificación técnica del Día 13

## Primera Parte. Cuestionario de Repaso Completo (11 Preguntas de la Guía Oficial)

### 1. ¿Por qué con un servidor la petición puede fallar y con `datos.json` no?
**Respuesta:**  
Porque un archivo como `datos.json` es un recurso estático local que se lee directamente del sistema de archivos; si el archivo existe en la ruta, la lectura siempre se completa sin intermediarios.  
En cambio, con un servidor (`productos.php`, `pedidos.php` o `panel.php`), la petición depende de una cadena de componentes vivos que pueden fallar independientemente:
1. El servidor web Apache puede estar detenido o sobrecargado.
2. El motor de base de datos MySQL puede estar apagado o rechazar la autenticación.
3. El script PHP puede arrojar una excepción por un error en la consulta SQL o de sintaxis.
4. El enlace de red entre el cliente (navegador del celular en mostrador) y el servidor puede cortarse o experimentar latencia excesiva.  
Por esta razón, la arquitectura cliente-servidor obliga a anticipar y gestionar el fallo mediante bloques `try/catch` y verificación de respuestas HTTP.

---

### 2. ¿Cuáles son los tres estados de una pantalla que carga datos?
**Respuesta:**  
Toda interfaz profesional que consume datos asíncronos debe contemplar:

| Estado | Qué ve el dependiente / cliente | Implementación en Ferretería KateRey |
|---|---|---|
| **1. Cargando (*Loading*)** | Un aviso visual mientras llegan los datos. | Alerta ámbar con icono animado: *"Consultando catálogo de Ferretería KateRey..."* |
| **2. Cargó bien (*Success / Con datos*)** | Los datos procesados y estructurados. | Las tarjetas de materiales con precios formateados en bolivianos (`Bs ${precio.toFixed(2)}`) y stock disponible, o la tabla de pedidos. |
| **3. Algo falló (*Error*)** | Un mensaje claro y una forma de volver a intentar. | Alerta roja indicando: *"No se pudo cargar el catálogo. Verifica que Apache y MySQL estén encendidos en XAMPP"* junto con el botón interactivo **"🔄 Reintentar"**. |

*Nota de ingeniería:* El **caso vacío** (cuando el array llega con `length === 0`) no es un error de sistema sino un estado válido de negocio ("No hay pedidos pendientes para entrega hoy").

---

### 3. ¿Qué hace `fetch` cuando el servidor responde con un error 500, y cómo se detecta?
**Respuesta:**  
La función `fetch()` de JavaScript **no rechaza la promesa ni entra al bloque `catch`** ante errores HTTP como 404 (No encontrado) o 500 (Error interno del servidor). Para `fetch`, la comunicación con el servidor fue exitosa porque recibió una respuesta HTTP válida.  
Si no se controla manualmente, el flujo continúa hasta `await respuesta.json()`, donde falla abruptamente con un error confuso (`SyntaxError: Unexpected token '<'...`) debido a que el servidor devolvió una página HTML de error de PHP o texto plano en vez de JSON.  
**Cómo se detecta:** Se debe evaluar explícitamente la propiedad booleana `respuesta.ok` antes de parsear los datos:
```javascript
const respuesta = await fetch(URL_PRODUCTOS);
if (!respuesta.ok) {
  throw new Error(`El servidor respondió con código HTTP ${respuesta.status}`);
}
const productos = await respuesta.json();
```

---

### 4. ¿Por qué el array vacío se trata aparte, si no es un error?
**Respuesta:**  
Porque técnicamente la consulta SQL se ejecutó a la perfección y el servidor respondió con código HTTP 200 y `[]`. No hubo fallo técnico.  
Sin embargo, desde la perspectiva de la experiencia de usuario (UX) en el mostrador:
- Si no se trata aparte, el contenedor o la tabla queda completamente en blanco, dando la falsa impresión de que la aplicación se congeló, se rompió o la pantalla está averiada.
- Tratarlo aparte permite renderizar un mensaje explícito de negocio, por ejemplo: *"No hay pedidos pendientes para entrega hoy"* o *"No se encontraron materiales que coincidan con la búsqueda"*, brindando certeza operativa al usuario.

---

### 5. ¿Por qué el detalle del error va a la consola y no al usuario?
**Respuesta:**  
Por dos razones fundamentales de ingeniería y seguridad de software:
1. **Seguridad informática (evitar fuga de información):** El detalle técnico del error suele contener nombres de tablas, estructura de columnas, rutas de archivos del servidor (`C:\xampp\htdocs\...`) o nombres de usuarios de la base de datos (`root@localhost`). Mostrar esto en pantalla expone vectores de ataque para inyecciones o vulnerabilidades.
2. **Usabilidad:** Al dependiente de mostrador o al cliente no le sirve ver un mensaje como `PDOException: SQLSTATE[HY000] [2002] Connection refused`. Ese mensaje genera confusión y alarma. Al usuario se le entrega una indicación en lenguaje natural y una acción correctiva (*"Verifica tu conexión e intenta de nuevo"*), mientras que el registro técnico va a `console.error()` para el desarrollador.

---

### 6. ¿Por qué la página no funciona si se abre con doble clic?
**Respuesta:**  
Al abrir un archivo con doble clic, el navegador lo carga bajo el protocolo `file:///` (`file:///C:/Users/.../index.html`).  
Desde este protocolo:
1. El navegador aplica políticas estrictas de seguridad (CORS / Same-Origin Policy) que impiden a JavaScript realizar peticiones `fetch()` a scripts externos o archivos locales.
2. Un archivo `.php` requiere obligatoriamente de un servidor web (Apache) con el intérprete de PHP configurado para ejecutarse. Bajo `file://`, el navegador no puede interpretar PHP; si se intentara leer `productos.php`, el navegador descargaría el código fuente PHP o devolvería un error de acceso.  
Por ello, la aplicación debe servirse bajo el protocolo HTTP mediante Apache en: `http://localhost/Jhamil_Chino/`.

---

### 7. ¿Qué pasa en tu página cuando apagas MySQL? Descríbelo.
**Respuesta:**  
Al detener el servicio de MySQL desde el panel de XAMPP y recargar `http://localhost/Jhamil_Chino/`:
1. `productos.php` intenta instanciar el objeto PDO en `conexion.php`.
2. Al no estar activo el puerto 3306, se dispara una excepción `PDOException`, la cual es capturada por el bloque `catch` de `conexion.php`, devolviendo un código `HTTP 500` con JSON `{"error": "No se pudo conectar a la base de datos..."}`.
3. En el frontend (`app.js`), `fetch()` recibe la respuesta, pero la validación `if (!respuesta.ok)` detecta que el estado es 500 y lanza una excepción.
4. El bloque `catch` de JavaScript se activa:
   - Registra en la consola del navegador (`F12`): `Fallo al cargar: Error: El servidor respondió con código HTTP 500`.
   - Oculta el mensaje de carga y despliega en la interfaz una caja de alerta roja destacada:
     > *"No se pudo cargar el catálogo. Verifica que Apache y MySQL estén encendidos en XAMPP."*
   - Renderiza inmediatamente el botón interactivo **"🔄 Reintentar"**.
5. La página **nunca queda en blanco**. Al volver a iniciar MySQL en XAMPP y presionar el botón "Reintentar" sin recargar el navegador, el sistema recupera la conexión y muestra instantáneamente el catálogo de materiales y la lista de pedidos.

---

### 8. ¿Por qué la base guarda el hash de la contraseña y no la contraseña?
**Respuesta:**  
Porque si la base de datos se viera comprometida (por un volcado no autorizado, una inyección SQL o una copia física indebida), almacenar contraseñas en texto plano permitiría a cualquier atacante leer y utilizar de inmediato las credenciales de todos los usuarios.  
Un **hash** generado con algoritmos criptográficos robustos (como bcrypt mediante `password_hash()`) es una función **unidireccional e irreversible**: no existe operación matemática que permita reconstruir la contraseña original a partir del hash.  
Al iniciar sesión, la función `password_verify($clave_ingresada, $clave_hash)` calcula el hash de lo que escribió el usuario y lo compara matemáticamente con el resumen almacenado, validando la identidad sin necesidad de que el sistema conozca ni almacene jamás la contraseña en claro.

---

### 9. ¿Qué es la sesión, y qué viaja en cada petición después de entrar?
**Respuesta:**  
El protocolo HTTP es un protocolo sin estado (*stateless*): no retiene memoria de peticiones anteriores y trata cada solicitud como si viniera de un cliente totalmente nuevo.  
La **sesión** es el mecanismo del servidor que permite conservar el estado de autenticación a lo largo de múltiples peticiones:
1. Al invocar `session_start()` en el servidor, PHP genera un identificador aleatorio, largo e infalsificable denominado *Session ID* (almacenado en la cookie `PHPSESSID` en el navegador del cliente).
2. En cada petición subsecuente, **la contraseña no vuelve a enviarse jamás; únicamente viaja esa cookie con el identificador de sesión**.
3. El servidor recibe la cookie, busca en su memoria o disco el arreglo superglobal `$_SESSION` asociado a ese identificador y comprueba si existe `$_SESSION['usuario_id']`. Si existe, reconoce al usuario como autenticado.

---

### 10. ¿Por qué esconder el enlace al panel no protege los datos de los clientes?
**Respuesta:**  
Porque ocultar un enlace en el HTML mediante CSS (`display: none` o quitando la etiqueta `<a>`) es una medida cosmética en el cliente (*seguridad por oscuridad*), la cual no ofrece ninguna barrera real:
- Cualquier usuario puede abrir las herramientas de desarrollador (`F12`), inspeccionar el código o simplemente escribir la URL directa en el navegador: `http://localhost/Jhamil_Chino/pedidos.php` o `panel.php`.
- Si el backend no exigiera autenticación, devolvería los nombres, números de celular y saldos de todos los clientes a cualquiera que consulte el endpoint.  
**La verdadera protección reside en el servidor**: en `pedidos.php` y `panel.php` se incluye la función `exigir_login()`. Si alguien consulta el archivo sin una sesión activa, el servidor corta la ejecución inmediatamente y responde con un código de error `HTTP 401 (No autorizado)`, protegiendo la información independientemente de lo que se vea en el HTML.

---

### 11. El total del panel se calcula con el precio de hoy. ¿Qué pasa si mañana sube el precio de un producto? ¿Qué habría que guardar en el pedido para evitarlo?
**Respuesta:**  
Si el total del pedido se calculara al vuelo mediante `pe.cantidad * pr.precio` usando el precio actual de la tabla `productos`:
- Si mañana la bolsa de cemento sube de Bs 52 a Bs 55, todos los pedidos registrados en días anteriores sufrirían una alteración retrospectiva e indebida en su total y en su saldo restante.
- Esto generaría graves distorsiones contables, reclamos de clientes en mostrador al cobrarles un saldo diferente al convenido y falsificación involuntaria del historial de ventas.  
**Para evitarlo:** En la tabla `pedidos` **se debe guardar obligatoriamente una columna `precio_unitario` (y/o la columna `total`) al momento exacto en que se realiza el encargo**.  
De este modo, aunque el catálogo de la ferretería actualice sus precios en el futuro, los pedidos históricos mantienen su precio contractual inalterable.

---

## Segunda Parte. Retos del Día 13 Resueltos

### Nivel Base - ¿Qué estado es?

| Situación | Qué debe ver el dependiente / cliente | Estado técnico correspondiente |
|---|---|---|
| **1. El servidor tarda dos segundos en responder.** | Un aviso visible de carga: *"⏳ Consultando catálogo de Ferretería KateRey..."* sin pantalla congelada. | **Cargando** (*Loading*) |
| **2. MySQL está apagado.** | Un mensaje claro de error indicando que no se pudo conectar y el botón *"🔄 Reintentar"*. | **Error** (*Failure*) |
| **3. La consulta funciona pero no hay productos del filtro.** | Mensaje informativo: *"ℹ️ No se encontraron materiales que coincidan con la búsqueda."* | **Con datos (Caso vacío)** |
| **4. El servidor responde con un error 500.** | Mensaje comprensible de servidor no disponible con opción de reintentar. | **Error** (*HTTP status no ok*) |
| **5. Todo funciona y hay 20 productos.** | Las tarjetas completas de materiales con nombre, foto, categoría, precio en Bs y botón para encargo. | **Con datos / Éxito** (*Success*) |

**Pregunta reflexiva:** *¿Cuáles de estos cinco maneja una página que **solo** escribió el caso exitoso?*  
**Respuesta:** Solo maneja el **caso 5**. En los casos 1, 2, 3 y 4, una página ingenua muestra una pantalla blanca rota o se queda indefinidamente pegada sin dar ninguna explicación al usuario.

---

### Nivel Medio - Tu Proyecto Completo en Apache

- [x] Proyecto copiado dentro de `C:\xampp\htdocs\Jhamil_Chino\`
- [x] Llamadas `fetch` apuntando a `productos.php`, `pedidos.php`, `login.php` y `panel.php`
- [x] Servido y accesible vía Apache en: `http://localhost/Jhamil_Chino/`
- [x] Catálogo y pedidos poblados con datos normalizados de `ferreteria_katerey`
- [x] Manejo robusto de los tres estados (cargando, éxito, error y caso vacío)

---

### Nivel Extra - El Botón de Reintentar

Se implementó dinámicamente en `app.js` y `panel.js` dentro de la función `mostrarError()`:

```javascript
function mostrarError(contenedorEstado, mensaje, callbackReintentar) {
  if (!contenedorEstado) return;
  contenedorEstado.innerHTML = "";

  const caja = document.createElement("div");
  caja.className = "estado-alerta estado-error";

  const texto = document.createElement("span");
  texto.textContent = mensaje;
  caja.appendChild(texto);

  if (typeof callbackReintentar === "function") {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-reintentar";
    btn.textContent = "🔄 Reintentar";
    btn.addEventListener("click", callbackReintentar);
    caja.appendChild(btn);
  }

  contenedorEstado.appendChild(caja);
  contenedorEstado.hidden = false;
}
```

#### Respuesta a la pregunta clave del Nivel Extra:
> **¿Por qué la carga estaba escrita como una función `cargarProductos()` desde el principio, y no como código suelto que corre una sola vez?**

**Respuesta:**  
Porque encapsular la lógica dentro de una función reutilizable desacopla la **definición** de la operación de su **momento de invocación**.  
Si el código estuviese escrito de forma lineal suelta en el script, se ejecutaría una sola vez al cargar la página y quedaría inaccesible; para volver a intentar una carga fallida, el usuario no tendría otra opción que recargar toda la página web (perdiendo datos de formularios u otros estados).  
Al haber diseñado `cargarProductos()` como una función pura que acepta parámetros de filtro y gestiona sus propios estados:
1. Se puede invocar al inicio en `DOMContentLoaded`.
2. Se puede invocar reactivamente cuando el usuario escribe en el buscador o cambia de categoría.
3. Se puede pasar como parámetro *callback* al botón **"🔄 Reintentar"** ante un error de red o de base de datos.  
Esta decisión de arquitectura inicial permite que agregar la funcionalidad de recuperación ante fallos requiera apenas unas líneas de código sin reescribir la lógica de consulta.

---

## Tercera Parte. Lista de Verificación Final (Checklist de la Guía)

Antes de dar por terminada la sección, revisa:
- [x] **La página carga datos de tu base, abierta desde Apache:** Operable en `http://localhost/Jhamil_Chino/index.html`.
- [x] **Con MySQL apagado se ve un mensaje claro:** Despliega alerta roja explicativa con botón de reintentar.
- [x] **Sin datos se ve un mensaje de "no hay", no un error:** Mensajes explícitos para catálogo y pedidos.
- [x] **Los precios se ven como números formateados:** `Bs ${precio.toFixed(2)}`.
- [x] **Tu endpoint privado, abierto sin sesión, responde 401:** `pedidos.php` y `panel.php` devuelven HTTP 401 con `{"error": "Hay que iniciar sesión..."}`.
- [x] **Con el usuario de prueba se entra al panel, y «Cerrar sesión» vuelve a pedir la contraseña:** Probado con `jhamil / katerey2026` y `dueno / ferreteria-katerey`.
- [x] **En la tabla usuarios no hay ninguna contraseña escrita, solo hashes:** Hashes `bcrypt` generados con `password_hash()`.
