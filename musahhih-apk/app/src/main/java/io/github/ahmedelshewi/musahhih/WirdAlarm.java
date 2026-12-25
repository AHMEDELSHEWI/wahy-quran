package io.github.ahmedelshewi.musahhih;

import android.Manifest;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.Calendar;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * «وِردي» reminders. The page hands the app its wirds (today's share, what was recited, the accuracy) and the chosen times;
 * the app keeps them and wakes itself at those times, even when it is closed or the phone was restarted.
 * A wird whose share for today is already recited gets no reminder.
 */
public class WirdAlarm extends BroadcastReceiver {
    static final String ACT = "io.github.ahmedelshewi.musahhih.WIRD";
    static final String CH = "wird";

    @Override public void onReceive(Context c, Intent it) {
        if (ACT.equals(it.getAction())) { try { post(c, it.getStringExtra("slot"), false); } catch (Exception ignored) { } }
        schedule(c);
        if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(it.getAction())) Quiet.back(c);
        String a = it.getAction();   // recitations still being brought go on after a restart of the phone or an update of the app
        if (Intent.ACTION_BOOT_COMPLETED.equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) { try { RecService.kick(c.getApplicationContext()); } catch (Exception ignored) { } }
    }

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("wird", Context.MODE_PRIVATE); }
    static JSONObject cfg(Context c) { try { return new JSONObject(prefs(c).getString("cfg", "{}")); } catch (Exception e) { return new JSONObject(); } }
    static int mins(String t, int def) { try { String[] p = t.split(":"); return Integer.parseInt(p[0]) * 60 + Integer.parseInt(p[1]); } catch (Exception e) { return def; } }

    static void schedule(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        JSONObject k = cfg(c);
        boolean on = k.optInt("on", 1) == 1 && prefs(c).contains("items");
        setSlot(c, am, "am", on ? mins(k.optString("am", "05:45"), 345) : -1);
        setSlot(c, am, "pm", on && k.optInt("ev", 1) == 1 ? mins(k.optString("pm", "21:00"), 1260) : -1);
    }

    static PendingIntent alarmIntent(Context c, String slot) {
        Intent i = new Intent(c, WirdAlarm.class).setAction(ACT).putExtra("slot", slot);
        return PendingIntent.getBroadcast(c, "am".equals(slot) ? 31 : 32, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void setSlot(Context c, AlarmManager am, String slot, int m) {
        PendingIntent p = alarmIntent(c, slot);
        am.cancel(p);
        if (m < 0) return;
        Calendar t = Calendar.getInstance();
        t.set(Calendar.HOUR_OF_DAY, m / 60); t.set(Calendar.MINUTE, m % 60); t.set(Calendar.SECOND, 0); t.set(Calendar.MILLISECOND, 0);
        if (t.getTimeInMillis() <= System.currentTimeMillis() + 5000) t.add(Calendar.DAY_OF_YEAR, 1);
        long at = t.getTimeInMillis();
        try {
            if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
            else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
        } catch (SecurityException e) { am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p); }
    }

    static boolean quiet(JSONObject k) {
        int a = mins(k.optString("qa", ""), -1), b = mins(k.optString("qb", ""), -1);
        if (a < 0 || b < 0 || a == b) return false;
        LocalTime n = LocalTime.now(); int m = n.getHour() * 60 + n.getMinute();
        return a < b ? (m >= a && m < b) : (m >= a || m < b);
    }

    static boolean allowed(Context c) {
        if (Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return false;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        return nm != null && nm.areNotificationsEnabled();
    }

    static void channel(NotificationManager nm) {
        if (nm.getNotificationChannel(CH) != null) return;
        NotificationChannel ch = new NotificationChannel(CH, "وِردي", NotificationManager.IMPORTANCE_DEFAULT);
        ch.setDescription("تذكير بوِرد اليوم من القرآن");
        nm.createNotificationChannel(ch);
    }

    // ---------- the words, in fusha, with Arabic-Indic digits ----------
    static String ar(long n) { String s = String.valueOf(n), d = "٠١٢٣٤٥٦٧٨٩"; StringBuilder b = new StringBuilder(); for (char ch : s.toCharArray()) b.append(Character.isDigit(ch) ? d.charAt(ch - '0') : ch); return b.toString(); }
    static boolean few(int n) { return n % 100 >= 3 && n % 100 <= 10; }   // ١٠٣ صفحات
    static String pgN(int n) { return n == 1 ? "صفحة واحدة" : n == 2 ? "صفحتان" : few(n) ? ar(n) + " صفحات" : ar(n) + " صفحة"; }
    static String pgOf(int n) { return n == 1 ? "صفحة" : n == 2 ? "صفحتين" : few(n) ? ar(n) + " صفحات" : ar(n) + " صفحة"; }
    static String errN(int n) { return n == 0 ? "بلا أخطاء" : n == 1 ? "خطأ واحد" : n == 2 ? "خطآن" : few(n) ? ar(n) + " أخطاء" : ar(n) + (n % 100 > 10 ? " خطأً" : " خطأ"); }
    static String fromTo(int a, int b) { return a >= b ? "صفحة " + ar(a) : "من صفحة " + ar(a) + " إلى " + ar(b); }

    /** today's share of one wird: {left line, done line, t, done}, or null when nothing is left for today */
    static String[] compute(JSONObject o, LocalDate day) {
        String k = o.optString("k"), dk = o.optString("dk"), lp = "";   // lp: the pages that are left, in the page's own words (a page missed among those recited)
        int s = o.optInt("s"), e = o.optInt("e"), t, done = 0, from, to, sil = 0, acc = -1, err = 0;
        if ("once".equals(k)) {
            int hi = o.optInt("hi");
            if (hi >= e) return null;
            if (day.toString().equals(dk) && o.optInt("t") > 0) {
                int p0 = o.optInt("p0"); t = o.optInt("t"); done = o.optInt("done"); from = o.optInt("nx", p0 + 1); to = o.optInt("hiT", p0 + t); lp = o.optString("lp");
                sil = o.optInt("sil"); acc = o.optInt("acc", -1); err = o.optInt("err");
            } else {
                int p0 = Math.max(hi, s - 1), rem = e - p0; if (rem <= 0) return null;
                long dl; try { dl = ChronoUnit.DAYS.between(day, LocalDate.parse(o.optString("due"))) + 1; } catch (Exception x) { dl = 0; }
                t = dl >= 1 ? (int) Math.ceil(rem / (double) dl) : Math.min(rem, Math.max(1, o.optInt("pace", 20)));
                from = p0 + 1; to = Math.min(e, p0 + t);
            }
        } else {
            String ev = o.optString("ev");
            if ("fri".equals(ev) && day.getDayOfWeek() != DayOfWeek.FRIDAY) return null;
            LocalDate pk = "week".equals(ev) ? day.with(TemporalAdjusters.previousOrSame(DayOfWeek.SATURDAY)) : "night".equals(ev) && LocalTime.now().getHour() < 4 ? day.minusDays(1) : day;   // a night lasts until four in the morning, as on the page
            t = e - s + 1; to = e;
            if (pk.toString().equals(dk)) { done = o.optInt("done"); from = o.optInt("nx", s); lp = o.optString("lp"); sil = o.optInt("sil"); acc = o.optInt("acc", -1); err = o.optInt("err"); }
            else from = s;
        }
        if (t <= 0 || done >= t) return null;
        String q = o.optString("q");
        String left = "بقيت من وِردك اليوم " + pgN(t - done) + ": " + (lp.isEmpty() ? fromTo(from, to) : lp) + (q.isEmpty() ? "" : " " + q) + ".";
        String more = "";
        if (done > 0) more += "أنجزتَ " + ar(100L * done / t) + "٪ من وِرد اليوم (" + ar(done) + " من " + pgOf(t) + ")"
                + (acc >= 0 ? "، وصحة التلاوة " + ar(acc) + "٪ (" + errN(err) + ")" : "") + ".";
        if (sil > 0) more += (more.isEmpty() ? "" : " ") + "وقرأتَ " + pgOf(sil) + " دون تسميع، ولا " + (sil == 2 ? "تُحسبان حتى تُسمِّعهما" : "تُحسب حتى تُسمِّعها") + ".";
        return new String[]{left, more, String.valueOf(t), String.valueOf(done)};
    }

    /** shows today's reminders; test = shown now on request, even in quiet hours */
    static int post(Context c, String slot, boolean test) throws Exception {
        JSONObject k = cfg(c);
        if (!test && (k.optInt("on", 1) != 1 || quiet(k))) return 0;
        if (!allowed(c)) return -1;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        channel(nm);
        JSONArray A = new JSONArray(prefs(c).getString("items", "[]"));
        LocalDate day = LocalDate.now();
        int shown = 0;
        for (int i = 0; i < A.length(); i++) {
            JSONObject o = A.getJSONObject(i);
            if (o.optInt("on", 1) != 1) continue;
            String id = o.optString("id");
            if (!id.matches("[a-z0-9]{1,16}")) continue;
            String[] m = compute(o, day);
            if (m == null) { nm.cancel(id, 1); continue; }
            String first = ("pm".equals(slot) ? "لم يكتمل وِرد اليوم بعد. " : "") + m[0];
            String all = first + (m[1].isEmpty() ? "" : "\n" + m[1]);
            Notification.Builder b = new Notification.Builder(c, CH)
                    .setSmallIcon(R.drawable.ic_stat)
                    .setContentTitle(o.optString("n", "وِردي"))
                    .setContentText(first)
                    .setStyle(new Notification.BigTextStyle().bigText(all))
                    .setColor(0xFF1D6B3A)
                    .setAutoCancel(true)
                    .setShowWhen(true)
                    .setContentIntent(openIntent(c, id));
            int t = Integer.parseInt(m[2]), d = Integer.parseInt(m[3]);
            if (d > 0) b.setProgress(t, d, false);
            nm.notify(id, 1, b.build());
            shown++;
        }
        if (test && shown == 0) {
            nm.notify("t", 1, new Notification.Builder(c, CH).setSmallIcon(R.drawable.ic_stat).setContentTitle("وِردي")
                    .setContentText(A.length() == 0 ? "لا وِرد لك بعد. أنشئ وِردك من «وِردي» ليصلك تنبيهه." : "لا وِرد باقٍ عليك اليوم. بارك الله فيك.")
                    .setColor(0xFF1D6B3A).setAutoCancel(true).setContentIntent(openIntent(c, "")).build());
            shown = 1;
        }
        return shown;
    }

    static PendingIntent openIntent(Context c, String id) {
        Intent i = new Intent(c, MainActivity.class).setData(Uri.parse("musahhih://wird/" + id)).putExtra("wird", id)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, ("w" + id).hashCode(), i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
