# Finca Las Vegas

[Descargar IPA para iPhone 1.8.0 sin firmar](https://github.com/Miguel0708/Finca-Las-Vegas/raw/refs/heads/main/descargas/FincaLasVegas-1.8.0.ipa) · [Instalar desde Windows](ios/INSTALAR.md)

## Android 1.7.1

[Descargar APK](https://github.com/Miguel0708/Finca-Las-Vegas/raw/refs/heads/main/descargas/FincaLasVegas-1.7.1.apk) · [Configurar Google Drive](NUBE.md) · [Copiar Apps Script](Finca.gs)

Aplicación para Android 8 o superior con WebView actualizado. Antes de utilizarla con dinero real, valida la instalación, los permisos, la recuperación y las cuentas con dos dispositivos. Requiere la activación descrita en la guía. No contiene registros de la finca.

- La cuenta jefe configura precios y límites, administra el equipo y confirma desembolsos, descuentos, pagos y cierres.
- Cada trabajador consulta su producción y envía cortes de cuarto en cuarto o solicita adelantos con motivo. El servidor valida identidad, permisos, tarifa y período.
- La semana empieza el lunes. Con el calendario conectado, las quincenas se cuentan cada dos lunes desde F7 de Hoja1. La moneda es el córdoba. Los importes se redondean al centavo por corte.
- La hoja privada registra los cambios y genera informes. El APK consulta periódicamente las novedades. Los avisos dependen de Android y de la conectividad.

## Desarrollo
Linux x86_64, Java 21, keytool, curl, zip y unzip. Ejecuta `bash build.sh` para generar `../output/FincaLasVegas.apk`. El script genera una firma de prueba local si falta la anterior. Una firma diferente impide actualizar una instalación existente. No publiques llaves privadas.

Para las pruebas de interfaz instala Playwright para Python y Chromium en /usr/bin/chromium. Ejecuta `python -m http.server 8872 --bind 127.0.0.1 -d assets` y en otra terminal `python test.py` y `python prueba.py`. Simulan el puente de Android y los servicios de Google. No sustituyen una prueba de la implementación real.
