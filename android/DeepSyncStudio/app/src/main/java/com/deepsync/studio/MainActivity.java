package com.deepsync.studio;

import android.Manifest;
import android.content.Intent;
import android.net.Uri;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

public class MainActivity extends AppCompatActivity {
    
    private WebView webView;
    private JSInterface jsInterface;
    private static final int PERMISSION_REQUEST_CODE = 100;
    public static final int REQUEST_PICK_VIDEO = 200;
    public static final int REQUEST_PICK_IMAGE = 201;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);
        
        requestPermissions();
        
        webView = findViewById(R.id.webView);
        jsInterface = new JSInterface(this, webView);
        
        setupWebView();
        
        webView.loadUrl("file:///android_asset/index.html");
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (resultCode != RESULT_OK || data == null) return;

        if (requestCode == REQUEST_PICK_VIDEO || requestCode == REQUEST_PICK_IMAGE) {
            String event = requestCode == REQUEST_PICK_VIDEO ? "videoPicked" : "imagePicked";
            try {
                Uri uri = data.getData();
                if (uri == null) return;
                String suffix = requestCode == REQUEST_PICK_VIDEO ? ".mp4" : ".jpg";
                String localPath = NativeUtils.copyUriToCache(this, uri, suffix);
                String safe = localPath.replace("\\", "\\\\").replace("'", "\\'");
                webView.evaluateJavascript(
                    "window.dispatchEvent(new CustomEvent('" + event +
                    "', {detail: {path: '" + safe + "'}}))", null);
            } catch (Exception e) {
                webView.evaluateJavascript(
                    "window.dispatchEvent(new CustomEvent('pickError', {detail: '" +
                    (e.getMessage() == null ? "" : e.getMessage().replace("'", "\\'")) + "'}))",
                    null);
            }
        }
    }

    private void setupWebView() {
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setAllowFileAccessFromFileURLs(true);
        settings.setAllowUniversalAccessFromFileURLs(true);
        
        // WebGL rendering
        settings.setJavaScriptCanOpenWindowsAutomatically(true);
        
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            settings.setSafeBrowsingEnabled(false);
        }
        
        webView.setWebChromeClient(new WebChromeClient());
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                // Inject native bridge
                view.evaluateJavascript(
                    "if(window.nativeReady) window.nativeReady();", null);
            }
        });
        
        // Add JavaScript interface
        webView.addJavascriptInterface(jsInterface, "AndroidBridge");
    }

    private void requestPermissions() {
        String[] permissions;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            permissions = new String[]{
                Manifest.permission.READ_MEDIA_VIDEO,
                Manifest.permission.READ_MEDIA_IMAGES,
                Manifest.permission.CAMERA,
                Manifest.permission.RECORD_AUDIO
            };
        } else {
            permissions = new String[]{
                Manifest.permission.READ_EXTERNAL_STORAGE,
                Manifest.permission.WRITE_EXTERNAL_STORAGE,
                Manifest.permission.CAMERA,
                Manifest.permission.RECORD_AUDIO
            };
        }
        
        boolean allGranted = true;
        for (String p : permissions) {
            if (ContextCompat.checkSelfPermission(this, p) 
                != PackageManager.PERMISSION_GRANTED) {
                allGranted = false;
                break;
            }
        }
        
        if (!allGranted) {
            ActivityCompat.requestPermissions(this, permissions, 
                PERMISSION_REQUEST_CODE);
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, 
            @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == PERMISSION_REQUEST_CODE) {
            webView.evaluateJavascript(
                "window.dispatchEvent(new CustomEvent('permissionResult', " +
                "{detail: " + (grantResults.length > 0 ? "true" : "false") + "}))", 
                null);
        }
    }

    @Override
    public void onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
