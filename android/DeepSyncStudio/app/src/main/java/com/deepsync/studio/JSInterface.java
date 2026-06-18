package com.deepsync.studio;

import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.media.MediaMetadataRetriever;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.Toast;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;

public class JSInterface {
    
    private final Context context;
    private final WebView webView;
    
    public JSInterface(Context context, WebView webView) {
        this.context = context;
        this.webView = webView;
    }

    @JavascriptInterface
    public void showToast(String message) {
        Toast.makeText(context, message, Toast.LENGTH_SHORT).show();
    }

    @JavascriptInterface
    public String getAppPath() {
        return context.getFilesDir().getAbsolutePath();
    }

    @JavascriptInterface
    public String getCachePath() {
        return context.getCacheDir().getAbsolutePath();
    }

    @JavascriptInterface
    public String getExternalPath() {
        File dir = context.getExternalFilesDir(null);
        if (dir != null) return dir.getAbsolutePath();
        return context.getFilesDir().getAbsolutePath();
    }

    @JavascriptInterface
    public int getApiLevel() {
        return Build.VERSION.SDK_INT;
    }

    @JavascriptInterface
    public void saveVideo(String sourcePath, String fileName) {
        try {
            File sourceFile = new File(sourcePath);
            File destDir;
            
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues values = new ContentValues();
                values.put(MediaStore.Video.Media.DISPLAY_NAME, fileName);
                values.put(MediaStore.Video.Media.MIME_TYPE, "video/mp4");
                values.put(MediaStore.Video.Media.RELATIVE_PATH, 
                    Environment.DIRECTORY_MOVIES + "/DeepSync");
                
                Uri uri = context.getContentResolver().insert(
                    MediaStore.Video.Media.EXTERNAL_CONTENT_URI, values);
                    
                if (uri != null) {
                    InputStream in = new java.io.FileInputStream(sourceFile);
                    java.io.OutputStream out = 
                        context.getContentResolver().openOutputStream(uri);
                    byte[] buf = new byte[8192];
                    int len;
                    while ((len = in.read(buf)) > 0) out.write(buf, 0, len);
                    in.close();
                    out.close();
                }
            } else {
                destDir = new File(
                    Environment.getExternalStoragePublicDirectory(
                        Environment.DIRECTORY_MOVIES), "DeepSync");
                destDir.mkdirs();
                File dest = new File(destDir, fileName);
                java.nio.file.Files.copy(
                    sourceFile.toPath(), dest.toPath());
                    
                MediaScannerConnection.scanFile(context, 
                    new String[]{dest.getAbsolutePath()}, null, null);
            }
            
            webView.post(() -> 
                webView.evaluateJavascript(
                    "window.dispatchEvent(new CustomEvent('videoSaved', " +
                    "{detail: '" + fileName + "'}))", null));
                    
        } catch (Exception e) {
            webView.post(() -> 
                webView.evaluateJavascript(
                    "window.dispatchEvent(new CustomEvent('saveError', " +
                    "{detail: '" + e.getMessage().replace("'", "\\'") + "'}))", 
                    null));
        }
    }

    @JavascriptInterface
    public void pickVideo() {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.setType("video/*");
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        if (context instanceof MainActivity) {
            ((MainActivity) context).startActivityForResult(intent, MainActivity.REQUEST_PICK_VIDEO);
        }
    }

    @JavascriptInterface
    public void pickImage() {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.setType("image/*");
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        if (context instanceof MainActivity) {
            ((MainActivity) context).startActivityForResult(intent, MainActivity.REQUEST_PICK_IMAGE);
        }
    }

    @JavascriptInterface
    public String detectFaces(String imagePath) {
        return NativeUtils.detectFacesSync(imagePath);
    }

    @JavascriptInterface
    public String deviceInfo() {
        return NativeUtils.deviceInfo();
    }

    @JavascriptInterface
    public String getVideoInfo(String path) {
        MediaMetadataRetriever retriever = new MediaMetadataRetriever();
        try {
            retriever.setDataSource(path);
            String duration = retriever.extractMetadata(
                MediaMetadataRetriever.METADATA_KEY_DURATION);
            String width = retriever.extractMetadata(
                MediaMetadataRetriever.METADATA_KEY_VIDEO_WIDTH);
            String height = retriever.extractMetadata(
                MediaMetadataRetriever.METADATA_KEY_VIDEO_HEIGHT);
            String rotation = retriever.extractMetadata(
                MediaMetadataRetriever.METADATA_KEY_VIDEO_ROTATION);
            String fps = retriever.extractMetadata(
                MediaMetadataRetriever.METADATA_KEY_CAPTURE_FRAMERATE);
            
            return "{\"duration\":" + duration + 
                   ",\"width\":" + width + 
                   ",\"height\":" + height + 
                   ",\"rotation\":" + rotation + 
                   ",\"fps\":" + (fps != null ? fps : "30") + "}";
        } catch (Exception e) {
            return "{\"error\":\"" + e.getMessage().replace("\"", "\\\"") + "\"}";
        } finally {
            retriever.release();
        }
    }

    @JavascriptInterface
    public boolean fileExists(String path) {
        return new File(path).exists();
    }

    @JavascriptInterface
    public long getFileSize(String path) {
        File f = new File(path);
        return f.exists() ? f.length() : -1;
    }

    @JavascriptInterface
    public void deleteFile(String path) {
        new File(path).delete();
    }

    @JavascriptInterface
    public void openUrlInBrowser(String url) {
        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
        context.startActivity(intent);
    }
}
