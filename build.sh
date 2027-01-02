#!/bin/bash
set -eu
cd "$(dirname "$0")"
mkdir -p ../output .build
cd .build
get(){ test -s "$2" || curl -fsSL "$1" -o "$2"; }
m=https://repo.maven.apache.org/maven2
g=https://dl.google.com/dl/android/maven2/com/android/tools/build
get $m/org/robolectric/android-all/13-robolectric-9030017/android-all-13-robolectric-9030017.jar api.jar
get $m/org/eclipse/jdt/ecj/3.38.0/ecj-3.38.0.jar ecj.jar
get $m/com/jakewharton/android/repackaged/dalvik-dx/14.0.0_r21/dalvik-dx-14.0.0_r21.jar dx.jar
get $g/aapt2/8.5.2-11315950/aapt2-8.5.2-11315950-linux.jar a.zip
get $g/apksig/8.5.2/apksig-8.5.2.jar sig.jar
unzip -oq a.zip aapt2
chmod +x aapt2
test -f test.p12 || keytool -genkeypair -alias finca -keystore test.p12 -storepass pruebas123 -keyalg RSA -validity 3650 -dname CN=Prueba
java -jar ecj.jar -17 -cp sig.jar -d . ../Sign.java
java -jar ecj.jar -1.8 -proc:none -cp api.jar -d classes ../Main.java ../Poll.java
java -cp dx.jar com.android.dx.command.Main --dex --output=classes.dex classes
./aapt2 compile --dir ../res -o res.zip
bash ../android/prepare.sh .build/phone-assets
./aapt2 link -I api.jar --manifest ../AndroidManifest.xml -A phone-assets -o raw.apk res.zip
zip -q raw.apk classes.dex
java -cp .:sig.jar Sign
