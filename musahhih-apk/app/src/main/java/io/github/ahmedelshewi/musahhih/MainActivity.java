package io.github.ahmedelshewi.musahhih;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.app.DownloadManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.os.StatFs;
import android.webkit.JavascriptInterface;
import android.webkit.ServiceWorkerClient;
import android.webkit.ServiceWorkerController;
import android.webkit.WebResourceResponse;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.RandomAccessFile;
import java.util.HashMap;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * A thin window around the recitation corrector web page.
 * The page itself (and the private readings file the user picks) stays on
 * the phone; nothing private is packed inside this app.
 */
public class MainActivity extends Activity {

    static final String HOME = "https://ahmedelshewi.github.io/wahy-quran/musahhih/";
    static final String OWN_HOST = "ahmedelshewi.github.io";
    static final int REQ_MIC = 11;
    static final int REQ_FILE = 12;
    /** Library files saved on the phone are served to the page under this path. */
    static final String LIB_PATH = "/wahy-quran/musahhih/__lib/";

    WebView web;
    WebChromeClient chrome;
    FrameLayout root;
    PermissionRequest pendingMic;
    ValueCallback<Uri[]> pendingFiles;
    View fullView;
    WebChromeClient.CustomViewCallback fullCallback;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        root = new FrameLayout(this);
        root.setBackgroundColor(Color.WHITE);
        web = new WebView(this);
        root.addView(web, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setSupportZoom(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setUserAgentString(s.getUserAgentString() + " MusahhihApp/1");

        CookieManager cm = CookieManager.getInstance();
        cm.setAcceptCookie(true);
        cm.setAcceptThirdPartyCookies(web, true);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                Uri u = req.getUrl();
                String host = u.getHost();
                if (host != null && host.equalsIgnoreCase(OWN_HOST)) return false;
                openOutside(u);
                return true;
            }

            @Override
            public void onReceivedError(WebView v, WebResourceRequest req, WebResourceError err) {
                if (req.isForMainFrame()) showOffline();
            }

            @Override
            public void onPageStarted(WebView v, String url, Bitmap icon) { }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
                return serveLib(req);
            }
        });
        ServiceWorkerController.getInstance().setServiceWorkerClient(new ServiceWorkerClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebResourceRequest req) { return serveLib(req); }
        });
        web.addJavascriptInterface(new Lib(), "MusahhihLib");

        chrome = new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(() -> {
                    boolean wantsMic = false;
                    for (String r : request.getResources()) {
                        if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r)) wantsMic = true;
                    }
                    if (!wantsMic) { request.deny(); return; }
                    if (hasMic()) {
                        request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                    } else {
                        pendingMic = request;
                        requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_MIC);
                    }
                });
            }

            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (pendingFiles != null) pendingFiles.onReceiveValue(null);
                pendingFiles = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                try {
                    startActivityForResult(Intent.createChooser(i, "اختر الملف"), REQ_FILE);
                } catch (ActivityNotFoundException e) {
                    pendingFiles = null;
                    return false;
                }
                return true;
            }

            @Override
            public void onShowCustomView(View view, CustomViewCallback callback) {
                if (fullView != null) { callback.onCustomViewHidden(); return; }
                fullView = view;
                fullCallback = callback;
                root.addView(view, new FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
                web.setVisibility(View.GONE);
            }

            @Override
            public void onHideCustomView() {
                if (fullView == null) return;
                root.removeView(fullView);
                fullView = null;
                web.setVisibility(View.VISIBLE);
                if (fullCallback != null) fullCallback.onCustomViewHidden();
                fullCallback = null;
            }
        };
        web.setWebChromeClient(chrome);

        if (saved != null) web.restoreState(saved);
        else web.loadUrl(HOME);
    }

    // ---------- Library: the mushafs and books, downloaded once from the Internet Archive and kept on the phone ----------
    File libDir() {
        File d = getExternalFilesDir("lib");
        if (d == null) d = new File(getFilesDir(), "lib");
        d.mkdirs();
        return d;
    }

    static boolean okKey(String k) { return k != null && k.matches("[A-Za-z0-9_-]{1,80}"); }

    SharedPreferences statePrefs() { return getSharedPreferences("state", Context.MODE_PRIVATE); }
    static boolean okState(String k) { return k != null && k.matches("mus\\.[A-Za-z0-9.]{1,30}"); }

    SharedPreferences libPrefs() { return getSharedPreferences("lib", Context.MODE_PRIVATE); }

    DownloadManager dm() { return (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE); }

    class Lib {
        @JavascriptInterface public String version() { return "2"; }

        /** a copy of the reader's place (page, riwaya, khatmat) kept by the app itself, so it survives if the WebView storage is lost */
        @JavascriptInterface public String keep(String k, String v) {
            if (!okState(k) || v == null || v.length() > 300000) return "bad";
            SharedPreferences.Editor e = statePrefs().edit();
            if (v.isEmpty()) e.remove(k); else e.putString(k, v);
            e.commit();
            return "ok";
        }
        @JavascriptInterface public String kept(String k) { return okState(k) ? statePrefs().getString(k, null) : null; }
        // opens another app (only Masahif al-Taysir's) if it is installed, else its page on Google Play
        @JavascriptInterface public String openApp(String pkg) {
            if (!"com.alwa7y.mushaf.mushafapplication".equals(pkg)) return "no";
            runOnUiThread(() -> {
                Intent i = getPackageManager().getLaunchIntentForPackage(pkg);
                if (i != null) { try { startActivity(i); return; } catch (Exception ignored) { } }
                openOutside(Uri.parse("https://play.google.com/store/apps/details?id=" + pkg));
            });
            return "ok";
        }

        @JavascriptInterface public String free() {
            try { return String.valueOf(new StatFs(libDir().getPath()).getAvailableBytes()); } catch (Exception e) { return "-1"; }
        }

        /** path = "item/file name" on archive.org; only archive.org downloads are allowed. */
        @JavascriptInterface public String start(String key, String path, String title) {
            if (!okKey(key) || path == null || path.contains("..") || path.startsWith("/")) return "bad";
            File f = new File(libDir(), key + ".pdf");
            if (f.exists()) return "done";
            SharedPreferences p = libPrefs();
            long old = p.getLong("dl_" + key, -1);
            if (old >= 0) {
                int st = stateOf(old);
                if (st == DownloadManager.STATUS_RUNNING || st == DownloadManager.STATUS_PENDING || st == DownloadManager.STATUS_PAUSED) return "running";
                dm().remove(old);
            }
            new File(libDir(), key + ".part").delete();
            StringBuilder u = new StringBuilder("https://archive.org/download");
            for (String part : path.split("/")) u.append('/').append(Uri.encode(part));
            DownloadManager.Request r = new DownloadManager.Request(Uri.parse(u.toString()));
            r.setTitle(title == null ? "مصحف" : title);
            r.setDescription("مكتبة مصحح التلاوة");
            r.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE);
            r.setDestinationInExternalFilesDir(MainActivity.this, "lib", key + ".part");
            r.setAllowedOverMetered(true);
            r.setAllowedOverRoaming(true);
            long id = dm().enqueue(r);
            p.edit().putLong("dl_" + key, id).apply();
            return "started";
        }

        /** keys: JSON array; answer: {key:{s:"done|run|fail|none", b:bytes, t:total}} */
        @JavascriptInterface public String status(String keys) {
            JSONObject out = new JSONObject();
            try {
                JSONArray a = new JSONArray(keys);
                for (int i = 0; i < a.length(); i++) {
                    String k = a.getString(i);
                    if (okKey(k)) out.put(k, one(k));
                }
            } catch (Exception ignored) { }
            return out.toString();
        }

        @JavascriptInterface public String remove(String key) {
            if (!okKey(key)) return "bad";
            SharedPreferences p = libPrefs();
            long id = p.getLong("dl_" + key, -1);
            if (id >= 0) { dm().remove(id); p.edit().remove("dl_" + key).apply(); }
            new File(libDir(), key + ".part").delete();
            new File(libDir(), key + ".pdf").delete();
            return "ok";
        }
    }

    int stateOf(long id) {
        try (Cursor c = dm().query(new DownloadManager.Query().setFilterById(id))) {
            if (c != null && c.moveToFirst()) return c.getInt(c.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS));
        } catch (Exception ignored) { }
        return -1;
    }

    JSONObject one(String key) throws Exception {
        JSONObject o = new JSONObject();
        File f = new File(libDir(), key + ".pdf");
        if (f.exists()) { o.put("s", "done"); o.put("b", f.length()); o.put("t", f.length()); return o; }
        SharedPreferences p = libPrefs();
        long id = p.getLong("dl_" + key, -1);
        if (id < 0) { o.put("s", "none"); return o; }
        try (Cursor c = dm().query(new DownloadManager.Query().setFilterById(id))) {
            if (c == null || !c.moveToFirst()) { p.edit().remove("dl_" + key).apply(); o.put("s", "none"); return o; }
            int st = c.getInt(c.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS));
            long b = c.getLong(c.getColumnIndexOrThrow(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR));
            long t = c.getLong(c.getColumnIndexOrThrow(DownloadManager.COLUMN_TOTAL_SIZE_BYTES));
            o.put("b", b); o.put("t", t);
            if (st == DownloadManager.STATUS_SUCCESSFUL) {
                File part = new File(libDir(), key + ".part");
                if (part.exists() && part.length() > 1000 && part.renameTo(f)) {
                    p.edit().remove("dl_" + key).apply();
                    o.put("s", "done"); o.put("b", f.length()); o.put("t", f.length());
                } else { o.put("s", "fail"); }
            } else if (st == DownloadManager.STATUS_FAILED) {
                o.put("s", "fail");
            } else {
                o.put("s", "run");
            }
        }
        return o;
    }

    /** Serves a saved library file to the page, with byte ranges so long books open quickly. */
    WebResourceResponse serveLib(WebResourceRequest req) {
        Uri u = req.getUrl();
        if (u == null || u.getHost() == null || !u.getHost().equalsIgnoreCase(OWN_HOST)) return null;
        String path = u.getPath();
        if (path == null || !path.startsWith(LIB_PATH)) return null;
        String key = path.substring(LIB_PATH.length()).replace(".pdf", "");
        Map<String, String> h = new HashMap<>();
        h.put("Access-Control-Allow-Origin", "*");
        h.put("Cache-Control", "no-store");
        h.put("Accept-Ranges", "bytes");
        File f = new File(libDir(), key + ".pdf");
        if (!okKey(key) || !f.exists()) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", h,
                    new java.io.ByteArrayInputStream(new byte[0]));
        }
        long len = f.length(), from = 0, to = len - 1;
        boolean part = false;
        String range = null;
        Map<String, String> rq = req.getRequestHeaders();
        if (rq != null) for (Map.Entry<String, String> e : rq.entrySet()) if ("range".equalsIgnoreCase(e.getKey())) range = e.getValue();
        if (range != null && range.startsWith("bytes=")) {
            try {
                String[] ab = range.substring(6).split(",")[0].trim().split("-", -1);
                if (ab[0].isEmpty()) { from = Math.max(0, len - Long.parseLong(ab[1])); }
                else { from = Long.parseLong(ab[0]); if (ab.length > 1 && !ab[1].isEmpty()) to = Math.min(len - 1, Long.parseLong(ab[1])); }
                if (from > to || from >= len) {
                    h.put("Content-Range", "bytes */" + len);
                    return new WebResourceResponse("application/pdf", null, 416, "Range Not Satisfiable", h,
                            new java.io.ByteArrayInputStream(new byte[0]));
                }
                part = true;
            } catch (Exception ignored) { from = 0; to = len - 1; part = false; }
        }
        h.put("Content-Length", String.valueOf(to - from + 1));
        if (part) h.put("Content-Range", "bytes " + from + "-" + to + "/" + len);
        try {
            return new WebResourceResponse("application/pdf", null, part ? 206 : 200, part ? "Partial Content" : "OK", h,
                    new Slice(f, from, to - from + 1));
        } catch (IOException e) {
            return null;
        }
    }

    static class Slice extends InputStream {
        final RandomAccessFile raf; long left;
        Slice(File f, long from, long n) throws IOException { raf = new RandomAccessFile(f, "r"); raf.seek(from); left = n; }
        @Override public int read() throws IOException { if (left <= 0) return -1; int b = raf.read(); if (b >= 0) left--; return b; }
        @Override public int read(byte[] buf, int off, int n) throws IOException {
            if (left <= 0) return -1;
            int r = raf.read(buf, off, (int) Math.min(n, left));
            if (r > 0) left -= r;
            return r;
        }
        @Override public void close() throws IOException { raf.close(); }
    }

    boolean hasMic() {
        return Build.VERSION.SDK_INT < 23
                || checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
    }

    void openOutside(Uri u) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, u));
        } catch (ActivityNotFoundException ignored) { }
    }

    void showOffline() {
        String html = "<!doctype html><html dir='rtl' lang='ar'><meta name='viewport' content='width=device-width'>"
                + "<body style='font-family:sans-serif;background:#fff;color:#1d2b24;text-align:center;padding:40px 20px'>"
                + "<h2 style='color:#0F6B4A'>مُصحِّح التلاوة</h2>"
                + "<p style='font-size:19px;line-height:1.8'>يحتاج البرنامج إلى اتصال بالإنترنت أول مرة يُفتح فيها.<br>تأكَّد من الاتصال، ثم اضغط الزر.</p>"
                + "<button onclick=\"location.href='" + HOME + "'\" style='font-size:20px;padding:14px 28px;border-radius:12px;"
                + "border:0;background:#0F6B4A;color:#fff'>أعد المحاولة</button></body></html>";
        web.loadDataWithBaseURL(HOME, html, "text/html", "utf-8", HOME);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        super.onRequestPermissionsResult(code, perms, res);
        if (code == REQ_MIC && pendingMic != null) {
            if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) {
                pendingMic.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            } else {
                pendingMic.deny();
            }
            pendingMic = null;
        }
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        if (code != REQ_FILE || pendingFiles == null) return;
        Uri[] out = null;
        if (result == RESULT_OK && data != null) {
            if (data.getClipData() != null) {
                int n = data.getClipData().getItemCount();
                out = new Uri[n];
                for (int i = 0; i < n; i++) out[i] = data.getClipData().getItemAt(i).getUri();
            } else if (data.getData() != null) {
                out = new Uri[]{data.getData()};
            }
        }
        pendingFiles.onReceiveValue(out);
        pendingFiles = null;
    }

    @Override
    public void onBackPressed() {
        if (fullView != null) {
            chrome.onHideCustomView();
        } else if (web.canGoBack()) {
            web.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }
}
