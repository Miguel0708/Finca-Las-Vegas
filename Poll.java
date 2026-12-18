package ni.lasvegas.cosecha;
import android.app.*;
import android.app.job.*;
import android.content.*;
import android.os.*;
import java.net.*;
import java.io.*;
import org.json.*;
public class Poll extends JobService{
 static String fetch(String address,String body)throws Exception{
  URL url=new URL(address);
  for(int i=0;i<3;i++){
   HttpURLConnection c=(HttpURLConnection)url.openConnection();
   c.setInstanceFollowRedirects(false);c.setConnectTimeout(12000);c.setReadTimeout(35000);c.setUseCaches(false);
   try{
    if(body!=null){
     c.setRequestMethod("POST");c.setDoOutput(true);c.setRequestProperty("Content-Type","application/json");
     try(OutputStream o=c.getOutputStream()){o.write(body.getBytes("UTF-8"));}
    }
    int status=c.getResponseCode();
    if(status==302||status==303){
     url=new URL(c.getHeaderField("Location"));
     if(!url.getProtocol().equals("https")||!url.getHost().equals("script.googleusercontent.com"))throw new IOException();
     body=null;continue;
    }
    if(status!=200)throw new IOException();
    try(java.util.Scanner sc=new java.util.Scanner(c.getInputStream(),"UTF-8")){
     return sc.useDelimiter("\\A").next().trim();
    }
   }finally{c.disconnect();}
  }throw new IOException();
 }
 static String endpoint(Context ctx)throws Exception{
  SharedPreferences p=ctx.getSharedPreferences("cloud",0);
  String url=p.getString("url","");
  if(url.isEmpty()){
   url=fetch("https://raw.githubusercontent.com/Miguel0708/Finca-Las-Vegas/main/nube.txt",null);
   if(!valid(url))throw new IOException("setup");
   p.edit().putString("url",url).commit();
  }
  if(!valid(url))throw new IOException("setup");
  return url;
 }
 static boolean valid(String url){return url.matches("https://script[.]google[.]com/macros/s/[a-zA-Z0-9_-]{20,}/exec");}
 static void notifyChange(Context ctx,String signal){
  if(Build.VERSION.SDK_INT>=33&&ctx.checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=0)return;
  String op=signal.substring(signal.indexOf('|')+1);
  String msg=op.equals("Adelanto")?"Nueva solicitud de adelanto":op.equals("Corte")?"Nuevo corte registrado":op.equals("Pago")?"Pago registrado":op.equals("settings")?"Se actualizaron las condiciones de corte":op.equals("close")?"Planilla cerrada":op.equals("record")?"Nuevo corte, solicitud o movimiento":op.equals("decide")?"Revisa la respuesta a tu solicitud":"Novedades en tu cuenta";
  NotificationManager n=(NotificationManager)ctx.getSystemService(NOTIFICATION_SERVICE);
  n.createNotificationChannel(new NotificationChannel("avisos","Avisos",3));
  n.notify(3,new Notification.Builder(ctx,"avisos").setSmallIcon(android.R.drawable.ic_dialog_info).setContentTitle("Finca Las Vegas").setContentText(msg).setAutoCancel(true).setContentIntent(PendingIntent.getActivity(ctx,0,new Intent(ctx,Main.class),PendingIntent.FLAG_IMMUTABLE)).build());
 }
 public boolean onStartJob(final JobParameters j){
  new Thread(new Runnable(){public void run(){
   try{
    SharedPreferences p=getSharedPreferences("cloud",0);String auth=p.getString("auth","");
    String address=p.getString("url","");
    if(!auth.isEmpty()&&valid(address)&&auth.equals(p.getString("auth",""))){
     JSONObject res=new JSONObject(fetch(address,auth));String s=res.getString("signal");
     if(auth.equals(p.getString("auth",""))&&!s.isEmpty()&&!s.equals(p.getString("signal",""))){
      notifyChange(Poll.this,s);p.edit().putString("signal",s).apply();
     }
    }
   }catch(Exception ignored){}finally{jobFinished(j,false);}
  }}).start();return true;
 }
 public boolean onStopJob(JobParameters j){return false;}
}
