## 2.0.0 · Precio por lata y auditoría

1. Guarda un respaldo de la base privada y de 26-27. Abre **la base privada → Extensiones → Apps Script**, reemplaza el código por [Finca.gs](Finca.gs) y guarda.
2. Ve a **Implementar → Gestionar implementaciones → lápiz → Nueva versión → Implementar**. Conserva la misma aplicación web y URL. No repitas la activación ni la importación.
3. Recarga la base privada. En **Finca → Activar lectura al editar 26-27**, habilita el activador si aún no lo tienes. En la app, pulsa **Sincronizar ahora**. Limita los permisos de edición de 26-27 a personas autorizadas para cambiar salarios.
4. El jefe puede cambiar **Ajustes → Condiciones → C$ por lata**. Revisa el precio anterior, el nuevo y el inicio de la quincena antes de confirmar. Se actualiza V desde la fila 8 hasta la fila anterior a TOTALES. Si no hay quincena manual activa, solo se cambia el valor para los próximos cortes.
5. Para cambiar el precio desde 26-27 edita **únicamente V8** de la pestaña **Quincena AAAA-MM-DD** activa, con un número positivo de hasta dos decimales. V7 es el encabezado. Espera a que el valor se replique antes de hacer otro cambio. El pegado en varias celdas y las ediciones de otras filas no fijan una tarifa general.

**El cambio recalcula todos los cortes confirmados de esa quincena y establece la tarifa para los próximos cortes.** No modifica los adelantos, las fechas anteriores ni las planillas cerradas. Instalar el script no cambia la tarifa. Si hay una planilla cerrada, diferentes precios, fórmulas en V o un cambio simultáneo, comprueba la planilla y el estado de la sincronización antes de liquidar. Una edición manual rechazada puede permanecer en V8. Restablece el precio que figura en la app y revisa las diferencias antes de repetirla.

En **Ajustes → Auditoría** el jefe puede consultar los últimos 100 movimientos por fecha de registro en Nicaragua, usuario, nombre o acción. Los avisos de versión y parches funcionan sin actualizar la nube.

## 1.9.7 · Añadir trabajadores durante el recuento

1. Haz una copia de seguridad de la base y de 26-27. En la **base privada**, abre **Extensiones → Apps Script**. Sustituye el código por el contenido de [Finca.gs](Finca.gs) y guarda.
2. En **Implementar → Gestionar implementaciones**, selecciona la aplicación web en uso. Pulsa el lápiz y elige **Nueva versión → Implementar**. Conserva la URL /exec, las propiedades y los activadores. No repitas la activación ni importes el JSON.
3. Actualiza los dispositivos a la 1.9.7 y pulsa **Sincronizar ahora** en cada uno. El jefe debe tener vinculada la quincena actual en **Ajustes → Quincenas**. En el teléfono, Ajustes está en **Más**.
4. El jefe puede entrar por **Quincena → Recuento rápido** y el subjefe por **Recuento → Contar y enviar a 26-27**. Elige la fecha antes de escribir. El botón **Añadir trabajador** está al final, incluso con la lista vacía. Solo se ofrecen altas en la quincena actual.
5. Busca por nombre o usuario. Si la ficha existe, tócala para conservar el historial y la clave. Para una persona nueva, escribe el nombre completo y pulsa **Crear y añadir**. La cuenta nueva recibe una clave temporal disponible después del guardado en Equipo o Registro. Una cuenta desactivada sigue desactivada.
6. Escribe el total del día en cuartos de lata. Si ya existía un corte, el nuevo total sustituye al anterior. **Quitar** retira una incorporación que aún no se ha guardado. Deja en blanco las filas anteriores que no cambian. El contador incluye solo los campos rellenados.
7. Pulsa **Guardar jornada** antes de cerrar la app. Si falta conexión, el dispositivo conserva el envío pendiente. Al conectarse guarda los cambios juntos en la base privada e intenta sincronizar 26-27. Si aparece **26-27 actualizado**, comprueba la fila y el día en la pestaña de la quincena. Si la base ya guardó la jornada pero la hoja quedó pendiente, revisa el aviso y sincroniza como jefe sin volver a registrarla. Si se perdió la respuesta, espera el reintento automático.

