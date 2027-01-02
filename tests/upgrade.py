"""Ejecutar solo en el emulador vacío del flujo de actualización."""
import re
import subprocess
import time
import xml.etree.ElementTree as ET

def shell(*args):
    return subprocess.check_output(['adb', 'shell', *args], text=True)

pkg = 'ni.lasvegas.cosecha'
assert shell('getprop', 'ro.kernel.qemu').strip() == '1'
assert 'versionName=1.9.5' in shell('dumpsys', 'package', pkg)
accepted = False
manual = False
for attempt in range(20):
    time.sleep(2)
    if 'versionName=1.9.6' in shell('dumpsys', 'package', pkg):
        assert accepted
        print('Android actualizado desde la 1.9.5 a la 1.9.6', 'desde el botón de búsqueda' if manual else 'desde el aviso inicial')
        break
    if 'dumped' not in shell('uiautomator', 'dump', '/sdcard/check.xml'):
        continue
    ui = ET.fromstring(shell('cat', '/sdcard/check.xml'))
    print([n.get('text')[:48] for n in ui.iter('node') if n.get('text')][:10], flush=True)
    for n in ui.iter('node'):
        text = n.get('text').lower()
        if (not accepted and n.get('package') == pkg and text == 'actualizar ahora') or (
            accepted and n.get('package').endswith('packageinstaller') and text in ('update','actualizar','install','instalar')):
            x,y,right,bottom = map(int,re.findall(r'\d+', n.get('bounds')))
            shell('input','tap',str((x+right)//2),str((y+bottom)//2))
            accepted = True
            break
    else:
        if not accepted and attempt in (4, 9):
            for n in ui.iter('node'):
                if n.get('package') == pkg and n.get('text').lower() == 'buscar actualizaciones':
                    x,y,right,bottom = map(int,re.findall(r'\d+', n.get('bounds')))
                    print('Sin aviso todavía. Pulsando Buscar actualizaciones.', flush=True)
                    shell('input','tap',str((x+right)//2),str((y+bottom)//2))
                    manual = True
                    break
else:
    print('Falló el actualizador. Se comprobará por separado la actualización directa del APK.', flush=True)
    subprocess.run(['adb','install','-r','descargas/FincaLasVegas-1.9.6.apk'],check=True)
    assert 'versionName=1.9.6' in shell('dumpsys','package',pkg)
    print('Instalación directa de 1.9.6 sobre 1.9.5 correcta',flush=True)
    raise AssertionError('No se verificó la nueva versión')
