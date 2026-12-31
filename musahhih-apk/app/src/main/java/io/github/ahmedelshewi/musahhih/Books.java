package io.github.ahmedelshewi.musahhih;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.RandomAccessFile;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * «نزِّل كل شيء» (his ask Dec 25 2026: one link that brings every book, mushaf and recitation, over Wi-Fi): the list of wanted books, in the order
 * the page gave it, and how one of them is brought. RecService runs it beside the recitations, so there is one download, one notification and one rule
 * for Wi-Fi, for a cut line and for a full phone. Each file comes from its own public source straight to the phone; nothing is hosted or bundled.
 *
 * The list (kept in files/kull.json, so it goes on after the app is closed or the phone restarts) holds, in order:
 *   {k,i,n,z,g}  one PDF of an archive.org item: k = the saved copy's key, n = its name, z = its size (the archive's own list gives the exact name)
 *   {i,z,g,p,o}  a whole item, opened into its PDFs when its turn comes: z = about how much, p = "w" (Waqfeya keys) or "f", o = only these names
 *   {k,u,z,g}    a PDF on its author's own site
 *   {r:[ids],z,g} the recitations: they are in RecService's own queue; this only says where they stand in the order
 * No Android class is used here, so the whole of it is tested on a computer (kull-lab/).
 */
class Books {
    static final long KEEP = 1024L * 1024 * 1024;         // more room is left than for a single recitation: this list can fill any phone
    static final int ARCHIVE = 2;                         // files taken from archive.org at the same time
    static String BASE = "https://archive.org";           // changed by the test only
    static final Object L = new Object();

    static final class E {
        String k, i, n, u, p; long z, b, t; int g; JSONArray o, r;
        boolean busy; int tries; long wait;
        JSONObject json() throws Exception {
            JSONObject x = new JSONObject(); x.put("g", g).put("z", z);
            if (k != null) x.put("k", k); if (i != null) x.put("i", i); if (n != null) x.put("n", n); if (u != null) x.put("u", u); if (p != null) x.put("p", p); if (o != null) x.put("o", o); if (r != null) x.put("r", r);
            return x;
        }
    }
    interface Ask { /** true when the work must stop now (paused, on mobile data, no longer wanted) */ boolean off(); long free(); void got(long n); }

    static File lib, state;
    static List<E> list;                                  // null until load()
    static boolean on;
    static final Set<String> saved = new HashSet<>(), gone = new HashSet<>();
    static final java.util.Map<String, Long> half = new java.util.HashMap<>();   // files begun and not finished: how much of each is on the phone
    static JSONObject items = new JSONObject();           // the volumes of each Waqfeya item once opened, [[name, size]…]: the page lists a saved book without internet from here
    static long hostWait = 0; static int hostBad = 0;     // archive.org asked to be left alone until then
    static final Map<String, JSONArray> meta = new HashMap<>();   // the archive's file lists asked for in this run

    static boolean okKey(String k) { return k != null && k.matches("[A-Za-z0-9_-]{1,80}"); }
    static boolean okItem(String i) { return i != null && i.matches("[A-Za-z0-9._-]{1,120}") && !i.startsWith("."); }
    static boolean okUrl(String u) {
        return u != null && (u.matches("https://attyyar\\.org/media/document/[0-9]{4}/[0-9]{2}/[A-Za-z0-9_-]{1,60}\\.pdf")
            || u.matches("https://draltayyar\\.com/wp-content/uploads/[0-9]{4}/([A-Za-z0-9_-]{1,40}/){1,2}[A-Za-z0-9_-]{1,60}\\.pdf"));
    }
    static boolean okHost(String h, E e) {
        if (h == null) return false;
        if (e.u != null) return h.equals("attyyar.org") || h.equals("draltayyar.com") || h.endsWith(".attyyar.org") || h.endsWith(".draltayyar.com");
        return h.equals("archive.org") || h.endsWith(".archive.org") || BASE.contains("//" + h);
    }

