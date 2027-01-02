# Finca Las Vegas

## Windows y Android 1.9.7

**Cosecha por día · Parche 1.9.7**

Como jefe, abre **Más → Cosecha** en Android o **Cosecha** en Windows. Elige la quincena. En **Latas cortadas** aparece el total de cada día de lunes a sábado. Pulsa una jornada para consultar las latas y el salario bruto por trabajador. Los totales incluyen cortes confirmados de personas retiradas de la lista. Los borradores y envíos pendientes se muestran por separado.

**Latas lavadas** suma lunes y martes, miércoles y jueves, viernes y sábado de cada semana. El detalle muestra los dos días, sus columnas en 26-27 y el rendimiento según los QQ registrados. El historial y los informes anteriores están en **Acumulado de toda la cosecha**.

Este parche no cambia la nube. Si ya tienes la 1.9.7, descarga el instalador actualizado y ábrelo sin desinstalar la app. Desde la 1.9.6 puedes usar **Buscar actualizaciones**.

**Parche de la 1.9.7.** En Recuento rápido, la app guarda un borrador local y pide revisar los cortes de **30 latas o más por persona y día**. Una jornada cerrada sin internet queda pendiente hasta recuperar la conexión con la app abierta. [Cómo recuperar y enviar una jornada](NUBE.md).

**Recuento rápido.** El jefe y el subjefe pueden pulsar **Añadir trabajador** al final de la lista, buscar una ficha o crearla y anotar sus latas. Al terminar, **Guardar jornada** envía los cambios juntos a 26-27. El contador suma solo las cantidades escritas.

**Actualiza [Finca.gs](Finca.gs) una vez** siguiendo [la guía de la nube](NUBE.md). Conserva tu URL y pulsa Sincronizar ahora. [Descargar APK para Android](https://github.com/Miguel0708/Finca-Las-Vegas/releases/download/v1.9.7/FincaLasVegas-1.9.7.apk).

En Android, el jefe tiene accesos a Recuento rápido y Adelanto en Resumen. La barra inferior mantiene Quincena en el centro. En **Más** están Ajustes, Planillas, Cosecha y Cerrar sesión.

**Revisión de duplicados.** El jefe puede conservar ambas entregas o anular la segunda desde Revisar. El formulario muestra la confirmación dentro de la app y queda abierto tras guardar.

**Adelantos presenciales.** El jefe entra en Resumen o Revisar y el subjefe en Recuento. Ambos pueden pulsar **Registrar adelanto presencial** para anotar efectivo o una recarga ya realizada. En 26-27 se suma el total confirmado en X de cada trabajador.

En Windows, Enter desplaza la lista y resalta al siguiente trabajador en Recuento rápido. Pulsa Guardar jornada al terminar.

[Descargar EXE para Windows 10/11 x64](https://github.com/Miguel0708/Finca-Las-Vegas/releases/download/v1.9.7/FincaLasVegas-1.9.7.exe) · [Ver ambas descargas](https://github.com/Miguel0708/Finca-Las-Vegas/releases/latest)

Ejecuta el instalador EXE con Microsoft Edge WebView2 instalado. En Nube pega la misma URL /exec de Android, guarda e inicia sesión con tu usuario. Si ya tienes nube, evita la primera activación y la importación de datos. Comprueba la quincena antes de editar. La sesión de Windows se guarda cifrada en el perfil del usuario. Cierra sesión si compartes ese perfil. En PC la sincronización y los avisos funcionan mientras la aplicación está abierta.

Desde 1.9.1, al abrir la aplicación se consulta el último lanzamiento estable de GitHub. El trabajador puede pulsar **Buscar actualizaciones** en Resumen, debajo de Sincronizar ahora. El subjefe lo encuentra en Cuenta y el jefe en Ajustes. También está disponible en Nube antes de iniciar sesión. Guarda tus cambios antes de aceptar. Al confirmar se descarga el archivo de tu plataforma y se verifica su SHA-256 con GitHub. Windows inicia el instalador y vuelve a abrir la aplicación. Android además comprueba la firma y requiere confirmación del sistema. Si falla la búsqueda, usa el enlace de descargas. Apps Script se actualiza por separado.


[Descargar APK](https://github.com/Miguel0708/Finca-Las-Vegas/raw/refs/heads/main/descargas/FincaLasVegas-1.9.7.apk) · [Configurar Google Drive](NUBE.md) · [Copiar Apps Script](Finca.gs)

Aplicación para Android 8 o superior con WebView actualizado. Antes de utilizarla con dinero real, valida la instalación, los permisos, la recuperación y las cuentas con dos dispositivos. Requiere la activación descrita en la guía. No contiene registros de la finca.

- La cuenta jefe configura precios y límites, administra el equipo y confirma desembolsos, descuentos, pagos y cierres.
- Cada trabajador consulta sus latas y ganancias y puede solicitar adelantos con motivo. El servidor valida identidad, permisos, tarifa y período.
- La semana empieza el lunes. Con el calendario conectado, las quincenas se cuentan cada dos lunes desde F7 de Hoja1. La moneda es el córdoba. Los importes se redondean al centavo por corte.
- La hoja privada registra los cambios y genera informes. El APK consulta periódicamente las novedades. Los avisos dependen de Android y de la conectividad.

## Desarrollo
Linux x86_64, Java 21, keytool, curl, zip y unzip. Ejecuta `bash build.sh` para generar `../output/FincaLasVegas.apk`. El script genera una firma de prueba local si falta la anterior. Una firma diferente impide actualizar una instalación existente. No publiques llaves privadas.

Para las pruebas de interfaz instala Playwright para Python y Chromium en /usr/bin/chromium. Ejecuta `python -m http.server 8872 --bind 127.0.0.1 -d assets` y en otra terminal `python test.py` y `python prueba.py`. Simulan el puente de Android y los servicios de Google. No sustituyen una prueba de la implementación real.