### Parche 1.9.7 para Android y Windows

- Antes de ir a la finca, inicia sesión con internet y sincroniza con la quincena actual vinculada. Si ya configuraste Finca.gs 1.9.7, el parche usa ese mismo script.
- En **Recuento rápido** cada anotación queda en un borrador de ese dispositivo, cuenta y URL. Al volver, elige **Continuar recuento**. Solo **Guardar jornada** autoriza el envío. Si el equipo indica que no pudo guardar, comprueba el almacenamiento antes de salir. No borres los datos de la aplicación ni la desinstales con jornadas pendientes.
- A partir de **30.00 latas por persona y día**, la app resalta la cantidad y pide revisar el decimal. Al guardar se agrupan todos los avisos. Elige **Corregir** o **Confirmar y guardar**. El mismo aviso protege la edición individual en Quincena. No hay límite de pago asociado al aviso.
- Si no hay conexión, la jornada cerrada queda **Pendiente de envío**. Cuando tengas señal, mantén la aplicación abierta en Resumen o Recuento. Si estaba cerrada, ábrela de nuevo. La app reintenta con la misma referencia en cuanto detecta conexión y en las comprobaciones periódicas. Si la sesión venció, entra otra vez con la misma cuenta. Si pausaste la nube, reanúdala.
- **Revisar jornada** indica que hay que comprobar los datos. Sincroniza como jefe y compara las cantidades antes de corregir. Evita registrar otra vez una jornada recibida por la base con la hoja pendiente. El guardado sin internet de este parche corresponde a Recuento rápido. La edición directa de una celda de Quincena requiere conexión.

## 1.9.6 · Revisar adelantos repetidos

1. Haz una copia de seguridad de la planilla y la base privada. En la **base privada**, abre **Extensiones → Apps Script**. Reemplaza el código por [Finca.gs](Finca.gs) y guarda.
2. En **Implementar → Gestionar implementaciones**, pulsa el lápiz en la aplicación web actual. Selecciona **Nueva versión → Implementar**. Mantén la URL /exec, las propiedades y los activadores. No repitas la activación ni la importación.
3. En la app 1.9.6, entra como jefe y pulsa **Sincronizar ahora**. Abre **Revisar** antes de volver a registrar dinero. Si dos entregas presenciales tienen el mismo trabajador, fecha, tipo, motivo e importe y se anotaron con un máximo de dos minutos de diferencia, la app pide revisión. No se actualiza X para ese trabajador y período hasta resolverlo.
4. Si el segundo registro fue de prueba, pulsa **Anular el segundo**. Comprueba nombre, monto y nuevo total y pulsa **Confirmar anulación**. Si el dinero se entregó dos veces, elige **Fueron dos entregas**. Solo el jefe decide. Una planilla cerrada no permite anulaciones.
5. Comprueba el saldo y la fila correspondiente de la quincena en 26-27. El registro anulado se conserva en el historial, se excluye del saldo y libera su cupo. Para regenerar los informes auxiliares de la base privada puedes usar **Finca → Actualizar informes**. No borres filas de Registro.
6. La columna X contiene la suma confirmada. Las celdas vacías se restauran desde la base. Si hay fórmulas, nombres distintos o importes manuales que no coinciden, la app conserva esas celdas y avisa. No dupliques una entrega si la base ya la guardó y la planilla quedó pendiente.

En el formulario, revisa el nombre y el total antes de confirmar. Después de guardar se mantiene el trabajador seleccionado y se limpian los campos de la entrega. Para otra persona cambia la selección. Un importe del mismo tipo entregado antes en el día requiere confirmar que es otra entrega.

## 1.9.5 · Registrar adelantos presenciales

