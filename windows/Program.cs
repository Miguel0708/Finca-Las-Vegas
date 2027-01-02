using System;
using System.IO;
using System.Text;
using System.Text.Json;
using System.Net.Http;
using System.Security.Cryptography;
using System.Runtime.InteropServices;
using System.Text.RegularExpressions;
using System.Windows.Forms;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Web.WebView2.Core;

[ComVisible(true),ClassInterface(ClassInterfaceType.AutoDual)]
public class Vault {
 internal static readonly string dir=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"FincaLasVegas");
 static readonly string file=Path.Combine(dir,"session.dat");
 public string Hash(string password,string salt)=>Convert.ToBase64String(Rfc2898DeriveBytes.Pbkdf2(password,Encoding.UTF8.GetBytes(salt),180000,HashAlgorithmName.SHA256,32));
 public string Read()=>File.Exists(file)?Encoding.UTF8.GetString(ProtectedData.Unprotect(File.ReadAllBytes(file),null,DataProtectionScope.CurrentUser)):"{}";
 static readonly string counts=Path.Combine(dir,"recuentos.dat");
 public string ReadCounts()=>File.Exists(counts)?Encoding.UTF8.GetString(ProtectedData.Unprotect(File.ReadAllBytes(counts),null,DataProtectionScope.CurrentUser)):"[]";
 public bool WriteCounts(string data)=>WriteFile(counts,data);
 public bool Save(string data)=>WriteFile(file,data);
 static bool WriteFile(string file,string data){
  try{
   File.WriteAllBytes(file+".tmp",ProtectedData.Protect(Encoding.UTF8.GetBytes(data),null,DataProtectionScope.CurrentUser));
   File.Move(file+".tmp",file,true);
   return true;
  }catch{return false;}
 }
}
class Program {
 const string home="https://finca.invalid/";
 static readonly HttpClient client=new(new HttpClientHandler{AllowAutoRedirect=false}){Timeout=TimeSpan.FromSeconds(45)};
 static Stream Resource(string name)=>typeof(Program).Assembly.GetManifestResourceStream(name)??throw new Exception(name);
 static string TextOf(string name){using var r=new StreamReader(Resource(name));return r.ReadToEnd();}
 [STAThread] static void Main(string[] args){
  if(args.Length>0&&args[0]=="--test"){
   if(!Updates.Patch("v2.0.0",new Version("2.0.0.0"),1,0)||Updates.Patch("v2.0.0",new Version("2.0.0.0"),1,1)||Updates.Patch("v1.9.7",new Version("2.0.0.0"),10,0))Environment.Exit(4);
   if(!Updates.Newer("v2.0.0",new Version("1.9.7.0"))||Updates.Newer("v2.0.0",typeof(Updates).Assembly.GetName().Version))Environment.Exit(3);
   if(!Updates.Newer("v1.10.0",new Version("1.9.1"))||Updates.Newer("v1.9.1",new Version("1.9.1.0"))||Updates.Newer("v2.0.0-beta",new Version("1.9.1")))Environment.Exit(2);
   foreach(var n in new[]{"index.html","cloud.js","desktop.css","intro.js","desktop.js","grano.png"})Resource(n).Dispose();
   if(new Vault().Hash("test","salt")!="4Evvwv0jaRGHFI8H9POutCAIaxPrs0P7GMfArMRG/OA=")Environment.Exit(1);
   return;
  }
  using var mutex=new System.Threading.Mutex(true,"Local\\FincaLasVegas",out bool first);
  if(!first){MessageBox.Show("Finca Las Vegas ya está abierta.");return;}
  ApplicationConfiguration.Initialize();
  Directory.CreateDirectory(Vault.dir);
  var form=new Form{Text="Finca Las Vegas · 2.0.0",WindowState=FormWindowState.Maximized,MinimumSize=new System.Drawing.Size(900,620),Icon=System.Drawing.Icon.ExtractAssociatedIcon(Application.ExecutablePath)};
  var view=new WebView2{Dock=DockStyle.Fill};
  form.Controls.Add(view);
  using var tray=new NotifyIcon{Icon=form.Icon,Visible=true,Text="Finca Las Vegas"};
  form.Shown+=async (_,_)=>{
   try{
    var vault=new Vault();
    vault.Read();
    await view.EnsureCoreWebView2Async(await CoreWebView2Environment.CreateAsync(null,Path.Combine(Vault.dir,"WebView")));
    var web=view.CoreWebView2;
    web.Settings.AreDevToolsEnabled=false;
    web.Settings.AreDefaultContextMenusEnabled=false;
    web.NavigationStarting+=(_,e)=>e.Cancel=e.Uri!=home+"index.html";
    web.NewWindowRequested+=(_,e)=>e.Handled=true;
    web.AddHostObjectToScript("vault",vault);
    web.AddWebResourceRequestedFilter(home+"*",CoreWebView2WebResourceContext.All);
    web.WebResourceRequested+=(_,e)=>{
     string name=new Uri(e.Request.Uri).AbsolutePath.TrimStart('/');
     string mime=name switch{"index.html"=>"text/html","grano.png"=>"image/png","desktop.css"=>"text/css","intro.js" or "cloud.js" or "desktop.js"=>"text/javascript",_=>null};
     if(mime==null){e.Response=web.Environment.CreateWebResourceResponse(null,404,"Missing","");return;}
     Stream data=name=="index.html"?new MemoryStream(Encoding.UTF8.GetBytes(TextOf(name).Replace("style-src 'unsafe-inline'","style-src 'self' 'unsafe-inline'").Replace("<script src=\"intro.js\"","<link rel=stylesheet href=desktop.css><script src=desktop.js></script><script src=\"intro.js\""))):
      name=="cloud.js"?new MemoryStream(Encoding.UTF8.GetBytes(TextOf(name).Replace("en este teléfono","en este equipo").Replace("Android","Windows"))):Resource(name);
     e.Response=web.Environment.CreateWebResourceResponse(data,200,"OK","Content-Type: "+mime+"\r\nCache-Control: no-store");
    };
    web.WebMessageReceived+=async (_,e)=>{
     if(e.Source!=home+"index.html")return;
     var msg=e.TryGetWebMessageAsString();
     if(msg=="print"){web.ShowPrintUI();return;}
     if(msg=="installUpdate"||msg=="laterUpdate"){Updates.Choice(msg=="installUpdate");return;}
     if(msg=="updates"){await Updates.Check(form,web,true);return;}
     if(msg.StartsWith("notice:")){tray.ShowBalloonTip(5000,form.Text,msg.Substring(7),ToolTipIcon.Info);return;}
     if(!msg.StartsWith("call:"))return;
     string result;
     try{
      using var state=JsonDocument.Parse(vault.Read());
      var url=state.RootElement.GetProperty("url").GetString();
      if(!Regex.IsMatch(url,@"\Ahttps://script\.google\.com/macros/s/[a-zA-Z0-9_-]{20,}/exec\z"))throw new Exception();
      using var res=await client.PostAsync(url,new StringContent(msg.Substring(5),Encoding.UTF8,"application/json"));
      var dest=res.Headers.Location;
      result=(int)res.StatusCode is 302 or 303 && dest?.Scheme=="https" && dest.Host=="script.googleusercontent.com"
       ?await client.GetStringAsync(dest):await res.EnsureSuccessStatusCode().Content.ReadAsStringAsync();
      JsonDocument.Parse(result).Dispose();
     }catch{result="{\"error\":\"Revisa internet y la URL de Nube\",\"retry\":true}";}
     if(!form.IsDisposed)web.PostWebMessageAsString(result);
    };
    web.Navigate(home+"index.html");
    await Updates.Check(form,web,false);
   }catch(Exception ex){MessageBox.Show("Comprueba Microsoft Edge WebView2 y tu perfil de Windows.\n"+ex.Message);form.Close();}
  };
  Application.Run(form);
 }
}
