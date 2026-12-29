# Finca Las Vegas para iPhone · 1.8.0

Versión personal para iPhone con iOS 16 o posterior. El IPA se compila sin firma. El archivo no incluye cuentas de Apple, datos de trabajadores ni la dirección de la finca. La versión de Android se mantiene independiente.

## Windows

1. Descarga el IPA en Windows. Si usas el archivo de GitHub Actions, extrae el ZIP una vez para obtener FincaLasVegas.ipa. Conserva intacto el IPA.
2. Instala [Sideloadly](https://sideloadly.io/) desde su web oficial. Es una herramienta de terceros. Sigue sus instrucciones para instalar las versiones web de iTunes e iCloud.
3. Conecta el iPhone por USB, desbloquéalo y acepta Confiar en esta computadora.
4. Abre Sideloadly, selecciona tu teléfono y arrastra el IPA. Introduce tu cuenta de Apple y pulsa Start. Completa la autenticación en tu computadora. Nunca publiques claves, códigos o certificados en GitHub o en el chat.
5. Una vez instalada, activa Ajustes → Privacidad y seguridad → Modo de desarrollador si iOS lo pide. Reinicia y confirma. También puede pedirte confiar en tu cuenta en Ajustes → General → VPN y gestión de dispositivos.
6. Con una cuenta gratuita, renueva la firma cada siete días. Puedes activar la actualización automática de Sideloadly y mantener el equipo encendido con el iPhone conectado o emparejado por wifi. Usa la misma cuenta e identificador de aplicación. Sincroniza antes de renovar y evita desinstalar si hay movimientos pendientes.

## Conectar la finca

En Nube → Cambiar URL de la app web pega la URL de Apps Script que termina en /exec. Pulsa Guardar URL y reanudar y confirma con Face ID o el código del iPhone. Entra con tu cuenta existente de la finca. No vuelvas a activar al jefe, importar archivos ni crear una base nueva. Compara los totales de la quincena con Android antes de registrar cortes. Los avisos en esta versión funcionan mientras la aplicación está abierta. No se incluyen avisos en segundo plano ni migración local de Android.

## Compilar

En GitHub Actions selecciona Compilar iPhone → Run workflow → main. La compilación usa macOS y el SDK de iPhone. El artefacto FincaLasVegas-iPhone contiene el IPA. También se puede ejecutar bash ios/build.sh en macOS con Xcode.
