package cl.heatguard.clip;

import android.content.SharedPreferences;
import android.webkit.JavascriptInterface;

import org.json.JSONObject;

/**
 * Puente entre la página web (window.HeatGuardNative, ver src/lib/nativeBridge.js) y la app.
 * El servicio nativo (ClipService) mantiene el Bluetooth con el clip, sube las lecturas y recibe los comandos del
 * servidor; la página muestra su estado y le pide acciones. Los métodos llegan en un hilo del WebView: lo que toca
 * la interfaz se pasa al hilo principal.
 */
final class WebBridge {
    private final MainActivity activity;
    private final SharedPreferences prefs;

    WebBridge(MainActivity activity, SharedPreferences prefs) {
        this.activity = activity;
        this.prefs = prefs;
    }

    /** Estado del clip según el servicio: {status, deviceName, error, lastAt, msg, sentOk, sentFail, streamOk, notice, noticeAt, heatLabel}. */
    @JavascriptInterface
    public String clipState() {
        try {
            JSONObject o = new JSONObject()
                    .put("status", ClipService.running ? ClipService.status : "off")
                    .put("deviceName", ClipService.deviceName == null ? JSONObject.NULL : ClipService.deviceName)
                    .put("error", ClipService.error == null ? JSONObject.NULL : ClipService.error)
                    .put("lastAt", ClipService.lastAt)
                    .put("msg", ClipService.last == null ? JSONObject.NULL : ClipService.last)
                    .put("sentOk", ClipService.sentOk)
                    .put("sentFail", ClipService.sentFail)
                    .put("streamOk", ClipService.streamOk)
                    .put("notice", ClipService.notice == null ? JSONObject.NULL : ClipService.notice)
                    .put("noticeAt", ClipService.noticeAt)
                    .put("heatLabel", ClipService.heatLabel == null ? JSONObject.NULL : ClipService.heatLabel)
                    .put("expired", ClipService.expired);
            return o.toString();
        } catch (Exception e) {
            return "{\"status\":\"off\"}";
        }
    }

    /** Sesión guardada en la app (de una versión anterior o de esta), para no pedir el inicio de sesión de nuevo. */
    @JavascriptInterface
    public String getSession() {
        String token = prefs.getString("token", null);
        if (token == null) return "";
        try {
            JSONObject user = new JSONObject()
                    .put("name", prefs.getString("name", ""))
                    .put("role", prefs.getString("role", ""))
                    .put("workerId", prefs.getString("workerId", ""));
            return new JSONObject().put("token", token).put("user", user).toString();
        } catch (Exception e) {
            return "";
        }
    }

    /** La página inició sesión: la app la guarda para su servicio. {token, user: {name, role, workerId}} */
    @JavascriptInterface
    public void setSession(String json) {
        try {
            JSONObject s = new JSONObject(json);
            JSONObject u = s.getJSONObject("user");
            prefs.edit().putString("token", s.getString("token"))
                    .putString("role", u.optString("role"))
                    .putString("workerId", u.optString("workerId"))
                    .putString("name", u.optString("name")).apply();
            ClipService.expired = false;
            activity.runOnUiThread(activity::onSessionChanged);
        } catch (Exception ignored) { }
    }

    /** La página cerró sesión (o el servidor la rechazó): se detiene el servicio; el clip queda recordado. */
    @JavascriptInterface
    public void clearSession() {
        prefs.edit().remove("token").remove("role").remove("workerId").remove("name").apply();
        activity.runOnUiThread(activity::stopClipFromWeb);
    }

    @JavascriptInterface
    public void link() { activity.runOnUiThread(activity::linkFromWeb); }

    @JavascriptInterface
    public void unlink() {
        prefs.edit().remove("clipAddress").apply();
        activity.runOnUiThread(activity::stopClipFromWeb);
    }

    @JavascriptInterface
    public void identify() { activity.runOnUiThread(() -> activity.serviceAction(ClipService.ACTION_IDENTIFY, 0)); }

    /** 1 = empezar la pausa, 0 = terminarla (comando 12, igual que el botón del clip). */
    @JavascriptInterface
    public void sendPause(int arg) { activity.runOnUiThread(() -> activity.serviceAction(ClipService.ACTION_PAUSE, arg)); }

    @JavascriptInterface
    public void requestPermissions() { activity.runOnUiThread(activity::askBatteryExemptionFromWeb); }
}
