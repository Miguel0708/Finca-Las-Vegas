using Microsoft.Web.WebView2.Core;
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
 static Updates(){http.DefaultRequestHeaders.UserAgent.ParseAdd("FincaLasVegas/2.0.0");}
 internal static bool Newer(string tag,Version current)=>
  Regex.IsMatch(tag,@"\Av[0-9]{1,5}\.[0-9]{1,5}\.[0-9]{1,5}\z") && Version.Parse(tag.Substring(1))>current;
 internal static bool Patch(string tag,Version current,int revision,int installed)=>
  tag=="v"+current.ToString(3)&&revision>installed;
 static TaskCompletionSource<bool> pending;
 internal static void Choice(bool accept)=>pending?.TrySetResult(accept);
 static Task<string> Show(CoreWebView2 web,object data)=>web.ExecuteScriptAsync("window.fincaUpdate("+JsonSerializer.Serialize(data)+");true");
 internal static async Task Check(Form owner,CoreWebView2 web,bool manual){
  if(owner.IsDisposed)return; if(busy)return;
  if(!manual)await Task.Delay(3500);
   if(busy||owner.IsDisposed)return;
   busy=true;
  string folder=null;
  void Exit(object sender,FormClosedEventArgs e)=>Choice(false);
  owner.FormClosed+=Exit;
  try{

   if(owner.IsDisposed)return;
   if(manual)await Show(web,new{state="search"});
   using var timeout=new CancellationTokenSource(TimeSpan.FromSeconds(18));
   using var json=JsonDocument.Parse(await http.GetStringAsync("https://api.github.com/repos/"+Repo+"/releases/latest",timeout.Token));
   var release=json.RootElement;
   var tag=release.GetProperty("tag_name").GetString();
   var current=typeof(Updates).Assembly.GetName().Version;
   if(owner.IsDisposed)return;
   if(release.GetProperty("prerelease").GetBoolean()||release.GetProperty("draft").GetBoolean()||(!Newer(tag,current)&&tag!="v"+current.ToString(3))){
    if(manual)await Show(web,new{state="ok",message="Versión instalada "+current.ToString(3)});return;
   }
   var name="FincaLasVegas-"+tag.Substring(1)+".exe";
   var notes=release.GetProperty("body").GetString()??"";
   foreach(var asset in release.GetProperty("assets").EnumerateArray()){
    if(asset.GetProperty("name").GetString()!=name)continue;
    var label=asset.TryGetProperty("label",out var field)?field.GetString():"";
    int.TryParse(Regex.Match(label??"", @" · r([0-9]{1,5})\z").Groups[1].Value,out int revision);
    var patch=Patch(tag,current,revision,FileVersionInfo.GetVersionInfo(Application.ExecutablePath).FilePrivatePart);
    if(!patch&&!Newer(tag,current)){
     if(manual)await Show(web,new{state="ok",message="Windows · Versión "+current.ToString(3)+" con los últimos parches."});
     return;
    }
    var digest=asset.GetProperty("digest").GetString();
    long size=asset.GetProperty("size").GetInt64();
    if(size<=0||size>300000000||!Regex.IsMatch(digest,@"\Asha256:[a-f0-9]{64}\z"))throw new InvalidDataException();
    pending=new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);
    if(await Show(web,new{state="offer",platform="Windows",current=current.ToString(3),version=tag.Substring(1),patch,revision,size,notes=notes.Substring(0,Math.Min(notes.Length,800))})!="true"||!await pending.Task)return;
    pending=null;
    manual=true;
    int last=-1;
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
      int pct=(int)(100*total/size);
      if(pct!=last){last=pct;await Show(web,new{state="progress",pct});}
     }
    }
    if(total!=size||!digest.Equals("sha256:"+Convert.ToHexString(hash.GetHashAndReset()),StringComparison.OrdinalIgnoreCase))throw new InvalidDataException();
    if(Process.Start(new ProcessStartInfo(file,"/SILENT /NORESTART /FINCAUPDATE=1"){UseShellExecute=true})==null)throw new IOException();
    folder=null;owner.Close();return;
   }
   throw new InvalidDataException();
  }catch{
   if(manual&&!owner.IsDisposed){
    await Show(web,new{state="error",message="Comprueba tu conexión y vuelve a buscar la actualización. Si el problema continúa, descarga el instalador desde GitHub."});
   }
  }finally{
   owner.FormClosed-=Exit;busy=false;pending=null;
   if(folder!=null)try{Directory.Delete(folder,true);}catch{}
  }
 }
}