1. Haz una copia de seguridad. Abre la base privada de Finca Las Vegas en Google Sheets. En **Extensiones → Apps Script**, sustituye el código anterior por [Finca.gs](Finca.gs) y guarda.
2. Abre **Implementar → Gestionar implementaciones**. Elige la aplicación web en uso, pulsa el lápiz, selecciona **Nueva versión** y pulsa **Implementar**. Mantén la URL /exec, las propiedades y los activadores. No repitas la activación ni la importación del JSON.
3. Actualiza la app y pulsa **Sincronizar ahora**. Verifica la quincena activa y que esté vinculada a 26-27, con el encabezado Adelantos en X7.
4. Para entregas nuevas, el jefe entra en **Resumen** o **Revisar** y el subjefe en **Recuento**. Pulsa **Registrar adelanto presencial** y selecciona al trabajador. Revisa el total de esa persona y los avisos de solicitudes sin resolver. Si ya existe una solicitud por la misma entrega, el jefe debe tramitarla en Revisar una sola vez.
5. En **Efectivo** escribe monto y motivo. En **Recarga** escribe precio y teléfono nicaragüense de ocho dígitos. Realiza la entrega o la recarga por tu cuenta. Confirma en la app después de hacerla. La app requiere conexión y asigna la fecha actual de Nicaragua.
6. El aviso de registro indica si 26-27 se actualizó. Si la entrega quedó guardada con la hoja pendiente, evita volver a registrarla. El jefe puede sincronizar, comprobar la fila y resolver conflictos de datos manuales.

Los adelantos en efectivo comparten el límite de otros motivos. Las recargas presenciales y las solicitadas desde la app comparten cuatro cupos por trabajador y quincena. Se aplican el mínimo y el máximo definidos por el jefe. El límite cero desactiva ambos tipos.

Un adelanto de C$ 200 más una recarga de C$ 50 dejan C$ 250 en la columna X del trabajador en la quincena de entrega, y reducen su saldo en C$ 250. El detalle y quién registró la entrega quedan en la base privada. El formulario del subjefe muestra los importes acumulados y el número de solicitudes abiertas, sin dar acceso a salarios, motivos ni teléfonos de operaciones anteriores.

## 1.9.4 · Recargas y adelantos por trabajador

1. Guarda una copia de seguridad de 26-27. En la **base privada**, abre Extensiones → Apps Script, reemplaza el código anterior por [Finca.gs](Finca.gs) y guarda.
2. En Implementar → Gestionar implementaciones selecciona la aplicación web actual. Pulsa Editar (lápiz) → Nueva versión → Implementar. Conserva la URL /exec y los activadores. No repitas la importación.
3. Actualiza Android y Windows. Como jefe, pulsa **Sincronizar ahora** y revisa la quincena vinculada. En 26-27 deja **Adelantos** en X7. Los importes empiezan en X8, en la misma fila del nombre de la columna C.
4. Si aparece un aviso sobre una celda X, compara su contenido con las entregas del trabajador en la base privada. La nube conserva las fórmulas y los montos manuales que no reconoce. Escribir un importe a mano en X no registra una entrega en la app.

En **Adelantos**, el trabajador elige **Recarga** (teléfono de Nicaragua de ocho dígitos y precio en C$) u **Otro motivo** (motivo y monto). Puede solicitar hasta cuatro recargas por quincena según la fecha de solicitud. Las pendientes, aprobadas y entregadas ocupan cupo. Las rechazadas lo liberan. Otros adelantos tienen el límite configurado por el jefe. Con límite cero se desactivan ambos tipos. El mínimo y el máximo se aplican a ambos.

El jefe revisa y aprueba la solicitud. Realiza la recarga por su cuenta o entrega el dinero y solo entonces confirma la operación en la app. Al confirmar, el importe se descuenta del saldo y se refleja en X en la quincena de entrega. La app no envía saldo a la operadora. El detalle de cada operación se conserva en Adelantos de la base privada. Protege el acceso a esa base porque contiene los teléfonos.

