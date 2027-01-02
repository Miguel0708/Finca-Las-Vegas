[Setup]
AppId=FincaLasVegas.Windows
AppName=Finca Las Vegas
AppVersion=1.9.5
VersionInfoVersion=1.9.5.0
DefaultDirName={localappdata}\Programs\Finca Las Vegas
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
DisableDirPage=no
DisableProgramGroupPage=yes
OutputDir=..\dist
OutputBaseFilename=FincaLasVegas-1.9.5
SetupIconFile=finca.ico
UninstallDisplayIcon={app}\Finca.exe
WizardStyle=modern
Compression=lzma2/fast
[Languages]
Name: "spanish"; MessagesFile: "compiler:Languages\Spanish.isl"
[Tasks]
Name: "desktop"; Description: "Crear acceso directo en el escritorio"
[Files]
Source: "..\dist\Finca.exe"; DestDir: "{app}"; Flags: ignoreversion
[Icons]
Name: "{userprograms}\Finca Las Vegas"; Filename: "{app}\Finca.exe"
Name: "{userdesktop}\Finca Las Vegas"; Filename: "{app}\Finca.exe"; Tasks: desktop
[Run]
Filename: "{app}\Finca.exe"; Description: "Abrir Finca Las Vegas"; Flags: nowait postinstall skipifsilent
Filename: "{app}\Finca.exe"; Flags: nowait runasoriginaluser; Check: IsFincaUpdate
[Code]
function IsFincaUpdate: Boolean;
begin
 Result := WizardSilent and (ExpandConstant('{param:FINCAUPDATE|0}') = '1');
end;
