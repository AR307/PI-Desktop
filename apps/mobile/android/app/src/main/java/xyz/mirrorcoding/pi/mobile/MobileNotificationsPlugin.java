package xyz.mirrorcoding.pi.mobile;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import com.google.firebase.FirebaseApp;
import com.google.firebase.messaging.FirebaseMessaging;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.Locale;

/**
 * Attention notifications for shared desktop sessions and the background
 * keep-alive switch. Text arrives localized from the WebView; this plugin owns
 * channels, lock-screen redaction, tap routing and the service lifecycle.
 */
@CapacitorPlugin(
    name = "MobileNotifications",
    permissions = { @Permission(strings = { Manifest.permission.POST_NOTIFICATIONS }, alias = MobileNotificationsPlugin.PERMISSION) }
)
public class MobileNotificationsPlugin extends Plugin {
    static final String PERMISSION = "notifications";
    static final String CHANNEL_ATTENTION = "pi.attention";
    static final String CHANNEL_RESULTS = "pi.results";
    static final String CHANNEL_BACKGROUND = "pi.background";
    private static final String ACTION_OPEN_SESSION = "xyz.mirrorcoding.pi.mobile.OPEN_SESSION";
    private static final String EXTRA_DESKTOP = "xyz.mirrorcoding.pi.mobile.DESKTOP_ID";
    private static final String EXTRA_SESSION = "xyz.mirrorcoding.pi.mobile.SESSION_ID";
    private static final int SESSION_NOTIFICATION_ID = 0x50490002;

    // Plugin calls run on Capacitor's plugin thread; lifecycle callbacks run on the main thread.
    private volatile String publicText = "A shared session has an update";
    private volatile boolean keepAliveWanted = false;
    private volatile String keepAliveTitle = "PI Mobile";
    private volatile String keepAliveBody = "";
    static volatile boolean visible;
    private final Runnable tokenChanged = () -> notifyListeners("pushTokenChanged", new JSObject());

    @Override
    public void load() {
        visible = true;
        PiMessagingService.tokenChanged = tokenChanged;
        createChannels("Needs your action", "Task results", "Background connection");
        if (getActivity() != null) deliverTap(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        deliverTap(intent);
    }

    @Override
    protected void handleOnStart() {
        visible = true;
        stopKeepAlive();
    }

    @Override
    protected void handleOnStop() {
        visible = false;
        // Leaving the foreground is the window in which Android 12+ still lets an
        // app start a foreground service.
        if (keepAliveWanted) startKeepAlive();
    }

    @Override
    protected void handleOnDestroy() {
        visible = false;
        if (PiMessagingService.tokenChanged == tokenChanged) PiMessagingService.tokenChanged = null;
        stopKeepAlive();
    }

    private void deliverTap(Intent intent) {
        if (intent == null || !ACTION_OPEN_SESSION.equals(intent.getAction())) return;
        String desktopId = intent.getStringExtra(EXTRA_DESKTOP);
        String sessionId = intent.getStringExtra(EXTRA_SESSION);
        intent.setAction(Intent.ACTION_MAIN);
        intent.removeExtra(EXTRA_DESKTOP);
        intent.removeExtra(EXTRA_SESSION);
        if (desktopId == null || sessionId == null) return;
        JSObject route = new JSObject();
        route.put("desktopId", desktopId);
        route.put("sessionId", sessionId);
        // Retained until the WebView registers its listener after a cold start.
        notifyListeners("notificationTapped", route, true);
    }

    private void createChannels(String attention, String results, String background) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager manager = (NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE);
        // Lock-screen redaction is per notification (VISIBILITY_PRIVATE plus a public
        // version); Android ignores a lock-screen visibility set by the app on a channel.
        NotificationChannel urgent = new NotificationChannel(CHANNEL_ATTENTION, attention, NotificationManager.IMPORTANCE_HIGH);
        NotificationChannel outcome = new NotificationChannel(CHANNEL_RESULTS, results, NotificationManager.IMPORTANCE_DEFAULT);
        NotificationChannel quiet = new NotificationChannel(CHANNEL_BACKGROUND, background, NotificationManager.IMPORTANCE_MIN);
        quiet.setShowBadge(false);
        manager.createNotificationChannel(urgent);
        manager.createNotificationChannel(outcome);
        manager.createNotificationChannel(quiet);
    }

    private String permission() {
        boolean enabled = NotificationManagerCompat.from(getContext()).areNotificationsEnabled();
        if (Build.VERSION.SDK_INT < 33) return enabled ? "granted" : "denied";
        PermissionState state = getPermissionState(PERMISSION);
        if (state == PermissionState.GRANTED) return enabled ? "granted" : "denied";
        return state == PermissionState.DENIED ? "denied" : "prompt";
    }

