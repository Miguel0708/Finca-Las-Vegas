# Finca Las Vegas

## Windows y Android 2.0.0

[Descargar para Windows y Android](https://github.com/Miguel0708/Finca-Las-Vegas/releases/tag/v2.0.0)

Al abrir la app con internet, el aviso muestra las novedades, el tamaño de la descarga y el progreso. **Más tarde** pospone la instalación. También puedes pulsar **Buscar actualizaciones**. Desde la 2.0.0 se detectan parches de la misma versión por dispositivo. El aviso de la 1.9.7 seguirá usando su diseño anterior hasta actualizar.

Para activar la tarifa bidireccional de la quincena y la auditoría detallada, [actualiza la nube](NUBE.md). El precio se cambia desde Condiciones o V8 y se aplica a toda la quincena activa.

**Cosecha por día**

Como jefe, abre **Más → Cosecha** en Android o **Cosecha** en Windows. Elige la quincena. En **Latas cortadas** aparece el total de cada día de lunes a sábado. Pulsa una jornada para consultar las latas y el salario bruto por trabajador. Los totales incluyen cortes confirmados de personas retiradas de la lista. Los borradores y envíos pendientes se muestran por separado.

**Latas lavadas** suma lunes y martes, miércoles y jueves, viernes y sábado de cada semana. El detalle muestra los dos días, sus columnas en 26-27 y el rendimiento según los QQ registrados. El historial y los informes anteriores están en **Acumulado de toda la cosecha**.

En Recuento rápido, la app guarda un borrador local y pide revisar los cortes de **30 latas o más por persona y día**. Una jornada cerrada sin internet queda pendiente hasta recuperar la conexión con la app abierta. [Cómo recuperar y enviar una jornada](NUBE.md).

**Recuento rápido.** El jefe y el subjefe pueden pulsar **Añadir trabajador** al final de la lista, buscar una ficha o crearla y anotar sus latas. Al terminar, **Guardar jornada** envía los cambios juntos a 26-27. El contador suma solo las cantidades escritas.

**Actualiza [Finca.gs](Finca.gs) una vez** siguiendo [la guía de la nube](NUBE.md). Conserva tu URL y pulsa Sincronizar ahora. [Descargar APK para Android](https://github.com/Miguel0708/Finca-Las-Vegas/releases/download/v2.0.0/FincaLasVegas-2.0.0.apk).

En Android, el jefe tiene accesos a Recuento rápido y Adelanto en Resumen. La barra inferior mantiene Quincena en el centro. En **Más** están Ajustes, Planillas, Cosecha y Cerrar sesión.

**Revisión de duplicados.** El jefe puede conservar ambas entregas o anular la segunda desde Revisar. El formulario muestra la confirmación dentro de la app y queda abierto tras guardar.

**Adelantos presenciales.** El jefe entra en Resumen o Revisar y el subjefe en Recuento. Ambos pueden pulsar **Registrar adelanto presencial** para anotar efectivo o una recarga ya realizada. En 26-27 se suma el total confirmado en X de cada trabajador.

En Windows, Enter desplaza la lista y resalta al siguiente trabajador en Recuento rápido. Pulsa Guardar jornada al terminar.

[Descargar EXE para Windows 10/11 x64](https://github.com/Miguel0708/Finca-Las-Vegas/releases/download/v2.0.0/FincaLasVegas-2.0.0.exe) · [Ver ambas descargas](https://github.com/Miguel0708/Finca-Las-Vegas/releases/latest)

Ejecuta el instalador EXE con Microsoft Edge WebView2 instalado. En Nube pega la misma URL /exec de Android, guarda e inicia sesión con tu usuario. Si ya tienes nube, evita la primera activación y la importación de datos. Comprueba la quincena antes de editar. La sesión de Windows se guarda cifrada en el perfil del usuario. Cierra sesión si compartes ese perfil. En PC la sincronización y los avisos funcionan mientras la aplicación está abierta.

Desde 1.9.1, al abrir la aplicación se consulta el último lanzamiento estable de GitHub. El trabajador puede pulsar **Buscar actualizaciones** en Resumen, debajo de Sincronizar ahora. El subjefe lo encuentra en Cuenta y el jefe en Ajustes. También está disponible en Nube antes de iniciar sesión. Guarda tus cambios antes de aceptar. Al confirmar se descarga el archivo de tu plataforma y se verifica su SHA-256 con GitHub. Windows inicia el instalador y vuelve a abrir la aplicación. Android además comprueba la firma y requiere confirmación del sistema. Si falla la búsqueda, usa el enlace de descargas. Apps Script se actualiza por separado.


[Descargar APK](https://github.com/Miguel0708/Finca-Las-Vegas/raw/refs/heads/main/descargas/FincaLasVegas-2.0.0.apk) · [Configurar Google Drive](NUBE.md) · [Copiar Apps Script](Finca.gs)

Aplicación para Android 8 o superior con WebView actualizado. Antes de utilizarla con dinero real, valida la instalación, los permisos, la recuperación y las cuentas con dos dispositivos. Requiere la activación descrita en la guía. No contiene registros de la finca.

- La cuenta jefe configura precios y límites, administra el equipo y confirma desembolsos, descuentos, pagos y cierres.
- Cada trabajador consulta sus latas y ganancias y puede solicitar adelantos con motivo. El servidor valida identidad, permisos, tarifa y período.
- La semana empieza el lunes. Con el calendario conectado, las quincenas se cuentan cada dos lunes desde F7 de Hoja1. La moneda es el córdoba. Los importes se redondean al centavo por corte.
- La hoja privada registra los cambios y genera informes. El APK consulta periódicamente las novedades. Los avisos dependen de Android y de la conectividad.

## Desarrollo
Linux x86_64, Java 21, keytool, curl, zip y unzip. Ejecuta `bash build.sh` para generar `../output/FincaLasVegas.apk`. El script genera una firma de prueba local si falta la anterior. Una firma diferente impide actualizar una instalación existente. No publiques llaves privadas.

Para las pruebas de interfaz instala Playwright para Python y Chromium en /usr/bin/chromium. Ejecuta `python -m http.server 8872 --bind 127.0.0.1 -d assets` y en otra terminal `python test.py` y `python prueba.py`. Simulan el puente de Android y los servicios de Google. No sustituyen una prueba de la implementación real.


### Publicación de parches 2.0.0

Conserva el lanzamiento estable y los nombres de archivo. Incrementa versionCode en Android y el cuarto número de FileVersion y VersionInfoVersion en Windows según corresponda. Recalcula la suma del APK en el flujo, actualiza las notas y usa el flujo Windows y Android. Cada etiqueta de descarga termina en “ · r” seguida de la revisión interna decimal de ese sistema. Verifica las dos etiquetas y los dos digest SHA-256 en GitHub. No sustituyas los archivos sin sus etiquetas.