Dos entregas de C$ 25.50 y C$ 75.00 a la misma persona dejan C$ 100.50 en su fila. Sincronizar de nuevo conserva ese total. Los adelantos de otra persona se registran por separado.

## 1.9.3 · Registro exclusivo del jefe y del subjefe

En la base privada abre Extensiones → Apps Script. Sustituye el código por [Finca.gs](Finca.gs), guarda y selecciona Implementar → Gestionar implementaciones → Editar → Nueva versión → Implementar. Conserva la misma URL. Revisa que no queden implementaciones antiguas activas conectadas a la base. El jefe debe pulsar Sincronizar ahora y comprobar que desaparece el aviso de actualizar la nube.

El bloqueo en el servidor requiere publicar la nueva versión del script. Solo el jefe y el subjefe deben tener permiso de registrar latas. Comprueba que los trabajadores no tengan acceso de edición a 26-27 ni a la base privada y que la cuenta del jefe sea privada. Los editores de 26-27 pueden cambiar los recuentos directamente en las celdas vinculadas.

El trabajador consulta sus latas y salario y solicita adelantos. El jefe conserva los registros anteriores y puede revisar en Revisar los cortes pendientes que llegaron antes del cambio. Verifica las cantidades antes de aprobarlas. No es necesario repetir la importación.

## 1.9.2 · Una sola hoja por quincena

1. Haz una copia de seguridad del archivo 26-27. Evita editarlo mientras se integra la primera vez.
2. En la hoja privada de la base abre Extensiones → Apps Script y reemplaza el contenido del script anterior por [Finca.gs](Finca.gs). Guarda y entra en Implementar → Gestionar implementaciones → Editar → Nueva versión → Implementar. Mantén la misma URL, las propiedades y los activadores. No vuelvas a importar el JSON.
3. En la app del jefe pulsa **Sincronizar ahora**. Revisa que no haya avisos de conflicto. En la quincena, compara los cortes y los totales con la app antes de pagar.

El trabajador 44 ocupa la fila 51. A partir del 45 se insertan las filas necesarias antes de TOTALES y se amplían las sumas. La hoja conserva el espacio disponible cuando se retira alguien. Con 80 personas las filas de personal son 8 a 87 y TOTALES queda en la 88. Cada nueva quincena vuelve a empezar con la plantilla vacía. Los acumulados toman su referencia del bloque de resumen del período anterior.

La integración afecta a las pestañas Quincena vinculadas. Si ya hay una pestaña Altas del período, se comprueban identificadores, orden, nombres y cortes contra la última sincronización. El respaldo queda oculto como Respaldo Altas seguido de la fecha. Para verlo usa Ver → Hojas ocultas. No edites el respaldo. Hoja1, su histórico y las pestañas de octubre y noviembre mantienen su estructura.

Si aparece una diferencia, no borres la pestaña ni agregues filas a mano. Revisa la celda señalada, compara con la copia y la app y vuelve a sincronizar. Las fechas se eligen en Ajustes como antes.

# Finca Las Vegas 1.8.0 · Quincenas manuales

## Inicio manual · 1.7.1

Respalda la base y 26-27. Actualiza Finca.gs en el proyecto de la base, guarda y publica una nueva versión de la implementación existente. Conserva la URL, la importación y las fechas históricas de Hoja1. Instala la APK y sincroniza como jefe.

En Ajustes → Quincenas, elige el lunes de inicio. Vincular existente busca la pestaña Quincena AAAA-MM-DD, comprueba el registro y las cantidades día por día y conserva el orden sin volver a sumar los cortes. Si no coincide, detente y revisa la fila indicada. No uses la recarga de Hoja1 para vincular otra pestaña.

