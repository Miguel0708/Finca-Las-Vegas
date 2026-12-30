using System;
using System.Diagnostics;
using System.IO;
using System.Net.Http;
using System.Security.Cryptography;
using System.Text.Json;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;

static class Updates {
 const string Repo="Miguel0708/Finca-Las-Vegas";
 static readonly HttpClient http=new();
 static bool busy;
 static Updates(){http.DefaultRequestHeaders.UserAgent.ParseAdd("FincaLasVegas/1.9.4");}
 internal static bool Newer(string tag,Version current)=>
  Regex.IsMatch(tag,@"\Av[0-9]{1,5}\.[0-9]{1,5}\.[0-9]{1,5}\z") && Version.Parse(tag.Substring(1))>current;
 internal static async Task Check(Form owner,bool manual){
  if(owner.IsDisposed)return; if(busy){if(manual)MessageBox.Show(owner,"Ya hay una búsqueda en curso.");return;}
  if(!manual)await Task.Delay(3500);
   if(busy||owner.IsDisposed)return;
   busy=true;
  string folder=null;
  Form progress=null;
  try{

   if(owner.IsDisposed)return;
   using var timeout=new CancellationTokenSource(TimeSpan.FromSeconds(18));
   using var json=JsonDocument.Parse(await http.GetStringAsync("https://api.github.com/repos/"+Repo+"/releases/latest",timeout.Token));
   var release=json.RootElement;
   var tag=release.GetProperty("tag_name").GetString();
   var current=typeof(Updates).Assembly.GetName().Version;
   if(owner.IsDisposed)return;
   if(release.GetProperty("prerelease").GetBoolean()||release.GetProperty("draft").GetBoolean()||!Newer(tag,current)){
    if(manual)MessageBox.Show(owner,"Ya tienes la versión más reciente.","Finca Las Vegas");return;
   }
   var name="FincaLasVegas-"+tag.Substring(1)+".exe";
   var notes=release.GetProperty("body").GetString()??"";
   foreach(var asset in release.GetProperty("assets").EnumerateArray()){
    if(asset.GetProperty("name").GetString()!=name)continue;
    var digest=asset.GetProperty("digest").GetString();
    long size=asset.GetProperty("size").GetInt64();
    if(size<=0||size>300000000||!Regex.IsMatch(digest,@"\Asha256:[a-f0-9]{64}\z"))throw new InvalidDataException();
    if(!Confirm(owner,current.ToString(3),tag,notes))return;
    manual=true;
    var bar=new ProgressBar{Dock=DockStyle.Fill,Maximum=100};
    progress=new Form{Text="Descargando "+tag,Width=440,Height=96,StartPosition=FormStartPosition.CenterParent,ControlBox=false,FormBorderStyle=FormBorderStyle.FixedDialog,Padding=new Padding(16)};
    progress.Controls.Add(bar);progress.Show(owner);owner.Enabled=false;
    folder=Directory.CreateDirectory(Path.Combine(Vault.dir,Guid.NewGuid().ToString("N"))).FullName;
    var file=Path.Combine(folder,name);
    using var cancel=new CancellationTokenSource(TimeSpan.FromMinutes(10));
    using var response=await http.GetAsync("https://github.com/"+Repo+"/releases/download/"+tag+"/"+name,HttpCompletionOption.ResponseHeadersRead,cancel.Token);
    response.EnsureSuccessStatusCode();
    using var input=await response.Content.ReadAsStreamAsync(cancel.Token);
    using var hash=IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
    long total=0;
    using(var output=new FileStream(file,FileMode.CreateNew,FileAccess.Write,FileShare.None)){
     byte[] buffer=new byte[65536];int n;
     while((n=await input.ReadAsync(buffer.AsMemory(),cancel.Token))>0){
      total+=n;if(total>size)throw new InvalidDataException();
      hash.AppendData(buffer,0,n);await output.WriteAsync(buffer.AsMemory(0,n),cancel.Token);
      bar.Value=(int)(100*total/size);
     }
    }
    if(total!=size||!digest.Equals("sha256:"+Convert.ToHexString(hash.GetHashAndReset()),StringComparison.OrdinalIgnoreCase))throw new InvalidDataException();
    if(Process.Start(new ProcessStartInfo(file,"/SILENT /NORESTART /FINCAUPDATE=1"){UseShellExecute=true})==null)throw new IOException();
    folder=null;progress.Close();owner.Enabled=true;owner.Close();return;
   }
   throw new InvalidDataException();
  }catch{
   if(manual&&!owner.IsDisposed){
    progress?.Close();owner.Enabled=true;
    MessageBox.Show(owner,"No se pudo comprobar o instalar la actualización. Revisa internet y vuelve a intentarlo desde Nube.","Finca Las Vegas");
   }
  }finally{
   busy=false;progress?.Dispose();
   if(folder!=null)try{Directory.Delete(folder,true);}catch{}
  }
 }
 static bool Confirm(Form owner,string version,string tag,string notes){
  using var box=new Form{Text="Finca Las Vegas · Actualización disponible",Width=510,Height=330,StartPosition=FormStartPosition.CenterParent,MinimizeBox=false,MaximizeBox=false};
  var text=new TextBox{Multiline=true,ReadOnly=true,ScrollBars=ScrollBars.Vertical,Dock=DockStyle.Fill,Text="Versión actual "+version+"   →   "+tag+"\r\n\r\n"+notes.Substring(0,Math.Min(notes.Length,800))+"\r\n\r\nGuarda tus cambios. La aplicación se cerrará y volverá a abrirse."};
  var buttons=new FlowLayoutPanel{Dock=DockStyle.Bottom,Height=55,Padding=new Padding(8),FlowDirection=FlowDirection.RightToLeft};
  var later=new Button{Text="Más tarde",DialogResult=DialogResult.Cancel,AutoSize=true};
  buttons.Controls.Add(new Button{Text="Actualizar ahora",DialogResult=DialogResult.OK,AutoSize=true});buttons.Controls.Add(later);
  box.Controls.Add(text);box.Controls.Add(buttons);box.CancelButton=later;
  return box.ShowDialog(owner)==DialogResult.OK;
 }
}
