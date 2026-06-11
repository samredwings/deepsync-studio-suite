package com.deepsync.studio;

import android.content.Context;
import android.webkit.JavascriptInterface;
import android.widget.Toast;

public class JSInterface {
    private final Context ctx;

    public JSInterface(Context c) { this.ctx = c; }

    @JavascriptInterface
    public void toast(String msg) {
        Toast.makeText(ctx, msg, Toast.LENGTH_SHORT).show();
    }

    @JavascriptInterface
    public String getDeviceInfo() {
        return NativeUtils.deviceInfo();
    }

    @JavascriptInterface
    public String getAppVersion() {
        return "1.0";
    }
}