Crear quincena vacía solo se utiliza si no existe una pestaña para esa fecha. Cada período cubre dos semanas sin superposición. Al terminar, el siguiente inicio queda pendiente de tu elección. La sincronización omite pestañas de quincena no vinculadas y nunca las vuelve a crear. El registro permanente se conserva. Si desactivaste los activadores, restablécelos desde Finca → Activar lectura al editar 26-27.

## Lista de cada quincena

Desde la primera quincena posterior a Hoja1, el jefe elige la lista desde Equipo. Al empezar cada período la lista está vacía. Busca por nombre o abre una ficha del Registro permanente y pulsa Agregar a esta quincena. Para alguien nuevo usa Crear nuevo y agregar. El orden de incorporación se usa en Quincena, Recuento rápido y en las nuevas hojas. La cuenta conserva su clave y su historial. Las altas manuales anteriores y los cortes confirmados permanecen asociados al período correspondiente.

## Acceso de subjefe en 1.6.0

En la base privada reemplaza Finca.gs, guarda y publica una nueva versión de la implementación existente. Instala la APK sobre la anterior. Conserva la URL, el calendario y los activadores. No vuelvas a importar los trabajadores.

1. Inicia sesión como jefe, sincroniza y abre Ajustes → Subjefe → Crear acceso de subjefe.
2. Entrega en privado el usuario `subjefe` y la clave temporal. El destinatario configura la misma URL de la nube en su teléfono y cambia la clave al entrar. No compartas el código de activación del jefe ni permisos de Drive.
3. En Recuento puede ingresar y corregir el total diario de la quincena actual. Guardar jornada registra en la base e intenta enviar a 26-27. Si aparece pendiente, avisa al jefe.
4. En Registro puede buscar trabajadores y entregar claves de primer acceso. Las claves personales ya establecidas solo las restablece el jefe.
5. El jefe puede renovar la clave o desactivar el acceso. Ambas acciones invalidan la sesión en el servidor. El rol no recibe montos, pagos, planillas ni ajustes. La cuenta es independiente del listado de trabajadores.

## Actualización desde 26-27

Después de actualizar la implementación de Apps Script en la base, recarga la base y selecciona **Finca → Activar lectura al editar 26-27** una vez con la cuenta propietaria. Autoriza el activador. Este detecta las ediciones manuales y pegados en columnas de corte de Hoja1, Quincena, Altas y las semanas vinculadas. El activador periódico sigue como respaldo. Los cambios por fórmulas o API no disparan el evento de edición.

La app consulta la base cada 30 segundos en la pantalla principal visible, incluso con fichas de Quincena abiertas. No interrumpe formularios con datos sin guardar. El botón Sincronizar ahora del jefe ejecuta la sincronización bidireccional del libro antes de actualizar la pantalla. Revisa los avisos de conflicto antes de pagar.

## Registro y recuento rápido

Si ya usas 1.4.0 o 1.4.1 con 26-27 vinculado, respalda la base y actualiza la implementación existente de Apps Script como se indica abajo. Instala el APK y conserva la URL y la importación. Comprueba que Fechas de cosecha tenga los lunes correctos.

En Equipo escribe el nombre y revisa las coincidencias. Agregar a esta quincena conserva la clave y reactiva la cuenta si estaba desactivada. Crear nuevo y agregar genera una clave temporal. Hoja1 conserva el equipo histórico. Cada quincena vinculada usa una sola lista en 26-27. No reordenes las filas directamente en Sheets.

En Quincena → Recuento rápido escribe el total diario por persona. Intro avanza. Vacío conserva la cantidad, 0 la borra. Guardar jornada envía el lote sin otra pregunta. Espera la respuesta antes de salir. El servidor intenta actualizar 26-27 al guardar. Si figura pendiente, el registro ya llegó a la base. No lo dupliques. El activador sync130 de cinco minutos reintenta y recoge ediciones de Sheets. Si persiste el aviso revisa Ejecuciones y los conflictos. Los cortes sujetos a aprobación se envían al aprobarlos.

## Mostrar las tres hojas por fecha

