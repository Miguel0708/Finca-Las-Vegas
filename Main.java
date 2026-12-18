package ni.lasvegas.cosecha;
import android.app.*;
import android.content.*;
import android.webkit.*;
import android.os.*;
import android.print.*;
import java.util.*;
public class Main extends Activity{
 WebView w;
 public void onCreate(Bundle b){
 super.onCreate(b);getWindow().setStatusBarColor(0xff123c31);
 w=new WebView(this);setContentView(w);
 WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setBlockNetworkLoads(true);
 w.setWebViewClient(new WebViewClient(){public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){return true;}});
 w.setWebChromeClient(new WebChromeClient());w.addJavascriptInterface(this,"Phone");w.loadUrl("file:///android_asset/index.html");
 }
 @JavascriptInterface public String read(){return getPreferences(0).getString("data","null");}
 @JavascriptInterface public boolean save(String data){return getPreferences(0).edit().putString("data",data).commit();}
 @JavascriptInterface public String hash(String password,String salt)throws Exception{
 return android.util.Base64.encodeToString(javax.crypto.SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(new javax.crypto.spec.PBEKeySpec(password.toCharArray(),salt.getBytes("UTF-8"),180000,256)).getEncoded(),2);}
 @JavascriptInterface public void choose(){runOnUiThread(new Runnable(){public void run(){startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE),7);}});}
 protected void onActivityResult(int a,int b,Intent i){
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
}
