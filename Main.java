package ni.lasvegas.cosecha;
import android.app.*;
import android.content.*;
import android.webkit.*;
import android.os.*;
import android.print.*;
import java.util.*;
public class Main extends Activity{
 WebView w;
 private volatile boolean introPending;
 @JavascriptInterface public synchronized boolean takeIntro(){boolean show=introPending;introPending=false;return show;}
 @Override protected void onStop(){introPending=false;super.onStop();}
 public void onCreate(Bundle b){
 super.onCreate(b);introPending=(b==null && isTaskRoot());getWindow().setStatusBarColor(0xff73152e);
 w=new WebView(this);setContentView(w);
 WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setBlockNetworkLoads(true);
 w.setWebViewClient(new WebViewClient(){public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){return true;}});
 w.setWebChromeClient(new WebChromeClient());w.addJavascriptInterface(this,"Phone");w.loadUrl("file:///android_asset/index.html");
 }
 @JavascriptInterface public void copyKey(final String value){if(value.matches("[a-f0-9]{16}"))runOnUiThread(new Runnable(){public void run(){android.content.ClipData clip=android.content.ClipData.newPlainText("Temporal",value);android.os.PersistableBundle flags=new android.os.PersistableBundle();flags.putBoolean("android.content.extra.IS_SENSITIVE",true);clip.getDescription().setExtras(flags);((android.content.ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(clip);}});}
 @JavascriptInterface public void updates(){runOnUiThread(new Runnable(){public void run(){try{startActivity(new Intent(Intent.ACTION_VIEW,android.net.Uri.parse("https://github.com/Miguel0708/Finca-Las-Vegas/releases/latest")));}catch(Exception e){android.widget.Toast.makeText(Main.this,"Abre GitHub en tu navegador",1).show();}}});}
 @JavascriptInterface public String read(){return getPreferences(0).getString("data","null");}
 @JavascriptInterface public boolean save(String data){return getPreferences(0).edit().putString("data",data).commit();}
 @JavascriptInterface public String hash(String password,String salt)throws Exception{
 return android.util.Base64.encodeToString(javax.crypto.SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(new javax.crypto.spec.PBEKeySpec(password.toCharArray(),salt.getBytes("UTF-8"),180000,256)).getEncoded(),2);}
 @JavascriptInterface public void choose(){runOnUiThread(new Runnable(){public void run(){startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE),7);}});}
 protected void onActivityResult(int a,int b,Intent i){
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
}