Una vez vinculada 26-27, recarga la base de datos y usa Finca → Fechas de cosecha. Introduce los dos lunes reales de Hoja1 (columnas F y M) como AAAA-MM-DD, AAAA-MM-DD. No adivines las fechas. Confirma que el jueves de I7 en octubre sea el 8 y que los lunes de noviembre sean el 16 y 23 de 2026. Si no coinciden cancela. No hace falta importar nuevamente Cosecha130.json si ya lo reemplazaste.

Pulsa Sincronizar ahora y abre Quincena. Selecciona cualquiera de las seis semanas o una fecha. Hoja1 conserva la edición en sus celdas originales. Octubre y noviembre son de consulta, se cargan al configurar Fechas de cosecha y no se vuelven a pagar. Los registros anteriores ajenos al equipo figuran agregados solo para el jefe. Si se modifican en el Excel las distribuciones diarias anteriores, repite Fechas de cosecha. Se bloquean diferencias de acumulados y semanas con cortes nuevos para evitar duplicados.

## Actualizar una finca existente

1. En la hoja privada de la base de datos, elige Finca → Respaldo ahora. Sincroniza los teléfonos. Guarda también una copia del libro 26-27. Limita los permisos de edición a personas autorizadas para modificar salarios.
2. En Extensiones → Apps Script de la base, reemplaza el código por [Finca.gs](Finca.gs). Guarda. En Implementar → Gestionar implementaciones, edita la implementación existente, selecciona Nueva versión y pulsa Implementar. Conserva la URL /exec. No crees otro jefe.
3. Instala el APK 1.7.1 sobre el anterior y sincroniza. Si ya tienes los 43 trabajadores de Cosecha130.json, omite el resto de este paso. En caso contrario abre Cosecha → Eliminar JSON anterior y reemplazar. Si la base no tiene importación, elige Importar Cosecha130.json. Selecciona el archivo privado de Drive. Revisa antes de confirmar. El cambio es único. Se sustituyen los acumulados importados, conservando cuentas coincidentes, claves, movimientos y auditoría. Las fichas importadas ajenas a Hoja1 se archivan y desactivan. Los usuarios añadidos manualmente sin historial se conservan al final. Si cambiaste un nombre, hazlo coincidir con la hoja antes de reemplazar. El archivo anterior en Drive no se borra.
4. Si ya vinculaste el archivo y funciona el activador, pasa al punto 5. Recarga la hoja de la base y elige Finca → Vincular 26-27. Pega el enlace de la hoja nativa de Google Sheets llamada 26-27. Autoriza el acceso con la cuenta propietaria. Se genera una copia de ese libro y se programa una sincronización cada cinco minutos. No uses el archivo .xls. Si hay errores durante la vinculación corrige la causa y repite este paso para crear el activador.
5. Para una actualización inmediata ejecuta Finca → Sincronizar 26-27 en la base y después Sincronizar ahora en el teléfono. Consulta Apps Script → Ejecuciones para ver los errores de sincronización automática.

## Revisar una semana

En Quincena aparecen las dos semanas con sus subtotales y el bruto combinado. Toca un nombre para ver lunes, martes, miércoles, jueves, viernes y sábado. El jefe toca la celda y escribe el total correcto del día en cuartos de lata. Cero anula la cantidad. Se mantiene la tarifa anterior al corregir y se aplica la tarifa actual a entradas nuevas. Una corrección de varios cortes de igual tarifa deja un único total con rastro en Registro. No se admiten fechas futuras, períodos cerrados, pendientes ni tarifas mezcladas. Verifica el saldo después de cualquier corrección de una jornada ya pagada.

