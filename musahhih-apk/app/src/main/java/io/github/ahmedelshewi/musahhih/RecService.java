package io.github.ahmedelshewi.musahhih;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import android.os.StatFs;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.RandomAccessFile;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * «مكتبة القرّاء» without internet (his ask Dec 23): whole surahs from mp3quran.net and from «تحبير»
 * (Sheikh Saber Abdel Hakam's own project, open CC0 licence, files at storage.cms.itqan.dev), straight from their servers to the phone.
 * The list of what is wanted is kept on the phone, so it goes on by itself after the app is closed, the line is cut or the phone restarts;
 * a file cut in the middle goes on from where it stopped. It stops only when done, paused by him, or when the phone is full.
 * Files: rec/<moshaf>/<surah>.mp3, with who reads it in rec/<moshaf>/meta.json.
 */
public class RecService extends Service {
    static final String CH = "rec";
    static final int NID = 41, NDONE = 42, WORKERS = 3;
    static final long KEEP = 300L * 1024 * 1024;          // room left for the phone itself
    static final Object L = new Object();

    // ---------- what is on the phone ----------
    static final class Have { String meta = "{}"; final TreeMap<Integer, Long> s = new TreeMap<>(); }
    static final class Cur { int m, s; volatile long b, t; Books.E e; }   // e: a book of «نزِّل كل شيء» (Books.java) in place of a surah
    static TreeMap<Integer, Have> have;                    // read from the folder once, then kept in step
    static JSONArray q;                                    // [{m,u,n,r,k,s:[...]}], first = now
    static final List<Cur> cur = new ArrayList<>();
    static final Set<String> gone = java.util.concurrent.ConcurrentHashMap.newKeySet();     // the source answered that it has no such file
    static volatile String st = "idle";                    // idle | run | net | wifi | full
    static volatile long got = 0;                          // bytes that came since the service started (the page works out the speed)
    static volatile RecService me;

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("rec", Context.MODE_PRIVATE); }
    static File root(Context c) { File d = c.getExternalFilesDir("rec"); if (d == null) d = new File(c.getFilesDir(), "rec"); d.mkdirs(); return d; }
    static File dir(Context c, int m) { return new File(root(c), String.valueOf(m)); }
    static String nnn(int s) { return String.format(Locale.US, "%03d", s); }
    static File file(Context c, int m, int s) { return new File(dir(c, m), nnn(s) + ".mp3"); }
    static File part(Context c, int m, int s) { return new File(dir(c, m), nnn(s) + ".part"); }
    static long free(Context c) { try { return new StatFs(root(c).getPath()).getAvailableBytes(); } catch (Exception e) { return -1; } }

    static File books(Context c) { File d = c.getExternalFilesDir("lib"); if (d == null) d = new File(c.getFilesDir(), "lib"); d.mkdirs(); return d; }   // the library's own folder, as MainActivity.libDir()
    static void load(Context c) {
        Books.load(books(c), new File(c.getFilesDir(), "kull.json"));
        synchronized (L) {
            if (have != null) return;
            TreeMap<Integer, Have> h = new TreeMap<>();
            File[] ds = root(c).listFiles();
            if (ds != null) for (File d : ds) {
                if (!d.isDirectory() || !d.getName().matches("[0-9]{1,8}")) continue;
                Have x = new Have(); File[] fs = d.listFiles();
                if (fs != null) for (File f : fs) if (f.getName().matches("[0-9]{3}\\.mp3")) x.s.put(Integer.parseInt(f.getName().substring(0, 3)), f.length());
                try { byte[] b = read(new File(d, "meta.json")); if (b != null) x.meta = new JSONObject(new String(b, StandardCharsets.UTF_8)).toString(); } catch (Exception ignored) { }
                if (!x.s.isEmpty()) h.put(Integer.parseInt(d.getName()), x);
            }
            JSONArray a; try { a = new JSONArray(prefs(c).getString("q", "[]")); } catch (Exception e) { a = new JSONArray(); }
            q = a; have = h;
        }
    }
    static byte[] read(File f) {
        if (!f.exists() || f.length() > 100000) return null;
        try (FileInputStream in = new FileInputStream(f)) { byte[] b = new byte[(int) f.length()]; int n = 0, r; while (n < b.length && (r = in.read(b, n, b.length - n)) > 0) n += r; return n == b.length ? b : null; } catch (IOException e) { return null; }
    }
    static void save(Context c) { prefs(c).edit().putString("q", q.toString()).apply(); }
    static boolean paused(Context c) { return prefs(c).getBoolean("paused", false); }
    static boolean wifiOnly(Context c) { return prefs(c).getBoolean("wifi", true); }

    // ---------- asked for by the page ----------
    static boolean okUrl(String u) { return u != null && u.matches("https://([a-z0-9-]{1,40}\\.mp3quran\\.net|storage\\.cms\\.itqan\\.dev)/([A-Za-z0-9_-]{1,60}/){1,6}"); }
    static boolean okHost(String h) { return h != null && (h.endsWith(".mp3quran.net") || h.equals("storage.cms.itqan.dev")); }

    static String add(Context c, String json) {
        load(c);
        try {
            JSONObject o = new JSONObject(json); int m = o.getInt("m"); String u = o.getString("u"); JSONArray S = o.getJSONArray("s");
            if (m <= 0 || !okUrl(u) || S.length() == 0 || S.length() > 114) return "bad";
            JSONObject meta = new JSONObject();
            meta.put("m", m).put("u", u).put("n", cut(o.optString("n"))).put("r", cut(o.optString("r"))).put("k", cut(o.optString("k"))).put("c", Math.min(114, o.optInt("c", 114)));
            synchronized (L) {
                Set<Integer> want = new HashSet<>(); JSONObject e = null;
                for (int i = 0; i < q.length(); i++) if (q.getJSONObject(i).getInt("m") == m) e = q.getJSONObject(i);
                JSONArray T = e == null ? new JSONArray() : e.getJSONArray("s");
                for (int i = 0; i < T.length(); i++) want.add(T.getInt(i));
                Have h = have.get(m);
                for (int i = 0; i < S.length(); i++) { int s = S.getInt(i); if (s < 1 || s > 114) return "bad"; gone.remove(m + ":" + s); if ((h == null || !h.s.containsKey(s)) && want.add(s)) T.put(s); }
                if (T.length() == 0) return "done";
                if (e == null) { e = new JSONObject(meta.toString()); e.put("s", T); q.put(e); }
                dir(c, m).mkdirs(); File mf = new File(dir(c, m), "meta.json");
                try (FileOutputStream out = new FileOutputStream(mf)) { out.write(meta.toString().getBytes(StandardCharsets.UTF_8)); } catch (IOException x) { return free(c) < KEEP ? "full" : "fail"; }
                if (h != null) h.meta = meta.toString();
                save(c); prefs(c).edit().putBoolean("paused", false).apply();
            }
            if ("full".equals(st)) st = "idle";
            return kick(c) ? "ok" : "fail";
        } catch (Exception e) { return "bad"; }
    }
    static String cut(String s) { return s == null ? "" : s.length() > 120 ? s.substring(0, 120) : s; }

    /** no longer wanted: s = 0 for the whole khatma, m = 0 for everything */
    static void cancel(Context c, int m, int s) {
        load(c);
        synchronized (L) {
            JSONArray n = new JSONArray();
            try {
                for (int i = 0; i < q.length(); i++) {
                    JSONObject e = q.getJSONObject(i); int em = e.getInt("m");
                    if (m != 0 && em != m) { n.put(e); continue; }
                    if (m == 0 || s == 0) { dropParts(c, em, 0); continue; }
                    JSONArray T = e.getJSONArray("s"), T2 = new JSONArray(); for (int j = 0; j < T.length(); j++) if (T.getInt(j) != s) T2.put(T.getInt(j));
                    dropParts(c, em, s);
                    if (T2.length() > 0) { e.put("s", T2); n.put(e); }
                }
            } catch (Exception ignored) { }
            q = n; save(c);
        }
        poke();
    }
    static void dropParts(Context c, int m, int s) {
        File[] fs = dir(c, m).listFiles(); if (fs == null) return;
        for (File f : fs) if (f.getName().endsWith(".part") && (s == 0 || f.getName().equals(nnn(s) + ".part"))) f.delete();
    }
    /** taken off the phone: s = 0 for the whole khatma */
    static void remove(Context c, int m, int s) {
        cancel(c, m, s);
        synchronized (L) {
            Have h = have.get(m); if (h == null) return;
            for (int n : new ArrayList<>(h.s.keySet())) if (s == 0 || n == s) { if (file(c, m, n).delete() || !file(c, m, n).exists()) h.s.remove(n); }
            if (h.s.isEmpty()) { have.remove(m); if (!queued(m)) { File[] fs = dir(c, m).listFiles(); if (fs != null) for (File f : fs) f.delete(); dir(c, m).delete(); } }
        }
        if ("full".equals(st) && free(c) > KEEP) st = "idle";
    }
    static boolean queued(int m) { for (int i = 0; i < q.length(); i++) if (q.optJSONObject(i) != null && q.optJSONObject(i).optInt("m") == m) return true; return false; }

    // ---------- «نزِّل كل شيء» ----------
    /** the whole list, over Wi-Fi only; the recitations in it are asked for one by one with add() */
    static String allSet(Context c, String json) {
        load(c); String r = Books.set(json); if (!"ok".equals(r)) return r;
        prefs(c).edit().putBoolean("paused", false).putBoolean("wifi", true).commit(); if ("full".equals(st)) st = "idle";
        return kick(c) ? "ok" : "fail";
    }
    static void allStop(Context c) { load(c); Books.stop(); poke(); }
    static String allInfo(Context c) {
        load(c);
        try {
            JSONObject o = Books.info(); boolean some; JSONObject R = o.optJSONObject("rec");
            synchronized (L) {
                some = q.length() > 0 || Books.pending();
                if (R != null) {
                    long b = 0, n = 0, w = 0; JSONArray I = R.getJSONArray("r"); Set<Integer> ids = new HashSet<>(); for (int i = 0; i < I.length(); i++) ids.add(I.getInt(i));
                    for (int m : ids) { Have h = have.get(m); if (h != null) { n += h.s.size(); for (long x : h.s.values()) b += x; } }
                    for (int i = 0; i < q.length(); i++) { JSONObject e = q.getJSONObject(i); if (ids.contains(e.getInt("m"))) w += e.getJSONArray("s").length(); }
                    synchronized (cur) { for (Cur x : cur) if (x.e == null && ids.contains(x.m)) b += x.b; }
                    R.put("b", b).put("c", n).put("n", n + w);
                }
                for (Cur x : new ArrayList<>(cur)) if (x.e == null) { String t = ""; for (int i = 0; i < q.length(); i++) if (q.getJSONObject(i).getInt("m") == x.m) t = q.getJSONObject(i).optString("r"); o.getJSONArray("cur").put(new JSONObject().put("m", x.m).put("s", x.s).put("n", t).put("b", x.b).put("z", x.t)); }
            }
            return o.put("st", !some ? "idle" : paused(c) ? "paused" : me == null && !"full".equals(st) ? "stop" : st).put("wifi", wifiOnly(c)).put("free", free(c)).put("keep", Books.KEEP).put("got", got).put("why", Books.clock ? "date" : "").toString();
        } catch (Exception e) { return "{}"; }
    }

    static void pause(Context c, boolean on) {
        load(c); prefs(c).edit().putBoolean("paused", on).commit();
        if (on) poke(); else { if ("full".equals(st)) st = "idle"; kick(c); }
    }
    static void wifi(Context c, boolean on) { prefs(c).edit().putBoolean("wifi", on).commit(); poke(); }

    static String info(Context c) {
        load(c); JSONObject o = new JSONObject();
        try {
            synchronized (L) {
                o.put("st", q.length() == 0 ? "idle" : paused(c) ? "paused" : me == null && !"full".equals(st) ? "stop" : st).put("wifi", wifiOnly(c)).put("free", free(c)).put("keep", KEEP).put("got", got).put("why", Books.clock ? "date" : "");
                o.put("q", new JSONArray(q.toString()));
                JSONArray C = new JSONArray(); synchronized (cur) { for (Cur x : cur) if (x.e == null) C.put(new JSONObject().put("m", x.m).put("s", x.s).put("b", x.b).put("t", x.t)); } o.put("cur", C);
                JSONArray G = new JSONArray(); for (String g : gone) G.put(g); o.put("gone", G);
                JSONObject H = new JSONObject();
                for (Map.Entry<Integer, Have> e : have.entrySet()) {
                    JSONObject x = new JSONObject(e.getValue().meta); JSONArray S = new JSONArray(); long b = 0;
                    for (Map.Entry<Integer, Long> y : e.getValue().s.entrySet()) { S.put(y.getKey()); b += y.getValue(); }
                    H.put(String.valueOf(e.getKey()), x.put("s", S).put("b", b));
                }
                o.put("have", H);
            }
        } catch (Exception ignored) { }
        return o.toString();
    }

    /** starts (or wakes) the service when something is wanted and nothing holds it back */
    static boolean kick(Context c) {
        load(c);
        synchronized (L) { if ((q.length() == 0 && !Books.pending()) || paused(c)) return true; }
        if (me != null) { poke(); return true; }
        try { c.startForegroundService(new Intent(c, RecService.class)); return true; } catch (Exception e) { return false; }   // Android refuses it from the background; it starts when the app is opened
    }
    static void poke() { synchronized (cur) { cur.notifyAll(); } }

    // ---------- the service ----------
    volatile boolean stop = false; Thread boss; final List<Thread> crew = new ArrayList<>();
    PowerManager.WakeLock wake; WifiManager.WifiLock wl; ConnectivityManager cm; ConnectivityManager.NetworkCallback cb;
    volatile int fails = 0;

    @Override public IBinder onBind(Intent i) { return null; }

    @Override public int onStartCommand(Intent i, int flags, int id) {
        load(this);
        try {
            Notification n = note();
            if (Build.VERSION.SDK_INT >= 34) startForeground(NID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE); else if (Build.VERSION.SDK_INT >= 29) startForeground(NID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC); else startForeground(NID, n);
        } catch (Exception e) { stopSelf(); return START_NOT_STICKY; }
        if (i != null && "pause".equals(i.getAction())) { pause(this, true); }
        if (boss == null) {
            me = this; st = "run"; got = 0;
            cm = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
            cb = new ConnectivityManager.NetworkCallback() {
                @Override public void onAvailable(Network n) { fails = 0; poke(); }
                @Override public void onCapabilitiesChanged(Network n, NetworkCapabilities x) { poke(); }
                @Override public void onLost(Network n) { poke(); }
            };
            try { cm.registerDefaultNetworkCallback(cb); } catch (Exception e) { cb = null; }
            wake = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "musahhih:rec"); wake.setReferenceCounted(false);
            wl = ((WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE)).createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "musahhih:rec"); wl.setReferenceCounted(false);
            boss = new Thread(this::run, "rec"); boss.start();
        }
        return START_STICKY;
    }

    /** net | wifi | "" when the line may be used */
    String line() {
        try {
            Network n = cm.getActiveNetwork(); NetworkCapabilities x = n == null ? null : cm.getNetworkCapabilities(n);
            if (x == null || !x.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)) return "net";
            return wifiOnly(this) && !x.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_METERED) ? "wifi" : "";
        } catch (Exception e) { return ""; }
    }
    void locks(boolean on) {
        try { if (on) { if (!wake.isHeld()) wake.acquire(6 * 3600 * 1000L); if (!wl.isHeld()) wl.acquire(); } else { if (wake.isHeld()) wake.release(); if (wl.isHeld()) wl.release(); } } catch (Exception ignored) { }
    }

    /** the next book or surah nobody is bringing, in the order he was shown: the books before the recitations, the recitations, the rest; null = none */
    Cur next() {
        Books.E e = Books.next(1); if (e == null) { Cur x = surah(); if (x != null) return x; e = Books.next(2); }
        if (e == null) return null; Cur x = new Cur(); x.e = e; synchronized (cur) { cur.add(x); } return x;
    }
    Cur surah() {
        synchronized (L) { synchronized (cur) {
            for (int i = 0; i < q.length(); i++) {
                JSONObject e = q.optJSONObject(i); if (e == null) continue; int m = e.optInt("m"); JSONArray T = e.optJSONArray("s"); if (T == null) continue;
                for (int j = 0; j < T.length(); j++) {
                    int s = T.optInt(j); boolean busy = false; for (Cur x : cur) if (x.e == null && x.m == m && x.s == s) busy = true;
                    if (!busy) { Cur x = new Cur(); x.m = m; x.s = s; cur.add(x); return x; }
                }
            }
        } }
        return null;
    }
    boolean wanted(int m, int s) {
        synchronized (L) { for (int i = 0; i < q.length(); i++) { JSONObject e = q.optJSONObject(i); if (e != null && e.optInt("m") == m) { JSONArray T = e.optJSONArray("s"); for (int j = 0; T != null && j < T.length(); j++) if (T.optInt(j) == s) return true; } } }
        return false;
    }
    void finish(int m, int s) {   // off the list, whether it came or the source has none
        synchronized (L) {
            JSONArray n = new JSONArray();
            try { for (int i = 0; i < q.length(); i++) { JSONObject e = q.getJSONObject(i); if (e.getInt("m") == m) { JSONArray T = e.getJSONArray("s"), T2 = new JSONArray(); for (int j = 0; j < T.length(); j++) if (T.getInt(j) != s) T2.put(T.getInt(j)); if (T2.length() == 0) continue; e.put("s", T2); } n.put(e); } } catch (Exception ignored) { }
            q = n; save(this);
        }
    }
    boolean halted() { return stop || paused(this) || "full".equals(st); }

    void run() {
        for (int i = 0; i < WORKERS; i++) { Thread t = new Thread(this::work, "rec" + i); crew.add(t); t.start(); }
        while (!halted()) {
            int left; synchronized (L) { left = q.length(); }
            if (left == 0 && !Books.pending()) break;
            String ln = line(); if (!ln.isEmpty()) st = ln; else if (fails >= 6) st = "net"; else if (!"full".equals(st)) st = "run";
            locks("run".equals(st)); show();
            synchronized (cur) { try { cur.wait("run".equals(st) ? 1500 : 20000); } catch (InterruptedException ignored) { } }
        }
        stop = true; poke();
        for (Thread t : crew) { try { t.join(20000); } catch (InterruptedException ignored) { } }
        locks(false);
        boolean done; synchronized (L) { done = q.length() == 0 && !Books.pending(); }
        boolean whole = done && Books.on; if (whole) Books.finish();
        me = null; if (done) st = "idle";
        if (done || "full".equals(st)) last(done, whole || Books.on);
        stopForeground(true); stopSelf();
        synchronized (L) { if ((q.length() > 0 || Books.pending()) && !paused(this) && !"full".equals(st)) kick(getApplicationContext()); }   // something was asked for in the last moment
    }

    final Books.Ask ask = new Books.Ask() {
        public boolean off() { return stop || paused(RecService.this) || (wifiOnly(RecService.this) && !line().isEmpty()); }
        public long free() { return RecService.free(RecService.this); }
        public void got(long n) { synchronized (cur) { got += n; } }
    };
    void work() {
        while (!halted()) {
            if (!line().isEmpty()) { rest(20000); continue; }
            Cur x = next(); if (x == null) { rest(3000); continue; }
            try {
                if (x.e != null) {
                    String r = Books.after(x.e, Books.bring(x.e, ask)); if ("ok".equals(r)) { fails = 0; rest(400); } else if ("full".equals(r)) st = "full";
                    else if ("net".equals(r)) { fails++; synchronized (cur) { cur.remove(x); } x = null; rest(Math.min(60000, 1500L << Math.min(5, fails / WORKERS))); }
                    else rest(400);   // easy on the source
                    continue;
                }
                String r = bring(x);
                if ("ok".equals(r)) { fails = 0; finish(x.m, x.s); }
                else if ("gone".equals(r)) { gone.add(x.m + ":" + x.s); finish(x.m, x.s); }
                else if ("full".equals(r)) st = "full";
                else if ("net".equals(r)) { fails++; synchronized (cur) { cur.remove(x); } x = null; rest(Math.min(60000, 1500L << Math.min(5, fails / WORKERS))); }
            } finally { if (x != null) synchronized (cur) { cur.remove(x); cur.notifyAll(); } }
        }
        poke();
    }
    void rest(long ms) { long end = System.currentTimeMillis() + ms; synchronized (cur) { try { long l; if (!halted() && (l = end - System.currentTimeMillis()) > 0) cur.wait(l); } catch (InterruptedException ignored) { } } }

    /** ok | gone | full | net | off (no longer wanted, or stopped: the part stays when it is still wanted) */
    String bring(Cur x) {
        String base = null; synchronized (L) { for (int i = 0; i < q.length(); i++) { JSONObject e = q.optJSONObject(i); if (e != null && e.optInt("m") == x.m) base = e.optString("u"); } }
        if (base == null || !okUrl(base)) return "gone";
        File f = file(this, x.m, x.s), p = part(this, x.m, x.s); p.getParentFile().mkdirs();
        if (f.exists()) { keep(x, f); return "ok"; }
        HttpURLConnection h = null; long from = p.exists() ? p.length() : 0;
        try {
            URL u = new URL(base + nnn(x.s) + ".mp3"); int code = 0;
            for (int hop = 0; hop < 4; hop++) {
                h = (HttpURLConnection) u.openConnection(); h.setInstanceFollowRedirects(false); h.setConnectTimeout(20000); h.setReadTimeout(30000); h.setRequestProperty("Accept-Encoding", "identity");
                if (from > 0) h.setRequestProperty("Range", "bytes=" + from + "-");
                code = h.getResponseCode();
                if (code / 100 != 3) break;
                String loc = h.getHeaderField("Location"); h.disconnect(); u = new URL(u, loc == null ? "" : loc);
                if (!"https".equals(u.getProtocol()) || !okHost(u.getHost())) return "net";   // a hotel's sign-in page and the like
            }
            if (code == 416) { p.delete(); return "net"; }
            if (code == 404 || code == 410) { p.delete(); return "gone"; }
            if (code != 200 && code != 206) return "net";
            String type = h.getContentType(); if (type != null && !type.startsWith("audio/") && !type.startsWith("application/octet-stream") && !type.startsWith("binary/")) return "net";
            long len = h.getContentLengthLong(), total;
            if (code == 206) {
                String cr = h.getHeaderField("Content-Range"); if (cr == null || !cr.matches("bytes " + from + "-[0-9]+/[0-9]+")) { p.delete(); return "net"; }
                total = Long.parseLong(cr.substring(cr.indexOf('/') + 1));
            } else { from = 0; total = len; }
            if (total < 1000) return "net";
            x.b = from; x.t = total;
            if (free(this) < total - from + (Books.on ? Books.KEEP : KEEP)) return "full";
            try (InputStream in = h.getInputStream(); RandomAccessFile out = new RandomAccessFile(p, "rw")) {
                out.setLength(from); out.seek(from); byte[] b = new byte[131072]; int n, k = 0;
                while ((n = in.read(b)) > 0) {
                    try { out.write(b, 0, n); } catch (IOException e) { return "full"; }
                    x.b += n; synchronized (cur) { got += n; }
                    if (++k % 8 == 0) {
                        if (!wanted(x.m, x.s)) { p.delete(); return "off"; }
                        if (stop || paused(this)) return "off";
                        if (wifiOnly(this) && !line().isEmpty()) return "off";     // the phone moved to mobile data in the middle
                    }
                }
                out.getFD().sync();
            }
            if (p.length() != total) return "net";
            if (!isMp3(p)) { p.delete(); return "net"; }
            if (!wanted(x.m, x.s)) { p.delete(); return "off"; }
            if (!p.renameTo(f)) return "full";
            Books.clock = false; keep(x, f); return "ok";
        } catch (Exception e) { Books.clock = Books.badClock(e); return free(this) < 20L * 1024 * 1024 ? "full" : "net"; }
        finally { if (h != null) h.disconnect(); }
    }
    static boolean isMp3(File f) {
        try (FileInputStream in = new FileInputStream(f)) { byte[] b = new byte[3]; return in.read(b) == 3 && ((b[0] == 'I' && b[1] == 'D' && b[2] == '3') || ((b[0] & 0xff) == 0xff && (b[1] & 0xe0) == 0xe0) || b[0] == 0); } catch (IOException e) { return false; }
    }
    void keep(Cur x, File f) {
        synchronized (L) {
            Have h = have.get(x.m);
            if (h == null) { h = new Have(); byte[] b = read(new File(dir(this, x.m), "meta.json")); try { if (b != null) h.meta = new JSONObject(new String(b, StandardCharsets.UTF_8)).toString(); } catch (Exception ignored) { } have.put(x.m, h); }
            h.s.put(x.s, f.length());
        }
    }

    // ---------- the notification, in fusha ----------
    /** the whole of «نزِّل كل شيء» in one line: {title, text, permille, 1000} */
    String[] whole() {
        try {
            JSONObject o = new JSONObject(allInfo(this)); long z = 0, b = 0; JSONArray S = o.getJSONArray("sec"); for (int i = 0; i < S.length(); i++) { z += S.getJSONObject(i).getLong("z"); b += S.getJSONObject(i).getLong("b"); }
            JSONObject R = o.optJSONObject("rec"); if (R != null) { z += R.getLong("z"); b += R.getLong("b"); }
            String s = "net".equals(st) ? cut() : "wifi".equals(st) ? "ينتظر التنزيل شبكة واي فاي" : "نُزِّل " + gb(b) + " من " + gb(Math.max(z, b)) + " غيغابايت";
            return new String[]{"تنزيل الكتب والمصاحف والتلاوات", s, String.valueOf(Math.min(1000, z == 0 ? 0 : b * 1000 / z)), "1000"};
        } catch (Exception e) { return new String[]{"تنزيل الكتب والمصاحف والتلاوات", "", "0", "1000"}; }
    }
    static String cut() { return Books.clock ? "تاريخ الهاتف غير صحيح، فاضبطه ليُستأنف التنزيل" : "انقطع الاتصال، ويُستأنف التنزيل وحده حين يعود"; }
    static String gb(long b) { return WirdAlarm.ar(b / 1000000000L) + "٫" + WirdAlarm.ar(b % 1000000000L / 100000000L); }
    String[] words() {
        if (Books.on) return whole();
        synchronized (L) {
            JSONObject e = q.optJSONObject(0); if (e == null) return new String[]{"تنزيل التلاوات", "", "0", "0"};
            int c = e.optInt("c", 114), left = e.optJSONArray("s") == null ? 0 : e.optJSONArray("s").length(); Have h = have.get(e.optInt("m")); int in = h == null ? 0 : h.s.size();
            String s = "net".equals(st) ? cut() : "wifi".equals(st) ? "ينتظر التنزيل شبكة واي فاي" : "نُزِّلت " + WirdAlarm.ar(in) + " من " + WirdAlarm.ar(Math.min(c, in + left));
            if (q.length() > 1) s += "، وبعدها " + (q.length() == 2 ? "تلاوة أخرى" : q.length() == 3 ? "تلاوتان" : q.length() <= 11 ? WirdAlarm.ar(q.length() - 1) + " تلاوات" : WirdAlarm.ar(q.length() - 1) + " تلاوة");
            return new String[]{e.optString("r") + "، " + e.optString("n"), s, String.valueOf(in), String.valueOf(in + left)};
        }
    }
    PendingIntent open() {
        return PendingIntent.getActivity(this, 40, new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
    NotificationManager nm() {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (nm.getNotificationChannel(CH) == null) { NotificationChannel ch = new NotificationChannel(CH, "تنزيل التلاوات", NotificationManager.IMPORTANCE_LOW); ch.setDescription("ما يُنزَّل من تلاوات القرّاء للاستماع دون إنترنت"); ch.setShowBadge(false); nm.createNotificationChannel(ch); }
        return nm;
    }
    Notification note() {
        nm(); String[] w = words();
        PendingIntent ps = PendingIntent.getService(this, 43, new Intent(this, RecService.class).setAction("pause"), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        return new Notification.Builder(this, CH).setSmallIcon(R.drawable.ic_stat).setContentTitle(w[0]).setContentText(w[1]).setContentIntent(open()).setOngoing(true).setOnlyAlertOnce(true).setShowWhen(false)
                .setProgress(Math.max(1, Integer.parseInt(w[3])), Integer.parseInt(w[2]), false).addAction(new Notification.Action.Builder(null, "إيقاف مؤقت", ps).build()).build();
    }
    String shown = "";
    void show() { String k = String.join("|", words()); if (k.equals(shown)) return; shown = k; try { nm().notify(NID, note()); } catch (Exception ignored) { } }
    void last(boolean done, boolean all) {
        try { nm().notify(NDONE, new Notification.Builder(this, CH).setSmallIcon(R.drawable.ic_stat).setContentIntent(open()).setAutoCancel(true)
                .setContentTitle(all ? (done ? "اكتمل تنزيل الكتب والمصاحف والتلاوات" : "توقف التنزيل") : done ? "اكتمل تنزيل التلاوات" : "توقف تنزيل التلاوات").setContentText(done ? (all ? "تعمل كلها الآن دون إنترنت." : "تسمعها الآن دون إنترنت.") : "لا تكفي المساحة الباقية في الهاتف.").build()); } catch (Exception ignored) { }
    }

    @Override public void onDestroy() {
        stop = true; if (me == this) me = null; poke(); locks0();
        if (cb != null) try { cm.unregisterNetworkCallback(cb); } catch (Exception ignored) { }
        super.onDestroy();
    }
    void locks0() { if (wake != null) locks(false); }
}
