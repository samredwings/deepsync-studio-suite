package com.deepsync.studio;

import android.content.ContentResolver;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Build;

import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.face.Face;
import com.google.mlkit.vision.face.FaceDetection;
import com.google.mlkit.vision.face.FaceDetector;
import com.google.mlkit.vision.face.FaceDetectorOptions;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicReference;

public class NativeUtils {

    public static String deviceInfo() {
        return "{\"manufacturer\":\"" + Build.MANUFACTURER +
                "\",\"model\":\"" + Build.MODEL +
                "\",\"sdk\":" + Build.VERSION.SDK_INT + "}";
    }

    /** Copy a content:// uri into the app cache and return the absolute file path. */
    public static String copyUriToCache(Context context, Uri uri, String suffix) throws Exception {
        ContentResolver cr = context.getContentResolver();
        File out = new File(context.getCacheDir(),
                "import_" + System.currentTimeMillis() + (suffix == null ? "" : suffix));
        try (InputStream in = cr.openInputStream(uri);
             FileOutputStream fos = new FileOutputStream(out)) {
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) fos.write(buf, 0, n);
        }
        return out.getAbsolutePath();
    }

    /** Run ML Kit face detection on a still image path. Blocks until done. */
    public static String detectFacesSync(String imagePath) {
        try {
            Bitmap bmp = BitmapFactory.decodeFile(imagePath);
            if (bmp == null) return "{\"error\":\"decode_failed\"}";
            InputImage image = InputImage.fromBitmap(bmp, 0);
            FaceDetectorOptions options = new FaceDetectorOptions.Builder()
                    .setPerformanceMode(FaceDetectorOptions.PERFORMANCE_MODE_ACCURATE)
                    .setLandmarkMode(FaceDetectorOptions.LANDMARK_MODE_ALL)
                    .setClassificationMode(FaceDetectorOptions.CLASSIFICATION_MODE_ALL)
                    .setMinFaceSize(0.08f)
                    .enableTracking()
                    .build();
            FaceDetector detector = FaceDetection.getClient(options);

            final CountDownLatch latch = new CountDownLatch(1);
            final AtomicReference<String> result = new AtomicReference<>("{\"error\":\"unknown\"}");

            detector.process(image)
                    .addOnSuccessListener(faces -> {
                        result.set(serializeFaces(faces, bmp.getWidth(), bmp.getHeight()));
                        latch.countDown();
                    })
                    .addOnFailureListener(e -> {
                        result.set("{\"error\":\"" + safe(e.getMessage()) + "\"}");
                        latch.countDown();
                    });

            latch.await();
            return result.get();
        } catch (Exception e) {
            return "{\"error\":\"" + safe(e.getMessage()) + "\"}";
        }
    }

    private static String serializeFaces(List<Face> faces, int w, int h) {
        StringBuilder sb = new StringBuilder();
        sb.append("{\"width\":").append(w).append(",\"height\":").append(h)
          .append(",\"count\":").append(faces.size()).append(",\"faces\":[");
        for (int i = 0; i < faces.size(); i++) {
            Face f = faces.get(i);
            if (i > 0) sb.append(',');
            sb.append("{")
              .append("\"id\":").append(f.getTrackingId() == null ? -1 : f.getTrackingId())
              .append(",\"x\":").append(f.getBoundingBox().left)
              .append(",\"y\":").append(f.getBoundingBox().top)
              .append(",\"w\":").append(f.getBoundingBox().width())
              .append(",\"h\":").append(f.getBoundingBox().height())
              .append(",\"smile\":").append(f.getSmilingProbability() == null ? 0 : f.getSmilingProbability())
              .append(",\"leftEyeOpen\":").append(f.getLeftEyeOpenProbability() == null ? 0 : f.getLeftEyeOpenProbability())
              .append(",\"rightEyeOpen\":").append(f.getRightEyeOpenProbability() == null ? 0 : f.getRightEyeOpenProbability())
              .append(",\"rotY\":").append(f.getHeadEulerAngleY())
              .append(",\"rotZ\":").append(f.getHeadEulerAngleZ())
              .append("}");
        }
        sb.append("]}");
        return sb.toString();
    }

    private static String safe(String s) {
        if (s == null) return "";
        return s.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}