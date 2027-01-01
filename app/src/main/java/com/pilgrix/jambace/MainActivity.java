package com.pilgrix.jambace;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.webkit.WebViewAssetLoader;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public final class MainActivity extends Activity {
    private WebView webView;
    private WebViewAssetLoader assetLoader;

    private static final String DOWNLOAD_HOOK =
            "(function(){if(window.__jambAceAndroidDownloads)return;"
            + "window.__jambAceAndroidDownloads=true;"
            + "document.addEventListener('click',function(e){"
            + "var a=e.target.closest('a[download]');if(!a)return;"
            + "e.preventDefault();var name=a.getAttribute('download')||'jamb-ace-file';"
            + "fetch(a.href).then(function(r){if(!r.ok)throw new Error('download');return r.blob();})"
            + ".then(function(b){var fr=new FileReader();fr.onloadend=function(){"
            + "var d=String(fr.result).split(',')[1]||'';"
            + "window.AndroidDownloads.saveFile(name,b.type||'application/octet-stream',d);"
            + "};fr.readAsDataURL(b);})"
            + ".catch(function(){alert('Could not save this file. Please try again.');});"
            + "},true);})();";

    @SuppressLint({"SetJavaScriptEnabled", "JavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        getWindow().setStatusBarColor(0xFF09111E);
        getWindow().setNavigationBarColor(0xFF09111E);
        getWindow().getDecorView().setSystemUiVisibility(0);

        assetLoader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        webView = new WebView(this);
        webView.setBackgroundColor(0xFF09111E);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setVerticalScrollBarEnabled(false);
        webView.setHorizontalScrollBarEnabled(false);

        webView.getSettings().setJavaScriptEnabled(true);
        webView.getSettings().setDomStorageEnabled(true);
        webView.getSettings().setDatabaseEnabled(true);
        webView.getSettings().setAllowFileAccess(false);
        webView.getSettings().setAllowContentAccess(false);
        webView.getSettings().setSupportZoom(false);
        webView.getSettings().setBuiltInZoomControls(false);
        webView.getSettings().setSupportMultipleWindows(false);
        webView.addJavascriptInterface(new DownloadBridge(), "AndroidDownloads");

        webView.setWebChromeClient(new WebChromeClient());
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public android.webkit.WebResourceResponse shouldInterceptRequest(
                    @NonNull WebView view,
                    @NonNull WebResourceRequest request
            ) {
                return assetLoader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(
                    @NonNull WebView view,
                    @NonNull WebResourceRequest request
            ) {
                return openExternalUrl(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return openExternalUrl(Uri.parse(url));
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                view.evaluateJavascript(DOWNLOAD_HOOK, null);
            }
        });

        setContentView(webView);
        webView.loadUrl("https://appassets.androidplatform.net/assets/jambace/index.html");
    }

    private boolean openExternalUrl(Uri uri) {
        String host = uri.getHost();
        if ("appassets.androidplatform.net".equalsIgnoreCase(host)) {
            return false;
        }
        String scheme = uri.getScheme();
        if ("https".equalsIgnoreCase(scheme) || "http".equalsIgnoreCase(scheme)
                || "mailto".equalsIgnoreCase(scheme) || "tel".equalsIgnoreCase(scheme)) {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, uri));
            } catch (Exception ignored) {
                Toast.makeText(this, "No app is available to open this link.", Toast.LENGTH_SHORT).show();
            }
            return true;
        }
        return true;
    }

    private final class DownloadBridge {
        @JavascriptInterface
        public void saveFile(String requestedName, String requestedMime, String encodedData) {
            try {
                String name = requestedName == null ? "jamb-ace-download" : requestedName;
                name = name.replaceAll("[^A-Za-z0-9._-]", "_");
                if (name.length() > 120) name = name.substring(name.length() - 120);
                String mime = requestedMime == null || requestedMime.isEmpty()
                        ? "application/octet-stream" : requestedMime;
                byte[] bytes = Base64.decode(encodedData, Base64.DEFAULT);

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
                    values.put(MediaStore.MediaColumns.MIME_TYPE, mime);
                    values.put(MediaStore.MediaColumns.RELATIVE_PATH,
                            Environment.DIRECTORY_DOWNLOADS + "/JAMB ACE");
                    values.put(MediaStore.MediaColumns.IS_PENDING, 1);

                    Uri collection = MediaStore.Downloads.EXTERNAL_CONTENT_URI;
                    Uri item = getContentResolver().insert(collection, values);
                    if (item == null) throw new IllegalStateException("Download destination unavailable");

                    try (OutputStream stream = getContentResolver().openOutputStream(item)) {
                        if (stream == null) throw new IllegalStateException("Could not open download");
                        stream.write(bytes);
                    }
                    ContentValues complete = new ContentValues();
                    complete.put(MediaStore.MediaColumns.IS_PENDING, 0);
                    getContentResolver().update(item, complete, null, null);
                } else {
                    File folder = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                    if (folder == null) throw new IllegalStateException("Download folder unavailable");
                    if (!folder.exists() && !folder.mkdirs()) {
                        throw new IllegalStateException("Could not create download folder");
                    }
                    try (FileOutputStream stream = new FileOutputStream(new File(folder, name))) {
                        stream.write(bytes);
                    }
                }

                runOnUiThread(() -> Toast.makeText(MainActivity.this,
                        "File saved to Downloads / JAMB ACE", Toast.LENGTH_LONG).show());
            } catch (Exception error) {
                runOnUiThread(() -> Toast.makeText(MainActivity.this,
                        "Download failed. Please try again.", Toast.LENGTH_LONG).show());
            }
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.loadUrl("about:blank");
            webView.stopLoading();
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
