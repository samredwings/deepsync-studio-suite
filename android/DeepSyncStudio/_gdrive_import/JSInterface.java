package com.deepsync.studio;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.webkit.ValueCallback;
import android.provider.MediaStore;
import androidx.annotation.NonNull;

public class JSInterface {
    static final int FILE_CHOOSER_REQUEST_CODE = 1001;
    private final Activity activity;
    private final WebView webView;
    private ValueCallback<Uri[]> uploadMessage;

    public JSInterface(Activity activity, WebView webView) {
        this.activity = activity;
        this.webView = webView;
    }

    @JavascriptInterface
    public void pickVideo() {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.setType("video/*");
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        activity.startActivityForResult(intent, FILE_CHOOSER_REQUEST_CODE);
    }

    @JavascriptInterface
    public void pickImage() {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.setType("image/*");
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        activity.startActivityForResult(intent, FILE_CHOOSER_REQUEST_CODE);
    }

    @JavascriptInterface
    public void pickFile(String mimeType) {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.setType(mimeType != null ? mimeType : "*/*");
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        activity.startActivityForResult(intent, FILE_CHOOSER_REQUEST_CODE);
    }

    @JavascriptInterface
    public void shareFile(String filePath) {
        Intent share = new Intent(Intent.ACTION_SEND);
        share.setType("video/mp4");
        share.putExtra(Intent.EXTRA_STREAM, Uri.parse(filePath));
        activity.startActivity(Intent.createChooser(share, "Share Video"));
    }

    @JavascriptInterface
    public String getDeviceInfo() {
        return android.os.Build.MODEL + " (" + android.os.Build.VERSION.RELEASE + ")";
    }

    @JavascriptInterface
    public void log(String message) {
        android.util.Log.d("DeepSyncBridge", message);
    }
}
