# Plan de respaldo y puesta en producción

**Proyecto:** Sistema de gestión de inventario y pedidos anticipados — Ferretería KateRey  
**Asignatura:** Proyecto de Software · Día 16  
**Docente:** MSc Victor Hugo Huanca Ibarra · UMSA Sede Colquencha  
**Autor:** Jhamil Najum Chino Huarachi  

---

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
