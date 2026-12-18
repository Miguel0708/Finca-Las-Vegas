# Guía de la nube · Finca Las Vegas 1.2.0

## Actualización de cosecha 1.2.0

1. En Google Sheets usa Finca → Respaldo ahora. Desde Extensiones → Apps Script reemplaza el código por [Finca.gs](Finca.gs), guarda y elige Implementar → Gestionar implementaciones → Editar → Nueva versión → Implementar. Mantén el mismo proyecto y URL. No repitas la activación.
2. Actualiza los teléfonos sin desinstalar. Como jefe sincroniza y abre Cosecha. Importa una vez el archivo privado Cosecha120.json. Si ya tenías las fichas de la versión anterior, se completan por nombre e historial coincidente. Si hay discrepancias, revisa los nombres antes de repetir. No subas este archivo a GitHub. Si necesitas activar cuentas nuevas, utiliza Equipo.
3. En Cosecha → Registrar jornada por trabajador selecciona la fecha y escribe las latas por persona en cuartos. Deja en blanco las demás. Verifica la tarifa actual antes de guardar, incluso para fechas anteriores. Necesitas internet. Las entradas del jefe quedan confirmadas. Si hay un corte pendiente del trabajador revísalo antes. No vuelvas a registrar jornadas ya incluidas en Hoja1, pues el archivo original carece de fechas exactas para ellas.
4. El listado permite consultar el acumulado bruto y tocar un nombre para ver su ficha. Los totales originales de Hoja1 se mantienen aparte. El salario bruto incluye el historial a las tarifas originales y los nuevos cortes confirmados. Solo los movimientos nuevos afectan el saldo por pagar.
5. Latas lavadas usa los seis pares de columnas originales y, en registros nuevos, una fila por fecha de corte. Es una estimación basada en las latas cortadas. Toca la cifra de QQ oreados para registrar el peso del lote. El rendimiento es latas divididas entre QQ y queda sin dato si no hay quintales. Los acumulados se actualizan al sincronizar.


## Parche incluido en 1.0.0

Actualiza el APK sin desinstalar y entra con **Miguel R** y la contraseña que ya tenías. Si la cuenta ya está activa, omite la activación. El código interno de Android aumenta a 10001. No se crea otra cuenta.

El APK funciona con el script anterior, que todavía acepta accesos de clientes antiguos. Para que la hoja Usuarios muestre el nuevo nombre y el servidor exija el nuevo usuario al iniciar sesión, sustituye el código de tu proyecto por Finca.gs actualizado. Guarda y selecciona Implementar → Gestionar implementaciones → Editar → Nueva versión → Implementar en la misma implementación. Conserva la URL. Usa Finca → Actualizar informes. El identificador interno jefe se mantiene en Registro y Auditoría. Las sesiones abiertas conservan su vigencia.

## Pausar o cambiar la dirección en este teléfono

Entra como jefe en Ajustes → Nube. Si la dirección anterior impide iniciar sesión, usa Nube debajo del formulario de acceso. Pausar nube detiene las siguientes consultas, los envíos automáticos y los avisos del teléfono. Una petición ya iniciada puede terminar. El servidor y los otros teléfonos siguen funcionando. Reanudar nube conserva la dirección anterior.

Para reemplazarla abre Cambiar URL de la app web, pega la dirección completa de Apps Script terminada en /exec y pulsa Guardar URL y reanudar. Confirma el cambio y, si Android lo solicita, desbloquea el teléfono. Al cambiar de dirección vuelve a iniciar sesión. El formato se comprueba al guardar y el acceso se comprueba al iniciar sesión. Si falla, puedes corregir la dirección en la misma pantalla.

Sincroniza antes de cambiar si es posible. Cada envío pendiente permanece asociado a la URL de origen. Para enviarlo vuelve a colocar esa URL y entra con la cuenta que lo registró. La opción no modifica nube.txt en GitHub ni migra los datos entre hojas.

## 1. Preparar una vez en una computadora

