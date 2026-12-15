package xyz.mirrorcoding.pi.mobile;

import android.content.Context;
import android.content.SharedPreferences;
import android.util.Log;
import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.util.Map;

/** Data-only FCM works when there is no running WebView. Never include transcript content. */
public final class PiMessagingService extends FirebaseMessagingService {
    static volatile Runnable tokenChanged;

    static SharedPreferences settings(Context context) {
        return context.getSharedPreferences("pi.push", MODE_PRIVATE);
    }

    @Override
    public void onNewToken(String token) {
        Runnable listener = tokenChanged;
        if (listener != null) listener.run();
    }

    @Override
    public void onMessageReceived(RemoteMessage message) {
        Map<String, String> data = message.getData();
        SharedPreferences prefs = settings(this);
        String device = prefs.getString("deviceId", "");
        if (device.isEmpty() || !device.equals(data.get("deviceId")) || MobileNotificationsPlugin.visible) return;
        String desktop = data.get("desktopId");
        String session = data.get("sessionId");
        String event = data.get("attentionId");
        String kind = data.get("kind");
        if (desktop == null || session == null || event == null || kind == null) return;
        boolean urgent = kind.equals("approval") || kind.equals("input");
        if (!urgent && !kind.equals("completed") && !kind.equals("failed")) return;
        if (!prefs.getBoolean(urgent ? "needsAction" : kind, false)) return;
        String tag = "session:" + desktop + ":" + session;
        String summary = prefs.getString("publicText", getString(R.string.app_name));
        try {
            long when = Long.parseLong(data.get("when"));
            MobileNotificationsPlugin.post(this, tag, desktop, session, event, when, urgent,
                getString(R.string.app_name), prefs.getString("body." + kind, summary), null, summary);
        } catch (NumberFormatException invalid) {
            Log.w("PiPush", "Invalid notification time");
        } catch (SecurityException denied) {
            Log.w("PiPush", "Notifications unavailable");
        }
    }
}
