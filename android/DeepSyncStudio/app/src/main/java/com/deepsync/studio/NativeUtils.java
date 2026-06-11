package com.deepsync.studio;

import android.os.Build;

public class NativeUtils {
    public static String deviceInfo() {
        return "{\"manufacturer\":\"" + Build.MANUFACTURER +
                "\",\"model\":\"" + Build.MODEL +
                "\",\"sdk\":" + Build.VERSION.SDK_INT + "}";
    }
}