1. Abre con tu cuenta de propietario la hoja nueva y privada de la finca. En Compartir confirma que el acceso general sea Restringido y que solo haya administradores de confianza. Conserva aparte la hoja de cosecha original y el archivo de BrisaPOS.
2. En la hoja nueva entra en **Extensiones → Apps Script**. En el archivo predeterminado vacío sustituye la función de ejemplo por el contenido completo de [Finca.gs](https://github.com/Miguel0708/Finca-Las-Vegas/blob/main/Finca.gs). El botón de copiar de GitHub copia el código sin la numeración. Guarda el proyecto con el nombre Finca Las Vegas.
3. Selecciona la función **instalar** en la barra superior y pulsa **Ejecutar**. Revisa los permisos solicitados. Se necesita acceso a la hoja, a Drive para las copias y a los activadores programados. Autoriza solo tu propio proyecto después de revisar el código. Si tu organización lo bloquea, consulta al administrador de Google Workspace.
4. Regresa a la pestaña de la hoja. Aparecerá un código privado de activación. Cópialo, guárdalo de forma segura y acepta el diálogo. Si no lo viste, recarga la hoja y usa **Finca → Preparar nube** antes de activar al jefe. El código queda invalidado después de la primera activación.
5. Comprueba que aparezcan Registro, Usuarios, Cortes, Adelantos, Descuentos, Pagos, Configuración, Planillas y Auditoría. La pestaña en blanco inicial puede quedarse.

## 2. Publicar la aplicación web

En Apps Script selecciona **Implementar → Nueva implementación → Seleccionar tipo → Aplicación web**. En algunas interfaces se llama Desplegar. Elige **Ejecutar como yo** y en acceso elige **Cualquier persona** para que Android pueda llamar al servicio sin iniciar sesión en Google. Pulsa Implementar y copia la URL de la aplicación web que termina en /exec. La URL /dev solo sirve para pruebas del editor.

La URL será pública. Cualquier persona podrá enviar peticiones y consumir cuota. El script exige autenticación para los datos y comprueba el rol en cada operación. El acceso a la hoja sigue restringido. Si la política de tu cuenta no ofrece acceso anónimo, este APK no podrá usar esa implementación. No compartas la hoja con todo el mundo para intentar corregirlo.

## 3. Activar al jefe y conectar al equipo

1. Instala el APK de la versión 1.0.0 en el teléfono del jefe. Si Android solicita permitir instalaciones desde esa fuente, verifica el origen del APK y retira después ese permiso. Si tienes la versión previa, actualiza sin desinstalarla para conservar los datos locales.
2. Abre **Primera activación del jefe**. Pega la URL /exec y el código privado. Elige una contraseña única de al menos 10 caracteres y guárdala en un gestor. No hay recuperación automática del jefe. El usuario es **Miguel R**. Si se interrumpió la respuesta tras activar, intenta iniciar sesión antes de repetir.
3. Para configurar todos los celulares, [edita nube.txt](https://github.com/Miguel0708/Finca-Las-Vegas/edit/main/nube.txt) en tu repositorio. Sustituye PENDIENTE por la URL /exec en una sola línea y confirma el cambio en main. También puedes enviar únicamente esa URL al desarrollador para que la publique. Nunca pongas allí el código, contraseñas, tokens, archivos de la finca ni direcciones privadas de la hoja.
4. El APK consulta el archivo público de GitHub en la primera conexión y conserva la dirección en el teléfono. Puede haber unos minutos de caché. Protege la cuenta GitHub con verificación en dos pasos y revisa quién tiene escritura. Una modificación maliciosa de la URL podría redirigir los accesos de instalaciones nuevas. Para actualizar el script utiliza **Implementar → Gestionar implementaciones → Editar → Nueva versión** conservando la misma URL.
5. Los trabajadores instalan el mismo APK. Con internet ingresan únicamente usuario y contraseña temporal. Deben elegir una nueva clave y permitir los avisos. Cada sesión dura siete días. Usa bloqueo de pantalla, ya que el teléfono conserva una copia local mientras la sesión sigue activa.

## 4. Equipo, pagos y documentos

En **Equipo** elige **Importar Cosecha.json** desde el teléfono del jefe o **Importar equipo anterior** si ya existe una base local con trabajadores. Elige un solo origen. La segunda opción requiere la contraseña local anterior. Revisa nombres y totales antes de aceptar. Se importan nombres y acumulados informativos. Los pagos, solicitudes, claves y demás movimientos de la versión local permanecen en la vista anterior. No pasan a la nube. Reconcílialos antes de empezar una nueva planilla. Nunca registres un pago dos veces.

Revisa las identidades antes de activar usuarios. Usa **Generar claves de cuentas nuevas** para crear hasta 100 claves temporales. Selecciona **Imprimir o guardar PDF → Guardar como PDF** y almacena el listado privado. Entrega a cada persona únicamente su propia clave. Al salir de esa pantalla no podrás volver a verlas. Para reemplazar una, abre la ficha y genera otra. Desactivar conserva el historial y bloquea las siguientes consultas del usuario.

En **Ajustes**, revisa la tarifa inicial de C$85, el rango de C$1 a C$500, el máximo de dos adelantos por quincena y la revisión de cortes. Son valores de prueba. El límite cuenta las solicitudes que no se rechazaron. Un adelanto puede superar el saldo y dejarlo negativo. Aprobar un adelanto todavía no lo descuenta. Confirma la entrega solo cuando se haya dado el efectivo. No se realizan transferencias desde la aplicación. Para registrar pagos o descuentos selecciona al trabajador en Resumen. Cada pago tiene su comprobante PDF.

## 5. Sincronización y cierre

- La sesión ya iniciada permite guardar cortes y solicitudes sin conexión. Se reintentan en primer plano al recuperar internet, al reabrir o al sincronizar. Las decisiones del jefe requieren conexión. No borres la aplicación con registros pendientes. Si cambia el precio o se cierra el período, revisa los envíos rechazados con el jefe. El corte conserva la fecha de captura hasta 30 días atrás. El adelanto cuenta en la fecha en que llega al servidor.
- Abre **Sincronizar ahora** para actualizar. En primer plano se consulta cada dos minutos cuando no se está editando. En segundo plano Android programa consultas de avisos aproximadamente cada 15 minutos con red. El ahorro de batería, el reinicio o el cierre forzoso pueden demorarlas. Abre la aplicación para reanudar. Los avisos pueden agrupar cambios.
- Antes de cerrar, exige que todos sincronicen y resuelve los pendientes. En **Planillas** selecciona las fechas de la semana o quincena y pulsa **Cerrar planilla**. El cierre bloquea las fechas, incluso el resto del último día. No existe reapertura en esta versión. Se pueden emitir cierres solapados por semana y quincena. No sumes ambos informes. El neto del período excluye saldos anteriores. El cierre no paga ni borra la deuda.
- **Registro** es el historial interno. Nunca cambies filas, orden ni contenido. Las demás pestañas son informes que se regeneran cada hora o mediante **Finca → Actualizar informes**. Los cambios manuales allí se sobrescriben. Administra importes y usuarios desde la app.
- Se programa una copia diaria de la hoja alrededor de las 2 de la mañana, hora de Nicaragua, en **Respaldos privados · Finca Las Vegas** de Mi unidad. También hay **Finca → Respaldo ahora**. Comprueba regularmente las copias y el espacio. No hay limpieza automática. Las copias de la hoja no incluyen las propiedades secretas del proyecto ni sustituyen al servicio original. Para recuperar datos conserva ese proyecto y usa el historial de versiones de Sheets o restaura Registro con ayuda técnica, tras guardar otra copia y detener los cambios.

## 6. Comprobar antes de usar

Haz un ensayo en una hoja y despliegue de prueba separados si quieres evitar movimientos de prueba en el libro definitivo. Usa teléfonos de prueba sin vincular. El código de jefe y la URL corresponden a cada instalación. En el segundo teléfono usa Nube → Cambiar URL de la app web e introduce la dirección de ensayo antes del primer acceso. No publiques la dirección de ensayo para todo el equipo.

Con tarifa C$85, registra 3.25 latas con una cuenta de prueba. El jefe debe ver el corte y aprobarlo. Comprueba C$276.25. Solicita C$100 con motivo. Al aprobar debe seguir figurando C$276.25. Tras confirmar entrega deben quedar C$176.25. Verifica el historial en ambos dispositivos, que otra cuenta no vea esos datos, la cola sin señal, el comprobante y la copia de Drive. No cierres fechas reales durante el ensayo.

La versión usa una firma de prueba y un registro en Sheets que se lee completo al consultar. El rendimiento dependerá de la cuota de Apps Script y del volumen acumulado. Prueba primero con pocas cuentas. Si aparecen demoras o errores, revisa Ejecuciones en Apps Script y actualiza el resumen antes de repetir una operación de dinero.
