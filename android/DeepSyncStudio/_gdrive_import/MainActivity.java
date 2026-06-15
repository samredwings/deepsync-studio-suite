package com.deepsync.studio;

import android.annotation.SuppressLint;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import androidx.appcompat.app.AppCompatActivity;
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;

public class MainActivity extends AppCompatActivity {

    private WebView webView;
    private SwipeRefreshLayout swipeRefresh;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        swipeRefresh = findViewById(R.id.swipe_refresh);
        webView = findViewById(R.id.webview);

        // --- WebView Configuration ---
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);

        // Enable hardware acceleration for video/canvas
        webView.setLayerType(WebView.LAYER_TYPE_HARDWARE, null);

        // --- JavaScript Interface Bridge ---
        webView.addJavascriptInterface(new JSInterface(this, webView), "NativeBridge");

        // --- WebViewClient ---
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return false;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                swipeRefresh.setRefreshing(false);
                // Inject capability flags into JS
                view.evaluateJavascript(
                    "window.ANDROID_NATIVE = true;" +
                    "window.HAS_CAMERA = " + hasCamera() + ";" +
                    "window.HAS_STORAGE = true;", null);
            }
        });

        // --- Chrome DevTools for debugging ---
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);

        // --- Swipe to refresh ---
        swipeRefresh.setOnRefreshListener(() -> webView.reload());

        // --- Load the app ---
        webView.loadUrl("file:///android_asset/index.html");
    }

    private boolean hasCamera() {
        return getPackageManager().hasSystemFeature("android.hardware.camera");
    }

    @Override
    public void onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        // Forward file picker results to WebView
        if (requestCode == JSInterface.FILE_CHOOSER_REQUEST_CODE) {
            // handled in JSInterface
        }
    }
}