    static void load(File libDir, File stateFile) {
        synchronized (L) {
            if (list != null) return;
            lib = libDir; state = stateFile; List<E> a = new ArrayList<>(); boolean o = false;
            File bak = new File(state.getPath() + ".new");
            for (File f : new File[]{state, bak}) try {
                String s = text(f); if (s == null) continue;
                JSONObject j = new JSONObject(s); a = parse(j.getJSONArray("list")); if (a == null) { a = new ArrayList<>(); continue; }
                JSONArray G = j.optJSONArray("gone"); for (int i = 0; G != null && i < G.length(); i++) gone.add(G.getString(i));
                if (j.optJSONObject("items") != null) items = j.getJSONObject("items");
                o = j.optBoolean("on"); break;
            } catch (Exception ignored) { }
            list = a; on = o && !a.isEmpty(); look();
        }
    }
    static String text(File f) {
        if (!f.exists() || f.length() > 8_000_000) return null;
        try (FileInputStream in = new FileInputStream(f)) { return new String(all(in, 8_000_000), StandardCharsets.UTF_8); } catch (IOException e) { return null; }
    }
    static byte[] all(InputStream in, int max) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[65536]; int n; while ((n = in.read(b)) > 0) { o.write(b, 0, n); if (o.size() > max) throw new IOException("big"); } return o.toByteArray();
    }
    /** what is on the phone, read from the folder itself */
    static void look() {
        synchronized (L) { saved.clear(); half.clear(); String[] fs = lib.list(); if (fs != null) for (String f : fs) { if (f.endsWith(".pdf")) saved.add(f.substring(0, f.length() - 4)); else if (f.endsWith(".dl")) half.put(f.substring(0, f.length() - 3), new File(lib, f).length()); } }
    }
    static long part(E e) { Long n = e.k == null ? null : half.get(e.k); return n == null ? 0 : n; }   // what is here of a file not yet whole
    static boolean save() {
        synchronized (L) {
            try {
                JSONArray a = new JSONArray(), G = new JSONArray(); for (E e : list) a.put(e.json()); for (String g : gone) G.put(g);
                byte[] b = new JSONObject().put("on", on).put("list", a).put("gone", G).put("items", items).toString().getBytes(StandardCharsets.UTF_8);
                File n = new File(state.getPath() + ".new"); try (FileOutputStream o = new FileOutputStream(n)) { o.write(b); o.getFD().sync(); }
                if (!n.renameTo(state)) { state.delete(); return n.renameTo(state); }
                return true;
            } catch (Exception e) { return false; }
        }
    }

    /** null when anything in it is not of the kinds above */
    static List<E> parse(JSONArray a) {
        List<E> r = new ArrayList<>(); if (a.length() > 20000) return null;
        try {
            for (int i = 0; i < a.length(); i++) {
                JSONObject j = a.getJSONObject(i); E e = new E(); e.g = j.getInt("g"); e.z = Math.max(0, j.optLong("z", 0)); if (e.g < 0 || e.g > 9) return null;
                e.k = j.has("k") ? j.getString("k") : null; e.i = j.has("i") ? j.getString("i") : null; e.n = j.has("n") ? j.getString("n") : null; e.u = j.has("u") ? j.getString("u") : null;
                e.p = j.has("p") ? j.getString("p") : null; e.o = j.optJSONArray("o"); e.r = j.optJSONArray("r");
                boolean ok = e.r != null ? e.r.length() <= 40
                    : e.u != null ? okKey(e.k) && okUrl(e.u)
                    : okItem(e.i) && (e.k != null ? okKey(e.k) && e.n != null && okName(e.n) : "w".equals(e.p) || "f".equals(e.p));
                if (!ok) return null; r.add(e);
            }
        } catch (Exception x) { return null; }
        return r;
    }
    static boolean okName(String n) { return n.length() <= 400 && !n.contains("/") && !n.contains("\\") && !n.equals("..") && n.toLowerCase(java.util.Locale.ROOT).endsWith(".pdf"); }

    /** asked for by the page: the whole list takes the place of the one before; what is already saved stays, and is not brought again */
    static String set(String json) {
        List<E> a; try { a = parse(new JSONArray(json)); } catch (Exception e) { a = null; }
        if (a == null || a.isEmpty()) return "bad";
        synchronized (L) { for (E e : list) e.busy = false; list = a; on = true; gone.clear(); hostWait = 0; hostBad = 0; look(); return save() ? "ok" : "full"; }
    }
    /** nothing more is wanted; what was saved stays, a half-brought file goes */
    static void stop() {
        synchronized (L) { on = false; list = new ArrayList<>(); gone.clear(); save(); parts(null); }
    }
    static void parts(String key) { File[] fs = lib.listFiles(); if (fs != null) for (File f : fs) if (f.getName().endsWith(".dl") && (key == null || f.getName().equals(key + ".dl"))) f.delete(); if (key == null) half.clear(); else half.remove(key); }
    /** taken off the phone by hand: it is not brought again behind his back */
    static void drop(String key) {
        synchronized (L) { if (list == null) return; saved.remove(key); boolean c = false; for (int i = list.size() - 1; i >= 0; i--) if (key.equals(list.get(i).k)) { list.remove(i); c = true; } parts(key); if (c) save(); }
    }
    /** all of it is here (or its source no longer has it): the list stays, to be shown as finished */
    static void finish() { synchronized (L) { if (!on) return; on = false; save(); } }
    static boolean wanted(E e) { synchronized (L) { return on && list.contains(e); } }
    /** the page asked for the whole list again while this file was coming: what is here of it stays, and the new list goes on from it */
    static boolean kept(E e) { synchronized (L) { if (on) for (E x : list) if (e.k.equals(x.k)) return true; return false; } }
    static final Set<String> open = new HashSet<>();      // the files being written now: a file of the old list is let go before the new one takes it up

    static boolean left(E e) { return e.r == null && !(e.k != null && (saved.contains(e.k) || gone.contains(e.k))) && !(e.k == null && gone.contains("i:" + e.i)); }
    static boolean pending() { synchronized (L) { if (!on) return false; for (E e : list) if (left(e)) return true; return false; } }

    /** the next book in order that nobody is bringing. pass 1 = only those before the recitations, pass 2 = any */
    static E next(int pass) {
        synchronized (L) {
            if (!on) return null; long now = System.currentTimeMillis(); int ar = 0; for (E e : list) if (e.busy && e.u == null) ar++;
            for (E e : list) {
                if (e.r != null) { if (pass == 1) return null; continue; }
                if (e.busy || !left(e) || e.wait > now || (e.u == null && (ar >= ARCHIVE || hostWait > now))) continue;
                if (e.k != null) { boolean twin = false; for (E x : list) if (x != e && x.busy && e.k.equals(x.k)) twin = true; if (twin || open.contains(e.k)) continue; }
                e.busy = true; e.b = part(e); e.t = e.k == null ? 0 : e.z; return e;
            }
        }
        return null;
    }

    /** after one try: what it means for the list. Answers ok | gone | full | net | off | wait (the source asked for a pause; the line itself is well) */
    static String after(E e, String r) {
        synchronized (L) {
            e.busy = false; e.b = 0; if (e.k != null) { File d = new File(lib, e.k + ".dl"); if (d.exists()) half.put(e.k, d.length()); else half.remove(e.k); }
            if ("ok".equals(r)) { if (e.k != null) { saved.add(e.k); } e.tries = 0; if (e.u == null) hostBad = 0; return "ok"; }
            if ("gone".equals(r)) { gone.add(e.k != null ? e.k : "i:" + e.i); save(); return "gone"; }
            if ("slow".equals(r)) { return "wait"; }                                     // hostWait says until when
            if ("bad".equals(r)) {                                                       // the source answers, but not with this book: tried again later, three times in all, and the rest goes on
                if (++e.tries >= 3) { gone.add(e.k != null ? e.k : "i:" + e.i); save(); return "gone"; }
                e.wait = System.currentTimeMillis() + 60_000L * e.tries * e.tries; return "ok";
            }
            if ("net".equals(r) && ++e.tries % 6 == 0) e.wait = System.currentTimeMillis() + 300_000;    // one file that keeps breaking never holds up the others
            return r;
        }
    }

    static String bring(E e, Ask a) {
        if (e.k == null) return open(e, a);
        File f = new File(lib, e.k + ".pdf"), p = new File(lib, e.k + ".dl");
        if (f.exists()) return "ok";
        synchronized (L) { if (!open.add(e.k)) return "off"; }
        try { return bring(e, a, f, p); } finally { synchronized (L) { open.remove(e.k); } }
    }
    static String bring(E e, Ask a, File f, File p) {
        String url = e.u;
        if (url == null) {
            String[] why = {"net"}; JSONArray m = files(e.i, why); if (m == null) return why[0];
            String n = null; for (int i = 0; i < m.length(); i++) { JSONObject x = m.optJSONObject(i); if (x != null && x.optString("name").equals(e.n)) n = e.n; }
            if (n == null || e.z > 0) for (int i = 0; i < m.length(); i++) { JSONObject x = m.optJSONObject(i); if (x != null && pdf(x) && x.optLong("size") == e.z) { n = x.optString("name"); break; } }   // the page's list has some names with their spaces folded: the size tells the file
            if (n == null) return "gone";
            url = BASE + "/download/" + enc(e.i) + "/" + enc(n);
        }
        HttpURLConnection h = null; long from = p.exists() ? p.length() : 0;
        try {
            URL u = new URL(url); int code = 0;
            for (int hop = 0; hop < 6; hop++) {
                h = (HttpURLConnection) u.openConnection(); h.setInstanceFollowRedirects(false); h.setConnectTimeout(25000); h.setReadTimeout(45000); h.setRequestProperty("Accept-Encoding", "identity");
                if (from > 0) h.setRequestProperty("Range", "bytes=" + from + "-");
                code = h.getResponseCode(); if (code / 100 != 3) break;
                String loc = h.getHeaderField("Location"); h.disconnect(); u = new URL(u, loc == null ? "" : loc);
                if (!okHost(u.getHost(), e) || !("https".equals(u.getProtocol()) || BASE.startsWith("http:"))) return "net";      // a hotel's sign-in page and the like
            }
            if (code == 416) { p.delete(); return "net"; }
            if (code == 404 || code == 410) { p.delete(); return "gone"; }
            if (code == 429 || code == 503 || code == 502 || code == 504) return slow(h, e);
            if (code != 200 && code != 206) return "bad";
            String type = h.getContentType(); if (type != null && type.startsWith("text/")) return "bad";
            long len = h.getContentLengthLong(), total;
            if (code == 206) { String cr = h.getHeaderField("Content-Range"); if (cr == null || !cr.matches("bytes " + from + "-[0-9]+/[0-9]+")) { p.delete(); return "net"; } total = Long.parseLong(cr.substring(cr.indexOf('/') + 1)); }
            else { from = 0; total = len; }
            if (total > 0 && total < 1000) return "bad";
            e.b = from; e.t = Math.max(0, total); if (total > 0) e.z = total; long fr = a.free();
            if (fr >= 0 && fr < Math.max(0, total - from) + KEEP) return "full";
            try (InputStream in = h.getInputStream(); RandomAccessFile out = new RandomAccessFile(p, "rw")) {
                out.setLength(from); out.seek(from); byte[] b = new byte[131072]; int n, k = 0;
                while ((n = in.read(b)) > 0) {
                    try { out.write(b, 0, n); } catch (IOException x) { return "full"; }
                    e.b += n; a.got(n);
                    if (++k % 8 == 0) { if (!wanted(e)) { if (!kept(e)) p.delete(); return "off"; } if (a.off()) return "off"; if (k % 128 == 0 && a.free() >= 0 && a.free() < KEEP) return "full"; }
                }
                out.getFD().sync();
            }
            if (total > 0 && p.length() != total) return "net";
            if (!isPdf(p)) { p.delete(); return "bad"; }
            if (!wanted(e) && !kept(e)) { p.delete(); return "off"; }
            if (!p.renameTo(f)) return "full";
            clock = false;
            return "ok";
        } catch (Exception x) { clock = badClock(x); long fr = a.free(); return fr >= 0 && fr < 20L * 1024 * 1024 ? "full" : "net"; }
        finally { if (h != null) h.disconnect(); }
    }

    /** a whole item of the archive: its own PDFs take its place in the list */
    static String open(E e, Ask a) {
        String[] why = {"net"}; JSONArray m = files(e.i, why); if (m == null) return why[0];
        List<E> r = new ArrayList<>(); Set<String> only = null;
        if (e.o != null) { only = new HashSet<>(); for (int i = 0; i < e.o.length(); i++) only.add(e.o.optString(i).toLowerCase(java.util.Locale.ROOT)); }
        for (int i = 0; i < m.length(); i++) {
            JSONObject x = m.optJSONObject(i); if (x == null || !pdf(x) || !"original".equals(x.optString("source"))) continue;
            String n = x.optString("name"), b = n.replaceAll("(?i)\\.pdf$", ""); long z = x.optLong("size"); if (!okName(n) || z < 1000 || (only != null && !only.contains(b.toLowerCase(java.util.Locale.ROOT)))) continue;
            E c = new E(); c.i = e.i; c.n = n; c.z = z; c.g = e.g; c.k = "w".equals(e.p) ? wkey(e.i + "/" + b, z) : "f" + z; r.add(c);
        }
        if (r.isEmpty()) return "gone";
        r.sort((x, y) -> x.n.compareTo(y.n));
        synchronized (L) { int at = list.indexOf(e); if (at < 0) return "off"; list.remove(at); list.addAll(at, r);
            if ("w".equals(e.p)) try { JSONArray V = new JSONArray(); for (E c : r) V.put(new JSONArray().put(c.n).put(c.z)); items.put(e.i, V); } catch (Exception ignored) { }
            save(); }
        return "ok";
    }
    static String item(String i) { synchronized (L) { JSONArray v = i == null ? null : items.optJSONArray(i); return v == null ? "[]" : v.toString(); } }
    /** the Waqfeya volumes on the phone: how many files, how many bytes; with rm they are taken off it, and none of them is brought again */
    static String waqf(boolean rm) {
        synchronized (L) {
            long b = 0; int n = 0; look();
            for (String k : new ArrayList<>(saved)) if (k.matches("w[0-9]+-[0-9a-z]+")) { File f = new File(lib, k + ".pdf"); if (rm) { f.delete(); saved.remove(k); } else { n++; b += f.length(); } }
            if (rm) { for (int i = list.size() - 1; i >= 0; i--) { E e = list.get(i); if ("w".equals(e.p) || (e.k != null && e.k.matches("w[0-9]+-[0-9a-z]+"))) list.remove(i); } parts(null); save(); }
            return "{\"n\":" + n + ",\"b\":" + b + "}";
        }
    }
    /** the key waqf.js gives a volume (its key()): two books of one size never share a saved file */
    static String wkey(String id, long z) { long h = 5381; for (int i = 0; i < id.length(); i++) h = ((h * 33) ^ id.charAt(i)) & 0xffffffffL; return "w" + z + "-" + Long.toString(h, 36); }
    static boolean pdf(JSONObject x) { return x.optString("name").toLowerCase(java.util.Locale.ROOT).endsWith(".pdf"); }

    static JSONArray files(String item, String[] why) {
        synchronized (meta) { JSONArray m = meta.get(item); if (m != null) return m; }
        HttpURLConnection h = null;
        try {
            h = (HttpURLConnection) new URL(BASE + "/metadata/" + enc(item) + "/files").openConnection(); h.setConnectTimeout(25000); h.setReadTimeout(45000);
            int c = h.getResponseCode(); if (c == 429 || c >= 500) { why[0] = slow(h, null); return null; }
            if (c != 200) { why[0] = "bad"; return null; }
            JSONObject j; try (InputStream in = h.getInputStream()) { j = new JSONObject(new String(all(in, 8_000_000), StandardCharsets.UTF_8)); }
            JSONArray m = j.optJSONArray("result"); if (m == null || m.length() == 0) { why[0] = "bad"; return null; }      // taken down by its uploader, or a passing fault: after() tells them apart by asking again
            synchronized (meta) { if (meta.size() > 40) meta.clear(); meta.put(item, m); }
            return m;
        } catch (org.json.JSONException x) { why[0] = "bad"; return null; }
        catch (Exception x) { clock = badClock(x); return null; }
        finally { if (h != null) h.disconnect(); }
    }
    /** the phone's date is so wrong that no site's certificate is valid on it: said as it is, not as a line that was cut */
    static volatile boolean clock = false;
    static boolean badClock(Throwable x) { for (int i = 0; x != null && i < 12; i++, x = x.getCause()) if (x instanceof java.security.cert.CertificateNotYetValidException || x instanceof java.security.cert.CertificateExpiredException) return true; return false; }
    /** the source says «not now»: nothing is asked of it for a while, longer each time */
    static String slow(HttpURLConnection h, E e) {
        long s = 0; try { s = Long.parseLong(h.getHeaderField("Retry-After").trim()); } catch (Exception ignored) { }
        synchronized (L) { if (e != null && e.u != null) { e.wait = System.currentTimeMillis() + 600_000; return "slow"; }
            hostBad = Math.min(hostBad + 1, 6); long w = Math.max(Math.min(s, 3600) * 1000, 30_000L << (hostBad - 1)); hostWait = Math.max(hostWait, System.currentTimeMillis() + w); }
        return "slow";
    }
    static String enc(String s) { try { return URLEncoder.encode(s, "UTF-8").replace("+", "%20"); } catch (Exception e) { return s; } }
    static boolean isPdf(File f) {
        try (FileInputStream in = new FileInputStream(f)) { byte[] b = new byte[1024]; int n = in.read(b); return n > 4 && new String(b, 0, n, StandardCharsets.ISO_8859_1).contains("%PDF"); } catch (IOException e) { return false; }
    }

    /** {on, sec:[{g,z,b,n,c}], cur:[{n,b,z,g}], gone, slow}: z = size of the section, b = what is saved of it, n = files, c = saved files */
    static JSONObject info() throws Exception {
        synchronized (L) {
            JSONObject o = new JSONObject().put("on", on).put("slow", hostWait > System.currentTimeMillis()).put("gone", gone.size()); JSONArray C = new JSONArray();
            long[][] s = new long[10][4]; boolean[] has = new boolean[10]; Set<String> seen = new HashSet<>(); JSONArray R = null; int rg = -1; long rz = 0;
            for (E e : list) {
                has[e.g] = true;
                if (e.r != null) { R = e.r; rg = e.g; rz = e.z; continue; }
                if (e.k != null && !seen.add(e.k)) continue;
                boolean ok = e.k != null && saved.contains(e.k), no = !ok && !left(e); if (no) continue;             // what its source no longer has is not counted
                s[e.g][0] += e.z; s[e.g][2]++; if (ok) { s[e.g][1] += e.z; s[e.g][3]++; } else if (!e.busy) s[e.g][1] += Math.min(part(e), e.z); else { s[e.g][1] += Math.min(e.b, e.z); C.put(new JSONObject().put("n", e.n == null ? "" : e.n).put("b", e.b).put("z", e.t).put("g", e.g)); }
            }
            JSONArray S = new JSONArray(); for (int g = 0; g < 10; g++) if (has[g] && g != rg) S.put(new JSONObject().put("g", g).put("z", s[g][0]).put("b", s[g][1]).put("n", s[g][2]).put("c", s[g][3]));
            o.put("sec", S).put("cur", C); if (R != null) o.put("rec", new JSONObject().put("g", rg).put("z", rz).put("r", R));
            return o;
        }
    }
}
