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
import android.os.Handler;
import android.os.Looper;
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
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.IntentFilter;
import android.content.pm.PackageInstaller;
import android.provider.Settings;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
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
    static final int REQ_NTF = 13;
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
        s.setSupportZoom(true);              // two fingers enlarge the mushaf page (ui2.js waits for it)
        s.setBuiltInZoomControls(true);
        s.setDisplayZoomControls(false);
        s.setTextZoom(100);                  // the program has its own large letters: a large system font made the menus longer than the screen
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

            /** the system ended the page's own process to free memory: the program opens again, the app does not close */
            @Override
            public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) {
                if (v == web) { root.removeView(web); web.destroy(); web = null; recreate(); }
                return true;
            }

            @Override
            public void onPageStarted(WebView v, String url, Bitmap icon) { if (v == web) sound = false; if (immersiveOn) hideStatusBar(false); }   // a reload never leaves the status bar hidden

            @Override
            public void onPageFinished(WebView v, String url) { if (v == web) v.evaluateJavascript(HEAR, null); }

            @Override
            public void onPageCommitVisible(WebView v, String url) { if (v == web) v.evaluateJavascript(HEAR, null); }   // the page may be in use long before all its files have come

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
                return serveLib(req);
            }
        });
        ServiceWorkerController.getInstance().setServiceWorkerClient(new ServiceWorkerClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebResourceRequest req) { return serveLib(req); }
        });
        web.addJavascriptInterface(lib = new Lib(), "MusahhihLib");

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

            // the page's own notices and questions, with Arabic buttons whatever the phone's language, and without the site's address above them
            @Override
            public boolean onJsAlert(WebView v, String url, String message, android.webkit.JsResult r) { return pageSays(url, message, r, false); }
            @Override
            public boolean onJsConfirm(WebView v, String url, String message, android.webkit.JsResult r) { return pageSays(url, message, r, true); }

            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (pendingFiles != null) pendingFiles.onReceiveValue(null);
                pendingFiles = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                // «ملفات كتبي» takes many files in one go (his ask Dec 23): thirty parts of one book are picked together
                boolean many = p != null && p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE;
                if (many) i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                try {
                    startActivityForResult(Intent.createChooser(i, many ? "اختر الملفات" : "اختر الملف"), REQ_FILE);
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

        // a window that Android closed and opens again keeps the intent it was first opened with: the reminder of then does not take him from his place now
        String w = saved == null ? wirdOf(getIntent()) : null; boolean all = saved == null && kullOf(getIntent());
        if (saved == null || w != null || web.restoreState(saved) == null) web.loadUrl(all ? HOME + "?kull=1" : w != null && !w.isEmpty() ? HOME + "?wird=" + w : HOME);
        WirdAlarm.schedule(this);
        if (saved == null) Own.sweep(getApplicationContext());
        RecService.kick(getApplicationContext());   // recitations asked for earlier and not finished
    }

    /** false = Android shows its own box, as it does for any other site */
    boolean pageSays(String url, String message, final android.webkit.JsResult r, boolean ask) {
        Uri u = url == null ? null : Uri.parse(url);
        if (u == null || !OWN_HOST.equalsIgnoreCase(u.getHost()) || isFinishing() || isDestroyed()) return false;
        try {
            android.app.AlertDialog.Builder b = new android.app.AlertDialog.Builder(this).setMessage(message)
                    .setPositiveButton("حسنًا", (d, i) -> r.confirm()).setOnCancelListener(d -> r.cancel());
            if (ask) b.setNegativeButton("إلغاء", (d, i) -> r.cancel());
            android.app.AlertDialog d = b.create();
            if (d.getWindow() != null) d.getWindow().getDecorView().setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
            d.show();
            return true;
        } catch (Exception e) { return false; }
    }

    /** the link «نزِّل كل شيء» (musahhih://kull, from the page kull/ of the site): it only opens the screen; the download starts by his own press there */
    static boolean kullOf(Intent it) { Uri u = it == null ? null : it.getData(); return u != null && "musahhih".equals(u.getScheme()) && "kull".equals(u.getHost()); }

    /** the wird a reminder was tapped for ("" = just open), or null when the app was not opened from a reminder */
    static String wirdOf(Intent it) {
        if (it == null || !it.hasExtra("wird")) return null;
        String w = it.getStringExtra("wird");
        return w != null && w.matches("[a-z0-9]{0,16}") ? w : null;
    }

    @Override
    protected void onNewIntent(Intent it) {
        super.onNewIntent(it);
        setIntent(it);
        if (kullOf(it) && web != null) { web.evaluateJavascript("(function(){try{if(window.Kull){Kull.open();return 1;}}catch(e){}location.href='" + HOME + "?kull=1';})()", null); return; }
        String w = wirdOf(it);
        if (w != null && !w.isEmpty() && web != null)
            web.evaluateJavascript("(function(){try{if(typeof Himma!=='undefined'&&Himma.goWird){Himma.goWird('" + w + "');return 1;}}catch(e){}location.href='" + HOME + "?wird=" + w + "';})()", null);
    }

    // ---------- Library: the mushafs and books, downloaded once from the Internet Archive and kept on the phone ----------
    File libDir() {
        File d = getExternalFilesDir("lib");
        if (d == null) d = new File(getFilesDir(), "lib");
        d.mkdirs();
        return d;
    }

    /** "item/file name" on archive.org: no empty part and no part that is exactly "." or ".." (a name may hold two dots, as in «كلمات القرآن.. تفسير وبيان») */
    static boolean okPath(String path) {
        if (path == null || path.isEmpty() || path.length() > 600 || path.startsWith("/") || path.indexOf('\\') >= 0) return false;
        String[] parts = path.split("/", -1);
        if (parts.length < 2) return false;
        for (String part : parts) if (part.isEmpty() || part.equals(".") || part.equals("..") || part.trim().isEmpty()) return false;
        return true;
    }
    static boolean okKey(String k) { return k != null && k.matches("[A-Za-z0-9_-]{1,80}"); }

    SharedPreferences statePrefs() { return getSharedPreferences("state", Context.MODE_PRIVATE); }
    static boolean okState(String k) { return k != null && k.matches("mus\\.[A-Za-z0-9.]{1,30}"); }

    SharedPreferences libPrefs() { return getSharedPreferences("lib", Context.MODE_PRIVATE); }

    DownloadManager dm() { return (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE); }

    Lib lib;
    class Lib {
        @JavascriptInterface public String version() { return "15"; }

        // ---------- the files he picked himself (Own.java): kept by the app, so that each is picked once ----------
        /** {key: [size, name]} */
        @JavascriptInterface public String ownList() { return Own.list(getApplicationContext()); }
        /** the file just chosen in the phone's picker, known by its name and size → started | nofile | full | bad */
        @JavascriptInterface public String ownTake(String key, String name, String size) {
            if (!Own.okKey(key) || name == null) return "bad";
            long z; try { z = Long.parseLong(size); } catch (Exception e) { return "bad"; }
            Uri u = picked.get(name + "|" + z); if (u == null) return "nofile";
            return Own.take(getApplicationContext(), u, key, name, z);
        }
        @JavascriptInterface public String ownState(String key) { return Own.okKey(key) ? Own.state(getApplicationContext(), key) : "{}"; }
        @JavascriptInterface public String ownBegin(String key, String size) { try { return Own.okKey(key) ? Own.begin(getApplicationContext(), key, Long.parseLong(size)) : "bad"; } catch (Exception e) { return "bad"; } }
        @JavascriptInterface public String ownBytes(String key, String b64) { return Own.okKey(key) ? Own.bytes(key, b64) : "bad"; }
        @JavascriptInterface public String ownEnd(String key, String name, String size) { try { return Own.okKey(key) ? Own.end(getApplicationContext(), key, name, Long.parseLong(size)) : "bad"; } catch (Exception e) { return "bad"; } }
        @JavascriptInterface public void ownDel(String key) { if (Own.okKey(key)) Own.del(getApplicationContext(), key); }

        /** auto-scroll hides the phone's status bar while it runs (his ask Dec 22: nothing on the screen but the pages and its control bar) */
        @JavascriptInterface public void immersive(final boolean on) { runOnUiThread(() -> hideStatusBar(on)); }
        @JavascriptInterface public void swipeZone(final boolean on) { runOnUiThread(() -> bookEdges(on)); }

        // ---------- «عند الخطأ» ----------
        /** two short beats. The page's own navigator.vibrate does nothing while the phone is on silent (Chromium asks the ringer first), and that is when he needs it most.
         *  → ok | no (no vibrator) | fail */
        @JavascriptInterface public String buzz() {
            try {
                android.os.Vibrator v = Build.VERSION.SDK_INT >= 31 ? ((android.os.VibratorManager) getSystemService(Context.VIBRATOR_MANAGER_SERVICE)).getDefaultVibrator() : (android.os.Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
                if (v == null || !v.hasVibrator()) return "no";
                android.os.VibrationEffect fx = android.os.VibrationEffect.createWaveform(new long[]{0, 110, 80, 110}, v.hasAmplitudeControl() ? new int[]{0, 255, 0, 255} : new int[]{0, -1, 0, -1}, -1);
                // «media» is asked neither about the ringer nor about touch feedback; battery saving stops it, so there it is asked for as an alarm's
                boolean save = ((android.os.PowerManager) getSystemService(Context.POWER_SERVICE)).isPowerSaveMode();
                if (Build.VERSION.SDK_INT >= 33) v.vibrate(fx, android.os.VibrationAttributes.createForUsage(save ? android.os.VibrationAttributes.USAGE_ALARM : android.os.VibrationAttributes.USAGE_MEDIA));
                else v.vibrate(fx, new android.media.AudioAttributes.Builder().setUsage(save ? android.media.AudioAttributes.USAGE_ALARM : android.media.AudioAttributes.USAGE_MEDIA).build());
                return "ok";
            } catch (Exception e) { return "fail"; }
        }
        /** how loud the program's sound is on this phone now, 0 to 100 (0 = he hears no tone at all); -1 = not known. The ringer's silent mode does not touch it */
        @JavascriptInterface public int loud() {
            try {
                android.media.AudioManager m = (android.media.AudioManager) getSystemService(Context.AUDIO_SERVICE); int s = m.getMode() == android.media.AudioManager.MODE_IN_COMMUNICATION ? android.media.AudioManager.STREAM_VOICE_CALL : android.media.AudioManager.STREAM_MUSIC;
                return m.isStreamMute(s) ? 0 : Math.round(100f * m.getStreamVolume(s) / Math.max(1, m.getStreamMaxVolume(s)));
            } catch (Exception e) { return -1; }
        }

        // ---------- «مكتبة القرّاء» without internet (RecService) ----------
        /** {st, wifi, free, keep, got, q:[…], cur:[…], gone:[…], have:{moshaf:{n,r,k,u,c,s:[surahs],b}}} */
        @JavascriptInterface public String recInfo() { return RecService.info(getApplicationContext()); }
        /** {m, u: the source's folder, n: reciter, r: riwaya, k: kind, c: surahs it has, s:[wanted]} → ok | done | full | fail | bad */
        @JavascriptInterface public String recAdd(String json) {
            if (json == null || json.length() > 4000) return "bad";
            askNtf(); return RecService.add(getApplicationContext(), json);
        }
        private void askNtf() {
            SharedPreferences sp = getSharedPreferences("ask", MODE_PRIVATE);   // Android shows the progress only with this permission; asked once
            if (Build.VERSION.SDK_INT >= 33 && !sp.getBoolean("asked", false) && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                sp.edit().putBoolean("asked", true).apply();
                runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_NTF));
            }
        }
        @JavascriptInterface public void recCancel(int m, int s) { RecService.cancel(getApplicationContext(), m, s); }
        @JavascriptInterface public void recRemove(int m, int s) { if (m > 0) RecService.remove(getApplicationContext(), m, s); }
        @JavascriptInterface public void recPause(boolean on) { RecService.pause(getApplicationContext(), on); }
        @JavascriptInterface public void recWifi(boolean on) { RecService.wifi(getApplicationContext(), on); }

        // ---------- «نزِّل كل شيء» (Books.java): every book, mushaf and recitation, in one list, over Wi-Fi ----------
        /** the wanted list in its order (see Books) → ok | bad | full | fail */
        @JavascriptInterface public String allSet(String json) { if (json == null || json.length() > 4000000) return "bad"; askNtf(); return RecService.allSet(getApplicationContext(), json); }
        /** {on, st, wifi, free, keep, got, slow, gone, sec:[{g,z,b,n,c}], rec:{g,z,b,n,c}, cur:[…]} */
        @JavascriptInterface public String allInfo() { return RecService.allInfo(getApplicationContext()); }
        /** nothing more is brought; what is saved stays */
        @JavascriptInterface public void allStop() { RecService.allStop(getApplicationContext()); }
        /** the volumes of a Waqfeya item as they were when it was brought, [[name, size]…], for opening it without internet */
        @JavascriptInterface public String allItem(String item) { RecService.load(getApplicationContext()); return Books.item(item); }
        /** {n, b} of the Waqfeya volumes on the phone; with true they are deleted */
        @JavascriptInterface public String allWaqf(boolean delete) { RecService.load(getApplicationContext()); return Books.waqf(delete); }

        // ---------- «وِردي» reminders ----------
        /** the page's wirds and the chosen times; kept here so the reminders come even when the app is closed */
        @JavascriptInterface public String wirdSync(String items, String cfg) {
            if (items == null || cfg == null || items.length() > 200000 || cfg.length() > 2000) return "bad";
            try { new JSONArray(items); new JSONObject(cfg); } catch (Exception e) { return "bad"; }
            WirdAlarm.prefs(MainActivity.this).edit().putString("items", items).putString("cfg", cfg).apply();
            WirdAlarm.schedule(MainActivity.this);
            // asked once, when there is a wird to remind of and reminders are on
            boolean any = false;
            try { JSONArray A = new JSONArray(items); for (int i = 0; i < A.length(); i++) if (A.getJSONObject(i).optInt("on", 1) == 1) any = true; any = any && new JSONObject(cfg).optInt("on", 1) == 1; } catch (Exception ignored) { any = false; }
            SharedPreferences sp = getSharedPreferences("ask", MODE_PRIVATE);   // never in the backup: on a new phone Android has not been asked yet
            if (any && Build.VERSION.SDK_INT >= 33 && !sp.getBoolean("asked", false)
                    && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                sp.edit().putBoolean("asked", true).apply();
                runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_NTF));
            }
            return ntfState();
        }
        /** on | ask | denied | off */
        @JavascriptInterface public String ntfState() {
            if (WirdAlarm.allowed(MainActivity.this)) return "on";
            if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
                return getSharedPreferences("ask", MODE_PRIVATE).getBoolean("asked", false) ? "denied" : "ask";
            return "off";
        }
        /** asks Android for the permission, or opens this app's notification settings when Android will not ask again */
        @JavascriptInterface public String ntfAsk() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
                        && (!getSharedPreferences("ask", MODE_PRIVATE).getBoolean("asked", false) || shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS))) {
                    getSharedPreferences("ask", MODE_PRIVATE).edit().putBoolean("asked", true).apply();
                    requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_NTF);
                } else {
                    try { startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName())); }
                    catch (Exception e) { try { startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))); } catch (Exception ignored) { } }
                }
            });
            return "asked";
        }
        /** may the reminder come at its very minute? yes | no (from Android 14 on it may come late until he allows «المنبهات والتذكيرات») */
        @JavascriptInterface public String wirdExact() {
            try { return Build.VERSION.SDK_INT < 31 || ((android.app.AlarmManager) getSystemService(ALARM_SERVICE)).canScheduleExactAlarms() ? "yes" : "no"; } catch (Exception e) { return "yes"; }
        }
        /** opens Android's own screen where he allows it; the reminders are set again when he does (WirdAlarm) */
        @JavascriptInterface public String wirdExactAsk() {
            if (Build.VERSION.SDK_INT < 31) return "no";
            runOnUiThread(() -> { try { startActivity(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:" + getPackageName()))); } catch (Exception ignored) { } });
            return "asked";
        }
        /** shows today's reminder now, to try it */
        @JavascriptInterface public String wirdTest() {
            try { int n = WirdAlarm.post(MainActivity.this, "am", true); return n < 0 ? "off" : "ok"; } catch (Exception e) { return "fail"; }
        }

        // ---------- «تحديث البرنامج»: the newest musahhih.apk from the project's own GitHub releases, installed over this one ----------
        /** this app's build number (the release tag musahhih-vN carries the same N) */
        @JavascriptInterface public String appVersion() {
            try { android.content.pm.PackageInfo pi = getPackageManager().getPackageInfo(getPackageName(), 0); return String.valueOf(Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : (long) pi.versionCode); } catch (Exception e) { return "0"; }
        }
        /** downloads the new version; only this project's own release files are accepted */
        @JavascriptInterface public String update(String url) {
            if (url == null || !url.matches("https://github\\.com/AHMEDELSHEWI/wahy-quran/releases/download/musahhih-v[0-9]{1,6}/musahhih\\.apk")) return "bad";
            synchronized (MainActivity.this) { if ("dl".equals(upState)) return "busy"; upState = "dl"; upGot = 0; upTotal = -1; upErr = ""; }
            new Thread(() -> download(url)).start();
            return "started";
        }
        /** {s: idle|dl|ready|perm|install|fail, b: bytes, t: total, e: error (full = no room on the phone, date = the phone's date is wrong)} */
        @JavascriptInterface public String updateState() {
            JSONObject o = new JSONObject();
            try { o.put("s", upState); o.put("b", upGot); o.put("t", upTotal); o.put("e", upErr); } catch (Exception ignored) { }
            return o.toString();
        }
        /** opens Android's installer for the downloaded file; first asks Android to let this app install updates, if it may not yet */
        @JavascriptInterface public String installNow() {
            File f = updateFile();
            if (!f.exists() || f.length() < 10000) return "nofile";
            Quiet.cancel(MainActivity.this); Quiet.pressed(MainActivity.this);
            if (!getPackageManager().canRequestPackageInstalls()) {
                upState = "perm";
                runOnUiThread(() -> { try { startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName()))); } catch (Exception e) { openOutside(Uri.parse("package:" + getPackageName())); } });
                return "perm";
            }
            upState = "install";
            new Thread(() -> install(f)).start();
            return "install";
        }
        /** can this phone put a new version in without asking? yes | perm (once he lets this app install updates) | no (Android before 12, or it asked all the same last time) */
        @JavascriptInterface public String quietState() {
            if (Build.VERSION.SDK_INT < 31 || Quiet.refused(MainActivity.this)) return "no";
            return getPackageManager().canRequestPackageInstalls() ? "yes" : "perm";
        }
        /** the build number of the downloaded file that waits to be installed, 0 = none (the file outlives the app's process) */
        @JavascriptInterface public String waiting() { return String.valueOf(Quiet.waiting(MainActivity.this)); }
        /** a sound of the page began (1) or ended (0) */
        @JavascriptInterface public void sound(int k) { if (sound && k == 0) soundAt = android.os.SystemClock.elapsedRealtime(); sound = k == 1; }
        /** the page says it as he leaves the program with nothing going on: the waiting version goes in by itself some minutes later (Quiet) */
        @JavascriptInterface public void leaving() { idleAt = android.os.SystemClock.elapsedRealtime(); runOnUiThread(() -> { if (!visible) planQuiet(); }); }

        /** a copy of the reader's place (page, riwaya, khatmat) kept by the app itself, so it survives if the WebView storage is lost */
        // «أرسل تسجيل آخر جلسة»: the page hands over one file in pieces (a WebView can neither share nor download it), and Android's own share sheet opens
        private FileOutputStream shareOut; private File shareFile;
        @JavascriptInterface public synchronized String shareBegin(String name) {
            try {
                if (name == null || !name.matches("[A-Za-z0-9_-]{1,60}\\.[a-z0-9]{1,5}")) return "bad";
                File d = new File(getCacheDir(), "share"); d.mkdirs();
                File[] old = d.listFiles(); if (old != null) for (File f : old) f.delete();
                if (shareOut != null) shareOut.close();
                shareFile = new File(d, name); shareOut = new FileOutputStream(shareFile); return "ok";
            } catch (IOException e) { shareOut = null; return "fail"; }
        }
        @JavascriptInterface public synchronized String shareChunk(String text) {
            try { if (shareOut == null || text == null) return "fail"; shareOut.write(text.getBytes("UTF-8")); return "ok"; } catch (IOException e) { return "fail"; }
        }
        /** a piece of a picture, as base64 */
        @JavascriptInterface public synchronized String shareBytes(String b64) {
            try { if (shareOut == null || b64 == null) return "fail"; shareOut.write(android.util.Base64.decode(b64, android.util.Base64.DEFAULT)); return "ok"; } catch (Exception e) { return "fail"; }
        }
        /** words alone, to any app of messages */
        @JavascriptInterface public String shareText(String text, String title) {
            if (text == null || text.length() > 20000) return "bad";
            final Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text).putExtra(Intent.EXTRA_SUBJECT, title);
            runOnUiThread(() -> { try { startActivity(Intent.createChooser(i, title)); } catch (ActivityNotFoundException ignored) { } });
            return "ok";
        }
        @JavascriptInterface public synchronized String shareEnd(String mime, String title) {
            try {
                if (shareOut == null) return "fail"; shareOut.close(); shareOut = null;
                final Uri u = Uri.parse("content://" + getPackageName() + ".share/" + shareFile.getName());
                final Intent i = new Intent(Intent.ACTION_SEND); i.setType(mime); i.putExtra(Intent.EXTRA_STREAM, u); i.putExtra(Intent.EXTRA_SUBJECT, title);
                i.setClipData(android.content.ClipData.newRawUri(title, u)); i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                runOnUiThread(() -> { try { Intent c = Intent.createChooser(i, title); c.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); startActivity(c); } catch (ActivityNotFoundException ignored) { } });
                return "ok";
            } catch (IOException e) { return "fail"; }
        }

        @JavascriptInterface public String keep(String k, String v) {
            if (!okState(k) || v == null || v.length() > 4000000) return "bad";
            SharedPreferences.Editor e = statePrefs().edit();
            if (v.isEmpty()) e.remove(k); else e.putString(k, v);
            e.apply();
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
            if (!okKey(key) || !okPath(path)) return "bad";
            File f = new File(libDir(), key + ".pdf");
            if (f.exists()) return "done";
            SharedPreferences p = libPrefs();
            long old = p.getLong("dl_" + key, -1);
            if (old >= 0) {
                int st = stateOf(old);
                if (st == DownloadManager.STATUS_RUNNING || st == DownloadManager.STATUS_PENDING || st == DownloadManager.STATUS_PAUSED) return "running";
                dm().remove(old);
            }
            StringBuilder u = new StringBuilder("https://archive.org/download");
            for (String part : path.split("/")) u.append('/').append(Uri.encode(part));
            return enqueue(key, u.toString(), title);
        }

        /** Masahif al-Taysir: the publisher's own free PDF, saved on this phone only (never copied anywhere else). */
        @JavascriptInterface public String startUrl(String key, String url, String title) {
            if (!okKey(key) || url == null) return "bad";
            boolean tay = url.matches("https?://(www\\.)?alwa7y\\.com/downloads/[A-Za-z0-9_-]{1,60}\\.pdf");
            // the books of Sheikh Musaed al-Tayyar and Sheikh Abdullah al-Tayyar, from their own sites
            boolean web = url.matches("https://attyyar\\.org/media/document/[0-9]{4}/[0-9]{2}/[A-Za-z0-9_-]{1,60}\\.pdf")
                || url.matches("https://draltayyar\\.com/wp-content/uploads/[0-9]{4}/[A-Za-z0-9_-]{1,40}/[A-Za-z0-9_-]{1,60}\\.pdf");
            if (!tay && !web) return "bad";
            File f = new File(libDir(), key + ".pdf");
            if (f.exists()) return "done";
            SharedPreferences p = libPrefs();
            long old = p.getLong("dl_" + key, -1);
            if (old >= 0) {
                int st = stateOf(old);
                if (st == DownloadManager.STATUS_RUNNING || st == DownloadManager.STATUS_PENDING || st == DownloadManager.STATUS_PAUSED) return "running";
                dm().remove(old);
            }
            if (web) return enqueue(key, url, title);
            synchronized (MainActivity.this) { if (tayWhy.remove(key) != null) tayWarmAt = 0; }   // a retry after a wrong answer visits the site again first
            tayEnqueue(key, url.replaceFirst("^http://", "https://"), title);
            return "started";
        }

        String enqueue(String key, String url, String title) { return enqueueWith(key, url, title, null, null); }

        String enqueueWith(String key, String url, String title, String cookie, String ua) {
            SharedPreferences p = libPrefs();
            new File(libDir(), key + ".part").delete();
            DownloadManager.Request r = new DownloadManager.Request(Uri.parse(url));
            if (cookie != null && !cookie.isEmpty()) r.addRequestHeader("Cookie", cookie);
            if (ua != null && !ua.isEmpty()) r.addRequestHeader("User-Agent", ua);
            r.setTitle(title == null ? "مصحف" : title);
            r.setDescription("مكتبة مصحح التلاوة");
            r.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE);
            r.setDestinationInExternalFilesDir(MainActivity.this, "lib", key + ".part");
            r.setAllowedOverMetered(!(key.startsWith("tay_") && Books.on));   // the Taysir mushafs of «نزِّل كل شيء» wait for Wi-Fi like the rest of it
            r.setAllowedOverRoaming(false);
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
            RecService.load(getApplicationContext()); Books.drop(key);
            return "ok";
        }
    }

    volatile String upState = "idle", upErr = "";
    volatile long upGot = 0, upTotal = -1;
    static final String UP_DONE = "io.github.ahmedelshewi.musahhih.UPDATE_DONE";
    BroadcastReceiver upReceiver;

    File updateFile() { return Quiet.file(this); }

    /** is the program on the screen? (also read by Quiet when no window is left: then it is false) */
    static volatile boolean visible = false;
    volatile long idleAt = -1; boolean leftByHand = false;

    @Override
    protected void onStart() { super.onStart(); visible = true; leftByHand = false; idleAt = -1; Quiet.cancel(this); }

    @Override
    protected void onStop() {
        super.onStop(); visible = false;
        soundOn();
        // the screen only went dark: he comes back to this very page, so nothing is installed then
        android.os.PowerManager pm = (android.os.PowerManager) getSystemService(POWER_SERVICE);
        leftByHand = pm == null || pm.isInteractive();
        planQuiet();
    }

    /** onStop and the page's word (leaving) come in either order; both are needed */
    void planQuiet() {
        if (visible || !leftByHand || idleAt < 0 || pendingFiles != null || pendingMic != null || "dl".equals(upState) || "perm".equals(upState)) return;
        Quiet.plan(this);
    }

    void download(String url) {
        File part = new File(getCacheDir(), "musahhih-update.part"), done = updateFile();
        try {
            HttpURLConnection c = null; URL u = new URL(url);
            for (int hop = 0; hop < 5; hop++) {                  // GitHub sends the file from its own download host
                c = (HttpURLConnection) u.openConnection(); c.setInstanceFollowRedirects(false); c.setConnectTimeout(20000); c.setReadTimeout(30000);
                int code = c.getResponseCode();
                if (code / 100 == 3) { String loc = c.getHeaderField("Location"); c.disconnect(); u = new URL(u, loc); if (!"https".equals(u.getProtocol())) throw new IOException("http"); continue; }
                if (code != 200) throw new IOException("HTTP " + code);
                break;
            }
            upTotal = c.getContentLengthLong();
            try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(part)) {
                byte[] b = new byte[65536]; int n; long got = 0;
                while ((n = in.read(b)) > 0) { out.write(b, 0, n); got += n; upGot = got; }
            }
            c.disconnect();
            if (part.length() < 10000 || (upTotal > 0 && part.length() != upTotal)) throw new IOException("short");
            checkApk(part);
            done.delete(); if (!part.renameTo(done)) throw new IOException("rename");
            upState = "ready";
        } catch (Exception e) { part.delete(); String m = String.valueOf(e.getMessage()); upErr = Books.badClock(e) ? "date" : m.contains("ENOSPC") || m.contains("No space left") ? "full" : m; upState = "fail"; }
    }

    /** the downloaded file must be an APK of this same app with a higher build number (the release asset is about 32 KB) */
    void checkApk(File f) throws IOException {
        try (FileInputStream in = new FileInputStream(f)) { byte[] b = new byte[4]; if (in.read(b) != 4 || b[0] != 'P' || b[1] != 'K' || b[2] != 3 || b[3] != 4) throw new IOException("notapk"); }
        long theirs = Quiet.numberOf(this, f);
        if (theirs <= 0) throw new IOException("notapk");
        if (theirs <= Quiet.mine(this)) throw new IOException("older");
    }

    void install(File f) {
        try {
            listenInstall();   // before the file is handed over: put on the screen's thread it could come after Android's answer, which was then lost and no question showed (seen Dec 25 on Android 14 and 17)
            Intent cb = new Intent(UP_DONE).setPackage(getPackageName());
            int fl = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            Quiet.commit(this, f, PendingIntent.getBroadcast(this, 7, cb, fl));
        } catch (Exception e) { upErr = String.valueOf(e.getMessage()); upState = "fail"; }
    }

    /** Android answers the install here: its confirm screen is shown, then success (the app restarts) or the reason it failed */
    synchronized void listenInstall() {
        if (upReceiver != null) return;
        upReceiver = new BroadcastReceiver() {
            @Override public void onReceive(Context ctx, Intent it) {
                int st = it.getIntExtra(PackageInstaller.EXTRA_STATUS, -999);
                if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                    Quiet.asked(MainActivity.this);
                    Intent confirm = it.getParcelableExtra(Intent.EXTRA_INTENT);
                    if (confirm != null) { confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); try { startActivity(confirm); } catch (Exception e) { upErr = "confirm"; upState = "fail"; } }
                } else if (st == PackageInstaller.STATUS_SUCCESS) { upState = "idle"; updateFile().delete(); }
                else { String m = it.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE); upErr = (st == PackageInstaller.STATUS_FAILURE_ABORTED ? "aborted" : String.valueOf(m)); upState = "fail"; }
            }
        };
        IntentFilter fi = new IntentFilter(UP_DONE);
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(upReceiver, fi, Context.RECEIVER_NOT_EXPORTED); else registerReceiver(upReceiver, fi);
    }

    int stateOf(long id) {
        try (Cursor c = dm().query(new DownloadManager.Query().setFilterById(id))) {
            if (c != null && c.moveToFirst()) return c.getInt(c.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS));
        } catch (Exception ignored) { }
        return -1;
    }

    static boolean isPdf(File f) {
        try (FileInputStream in = new FileInputStream(f)) { byte[] b = new byte[5]; return in.read(b) == 5 && b[0] == '%' && b[1] == 'P' && b[2] == 'D' && b[3] == 'F'; } catch (Exception e) { return false; }
    }

    // Masahif al-Taysir's site shows a short "please wait" page before its files; a hidden page of this app visits it once,
    // as a browser would, and the download then carries the same cookies and browser name
    WebView tayWarm; volatile long tayWarmAt = 0; final java.util.List<String[]> tayQueue = new java.util.ArrayList<>();
    void tayEnqueue(String key, String url, String title) {
        runOnUiThread(() -> {
            synchronized (tayQueue) { for (String[] r : tayQueue) if (r[0].equals(key)) return; tayQueue.add(new String[]{key, url, title}); }
            if (System.currentTimeMillis() - tayWarmAt < 20 * 60 * 1000L) { tayFlush(); return; }
            if (tayWarm != null) return;
            tayWarm = new WebView(MainActivity.this);
            tayWarm.getSettings().setJavaScriptEnabled(true);
            tayWarm.getSettings().setDomStorageEnabled(true);
            CookieManager.getInstance().setAcceptCookie(true);
            final android.os.Handler h = new android.os.Handler(android.os.Looper.getMainLooper());
            tayWarm.setWebViewClient(new WebViewClient() {
                @Override public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) { if (tayWarm == v) tayWarm = null; v.destroy(); return true; }   // else Android ends the app
                @Override public void onPageFinished(WebView v, String u) {
                    String t = v.getTitle();
                    if (t != null && !t.toLowerCase().contains("moment") && !t.toLowerCase().contains("wait")) h.postDelayed(MainActivity.this::tayDone, 800);
                }
            });
            tayWarm.loadUrl("https://www.alwa7y.com/downloads/");
            h.postDelayed(this::tayDone, 15000);   // at the latest
        });
    }
    void tayDone() {
        if (tayWarm == null && tayWarmAt > 0) { tayFlush(); return; }
        CookieManager.getInstance().flush(); tayWarmAt = System.currentTimeMillis();
        if (tayWarm != null) { String ua = tayWarm.getSettings().getUserAgentString(); tayUa = ua; try { tayWarm.destroy(); } catch (Exception ignored) { } tayWarm = null; }
        tayFlush();
    }
    volatile String tayUa = null;
    final java.util.Map<String, String> tayWhy = new java.util.concurrent.ConcurrentHashMap<>();
    void tayFlush() {
        java.util.List<String[]> q; synchronized (tayQueue) { q = new java.util.ArrayList<>(tayQueue); tayQueue.clear(); }
        for (String[] r : q) { try { lib.enqueueWith(r[0], r[1], r[2], CookieManager.getInstance().getCookie(r[1]), tayUa); } catch (Exception ignored) { } }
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
                if (part.exists() && part.length() > 1000 && isPdf(part) && part.renameTo(f)) {
                    p.edit().remove("dl_" + key).apply();
                    o.put("s", "done"); o.put("b", f.length()); o.put("t", f.length());
                } else {   // the site sent something else (its check page): say so, and let the next try visit the site again
                    o.put("s", "fail"); o.put("why", "notpdf"); part.delete(); tayWhy.put(key, "notpdf"); tayWarmAt = 0;
                }
            } else if (st == DownloadManager.STATUS_FAILED) {
                o.put("s", "fail");
                try { o.put("why", "r" + c.getInt(c.getColumnIndexOrThrow(DownloadManager.COLUMN_REASON))); } catch (Exception ignored) { }
            } else {
                o.put("s", "run"); if (st == DownloadManager.STATUS_PAUSED) o.put("why", "paused");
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
        boolean mine = key.startsWith("own/"); if (mine) key = key.substring(4);   // a file he picked himself: __lib/own/<key>
        java.util.regex.Matcher rec = java.util.regex.Pattern.compile("rec/([0-9]{1,8})/([0-9]{3})\\.mp3").matcher(key);   // a saved recitation: __lib/rec/<moshaf>/<surah>.mp3
        boolean snd = !mine && rec.matches(); String mime = snd || mine && key.startsWith("a_3a") ? "audio/mpeg" : "application/pdf";
        Map<String, String> h = new HashMap<>();
        h.put("Access-Control-Allow-Origin", "*");
        h.put("Cache-Control", "no-store");
        h.put("Accept-Ranges", "bytes");
        File f = snd ? RecService.file(this, Integer.parseInt(rec.group(1)), Integer.parseInt(rec.group(2))) : mine ? Own.file(this, Own.okKey(key) ? key : "-") : new File(libDir(), key + ".pdf");
        if (!(snd || mine && Own.okKey(key) || okKey(key)) || !f.exists()) {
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
                    return new WebResourceResponse(mime, null, 416, "Range Not Satisfiable", h,
                            new java.io.ByteArrayInputStream(new byte[0]));
                }
                part = true;
            } catch (Exception ignored) { from = 0; to = len - 1; part = false; }
        }
        h.put("Content-Length", String.valueOf(to - from + 1));
        if (part) h.put("Content-Range", "bytes " + from + "-" + to + "/" + len);
        try {
            return new WebResourceResponse(mime, null, part ? 206 : 200, part ? "Partial Content" : "OK", h,
                    new Slice(f, from, to - from + 1));
        } catch (IOException e) {
            return null;
        }
    }

    static class Slice extends InputStream {
        final RandomAccessFile raf; long left, lead;
        Slice(File f, long from, long n) throws IOException { raf = new RandomAccessFile(f, "r"); raf.seek(from); left = n; lead = from; }
        // WebView itself skips to the start of a requested range, though this stream already begins there: those bytes are only counted
        @Override public long skip(long n) throws IOException {
            if (n <= 0) return 0;
            if (lead > 0) { long k = Math.min(n, lead); lead -= k; return k; }
            long k = Math.min(n, left); raf.seek(raf.getFilePointer() + k); left -= k; return k;
        }
        @Override public int read() throws IOException { lead = 0; if (left <= 0) return -1; int b = raf.read(); if (b >= 0) left--; return b; }
        @Override public int read(byte[] buf, int off, int n) throws IOException {
            lead = 0;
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
        if (web != null) web.loadDataWithBaseURL(HOME, html, "text/html", "utf-8", HOME);
    }

    // ---------- a recitation goes on with the screen dark (SoundService) ----------
    /** the page's own sounds say when they begin and end, so that the app knows it at once as he leaves */
    static final String HEAR = "(function(){if(window.__snd)return;var S=window.__snd=new Set(),w=new WeakSet(),n=0,P=HTMLMediaElement.prototype,p=P.play;function t(){var k=0;S.forEach(function(a){if(a.paused||a.ended)S.delete(a);else if(!a.muted)k=1});if(k!==n){n=k;try{MusahhihLib.sound(k)}catch(e){}}}P.play=function(){var a=this;if(!w.has(a)){w.add(a);['playing','pause','ended','emptied','volumechange'].forEach(function(e){a.addEventListener(e,function(){if(!a.paused)S.add(a);t()})})}return p.apply(a,arguments)}})()";
    static volatile boolean sound = false; static volatile long soundAt = -100000;
    private final Handler sh = new Handler(Looper.getMainLooper()); private int still = 0; private boolean away = false;
    /** playing now, or between two ayat */
    static boolean sounds() { return sound || android.os.SystemClock.elapsedRealtime() - soundAt < 3000; }

    @Override
    protected void onPause() {
        super.onPause();
        soundOn();
    }
    /** as he leaves (onPause), and again when the page is out of sight: a sound may have begun under a question of Android's own */
    private void soundOn() {
        if (web == null || isFinishing() || away || !sounds()) return;
        still = 0; away = true; SoundService.start(this); sh.postDelayed(this::sounding, 20000);
    }

    /** three minutes without a sound (a pause to repeat after the sheikh is shorter) and the service ends */
    private void sounding() {
        if (!away || !SoundService.want) return;
        if (sounds()) { still = 0; SoundService s = SoundService.on; if (s != null) s.hold(); } else if (++still >= 9) { SoundService.stop(); return; }
        sh.postDelayed(this::sounding, 20000);
    }

    @Override
    protected void onResume() {
        super.onResume();
        away = false; sh.removeCallbacksAndMessages(null); SoundService.stop();
        if (web != null) web.evaluateJavascript("try{Himma.ntfChanged()}catch(e){}", null);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        super.onRequestPermissionsResult(code, perms, res);
        if (code == REQ_NTF && web != null) web.evaluateJavascript("try{Himma.ntfChanged()}catch(e){}", null);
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
        if (code != REQ_FILE) return;
        if (pendingFiles == null) {   // Android ended the program, or its page, while the files were being chosen: the page that asked for them is gone, and he is told so
            if (result == RESULT_OK && data != null && !isFinishing()) new android.app.AlertDialog.Builder(this)
                    .setMessage("لم تصل الملفات إلى البرنامج، لأن أندرويد أغلقه أثناء اختيارها ليوفر الذاكرة. ارجع إلى الموضع نفسه، واخترها مرة أخرى.")
                    .setPositiveButton("حسنًا", null).show();
            return;
        }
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
        remember(out);
        pendingFiles.onReceiveValue(out);
        pendingFiles = null;
    }

    /** the files last chosen, by name and size as the page sees them: the app copies each from its own source (Own.take) */
    final Map<String, Uri> picked = new java.util.concurrent.ConcurrentHashMap<>();
    void remember(Uri[] l) {
        if (l == null) return; picked.clear();
        for (Uri u : l) try (Cursor c = getContentResolver().query(u, new String[]{android.provider.OpenableColumns.DISPLAY_NAME, android.provider.OpenableColumns.SIZE}, null, null, null)) {
            if (c != null && c.moveToFirst() && !c.isNull(0) && !c.isNull(1)) picked.put(c.getString(0) + "|" + c.getLong(1), u);
        } catch (Exception ignored) { }
    }

    boolean immersiveOn = false;

    /** status bar hidden (a swipe from the top shows it for a moment); the navigation bar and the Back gesture stay */
    void hideStatusBar(boolean on) {
        immersiveOn = on;
        // with the status bar hidden, a phone with a camera hole would otherwise keep a black strip there (targetSdk 34 default):
        // while auto-scroll runs the page may draw beside the camera; the normal layout comes back when it closes
        if (Build.VERSION.SDK_INT >= 28) {
            try {
                WindowManager.LayoutParams lp = getWindow().getAttributes();
                lp.layoutInDisplayCutoutMode = on ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
                        : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_DEFAULT;
                getWindow().setAttributes(lp);
            } catch (Exception e) { }
        }
        try {
            if (Build.VERSION.SDK_INT >= 30) {
                android.view.WindowInsetsController c = getWindow().getInsetsController();
                if (c == null) return;
                if (on) {
                    c.setSystemBarsBehavior(android.view.WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                    c.hide(android.view.WindowInsets.Type.statusBars());
                } else c.show(android.view.WindowInsets.Type.statusBars());
            } else {
                View d = getWindow().getDecorView();
                d.setSystemUiVisibility(on ? (View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY) : 0);
            }
        } catch (Exception e) { }
    }

    boolean edgesOn = false, edgesSet = false;

    /** while a book's page is open, a finger that starts at the very edge of the screen turns the page instead of being taken as Back:
     *  the phone allows this on 200 dp of each edge, so Back still works above and below the middle */
    void bookEdges(boolean on) {
        edgesOn = on;
        if (Build.VERSION.SDK_INT < 29 || web == null) return;
        if (!edgesSet) { edgesSet = true; web.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) -> { if (r - l != or - ol || b - t != ob - ot) bookEdges(edgesOn); }); }
        java.util.List<android.graphics.Rect> z = new java.util.ArrayList<>();
        if (on) {
            float d = getResources().getDisplayMetrics().density;
            int w = web.getWidth(), h = web.getHeight(), side = Math.round(48 * d), half = Math.round(100 * d), mid = Math.round(h * 0.56f);
            z.add(new android.graphics.Rect(0, mid - half, side, mid + half));
            z.add(new android.graphics.Rect(w - side, mid - half, w, mid + half));
        }
        web.setSystemGestureExclusionRects(z);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus && immersiveOn) hideStatusBar(true);
    }

    @Override
    public void onBackPressed() {
        if (fullView != null) {
            chrome.onHideCustomView();
        } else if (web != null && web.canGoBack()) {
            web.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        away = false; sound = false; soundAt = -100000; sh.removeCallbacksAndMessages(null); SoundService.stop();
        if (upReceiver != null) { try { unregisterReceiver(upReceiver); } catch (Exception ignored) { } upReceiver = null; }
        if (tayWarm != null) { tayWarm.destroy(); tayWarm = null; }
        if (web != null) { root.removeView(web); web.destroy(); web = null; }   // the radio stops with the app
        super.onDestroy();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (web != null) web.saveState(out);
    }
}