- En Hoja1 se sincronizan F a K y M a R de las filas 8 a 50. Las fechas se toman de los dos lunes configurados. El historial a C$85 permanece separado del saldo nuevo.
- Si hay diferencias, guarda una copia de la base y verifica las columnas y los lunes antes de calcular pagos. Finca → Leer Hoja1 sin escribir en 26-27 reemplaza los datos de esas 516 celdas en la base, incluidos cambios pendientes del teléfono que ya llegaron a la base. Las celdas vacías pasan a cero. Después pulsa Sincronizar ahora en el teléfono. Esta lectura conserva el libro original.
- Configura M7 siete días después de F7. Cuando el jefe pulsa Crear quincena vacía, se crea una pestaña Quincena AAAA-MM-DD con el formato y las fórmulas de Hoja1, notas de fecha en la fila 7, entradas vacías y acumulados enlazados al período anterior. Los cortes ya confirmados de esa quincena se incorporan al sincronizar. Agrega los trabajadores en la app antes de introducir cantidades en Sheets. La tarifa de la pestaña se fija al crearla. Si cambia dentro del período, verifica los importes con las tarifas por corte de la app.
- Las pestañas Semana anteriores al inicio de Hoja1 usan C a H. Revisa cualquier pestaña Semana posterior ya existente antes de migrar, pues no se importa automáticamente en las nuevas quincenas.
- No cambies nombres, identificadores ni el orden de filas durante la vinculación. Solo introduce números, sin fórmulas. Borrar el contenido de una celda de corte equivale a cero. Si hay conflicto, ejecuta la sincronización manual para identificar la celda. Pon en Sheets la cantidad que muestra la app, sincroniza y luego aplica el valor deseado en un solo lugar.
- Prueba una jornada de control y comprueba ambos sentidos antes de usar para pagos. El APK no puede publicar Apps Script por sí solo.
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

Para importar, sigue los pasos 3 a 5 del inicio de esta guía.

Revisa las identidades antes de activar usuarios. Usa **Generar claves de cuentas nuevas** para crear hasta 100 claves temporales. Selecciona **Imprimir o guardar PDF → Guardar como PDF** y almacena el listado privado. Entrega a cada persona únicamente su propia clave. Al salir de esa pantalla no podrás volver a verlas. Para reemplazar una, abre la ficha y genera otra. Desactivar conserva el historial y bloquea las siguientes consultas del usuario.

En **Ajustes**, revisa la tarifa inicial de C$85, el rango de C$1 a C$500, el máximo de dos adelantos por quincena. Son valores de prueba. El límite cuenta las solicitudes que no se rechazaron. Un adelanto puede superar el saldo y dejarlo negativo. Aprobar un adelanto todavía no lo descuenta. Confirma la entrega solo cuando se haya dado el efectivo. No se realizan transferencias desde la aplicación. Para registrar pagos o descuentos selecciona al trabajador en Resumen. Cada pago tiene su comprobante PDF.

## 5. Sincronización y cierre

- Las solicitudes de adelanto se pueden guardar sin conexión. Al recuperar la conexión la aplicación las reintenta. Los cortes antiguos sin enviar quedan visibles para que el trabajador los consulte con el jefe antes de descartarlos.
- Abre **Sincronizar ahora** para actualizar. En primer plano se consulta cada dos minutos cuando no se está editando. En segundo plano Android programa consultas de avisos aproximadamente cada 15 minutos con red. El ahorro de batería, el reinicio o el cierre forzoso pueden demorarlas. Abre la aplicación para reanudar. Los avisos pueden agrupar cambios.
- Antes de cerrar, exige que todos sincronicen y resuelve los pendientes. En **Planillas** selecciona las fechas de la semana o quincena y pulsa **Cerrar planilla**. El cierre bloquea las fechas, incluso el resto del último día. No existe reapertura en esta versión. Se pueden emitir cierres solapados por semana y quincena. No sumes ambos informes. El neto del período excluye saldos anteriores. El cierre no paga ni borra la deuda.
- **Registro** es el historial interno. Nunca cambies filas, orden ni contenido. Las demás pestañas son informes que se regeneran cada hora o mediante **Finca → Actualizar informes**. Los cambios manuales allí se sobrescriben. Administra importes y usuarios desde la app.
- Se programa una copia diaria de la hoja alrededor de las 2 de la mañana, hora de Nicaragua, en **Respaldos privados · Finca Las Vegas** de Mi unidad. También hay **Finca → Respaldo ahora**. Comprueba regularmente las copias y el espacio. No hay limpieza automática. Las copias de la hoja no incluyen las propiedades secretas del proyecto ni sustituyen al servicio original. Para recuperar datos conserva ese proyecto y usa el historial de versiones de Sheets o restaura Registro con ayuda técnica, tras guardar otra copia y detener los cambios.

