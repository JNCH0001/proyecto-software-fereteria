# Presupuesto y estimación de costos

**Proyecto:** Sistema de gestión de inventario y pedidos anticipados — Ferretería KateRey  
**Asignatura:** Proyecto de Software · Día 15  
**Docente:** MSc Victor Hugo Huanca Ibarra · UMSA Sede Colquencha  
**Autor:** Jhamil Najum Chino Huarachi  

---

## 1. Estimación de esfuerzo por componente (en horas)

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

## 2. Conversión a costo de desarrollo

Tomando como referencia una tarifa formativa de desarrollador junior de **Bs 35 por hora**:

| Escenario | Horas totales | Tarifa/hora | Costo de desarrollo |
|---|---:|---:|---:|
| **Optimista** | 23 h | Bs 35 | Bs 805 |
| **Probable** | 36 h | Bs 35 | Bs 1.260 |
| **Pesimista** | 60 h | Bs 35 | Bs 2.100 |

*(Nota académica: en el marco del Proyecto Integrador de la carrera, el estudiante asume la mano de obra sin cobro de honorarios al cliente; esta tabla refleja el valor económico real del trabajo de ingeniería si se contratara externamente).*

---

## 3. Infraestructura y operación (Mensual y Primer año)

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

## 4. Presupuesto total en rango y supuesto principal

Sumando el rango de desarrollo (Bs 805 – Bs 2.100) y la infraestructura del primer año (Bs 1.050):

> **Entre Bs 1.855 y Bs 3.150 en el primer año** (escenario probable: **Bs 2.310**), **suponiendo que el propietario entrega la lista de precios, el inventario inicial y las confirmaciones de alcance a tiempo**.
>
> En la modalidad académica actual (sin cobro de mano de obra), la inversión directa para la Ferretería KateRey es de **Bs 1.050 el primer año** y **Bs 600 anuales** a partir del segundo año, amortizables en aproximadamente dos jornadas de ventas recuperadas (al evitar la pérdida estimada de 5 a 10 clientes diarios).

---

## 5. Cuestionario de repaso (Día 15)

1. **¿Por qué un presupuesto se expresa como un rango y no como un número?**  
   Porque ningún proyecto tiene certeza absoluta antes de ejecutarse; un rango muestra la variabilidad real según riesgos y supuestos, mientras que un número único es una adivinanza.
2. **¿Qué ventaja tiene descomponer el proyecto en partes para estimarlo?**  
   Estimar piezas concretas (base de datos, endpoints, interfaz, pruebas) reduce el margen de error frente a estimar un sistema completo de golpe.
3. **¿Qué representan las columnas optimista, probable y pesimista?**  
   Representan el mejor escenario posible sin tropiezos, el escenario más realista de trabajo y el escenario con fallas técnicas o demoras externas.
4. **¿Para qué sirve la fila de imprevistos?**  
   Para cubrir tareas inesperadas (como errores de compatibilidad o cambios menores del cliente) sin desfinanciar ni atrasar la entrega.
5. **¿Por qué el software sigue costando después de entregarlo?**  
   Porque necesita infraestructura viva para funcionar todo el año (hosting, dominio, certificados, respaldos y mantenimiento).
6. **¿Cuál es la causa más común de que un proyecto se pase del presupuesto?**  
   La demora del lado del cliente al entregar datos, precios o tomar decisiones de alcance.
7. **¿Cuál es el rango de horas de tu proyecto, y de qué parte tienes más duda?**  
   Entre **23 h y 60 h** (probable **36 h**). La parte con mayor incertidumbre es el ajuste de interfaz móvil y pruebas en condiciones reales de mostrador.
