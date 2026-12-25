package io.github.ahmedelshewi.musahhih;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.os.Build;
import android.os.SystemClock;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

/**
 * The new version goes in by itself (his ask Dec 25: «عاوز تحديث البرنامج أوتوماتيك»). From Android 12 on an app may update itself without a
 * question. The file is downloaded and checked while the program is open (MainActivity.download); it is installed when he presses the button of the
 * message, or by itself some minutes after he left the program, never while it is on the screen, since Android closes an app it replaces.
 * If Android wants to ask all the same, nothing is shown from here: the message in the program does it, with Android's own question.
 */
public class Quiet extends BroadcastReceiver {
    static final String GO = "io.github.ahmedelshewi.musahhih.QUIET_GO", DONE = "io.github.ahmedelshewi.musahhih.QUIET_DONE";
    static final long AFTER = 3 * 60 * 1000L;

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("upd", Context.MODE_PRIVATE); }
    static File file(Context c) { return new File(c.getCacheDir(), "musahhih-update.apk"); }

    static long number(PackageInfo p) { return Build.VERSION.SDK_INT >= 28 ? p.getLongVersionCode() : (long) p.versionCode; }
    static long mine(Context c) { try { return number(c.getPackageManager().getPackageInfo(c.getPackageName(), 0)); } catch (Exception e) { return 0; } }
    /** the build number of an APK of this same app, 0 for anything else */
    static long numberOf(Context c, File f) {
        try { PackageInfo n = c.getPackageManager().getPackageArchiveInfo(f.getPath(), 0); return n != null && c.getPackageName().equals(n.packageName) ? number(n) : 0; } catch (Exception e) { return 0; }
    }
    static long waiting(Context c) { File f = file(c); if (!f.exists() || f.length() < 10000) return 0; long n = numberOf(c, f); return n > mine(c) ? n : 0; }

    /** Android asked although it was told there is no need: not tried again behind his back by this version of the app */
    static void asked(Context c) { prefs(c).edit().putLong("asked", mine(c)).apply(); }
    static boolean refused(Context c) { return prefs(c).getLong("asked", -1) == mine(c); }

    /** he pressed the button and Android closed the program to replace it: opened again where Android allows it */
    static void pressed(Context c) { prefs(c).edit().putLong("pressed", System.currentTimeMillis()).commit(); }
    static void back(Context c) {
        long at = prefs(c).getLong("pressed", 0); prefs(c).edit().remove("pressed").apply();
        if (Math.abs(System.currentTimeMillis() - at) < 60000) try { c.startActivity(new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception ignored) { }
    }

    static PendingIntent alarm(Context c) { return PendingIntent.getBroadcast(c, 8, new Intent(c, Quiet.class).setAction(GO), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE); }
    static void plan(Context c) {
        if (Build.VERSION.SDK_INT < 31 || refused(c) || waiting(c) == 0 || !c.getPackageManager().canRequestPackageInstalls()) return;
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, SystemClock.elapsedRealtime() + AFTER, alarm(c));
    }
    static void cancel(Context c) { AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE); if (am != null) am.cancel(alarm(c)); }

    /** hands the file to Android's own installer; Android itself refuses another key and an older version */
    static void commit(Context c, File f, PendingIntent answer) throws IOException {
        PackageInstaller pi = c.getPackageManager().getPackageInstaller();
        for (PackageInstaller.SessionInfo o : pi.getMySessions()) { try { pi.abandonSession(o.getSessionId()); } catch (Exception ignored) { } }   // tries that were cut short
        PackageInstaller.SessionParams sp = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        sp.setAppPackageName(c.getPackageName());
        if (Build.VERSION.SDK_INT >= 31) sp.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int id = pi.createSession(sp);
        try (PackageInstaller.Session ss = pi.openSession(id)) {
            try (InputStream in = new FileInputStream(f); OutputStream out = ss.openWrite("musahhih.apk", 0, f.length())) {
                byte[] b = new byte[65536]; int n; while ((n = in.read(b)) > 0) out.write(b, 0, n); ss.fsync(out);
            }
            ss.commit(answer.getIntentSender());
        }
    }

    @Override public void onReceive(Context c, Intent it) {
        if (GO.equals(it.getAction())) {
            // he is back, files are coming in at this moment, or there is nothing new any more
            if (MainActivity.visible || (RecService.me != null && "run".equals(RecService.st)) || refused(c) || waiting(c) == 0 || !c.getPackageManager().canRequestPackageInstalls()) return;
            final PendingResult r = goAsync(); final Context a = c.getApplicationContext();
            new Thread(() -> {
                try { commit(a, file(a), PendingIntent.getBroadcast(a, 9, new Intent(a, Quiet.class).setAction(DONE), PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0))); }
                catch (Exception ignored) { } finally { r.finish(); }
            }).start();
        } else if (DONE.equals(it.getAction())) {
            int st = it.getIntExtra(PackageInstaller.EXTRA_STATUS, -999);
            if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                asked(c);
                try { c.getPackageManager().getPackageInstaller().abandonSession(it.getIntExtra(PackageInstaller.EXTRA_SESSION_ID, -1)); } catch (Exception ignored) { }
            }
        }
    }
}
