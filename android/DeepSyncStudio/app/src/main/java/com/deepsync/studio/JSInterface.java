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
import java.util.ArrayList;
import java.util.List;
import org.json.JSONObject;

public class JSInterface {
    
    private final Context context;
    private final WebView webView;
    
    public JSInterface(Context context, WebView webView) {
        this.context = context;
        this.webView = webView;
    }

    /**
     * Validate that a caller-supplied path stays inside one of the app's own
     * sandbox directories (internal files/cache or external app-scoped dirs).
     * Rejects path traversal and any access to arbitrary device paths.
     */
    private File requireSandboxedFile(String path) {
        if (path == null || path.isEmpty()) {
            throw new SecurityException("invalid path");
        }
        try {
            File target = new File(path).getCanonicalFile();
            String targetPath = target.getAbsolutePath();

            List<String> allowedRoots = new ArrayList<>();
            allowedRoots.add(context.getFilesDir().getCanonicalPath());
            allowedRoots.add(context.getCacheDir().getCanonicalPath());
            File extFiles = context.getExternalFilesDir(null);
            if (extFiles != null) allowedRoots.add(extFiles.getCanonicalPath());
            File extCache = context.getExternalCacheDir();
            if (extCache != null) allowedRoots.add(extCache.getCanonicalPath());

            for (String root : allowedRoots) {
                if (targetPath.equals(root) || targetPath.startsWith(root + File.separator)) {
                    return target;
                }
            }
            throw new SecurityException("path outside sandbox");
        } catch (SecurityException se) {
            throw se;
        } catch (Exception e) {
            throw new SecurityException("invalid path");
        }
    }

    private static String jsQuote(String s) {
        return JSONObject.quote(s == null ? "" : s);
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
            File sourceFile = requireSandboxedFile(sourcePath);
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
            
            final String safeName = jsQuote(fileName);
            webView.post(() ->
                webView.evaluateJavascript(
                    "window.dispatchEvent(new CustomEvent('videoSaved', " +
                    "{detail: " + safeName + "}))", null));

        } catch (Exception e) {
            final String safeErr = jsQuote(e.getMessage());
            webView.post(() ->
                webView.evaluateJavascript(
                    "window.dispatchEvent(new CustomEvent('saveError', " +
                    "{detail: " + safeErr + "}))",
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
            File safe = requireSandboxedFile(path);
            retriever.setDataSource(safe.getAbsolutePath());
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
        try {
            return requireSandboxedFile(path).exists();
        } catch (SecurityException e) {
            return false;
        }
    }

    @JavascriptInterface
    public long getFileSize(String path) {
        try {
            File f = requireSandboxedFile(path);
            return f.exists() ? f.length() : -1;
        } catch (SecurityException e) {
            return -1;
        }
    }

    @JavascriptInterface
    public void deleteFile(String path) {
        try {
            requireSandboxedFile(path).delete();
        } catch (SecurityException e) {
            // silently ignore paths outside the app sandbox
        }
    }

    @JavascriptInterface
    public void openUrlInBrowser(String url) {
        if (url == null) return;
        String lower = url.toLowerCase();
        if (!lower.startsWith("https://") && !lower.startsWith("http://")) {
            // Only http(s) URLs are allowed; reject intent:, javascript:, file:, etc.
            return;
        }
        Uri uri = Uri.parse(url);
        String scheme = uri.getScheme();
        if (scheme == null
            || !(scheme.equalsIgnoreCase("http") || scheme.equalsIgnoreCase("https"))) {
            return;
        }
        Intent intent = new Intent(Intent.ACTION_VIEW, uri);
        intent.addCategory(Intent.CATEGORY_BROWSABLE);
        // Prevent implicit intents from resolving to non-browser components
        intent.setSelector(new Intent(Intent.ACTION_VIEW, Uri.parse("https://")));
        try {
            context.startActivity(intent);
        } catch (Exception ignored) {
        }
    }
}
