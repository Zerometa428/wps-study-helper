package com.wps.learnassistant;

import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import androidx.core.content.FileProvider;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * 应用内更新下载插件。
 *
 * downloadAndInstall 在后台线程把 APK 下载到应用缓存目录,下载完成后通过
 * FileProvider 调起系统安装器(仍需用户在系统界面上确认安装)。
 * 进度通过 notifyListeners("progress", {percent, loaded, total}) 回传。
 */
@CapacitorPlugin(name = "ApkUpdater")
public class ApkUpdaterPlugin extends Plugin {

    private volatile Thread worker;
    private volatile HttpURLConnection connection;
    private volatile boolean cancelled;

    @PluginMethod
    public void getInfo(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("canInstall", canInstallPackages());
        ret.put("sdk", Build.VERSION.SDK_INT);
        call.resolve(ret);
    }

    @PluginMethod
    public void requestInstallPermission(PluginCall call) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !canInstallPackages()) {
                Intent intent = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES);
                intent.setData(Uri.parse("package:" + getContext().getPackageName()));
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(intent);
            }
            call.resolve();
        } catch (Exception e) {
            call.reject("open settings failed: " + e.getMessage());
        }
    }

    @PluginMethod
    public void cancelDownload(PluginCall call) {
        cancelled = true;
        try {
            if (connection != null) connection.disconnect();
        } catch (Exception ignored) {
        }
        Thread t = worker;
        if (t != null) t.interrupt();
        call.resolve();
    }

    @PluginMethod
    public void downloadAndInstall(final PluginCall call) {
        final String urlStr = call.getString("url");
        final String version = call.getString("version", "");
        if (urlStr == null || urlStr.isEmpty()) {
            call.reject("empty url");
            return;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !canInstallPackages()) {
            JSObject ret = new JSObject();
            ret.put("status", "need_permission");
            call.resolve(ret);
            return;
        }

        cancelled = false;
        call.setKeepAlive(true);
        final Thread t = new Thread(new Runnable() {
            @Override
            public void run() {
                String tag = version == null ? "" : version.replaceAll("[^0-9A-Za-z._-]", "");
                File target = new File(getContext().getCacheDir(),
                        "wps-update" + (tag.isEmpty() ? "" : "-" + tag) + ".apk");
                long done = 0;
                try {
                    if (target.exists() && !target.delete()) {
                        throw new Exception("cannot remove old file");
                    }
                    connection = (HttpURLConnection) new URL(urlStr).openConnection();
                    connection.setInstanceFollowRedirects(true);
                    connection.setConnectTimeout(20000);
                    connection.setReadTimeout(30000);
                    connection.setRequestProperty("User-Agent", "WPS-LearnAssistant-Updater");
                    int code = connection.getResponseCode();
                    if (code != HttpURLConnection.HTTP_OK) {
                        throw new Exception("HTTP " + code);
                    }
                    long total = connection.getContentLengthLong();
                    InputStream in = connection.getInputStream();
                    FileOutputStream out = new FileOutputStream(target);
                    byte[] buf = new byte[16384];
                    int n;
                    int lastPct = -100;
                    while ((n = in.read(buf)) != -1) {
                        if (cancelled) throw new Exception("cancelled");
                        out.write(buf, 0, n);
                        done += n;
                        int pct = total > 0 ? (int) (done * 100 / total) : -1;
                        if (pct != lastPct && (pct < 0 || pct % 2 == 0)) {
                            lastPct = pct;
                            JSObject p = new JSObject();
                            p.put("percent", pct);
                            p.put("loaded", done);
                            p.put("total", total);
                            notifyListeners("progress", p);
                        }
                    }
                    out.flush();
                    out.close();
                    in.close();
                    if (done < 100 * 1024) {
                        throw new Exception("incomplete file");
                    }
                    openInstaller(target);
                    JSObject ret = new JSObject();
                    ret.put("status", "installer");
                    ret.put("bytes", done);
                    call.resolve(ret);
                } catch (Exception e) {
                    try {
                        if (target.exists()) target.delete();
                    } catch (Exception ignored) {
                    }
                    call.reject(e.getMessage() == null ? "download failed" : e.getMessage());
                } finally {
                    try {
                        if (connection != null) connection.disconnect();
                    } catch (Exception ignored) {
                    }
                    connection = null;
                    worker = null;
                }
            }
        });
        worker = t;
        t.start();
    }

    private boolean canInstallPackages() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            return getContext().getPackageManager().canRequestPackageInstalls();
        }
        return true;
    }

    private void openInstaller(File apk) {
        Uri uri = FileProvider.getUriForFile(getContext(),
                getContext().getPackageName() + ".fileprovider", apk);
        Intent intent = new Intent(Intent.ACTION_VIEW);
        intent.setDataAndType(uri, "application/vnd.android.package-archive");
        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(intent);
    }
}
