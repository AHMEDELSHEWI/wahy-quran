package io.github.ahmedelshewi.musahhih;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

/**
 * The sheikh he listens to goes on when the screen goes dark or another app is in front. Android 17 mutes a program
 * that plays without such a service («AudioHardening background playback muted» in its log), while its clock runs on.
 * Started by MainActivity only while a sound of the page is playing; it ends when he comes back or the sound has stopped.
 */
public class SoundService extends Service {
    static final String CH = "sound"; static final int NID = 51;
    static volatile boolean want = false; static volatile SoundService on = null;
    private PowerManager.WakeLock wl;

    static void start(Context c) {
        want = true;
        try { c.startForegroundService(new Intent(c, SoundService.class)); } catch (Exception e) { want = false; android.util.Log.w("musahhih", "sound service refused", e); }
    }
    /** a service asked for and not yet begun must still show itself before it ends, or Android closes the program: onStartCommand sees to that */
    static void stop() { want = false; SoundService s = on; if (s != null) s.stopSelf(); }

    @Override public int onStartCommand(Intent i, int flags, int id) {
        try {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (nm.getNotificationChannel(CH) == null) { NotificationChannel ch = new NotificationChannel(CH, "الاستماع والشاشة مغلقة", NotificationManager.IMPORTANCE_LOW); ch.setShowBadge(false); nm.createNotificationChannel(ch); }
            Notification n = new Notification.Builder(this, CH).setSmallIcon(R.drawable.ic_stat).setContentTitle("التلاوة مستمرة").setContentText("اضغط لتعود إلى المصحف.").setOngoing(true).setShowWhen(false)
                    .setContentIntent(PendingIntent.getActivity(this, 41, new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)).build();
            if (Build.VERSION.SDK_INT >= 29) startForeground(NID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK); else startForeground(NID, n);
            on = this;
            if (wl == null) { wl = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "musahhih:sound"); wl.setReferenceCounted(false); }
            hold();
        } catch (Exception e) { want = false; }
        if (!want) stopSelf();
        return START_NOT_STICKY;
    }
    /** renewed each time the page says that the sound goes on */
    void hold() { try { if (wl != null) wl.acquire(300000); } catch (Exception ignored) { } }

    @Override public void onDestroy() { on = null; try { if (wl != null && wl.isHeld()) wl.release(); } catch (Exception ignored) { } super.onDestroy(); }
    @Override public IBinder onBind(Intent i) { return null; }
}
