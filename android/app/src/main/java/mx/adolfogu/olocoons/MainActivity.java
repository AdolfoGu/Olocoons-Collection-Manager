package mx.adolfogu.olocoons;

import android.app.Activity;
import android.os.Bundle;
import android.graphics.Color;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;
import android.view.View;

public final class MainActivity extends Activity {
    static { System.loadLibrary("olocoons_collection_manager"); }
    private static native String nativeCatalog(String path);
    private WebView web;
    private static final String HOME = "file:///android_asset/index.html";
    private void applyTheme(boolean dark) {
        getWindow().setStatusBarColor(Color.parseColor(dark ? "#101B1A" : "#F2F7F5"));
        getWindow().setNavigationBarColor(Color.parseColor(dark ? "#101B1A" : "#F2F7F5"));
        getWindow().getDecorView().setSystemUiVisibility(dark ? 0 :
            View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        applyTheme(getPreferences(0).getBoolean("dark",false));
        web = new WebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setAllowFileAccessFromFileURLs(false);
        web.getSettings().setAllowUniversalAccessFromFileURLs(false);
        web.getSettings().setBlockNetworkLoads(true);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request) {
                return !HOME.equals(request.getUrl().toString());
            }
        });
        web.addJavascriptInterface(new Object() {
            @JavascriptInterface public String catalog() {
                return nativeCatalog(getDatabasePath("olocoons.sqlite").getAbsolutePath());
            }
            @JavascriptInterface public boolean dark() { return getPreferences(0).getBoolean("dark",false); }
            @JavascriptInterface public void setDark(boolean dark) {
                getPreferences(0).edit().putBoolean("dark",dark).apply();
                runOnUiThread(() -> applyTheme(dark));
            }
        }, "Olocoons");
        java.io.File parent = getDatabasePath("olocoons.sqlite").getParentFile();
        if (parent != null) parent.mkdirs();
        setContentView(web);
        web.loadUrl(HOME);
    }
    @Override public void onBackPressed() {
        web.evaluateJavascript("window.backToGenerations ? window.backToGenerations() : false", result -> {
            if (!"true".equals(result)) finish();
        });
    }
    @Override protected void onDestroy() {
        if (web != null) { web.removeJavascriptInterface("Olocoons"); web.destroy(); }
        super.onDestroy();
    }
}
