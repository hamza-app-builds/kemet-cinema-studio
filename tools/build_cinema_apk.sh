#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SDK="/opt/android-sdk"
BT="$SDK/build-tools/35.0.0"
PLATFORM="$SDK/platforms/android-35/android.jar"

WORK="$ROOT/android-app"
BUILD="$WORK/build"
ASSETS="$WORK/assets/www"

rm -rf "$BUILD" "$ASSETS"
mkdir -p "$WORK/src/com/hamza/kemet/cinema" \
         "$WORK/res/mipmap-xxxhdpi" \
         "$WORK/res/mipmap-xxhdpi" \
         "$WORK/res/values" \
         "$ASSETS/js" "$ASSETS/icons" "$ASSETS/tools" \
         "$BUILD/gen" "$BUILD/obj" "$BUILD/dex" \
         "$ROOT/downloads"

# Bundle FULL Offline+Online Cinema Studio directly inside APK assets!
cp "$ROOT/index.html" "$ROOT/styles.css" "$ROOT/manifest.webmanifest" "$ASSETS/"
cp "$ROOT"/js/*.js "$ASSETS/js/"
cp "$ROOT"/icons/* "$ASSETS/icons/"
cp "$ROOT/tools/kemet_free_gpu.ipynb" "$ASSETS/tools/"

cp "$ROOT/icons/icon-512.png" "$WORK/res/mipmap-xxxhdpi/ic_launcher.png"
cp "$ROOT/icons/icon-192.png" "$WORK/res/mipmap-xxhdpi/ic_launcher.png"

cat > "$WORK/res/values/styles.xml" <<'XML'
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="KemetCinemaTheme" parent="@android:style/Theme.Material.NoActionBar">
        <item name="android:statusBarColor">#070B14</item>
        <item name="android:navigationBarColor">#070B14</item>
        <item name="android:windowBackground">#070B14</item>
    </style>
</resources>
XML

cat > "$WORK/AndroidManifest.xml" <<'XML'
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.hamza.kemet.cinema"
    android:versionCode="5"
    android:versionName="4.0.0">

    <uses-sdk android:minSdkVersion="24" android:targetSdkVersion="35" />

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="29" />

    <uses-feature android:name="android.hardware.camera" android:required="false" />
    <uses-feature android:name="android.hardware.microphone" android:required="false" />

    <application
        android:allowBackup="true"
        android:hardwareAccelerated="true"
        android:largeHeap="true"
        android:icon="@mipmap/ic_launcher"
        android:label="كميت سينما AI"
        android:supportsRtl="true"
        android:theme="@style/KemetCinemaTheme"
        android:usesCleartextTraffic="true">

        <activity
            android:name=".MainActivity"
            android:configChanges="orientation|screenSize|keyboardHidden|smallestScreenSize|screenLayout"
            android:exported="true"
            android:launchMode="singleTop">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
XML

cat > "$WORK/src/com/hamza/kemet/cinema/MainActivity.java" <<'JAVA'
package com.hamza.kemet.cinema;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.util.Base64;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.File;
import java.io.FileOutputStream;

public class MainActivity extends Activity {
    private static final String LOCAL_APP_URL = "file:///android_asset/www/index.html";
    private static final int FILE_CHOOSER_REQ = 7001;
    private static final int PERM_REQ = 7002;

    private WebView webView;
    private ValueCallback<Uri[]> filePathCallback;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        webView = new WebView(this);
        setContentView(webView);

        WebSettings ws = webView.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setDatabaseEnabled(true);
        ws.setAllowFileAccess(true);
        ws.setAllowContentAccess(true);
        ws.setAllowFileAccessFromFileURLs(true);
        ws.setAllowUniversalAccessFromFileURLs(true);
        ws.setMediaPlaybackRequiresUserGesture(false);
        ws.setUseWideViewPort(true);
        ws.setLoadWithOverviewMode(true);
        ws.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);

        webView.addJavascriptInterface(new NativeBridge(), "KemetNative");

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                if (url.startsWith("http://") || url.startsWith("https://")) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                        return true;
                    } catch (Exception ignored) {}
                }
                return false;
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(() -> request.grant(request.getResources()));
            }

            @Override
            public boolean onShowFileChooser(WebView wv, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (filePathCallback != null) filePathCallback.onReceiveValue(null);
                filePathCallback = cb;
                try {
                    Intent i = params.createIntent();
                    startActivityForResult(i, FILE_CHOOSER_REQ);
                    return true;
                } catch (Exception e) {
                    filePathCallback = null;
                    return false;
                }
            }
        });

        webView.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String ua, String cd, String mime, long len) {
                if (url.startsWith("data:image/png")) {
                    new NativeBridge().saveBase64(url, "kemet-poster.png");
                } else if (url.startsWith("blob:")) {
                    String m = mime != null ? mime.toLowerCase() : "";
                    String fname = m.contains("mp4") ? "kemet-episode.mp4" : (m.contains("video") ? "kemet-episode.webm" : "kemet-project.json");
                    String js = "fetch('" + url + "').then(r=>r.blob()).then(b=>{const fr=new FileReader();fr.onload=()=>{KemetNative.saveBase64(fr.result, '" + fname + "');};fr.readAsDataURL(b);});";
                    webView.evaluateJavascript(js, null);
                } else if (url.startsWith("http://") || url.startsWith("https://")) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception ignored) {}
                }
            }
        });

        requestRuntimePermissions();
        webView.loadUrl(LOCAL_APP_URL);
    }

    private class NativeBridge {
        @JavascriptInterface
        public void saveBase64(String dataUrl, String filename) {
            try {
                int idx = dataUrl.indexOf("base64,");
                if (idx < 0) return;
                byte[] bytes = Base64.decode(dataUrl.substring(idx + 7), Base64.DEFAULT);
                File dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                if (!dir.exists()) dir.mkdirs();
                File out = new File(dir, System.currentTimeMillis() + "_" + filename);
                try (FileOutputStream fos = new FileOutputStream(out)) {
                    fos.write(bytes);
                }
                runOnUiThread(() -> Toast.makeText(MainActivity.this, "✅ تم الحفظ في Downloads: " + out.getName(), Toast.LENGTH_LONG).show());
            } catch (Exception e) {
                runOnUiThread(() -> Toast.makeText(MainActivity.this, "⚠️ خطأ بالحفظ: " + e.getMessage(), Toast.LENGTH_SHORT).show());
            }
        }
    }

    private void requestRuntimePermissions() {
        if (Build.VERSION.SDK_INT >= 23) {
            String[] perms = new String[]{Manifest.permission.RECORD_AUDIO, Manifest.permission.CAMERA};
            boolean need = false;
            for (String p : perms) {
                if (checkSelfPermission(p) != PackageManager.PERMISSION_GRANTED) need = true;
            }
            if (need) requestPermissions(perms, PERM_REQ);
        }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req == FILE_CHOOSER_REQ && filePathCallback != null) {
            Uri[] out = (res == RESULT_OK && data != null && data.getData() != null) ? new Uri[]{data.getData()} : null;
            filePathCallback.onReceiveValue(out);
            filePathCallback = null;
        }
        super.onActivityResult(req, res, data);
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }
}
JAVA

# Compile & Package Signed APK (bundled with FULL Offline+Online Studio!)
"$BT/aapt2" compile --dir "$WORK/res" -o "$BUILD/res.zip"
"$BT/aapt2" link -o "$BUILD/unaligned.apk" \
  -I "$PLATFORM" \
  --manifest "$WORK/AndroidManifest.xml" \
  --java "$BUILD/gen" \
  -A "$WORK/assets" \
  "$BUILD/res.zip"

javac -source 11 -target 11 -classpath "$PLATFORM" -d "$BUILD/obj" \
  "$WORK/src/com/hamza/kemet/cinema/MainActivity.java" \
  $(find "$BUILD/gen" -name "*.java")

"$BT/d8" --lib "$PLATFORM" --output "$BUILD/dex" $(find "$BUILD/obj" -name "*.class")

cd "$BUILD/dex"
zip -q -u "$BUILD/unaligned.apk" classes.dex

"$BT/zipalign" -f -p 4 "$BUILD/unaligned.apk" "$BUILD/aligned.apk"

KEYSTORE="$ROOT/kemet-cinema-release.keystore"
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkeypair -v -keystore "$KEYSTORE" -storepass kemet2026 -keypass kemet2026 \
    -alias kemetcinema -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Kemet Cinema AI, OU=Studio, O=Hamza, L=Cairo, C=EG"
fi

"$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass pass:kemet2026 --key-pass pass:kemet2026 \
  --ks-key-alias kemetcinema --out "$ROOT/downloads/kemet-cinema-ai.apk" "$BUILD/aligned.apk"

"$BT/apksigner" verify --verbose "$ROOT/downloads/kemet-cinema-ai.apk"
ls -lh "$ROOT/downloads/kemet-cinema-ai.apk"
echo "✅ SIGNED OFFLINE+ONLINE APK BUILT: $ROOT/downloads/kemet-cinema-ai.apk"