## 6. Comprobar antes de usar

Haz un ensayo en una hoja y despliegue de prueba separados si quieres evitar movimientos de prueba en el libro definitivo. Usa teléfonos de prueba sin vincular. El código de jefe y la URL corresponden a cada instalación. En el segundo teléfono usa Nube → Cambiar URL de la app web e introduce la dirección de ensayo antes del primer acceso. No publiques la dirección de ensayo para todo el equipo.

Con tarifa C$85, usa Recuento rápido como jefe o subjefe para ingresar 3.25 latas a una cuenta de prueba. Entra como trabajador y verifica que solo puedas consultar tus latas. Comprueba C$276.25. Solicita C$100 con motivo. Al aprobar debe seguir figurando C$276.25. Tras confirmar entrega deben quedar C$176.25. Verifica el historial en ambos dispositivos, que otra cuenta no vea esos datos, la cola sin señal, el comprobante y la copia de Drive. No cierres fechas reales durante el ensayo.

La versión usa una firma de prueba y un registro en Sheets que se lee completo al consultar. El rendimiento dependerá de la cuota de Apps Script y del volumen acumulado. Prueba primero con pocas cuentas. Si aparecen demoras o errores, revisa Ejecuciones en Apps Script y actualiza el resumen antes de repetir una operación de dinero.

## Organizar una quincena · Android 1.8.0

Guarda una copia de la base y de 26-27. Actualiza Finca.gs en la implementación existente y conserva la URL. Instala la APK sobre la anterior. Inicia sesión como jefe y pulsa Sincronizar ahora.

En Quincena selecciona un período vinculado y abre Organizar quincena. También puedes organizar el período actual desde Equipo. Subir y Bajar cambian la posición del trabajador en el recuento y en Sheets. Espera la confirmación de sincronización antes de editar las filas en Sheets.

Quitar retira a la persona del recuento de esa quincena. Conserva su cuenta y su historial. Si ya tiene latas o movimientos confirmados, aparece en Retirados con movimientos y conserva su fila al final de la lista y sus importes en los totales. Para volver a incorporarla en la quincena vigente, búscala en Equipo y pulsa Agregar a esta quincena. No se puede retirar a alguien con solicitudes pendientes ni modificar una planilla cerrada. Las hojas históricas importadas conservan su orden.

Si aparece un conflicto, revisa la fila indicada y sincroniza antes de continuar. No cambies manualmente el orden en Sheets. Los cambios en la lista afectan solo a la quincena seleccionada.

## 1.9.0 · Entrega de claves
Actualiza Finca.gs en el proyecto actual y publica una nueva versión de la misma implementación. Conserva la URL y las propiedades privadas del script. Actualiza ambas apps y sincroniza antes de generar claves. Las versiones anteriores solo guardaban verificadores.

En Equipo → Registro permanente o Registro del subjefe, abre Ver clave temporal con conexión. Solo se recuperan las temporales emitidas con la app y nube actualizadas. Los responsables pueden copiar la clave al portapapeles del sistema. Bórrala tras entregarla. Una clave personalizada queda privada. Generar otra invalida la anterior.

Las temporales pasan por HTTPS y se cifran con XChaCha20-Poly1305 de @noble/ciphers 1.3.0 en Apps Script. El secreto del proyecto protege las propiedades. Restringe el acceso de edición al script y a la hoja a personas de confianza. Al cambiar la contraseña se elimina la copia temporal.