    private boolean batteryRestricted() {
        PowerManager power = (PowerManager) getContext().getSystemService(Context.POWER_SERVICE);
        return power != null && !power.isIgnoringBatteryOptimizations(getContext().getPackageName());
    }

    private JSObject state() {
        JSObject result = new JSObject();
        result.put("permission", permission());
        result.put("keepAlive", RelayKeepAliveService.running);
        result.put("batteryRestricted", batteryRestricted());
        // Several vendors pause background apps beyond stock Android; the WebView names their settings.
        result.put("manufacturer", Build.MANUFACTURER == null ? "" : Build.MANUFACTURER.toLowerCase(Locale.ROOT));
        return result;
    }

    /**
     * Ask Android to exempt the app from battery optimization with the system
     * dialog, falling back to the exemption list where a ROM lacks the dialog.
     * Vendor background freezers have their own switches; the WebView explains them.
     */
    @PluginMethod
    public void requestBackgroundExemption(PluginCall call) {
        if (batteryRestricted()) {
            String packageName = getContext().getPackageName();
            Intent request = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.fromParts("package", packageName, null));
            try {
                getActivity().startActivity(request);
            } catch (RuntimeException unavailable) {
                try {
                    getActivity().startActivity(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS));
                } catch (RuntimeException error) {
                    call.reject("settings_unavailable", error);
                    return;
                }
            }
        }
        call.resolve(state());
    }

    @PluginMethod
    public void getState(PluginCall call) {
        call.resolve(state());
    }

    @PluginMethod
    public void requestPermission(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState(PERMISSION) != PermissionState.GRANTED) {
            requestPermissionForAlias(PERMISSION, call, "permissionResult");
            return;
        }
        call.resolve(state());
    }

    @PermissionCallback
    private void permissionResult(PluginCall call) {
        call.resolve(state());
    }

    @PluginMethod
    public void configure(PluginCall call) {
        JSObject names = call.getObject("channels", new JSObject());
        createChannels(
            names.getString("attention", "Needs your action"),
            names.getString("results", "Task results"),
            names.getString("background", "Background connection")
        );
        String text = call.getString("publicText");
        if (text != null && !text.isEmpty()) publicText = text;
        SharedPreferences.Editor prefs = PiMessagingService.settings(getContext()).edit().putString("publicText", publicText);
        JSObject bodies = call.getObject("bodies");
        if (bodies != null) {
            for (String kind : new String[]{"approval", "input", "completed", "failed"}) {
                prefs.putString("body." + kind, bodies.optString(kind, publicText));
            }
        }
        prefs.apply();
        call.resolve();
    }

    @PluginMethod
    public void show(PluginCall call) {
        String tag = call.getString("tag");
        JSObject route = call.getObject("route");
        String desktopId = route != null ? route.getString("desktopId") : null;
        String sessionId = route != null ? route.getString("sessionId") : null;
        if (tag == null || desktopId == null || sessionId == null) {
            call.reject("invalid_notification");
            return;
        }
        if (!"granted".equals(permission())) {
            call.resolve();
            return;
        }
        try {
            post(getContext(), tag, desktopId, sessionId, call.getString("attentionId", ""),
                call.getLong("when", System.currentTimeMillis()), "attention".equals(call.getString("channel")),
                call.getString("title", ""), call.getString("body", ""), call.getString("subtitle"), publicText);
            call.resolve();
        } catch (SecurityException error) {
            call.reject("notifications_not_permitted", error);
        }
    }

    @PluginMethod
    public void bindPush(PluginCall call) {
        Context context = getContext();
        JSObject reply = new JSObject();
        if (FirebaseApp.getApps(context).isEmpty()) {
            call.resolve(reply);
            return;
        }
        SharedPreferences prefs = PiMessagingService.settings(context);
        String device = call.getString("deviceId", "");
        boolean enabled = !device.isEmpty() && call.getBoolean("enabled", false) && "granted".equals(permission());
        if (!enabled || !device.equals(prefs.getString("deviceId", ""))) {
            NotificationManager manager = context.getSystemService(NotificationManager.class);
            for (android.service.notification.StatusBarNotification item : manager.getActiveNotifications()) {
                if (item.getId() == SESSION_NOTIFICATION_ID) manager.cancel(item.getTag(), item.getId());
            }
        }
        prefs.edit().putString("deviceId", enabled ? device : "")
            .putBoolean("needsAction", call.getBoolean("needsAction", false))
            .putBoolean("failed", call.getBoolean("failed", false))
            .putBoolean("completed", call.getBoolean("completed", false)).apply();
        FirebaseMessaging.getInstance().setAutoInitEnabled(enabled);
        reply.put("configured", true);
        if (!enabled) {
            call.resolve(reply);
            return;
        }
        FirebaseMessaging.getInstance().getToken().addOnCompleteListener(task -> {
            if (!task.isSuccessful()) {
                call.reject("push_registration_unavailable");
                return;
            }
            reply.put("token", task.getResult());
            call.resolve(reply);
        });
    }

    /** The live relay and FCM can report the same event in either order. */
    static synchronized void post(Context context, String tag, String desktopId, String sessionId,
            String event, long when, boolean urgent, String title, String body, String subtitle, String publicText) {
        SharedPreferences prefs = PiMessagingService.settings(context);
        if (event.equals(prefs.getString(tag, null)) || when < prefs.getLong("time:" + tag, 0)) return;
        String channel = urgent ? CHANNEL_ATTENTION : CHANNEL_RESULTS;
        Intent open = new Intent(context, MainActivity.class)
            .setAction(ACTION_OPEN_SESSION)
            .putExtra(EXTRA_DESKTOP, desktopId)
            .putExtra(EXTRA_SESSION, sessionId)
            .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent content = PendingIntent.getActivity(context, tag.hashCode(), open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification redacted = new NotificationCompat.Builder(context, channel)
            .setSmallIcon(R.drawable.ic_stat_pi)
            .setContentTitle(context.getString(R.string.app_name))
            .setContentText(publicText)
            .build();
        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, channel);
        if (subtitle != null && !subtitle.isEmpty()) builder.setSubText(subtitle);
        Notification notification = builder
            .setSmallIcon(R.drawable.ic_stat_pi)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
            .setWhen(when)
            .setShowWhen(true)
            .setAutoCancel(true)
            .setOnlyAlertOnce(false)
            .setContentIntent(content)
            .setCategory(urgent ? NotificationCompat.CATEGORY_REMINDER : NotificationCompat.CATEGORY_STATUS)
            .setPriority(urgent ? NotificationCompat.PRIORITY_HIGH : NotificationCompat.PRIORITY_DEFAULT)
            .setVisibility(NotificationCompat.VISIBILITY_PRIVATE)
            .setPublicVersion(redacted)
            .build();
        NotificationManagerCompat.from(context).notify(tag, SESSION_NOTIFICATION_ID, notification);
        prefs.edit().putString(tag, event).putLong("time:" + tag, when).apply();
    }

    @PluginMethod
    public void cancel(PluginCall call) {
        String tag = call.getString("tag");
        if (tag != null) NotificationManagerCompat.from(getContext()).cancel(tag, SESSION_NOTIFICATION_ID);
        call.resolve();
    }

    @PluginMethod
    public void setKeepAlive(PluginCall call) {
        keepAliveWanted = Boolean.TRUE.equals(call.getBoolean("enabled", false));
        keepAliveTitle = call.getString("title", keepAliveTitle);
        keepAliveBody = call.getString("body", keepAliveBody);
        if (!keepAliveWanted) stopKeepAlive();
        else if (RelayKeepAliveService.running) RelayKeepAliveService.update(getContext(), keepAliveTitle, keepAliveBody);
        else if (!visible) startKeepAlive();
        JSObject result = new JSObject();
        result.put("running", RelayKeepAliveService.running);
        call.resolve(result);
    }

    private void startKeepAlive() {
        Intent intent = new Intent(getContext(), RelayKeepAliveService.class)
            .putExtra(RelayKeepAliveService.EXTRA_TITLE, keepAliveTitle)
            .putExtra(RelayKeepAliveService.EXTRA_BODY, keepAliveBody);
        RelayKeepAliveService.wanted = true;
        try {
            ContextCompat.startForegroundService(getContext(), intent);
        } catch (IllegalStateException | SecurityException error) {
            // Android refuses background starts outside its exemptions; the next
            // transition out of the foreground tries again.
            RelayKeepAliveService.wanted = false;
        }
    }

    private void stopKeepAlive() {
        // A start that is still in flight stops itself right after startForeground().
        RelayKeepAliveService.wanted = false;
        if (RelayKeepAliveService.running) getContext().stopService(new Intent(getContext(), RelayKeepAliveService.class));
    }

    @PluginMethod
    public void openSettings(PluginCall call) {
        String target = call.getString("target", "notifications");
        String packageName = getContext().getPackageName();
        Intent intent;
        if ("battery".equals(target)) {
            intent = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
        } else if ("notifications".equals(target) && Build.VERSION.SDK_INT >= 26) {
            intent = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, packageName);
        } else {
            intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", packageName, null));
        }
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            getContext().startActivity(intent);
            call.resolve();
        } catch (RuntimeException error) {
            call.reject("settings_unavailable", error);
        }
    }
}
