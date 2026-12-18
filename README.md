# Finca Las Vegas · 0.1
[Descargar APK de prueba](https://github.com/Miguel0708/Finca-Las-Vegas/raw/refs/heads/main/descargas/FincaLasVegas-0.1.1.apk)
Prueba local para Android 8 o posterior con WebView actualizado. Usa un solo dispositivo de confianza. No usar para liquidar planilla real. Sin sincronización ni respaldo. Al desinstalar se pierden los datos. Firma de prueba.

1. Crea una contraseña para jefe. Guárdala bien, no hay recuperación del jefe.
2. En Equipo importa el archivo privado Cosecha.json una vez. Verifica el total calculado antes de aceptar. Los acumulados son informativos. Confirma identidades antes de activar cuentas.
3. Abre una ficha, genera su clave temporal y entrégala individualmente. Cierra sesión y entra con el usuario generado para elegir la nueva clave.
4. Registra cortes y solicita adelantos. El jefe revisa solicitudes en Revisar. Solo confirmar la entrega después del desembolso. La app no mueve dinero.
5. Selecciona a una persona en Resumen para registrar pagos y descuentos. Imprime desde el resumen para guardar PDF mediante Android.

Valores iniciales editables de prueba de C$ 85 por lata y dos solicitudes por quincena de C$ 1 a 500. Los cortes guardan su tarifa redondeando al centavo por registro. Semana desde lunes y quincenas naturales. Avisos locales compartidos en este teléfono. El acceso por roles depende de la interfaz local. Pendientes servidor con permisos, auditoría, cierre, copias, sincronización y avisos remotos.

## Desarrollo
Linux x86_64 con Java 21, keytool, curl, zip y unzip. Ejecuta bash build.sh para crear ../output/FincaLasVegas.apk con clave local de prueba. No distribuir el almacén ni usarlo en producción.
Para probar la interfaz instala Playwright para Python y Chromium en /usr/bin/chromium. Ejecuta python -m http.server 8872 --bind 127.0.0.1 -d assets y en otra terminal python test.py. El puente Android se simula en esta prueba.
