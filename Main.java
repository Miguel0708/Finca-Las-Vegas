package ni.lasvegas.cosecha;
import android.app.*;
import android.content.*;
import android.webkit.*;
import android.os.*;
import android.print.*;
import java.util.*;
import java.io.*;
import java.net.*;
import org.json.*;
public class Main extends Activity{
 WebView w;
 private volatile boolean introPending;
 @JavascriptInterface public synchronized boolean takeIntro(){boolean show=introPending;introPending=false;return show;}
 @Override protected void onStop(){introPending=false;super.onStop();}
 public void onCreate(Bundle b){
 super.onCreate(b);introPending=(b==null && isTaskRoot());getWindow().setStatusBarColor(0xff103d32);getWindow().setNavigationBarColor(0xff103d32);
 w=new WebView(this);setContentView(w);
 WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setBlockNetworkLoads(true);
 w.setWebViewClient(new WebViewClient(){public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){return true;}});
 w.setWebChromeClient(new WebChromeClient());w.addJavascriptInterface(this,"Phone");w.loadUrl("file:///android_asset/index.html");
 if(b==null)w.postDelayed(new Runnable(){public void run(){checkUpdate(false);}},3500);
 }
 @Override public void onBackPressed(){
  w.evaluateJavascript("(function(){var u=document.getElementById('upgrade200');if(u){u.dispatchEvent(new Event('cancel'));return true}var m=document.getElementById('phoneMenu');if(m&&m.open){m.close();return true}return false})()",new ValueCallback<String>(){
   public void onReceiveValue(String result){if(!"true".equals(result)&&!isFinishing()&&!isDestroyed())Main.super.onBackPressed();}
  });
 }
 @JavascriptInterface public void copyKey(final String value){if(value.matches("[a-f0-9]{16}"))runOnUiThread(new Runnable(){public void run(){android.content.ClipData clip=android.content.ClipData.newPlainText("Temporal",value);android.os.PersistableBundle flags=new android.os.PersistableBundle();flags.putBoolean("android.content.extra.IS_SENSITIVE",true);clip.getDescription().setExtras(flags);((android.content.ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(clip);}});}
 @JavascriptInterface public String read(){return getPreferences(0).getString("data","null");}
 @JavascriptInterface public boolean save(String data){return getPreferences(0).edit().putString("data",data).commit();}
 @JavascriptInterface public String hash(String password,String salt)throws Exception{
 return android.util.Base64.encodeToString(javax.crypto.SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(new javax.crypto.spec.PBEKeySpec(password.toCharArray(),salt.getBytes("UTF-8"),180000,256)).getEncoded(),2);}
 @JavascriptInterface public void choose(){runOnUiThread(new Runnable(){public void run(){startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE),7);}});}
 protected void onActivityResult(int a,int b,Intent i){
  if(a==91){if(getPackageManager().canRequestPackageInstalls())installUpdate();else toastUpdate("Permiso pendiente. Vuelve a buscar actualizaciones.");return;}
 if(a==8){
  if(b==RESULT_OK)applyAddress();
  else w.evaluateJavascript("addressResult(false)",null);
  return;
 }
 if(a==7&&b==RESULT_OK)try(Scanner sc=new Scanner(getContentResolver().openInputStream(i.getData()),"UTF-8")){
 String txt=sc.useDelimiter("\\A").next();if(txt.length()>100000)throw new Exception();
 w.evaluateJavascript("ingest("+org.json.JSONObject.quote(txt)+")",null);
 }catch(Exception e){w.evaluateJavascript("alert('Archivo inválido')",null);}}
 @JavascriptInterface public void printPage(){runOnUiThread(new Runnable(){public void run(){((PrintManager)getSystemService(PRINT_SERVICE)).print("Cosecha",w.createPrintDocumentAdapter("Cosecha"),null);}});}
 @JavascriptInterface public void enable(){if(Build.VERSION.SDK_INT>=33)requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},1);}
 @JavascriptInterface public void notice(String msg){
 if(Build.VERSION.SDK_INT>=33&&checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=0)return;
 NotificationManager n=(NotificationManager)getSystemService(NOTIFICATION_SERVICE);
 n.createNotificationChannel(new NotificationChannel("avisos","Avisos",3));
 n.notify(1,new Notification.Builder(this,"avisos").setSmallIcon(android.R.drawable.ic_dialog_info).setContentTitle("Finca Las Vegas").setContentText(msg).build());}
 @JavascriptInterface public void local(final boolean old){w.post(new Runnable(){public void run(){w.loadUrl(old?"file:///android_asset/local.html":"file:///android_asset/index.html");}});}
 // Archivo independiente para que una pulsación no reescriba toda la base.
 @JavascriptInterface public String readCounts(){return getSharedPreferences("counts197",0).getString("rows","[]");}
 @JavascriptInterface public boolean writeCounts(String data){return getSharedPreferences("counts197",0).edit().putString("rows",data).commit();}
 @JavascriptInterface public String cache(){return getSharedPreferences("cloud",0).getString("state","null");}
 @JavascriptInterface public boolean store(String state,String auth,String signal){
  SharedPreferences p=getSharedPreferences("cloud",0);
  boolean changed=!p.getString("auth","").equals(auth);
  boolean ok=p.edit().putString("state",state).putString("auth",auth).putString("signal",signal).commit();
  if(changed){
   android.app.job.JobScheduler js=(android.app.job.JobScheduler)getSystemService(JOB_SCHEDULER_SERVICE);
   if(auth.isEmpty())js.cancel(7);
   else js.schedule(new android.app.job.JobInfo.Builder(7,new ComponentName(this,Poll.class)).setRequiredNetworkType(1).setPeriodic(900000).build());
  }return ok;
 }
 private String nextUrl,nextState;
 @JavascriptInterface public String address(){return getSharedPreferences("cloud",0).getString("url","");}
 @JavascriptInterface public void replaceAddress(final String url,final String state){
  runOnUiThread(new Runnable(){public void run(){
   if(!Poll.valid(url)){w.evaluateJavascript("addressResult(false)",null);return;}
   nextUrl=url;nextState=state;
   KeyguardManager km=(KeyguardManager)getSystemService(KEYGUARD_SERVICE);
   Intent intent=km.createConfirmDeviceCredentialIntent("Finca Las Vegas","Confirma el cambio de nube en este teléfono");
   if(intent!=null)startActivityForResult(intent,8);else applyAddress();
  }});
 }
 private void applyAddress(){
  boolean ok=nextUrl!=null&&getSharedPreferences("cloud",0).edit().putString("url",nextUrl)
    .putString("state",nextState).remove("auth").remove("signal").commit();
  nextUrl=nextState=null;
  if(ok)((android.app.job.JobScheduler)getSystemService(JOB_SCHEDULER_SERVICE)).cancel(7);
  w.evaluateJavascript("addressResult("+ok+")",null);
 }
 @JavascriptInterface public boolean configureUrl(String url){
  SharedPreferences p=getSharedPreferences("cloud",0);
  return Poll.valid(url)&&(url.equals(p.getString("url",""))||p.getString("url","").isEmpty())&&p.edit().putString("url",url).commit();
 }
 @JavascriptInterface public void call(final String body){
  new Thread(new Runnable(){public void run(){
   String result;
   try{result=new org.json.JSONObject(Poll.fetch(Poll.endpoint(Main.this),body)).toString();}
   catch(Exception e){result="setup".equals(e.getMessage())?"{\"error\":\"La finca todavía no está vinculada\"}":"{\"error\":\"Sin conexión o servicio indisponible\",\"retry\":true}";}
   final String data=result;
   w.post(new Runnable(){public void run(){if(!isDestroyed())w.evaluateJavascript("receive("+org.json.JSONObject.quote(data)+")",null);}});
  }}).start();
 }
 static final String repo="Miguel0708/Finca-Las-Vegas";
 static final android.net.Uri apkUri=android.net.Uri.parse("content://ni.lasvegas.cosecha.update/update.apk");
 static final String mime="application/vnd.android.package-archive";
 static File apk(Context c){return new File(c.getCacheDir(),"update.apk");}
 public static class UpdateFile extends ContentProvider{
  public boolean onCreate(){return true;}
  public String getType(android.net.Uri u){return apkUri.equals(u)?mime:null;}
  public android.database.Cursor query(android.net.Uri u,String[] cols,String s,String[] a,String order){
   if(!apkUri.equals(u))return null;
   android.database.MatrixCursor m=new android.database.MatrixCursor(new String[]{"_display_name","_size"});
   m.addRow(new Object[]{"update.apk",apk(getContext()).length()});return m;
  }
  public ParcelFileDescriptor openFile(android.net.Uri u,String mode)throws FileNotFoundException{
   if(!apkUri.equals(u)||!"r".equals(mode))throw new FileNotFoundException();
   return ParcelFileDescriptor.open(apk(getContext()),ParcelFileDescriptor.MODE_READ_ONLY);
  }
  public android.net.Uri insert(android.net.Uri u,ContentValues v){throw new UnsupportedOperationException();}
  public int delete(android.net.Uri u,String s,String[] a){throw new UnsupportedOperationException();}
  public int update(android.net.Uri u,ContentValues v,String s,String[] a){throw new UnsupportedOperationException();}
 }
 boolean checking;
 Runnable pendingUpdate;
 void updateView(String state,String message){
  if(isDestroyed()||isFinishing())return;
  w.evaluateJavascript("window.fincaUpdate({state:"+JSONObject.quote(state)+",message:"+JSONObject.quote(message)+"})",null);
 }
 @JavascriptInterface public void updateChoice(final boolean accept){
  runOnUiThread(new Runnable(){public void run(){
   Runnable task=pendingUpdate;
   pendingUpdate=null;
   if(task!=null){checking=false;if(accept)task.run();}
  }});
 }
 static int patchCode(String label){
  int at=label.lastIndexOf(" · r");
  if(at<0)return 0;
  String value=label.substring(at+4);
  return value.matches("[0-9]{1,9}")?Integer.parseInt(value):0;
 }
 void toastUpdate(String msg){android.widget.Toast.makeText(this,msg,1).show();}
 @JavascriptInterface public void updates(){runOnUiThread(new Runnable(){public void run(){checkUpdate(true);}});}
 static InputStream github(String url)throws Exception{
  HttpURLConnection c=(HttpURLConnection)new URL(url).openConnection();
  c.setConnectTimeout(12000);c.setReadTimeout(30000);c.setUseCaches(false);c.setRequestProperty("User-Agent","FincaLasVegas");
  if(c.getResponseCode()!=200||!"https".equals(c.getURL().getProtocol()))throw new IOException();
  return c.getInputStream();
 }
 static boolean newer(String version,String current){
  if(!version.matches("[0-9]{1,5}[.][0-9]{1,5}[.][0-9]{1,5}"))return false;
  String[] a=version.split("[.]"),b=current.split("[.]");
  for(int i=0;i<3;i++){int diff=Integer.parseInt(a[i])-Integer.parseInt(b[i]);if(diff!=0)return diff>0;}
  return false;
 }
 void checkUpdate(final boolean manual){
  if(isDestroyed()||isFinishing())return;
  if(checking)return;
  checking=true;if(manual)updateView("search","Buscando versiones estables y parches para Android.");
  new Thread(new Runnable(){public void run(){
   try(InputStream in=github("https://api.github.com/repos/"+repo+"/releases/latest")){
    ByteArrayOutputStream data=new ByteArrayOutputStream();byte[] buf=new byte[8192];int n;
    while((n=in.read(buf))!=-1){data.write(buf,0,n);if(data.size()>1000000)throw new IOException();}
    JSONObject release=new JSONObject(data.toString("UTF-8"));
    final android.content.pm.PackageInfo installed=getPackageManager().getPackageInfo(getPackageName(),0);
    final String current=installed.versionName;
    final String version=release.getString("tag_name").replaceFirst("^v","");
    if(release.getBoolean("draft")||release.getBoolean("prerelease")||(!newer(version,current)&&!version.equals(current))){
     finishCheck(manual?"Ya tienes la versión más reciente.":"");return;
    }
    JSONArray assets=release.getJSONArray("assets");
    final String name="FincaLasVegas-"+version+".apk";
    for(int i=0;i<assets.length();i++){
     JSONObject item=assets.getJSONObject(i);
     if(!name.equals(item.getString("name")))continue;
     final int revision=patchCode(item.optString("label",""));
     final boolean patch=version.equals(current);
     if(patch&&revision<=installed.versionCode){finishCheck(manual?"Android · Versión "+current+" con los últimos parches.":"");return;}
     final String hash=item.getString("digest"),notes=release.optString("body","");
     final int size=item.getInt("size");
     if(!hash.matches("sha256:[a-f0-9]{64}")||size<=0||size>150000000)throw new IOException();
     final String payload=new JSONObject().put("state","offer").put("current",current).put("version",version).put("size",size)
      .put("revision",revision).put("patch",patch).put("platform","Android").put("notes",notes.substring(0,Math.min(notes.length(),800))).toString();
     runOnUiThread(new Runnable(){public void run(){
      if(isDestroyed()||isFinishing())return;
      pendingUpdate=new Runnable(){public void run(){downloadUpdate("https://github.com/"+repo+"/releases/download/v"+version+"/"+name,hash,size,version,revision);}};
      w.evaluateJavascript("window.fincaUpdate("+payload+");true",new ValueCallback<String>(){public void onReceiveValue(String result){if(!"true".equals(result))updateChoice(false);}});
     }});return;
    }
    throw new IOException();
   }catch(Exception e){finishCheck(manual?"No se pudo comprobar la versión. Intenta más tarde.":"");}
  }}).start();
 }
 void finishCheck(final String msg){runOnUiThread(new Runnable(){public void run(){checking=false;if(!msg.isEmpty())updateView(msg.startsWith("No se")?"error":"ok",msg);}});}
 void downloadUpdate(final String url,final String hash,final int size,final String version,final int revision){
  checking=true;
  new Thread(new Runnable(){public void run(){
   boolean ok=false;
   try{
    java.security.MessageDigest md=java.security.MessageDigest.getInstance("SHA-256");
    File part=new File(getCacheDir(),"pending.apk");
    int total=0,last=-1;
    try(InputStream in=github(url);FileOutputStream out=new FileOutputStream(part)){
     byte[] buf=new byte[32768];int n;
     while((n=in.read(buf))!=-1){
      total+=n;if(total>size)throw new IOException();out.write(buf,0,n);md.update(buf,0,n);
      final int pct=(int)(100L*total/size);
      if(pct!=last){last=pct;runOnUiThread(new Runnable(){public void run(){if(!isDestroyed())w.evaluateJavascript("window.fincaUpdate({state:'progress',pct:"+pct+"})",null);}});}
     }
    }
    android.content.pm.PackageInfo info=getPackageManager().getPackageArchiveInfo(part.getPath(),64);
    android.content.pm.PackageInfo old=getPackageManager().getPackageInfo(getPackageName(),64);
    ok=total==size&&hash.equals("sha256:"+String.format("%064x",new java.math.BigInteger(1,md.digest())))&&info!=null&&getPackageName().equals(info.packageName)&&version.equals(info.versionName)&&(revision==0||info.versionCode==revision)&&info.versionCode>old.versionCode&&info.signatures!=null&&Arrays.equals(info.signatures,old.signatures)&&part.renameTo(apk(Main.this));
   }catch(Exception ignored){}
   final boolean valid=ok;
   runOnUiThread(new Runnable(){public void run(){
    checking=false;if(isDestroyed()||isFinishing())return;updateView("close","");
    if(valid)installUpdate();else updateView("error","Descarga incompleta o no verificada. Intenta de nuevo.");
   }});
  }}).start();
 }
 void installUpdate(){
  try{
   if(!getPackageManager().canRequestPackageInstalls()){
    toastUpdate("Permite instalar la actualización de Finca Las Vegas y regresa.");
    startActivityForResult(new Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,android.net.Uri.parse("package:"+getPackageName())),91);return;
   }
   startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(apkUri,mime).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
  }catch(Exception e){toastUpdate("No se pudo abrir el instalador de Android.");}
 }
}
