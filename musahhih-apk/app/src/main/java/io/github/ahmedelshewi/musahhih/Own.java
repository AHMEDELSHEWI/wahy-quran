package io.github.ahmedelshewi.musahhih;

import android.content.Context;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.StatFs;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * The files the user picked himself (his own books), kept by the app in its own folder.
 * His words, Jan 1 2027: «ما انا اعملها مره واحده وخلاص». The page's storage (IndexedDB) belongs to the system's web view, which may empty it
 * after a fault or an update of its own; this folder goes only with the app itself, or at his own press. Nothing here is ever sent anywhere.
 * A file counts as kept only when it is whole: written beside, flushed to the disk, measured, then given its name.
 */
final class Own {
    static final String KEY = "[A-Za-z0-9_-]{1,200}";
    static final Map<String, JSONObject> ST = new ConcurrentHashMap<>();
    static final ExecutorService ONE = Executors.newSingleThreadExecutor();
    private static FileOutputStream out; private static String outKey; private static File outFile;

    static File dir(Context c) { File d = new File(c.getFilesDir(), "own"); d.mkdirs(); return d; }
    static File file(Context c, String k) { return new File(dir(c), k + ".bin"); }
    static boolean okKey(String k) { return k != null && k.matches(KEY); }
    static SharedPreferences names(Context c) { return c.getSharedPreferences("own", Context.MODE_PRIVATE); }

    /** {key: [size, name]} of every whole file */
    static String list(Context c) {
        JSONObject o = new JSONObject(); SharedPreferences p = names(c); File[] l = dir(c).listFiles();
        if (l != null) for (File f : l) { String n = f.getName(); if (!n.endsWith(".bin")) continue; String k = n.substring(0, n.length() - 4);
            try { o.put(k, new JSONArray().put(f.length()).put(p.getString(k, ""))); } catch (Exception ignored) { } }
        return o.toString();
    }

    private static void say(String k, String s, long b, long t) { try { ST.put(k, new JSONObject().put("s", s).put("b", b).put("t", t)); } catch (Exception ignored) { } }
    /** {s: none | run | done | full | fail, b: bytes, t: total} */
    static String state(Context c, String k) { JSONObject o = ST.get(k); if (o == null) return file(c, k).exists() ? "{\"s\":\"done\"}" : "{\"s\":\"none\"}"; return o.toString(); }

    static boolean room(Context c, long size) { try { return new StatFs(dir(c).getPath()).getAvailableBytes() > size + (48L << 20); } catch (Exception e) { return true; } }

    /** a file the phone's own picker gave, copied by the app itself, away from the screen */
    static String take(final Context c, final Uri u, final String k, final String name, final long size) {
        if (!room(c, size)) return "full";
        say(k, "run", 0, size);
        ONE.execute(() -> {
            File part = new File(dir(c), k + ".part"); long got = 0;
            try (InputStream in = c.getContentResolver().openInputStream(u); FileOutputStream o = new FileOutputStream(part)) {
                if (in == null) throw new IOException("open");
                byte[] b = new byte[1 << 18]; int n; long told = 0;
                while ((n = in.read(b)) > 0) { o.write(b, 0, n); got += n; if (got - told > (4 << 20)) { told = got; say(k, "run", got, size); } }
                o.getFD().sync();
            } catch (Exception e) { part.delete(); say(k, String.valueOf(e.getMessage()).contains("ENOSPC") ? "full" : "fail", got, size); return; }
            finish(c, part, k, name, size);
        });
        return "started";
    }

    private static boolean finish(Context c, File part, String k, String name, long size) {
        File f = file(c, k);
        if (part.length() != size || size < 1) { part.delete(); say(k, "fail", 0, size); return false; }
        names(c).edit().putString(k, name == null ? "" : name).commit();
        if (!part.renameTo(f)) { part.delete(); say(k, "fail", 0, size); return false; }
        say(k, "done", size, size); return true;
    }

    /** a file the page itself holds, handed over piece by piece (what was kept before the app had this folder) */
    static synchronized String begin(Context c, String k, long size) {
        try { if (!room(c, size)) return "full"; if (out != null) { out.close(); outFile.delete(); } outKey = k; outFile = new File(dir(c), k + ".part"); out = new FileOutputStream(outFile); return "ok"; } catch (IOException e) { out = null; return "fail"; }
    }
    static synchronized String bytes(String k, String b64) {
        if (out == null || !k.equals(outKey) || b64 == null) return "fail";
        try { out.write(android.util.Base64.decode(b64, android.util.Base64.DEFAULT)); return "ok"; }
        catch (Exception e) { try { out.close(); } catch (IOException ignored) { } out = null; outFile.delete(); return String.valueOf(e.getMessage()).contains("ENOSPC") ? "full" : "fail"; }
    }
    static synchronized String end(Context c, String k, String name, long size) {
        if (out == null || !k.equals(outKey)) return "fail";
        try { out.getFD().sync(); out.close(); out = null; } catch (IOException e) { out = null; outFile.delete(); return "fail"; }
        return finish(c, outFile, k, name, size) ? "ok" : "fail";
    }

    static void del(Context c, String k) { ST.remove(k); file(c, k).delete(); new File(dir(c), k + ".part").delete(); names(c).edit().remove(k).apply(); }

    /** what an interrupted copy left */
    static void sweep(Context c) { File[] l = dir(c).listFiles(); if (l != null) for (File f : l) if (f.getName().endsWith(".part")) f.delete(); }

    private Own() { }
}
