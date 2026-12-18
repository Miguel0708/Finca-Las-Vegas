import com.android.apksig.*;import java.io.*;import java.security.*;import java.util.*;
class Sign{public static void main(String[] a)throws Exception{
char[] p="pruebas123".toCharArray();KeyStore k=KeyStore.getInstance("PKCS12");k.load(new FileInputStream("test.p12"),p);
File out=new File("../../output/FincaLasVegas.apk");
new ApkSigner.Builder(Collections.singletonList(new ApkSigner.SignerConfig.Builder("finca",(PrivateKey)k.getKey("finca",p),Collections.singletonList((java.security.cert.X509Certificate)k.getCertificate("finca"))).build())).setInputApk(new File("raw.apk")).setOutputApk(out).setV4SigningEnabled(false).build().sign();
ApkVerifier.Result r=new ApkVerifier.Builder(out).build().verify();if(!r.isVerified())throw new Exception("Firma inválida");System.out.println(r.isVerified()+" "+r.getErrors());}}
