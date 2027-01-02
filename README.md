# Finca Las Vegas

## Windows y Android 1.9.4

**Parche de Windows para Recuento rápido.** Al pulsar Enter, la lista se desplaza con el cursor y resalta la siguiente persona. Al terminar, pulsa **Guardar jornada**. Si ya tienes la 1.9.4 en PC, guarda la jornada, cierra la app y ejecuta el EXE actualizado sobre tu instalación. Este parche conserva la versión y no genera un aviso de actualización para quienes ya tienen la 1.9.4. Android y Apps Script siguen iguales.

**Recargas y adelantos por trabajador.** En 26-27, la columna X muestra el total entregado a cada trabajador en la quincena. Solo el jefe y el subjefe registran latas. Actualiza también [Finca.gs](Finca.gs) según [las instrucciones para 1.9.4](NUBE.md). El instalador por sí solo no cambia Google Sheets.

[Descargar EXE para Windows 10/11 x64](https://github.com/Miguel0708/Finca-Las-Vegas/releases/download/v1.9.4/FincaLasVegas-1.9.4.exe) · [Ver ambas descargas](https://github.com/Miguel0708/Finca-Las-Vegas/releases/latest)

Ejecuta el instalador EXE con Microsoft Edge WebView2 instalado. En Nube pega la misma URL /exec de Android, guarda e inicia sesión con tu usuario. Si ya tienes nube, evita la primera activación y la importación de datos. Comprueba la quincena antes de editar. La sesión de Windows se guarda cifrada en el perfil del usuario. Cierra sesión si compartes ese perfil. En PC la sincronización y los avisos funcionan mientras la aplicación está abierta.

Desde 1.9.1, al abrir la aplicación se consulta el último lanzamiento estable de GitHub. El trabajador puede pulsar **Buscar actualizaciones** en Resumen, debajo de Sincronizar ahora. El subjefe lo encuentra en Cuenta y el jefe en Ajustes. También está disponible en Nube antes de iniciar sesión. Guarda tus cambios antes de aceptar. Al confirmar se descarga el archivo de tu plataforma y se verifica su SHA-256 con GitHub. Windows inicia el instalador y vuelve a abrir la aplicación. Android además comprueba la firma y requiere confirmación del sistema. Si falla la búsqueda, usa el enlace de descargas. Apps Script se actualiza por separado.


[Descargar APK](https://github.com/Miguel0708/Finca-Las-Vegas/raw/refs/heads/main/descargas/FincaLasVegas-1.9.4.apk) · [Configurar Google Drive](NUBE.md) · [Copiar Apps Script](Finca.gs)

Aplicación para Android 8 o superior con WebView actualizado. Antes de utilizarla con dinero real, valida la instalación, los permisos, la recuperación y las cuentas con dos dispositivos. Requiere la activación descrita en la guía. No contiene registros de la finca.

- La cuenta jefe configura precios y límites, administra el equipo y confirma desembolsos, descuentos, pagos y cierres.
- Cada trabajador consulta sus latas y ganancias y puede solicitar adelantos con motivo. El servidor valida identidad, permisos, tarifa y período.
- La semana empieza el lunes. Con el calendario conectado, las quincenas se cuentan cada dos lunes desde F7 de Hoja1. La moneda es el córdoba. Los importes se redondean al centavo por corte.
- La hoja privada registra los cambios y genera informes. El APK consulta periódicamente las novedades. Los avisos dependen de Android y de la conectividad.

## Desarrollo
Linux x86_64, Java 21, keytool, curl, zip y unzip. Ejecuta `bash build.sh` para generar `../output/FincaLasVegas.apk`. El script genera una firma de prueba local si falta la anterior. Una firma diferente impide actualizar una instalación existente. No publiques llaves privadas.

Para las pruebas de interfaz instala Playwright para Python y Chromium en /usr/bin/chromium. Ejecuta `python -m http.server 8872 --bind 127.0.0.1 -d assets` y en otra terminal `python test.py` y `python prueba.py`. Simulan el puente de Android y los servicios de Google. No sustituyen una prueba de la implementación real.
