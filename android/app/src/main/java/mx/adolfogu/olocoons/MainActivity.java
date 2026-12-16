package mx.adolfogu.olocoons;

import android.app.Activity;
import android.content.Intent;
import android.content.ClipData;
import android.content.ContentValues;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.media.MediaScannerConnection;
import android.Manifest;
import android.annotation.TargetApi;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.provider.MediaStore;
import android.util.Base64;
import java.io.*;
import org.json.JSONObject;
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
    private static native boolean nativeSave(String path,String json);
    private String pendingSave;
    private boolean checklistPreparing;
    private String pendingChecklistData;
    private String pendingChecklistName;
    private static final int CHECKLIST_PERMISSION=51;
    private void checklistFailure(String message){
        checklistPreparing=false;
        respond("checklist_error",message);
    }
    private void checklistReady(Uri uri,String name){
        checklistPreparing=false;
        if(isFinishing()||isDestroyed())return;
        respond("checklist_saved","Descargas/Olocoons/"+name);
        if(uri==null){
            respond("checklist_share_error","PNG guardado en Descargas/Olocoons. No se pudo abrir el menú de compartir.");
            return;
        }
        Intent send=new Intent(Intent.ACTION_SEND);
        send.setType("image/png");
        send.putExtra(Intent.EXTRA_STREAM,uri);
        send.setClipData(ClipData.newUri(getContentResolver(),name,uri));
        send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        try{
            Intent chooser=Intent.createChooser(send,"Compartir checklist");
            chooser.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivity(chooser);
        }catch(RuntimeException e){
            respond("checklist_share_error","PNG guardado en Descargas/Olocoons. No hay una aplicación disponible para compartir.");
        }
    }
    @TargetApi(29)
    private Uri saveModernChecklist(byte[] png,String name) throws IOException{
        ContentValues values=new ContentValues();
        values.put(MediaStore.MediaColumns.DISPLAY_NAME,name);
        values.put(MediaStore.MediaColumns.MIME_TYPE,"image/png");
        values.put(MediaStore.MediaColumns.RELATIVE_PATH,Environment.DIRECTORY_DOWNLOADS+"/Olocoons/");
        values.put(MediaStore.MediaColumns.IS_PENDING,1);
        Uri uri=getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI,values);
        if(uri==null)throw new IOException();
        boolean complete=false;
        try{
            try(OutputStream out=getContentResolver().openOutputStream(uri,"w")){
                if(out==null)throw new IOException();
                out.write(png);
            }
            ContentValues published=new ContentValues();
            published.put(MediaStore.MediaColumns.IS_PENDING,0);
            if(getContentResolver().update(uri,published,null,null)<=0)throw new IOException();
            complete=true;
            return uri;
        }finally{
            if(!complete)try{getContentResolver().delete(uri,null,null);}catch(RuntimeException ignored){}
        }
    }
    @SuppressWarnings("deprecation")
    private void saveLegacyChecklist(byte[] png,String name) throws IOException{
        File dir=new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS),"Olocoons");
        if(!dir.isDirectory()&&!dir.mkdirs())throw new IOException();
        File file=new File(dir,name);
        if(!file.createNewFile())throw new IOException();
        boolean complete=false;
        try{
            try(FileOutputStream out=new FileOutputStream(file)){out.write(png);}
            complete=true;
        }finally{if(!complete)file.delete();}
        try{
            MediaScannerConnection.scanFile(this,new String[]{file.getAbsolutePath()},new String[]{"image/png"},
                (path,uri)->runOnUiThread(()->checklistReady(uri,name)));
        }catch(RuntimeException e){runOnUiThread(()->checklistReady(null,name));}
    }
    private void writeChecklist(String encoded,String name){
        new Thread(()->{
            try{
                byte[] png=Base64.decode(encoded,Base64.NO_WRAP);
                if(png.length<24||png.length>18000000||png[0]!=(byte)137||png[1]!=80||png[2]!=78||png[3]!=71||png[4]!=13||png[5]!=10||png[6]!=26||png[7]!=10)throw new IOException();
                BitmapFactory.Options options=new BitmapFactory.Options();options.inJustDecodeBounds=true;
                BitmapFactory.decodeByteArray(png,0,png.length,options);
                if(options.outWidth<=0||options.outHeight<=0||(long)options.outWidth*options.outHeight>16000000L||!"image/png".equals(options.outMimeType))throw new IOException();
                String unique=name.substring(0,name.length()-4)+"-"+new java.text.SimpleDateFormat("yyyyMMdd-HHmmss",java.util.Locale.ROOT).format(new java.util.Date())+"-"+java.util.UUID.randomUUID().toString().substring(0,8)+".png";
                if(Build.VERSION.SDK_INT>=29){
                    Uri uri=saveModernChecklist(png,unique);
                    runOnUiThread(()->checklistReady(uri,unique));
                }else saveLegacyChecklist(png,unique);
            }catch(Exception e){runOnUiThread(()->checklistFailure("No se pudo guardar el checklist en Descargas. Revisa el espacio y los permisos."));}
        }).start();
    }
    @Override public void onRequestPermissionsResult(int request,String[] permissions,int[] results){
        super.onRequestPermissionsResult(request,permissions,results);
        if(request!=CHECKLIST_PERMISSION)return;
        String encoded=pendingChecklistData,name=pendingChecklistName;
        pendingChecklistData=null;pendingChecklistName=null;
        if(encoded==null||name==null||results.length==0||results[0]!=PackageManager.PERMISSION_GRANTED){
            checklistFailure("Permite guardar archivos para exportar a Descargas en Android 8 o 9.");return;
        }
        writeChecklist(encoded,name);
    }
    private void respond(String event,String data) {
        if(web!=null && HOME.equals(web.getUrl()))
            web.evaluateJavascript("window.aromaResult("+JSONObject.quote(event)+","+JSONObject.quote(data)+")",null);
    }
    private static byte[] read(InputStream stream,int limit) throws IOException {
        if(stream==null) throw new IOException();
        try(InputStream in=stream; ByteArrayOutputStream out=new ByteArrayOutputStream()){
            byte[] buf=new byte[8192]; int n;
            while((n=in.read(buf))!=-1){
                if(out.size()+n>limit) throw new IOException();
                out.write(buf,0,n);
            }
            return out.toByteArray();
        }
    }
    private void open(int code,String data){
        if(isFinishing()||isDestroyed()) return;
        Intent i;
        if(code==1) i=new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
        else {
            i=new Intent(code==3?Intent.ACTION_CREATE_DOCUMENT:Intent.ACTION_OPEN_DOCUMENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            i.setType(code==2?"image/*":code==3?"application/octet-stream":"*/*");
            if(code==3){pendingSave=data;i.putExtra(Intent.EXTRA_TITLE,"olocoons.sav");}
        }
        try{startActivityForResult(i,code);}catch(RuntimeException ex){pendingSave=null;respond("error","No hay una aplicación disponible para esta acción.");}
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        final String backup=pendingSave;pendingSave=null;
        if(result!=RESULT_OK||data==null)return;
        new Thread(()->{
            try{
                if(request!=1 && (data.getData()==null || !"content".equals(data.getData().getScheme()))) throw new IOException();
                if(request==3){
                    if(backup==null)throw new IOException();
                    try(OutputStream out=getContentResolver().openOutputStream(data.getData(),"wt")){
                        if(out==null)throw new IOException();
                        out.write(backup.getBytes("UTF-8"));
                    }
                    runOnUiThread(()->respond("saved",""));return;
                }
                if(request==4){
                    String json=new String(read(getContentResolver().openInputStream(data.getData()),262144),"UTF-8");
                    runOnUiThread(()->respond("import",json));return;
                }
                Bitmap b;
                if(request==1)b=(Bitmap)data.getParcelableExtra("data");
                else{
                    byte[] bytes=read(getContentResolver().openInputStream(data.getData()),16000000);
                    BitmapFactory.Options opts=new BitmapFactory.Options();opts.inJustDecodeBounds=true;
                    BitmapFactory.decodeByteArray(bytes,0,bytes.length,opts);
                    opts.inSampleSize=1;
                    while(Math.max(opts.outWidth,opts.outHeight)/opts.inSampleSize>1024)opts.inSampleSize*=2;
                    opts.inJustDecodeBounds=false;
                    b=BitmapFactory.decodeByteArray(bytes,0,bytes.length,opts);
                }
                if(b==null)throw new IOException();
                ByteArrayOutputStream out=new ByteArrayOutputStream();
                b.compress(Bitmap.CompressFormat.JPEG,88,out);
                String image=Base64.encodeToString(out.toByteArray(),Base64.NO_WRAP);
                runOnUiThread(()->respond("photo",image));
            }catch(Exception e){runOnUiThread(()->respond("error","No se pudo procesar la foto o la partida."));}
        }).start();
    }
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
                if(request.isForMainFrame() && request.hasGesture() && "https".equals(request.getUrl().getScheme())){
                    try{startActivity(new Intent(Intent.ACTION_VIEW,request.getUrl()));}
                    catch(android.content.ActivityNotFoundException e){respond("error","Navegador no disponible");}
                }
                return !HOME.equals(request.getUrl().toString());
            }
        });
        web.addJavascriptInterface(new Object() {
            @JavascriptInterface public String catalog() {
                return nativeCatalog(getDatabasePath("olocoons.sqlite").getAbsolutePath());
            }
            @JavascriptInterface public boolean save(String state){
                return nativeSave(getDatabasePath("olocoons.sqlite").getAbsolutePath(),state);
            }
            @JavascriptInterface public void action(int code,String data){
                if(code>=1&&code<=4&&data!=null&&data.length()<262144)runOnUiThread(()->open(code,data));
            }
            @JavascriptInterface public void exportChecklist(String encoded,String name){
                if(encoded==null||encoded.length()>24000000||name==null||name.length()>100||!name.matches("checklist-[a-z0-9-]+[.]png")){
                    runOnUiThread(()->respond("checklist_error","Checklist inválido o demasiado grande."));return;
                }
                runOnUiThread(()->{
                    if(isFinishing()||isDestroyed())return;
                    if(checklistPreparing)return;
                    checklistPreparing=true;
                    if(Build.VERSION.SDK_INT<29&&checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE)!=PackageManager.PERMISSION_GRANTED){
                        pendingChecklistData=encoded;pendingChecklistName=name;
                        requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE},CHECKLIST_PERMISSION);
                    }else writeChecklist(encoded,name);
                });
            }
            @JavascriptInterface public void haptic(){runOnUiThread(()->web.performHapticFeedback(1));}
            @JavascriptInterface public String reference(String name){
                if(name==null||!name.matches("catalog-media/[a-f0-9]{64}[.](webp|jpg|png)")) return "";
                try{return Base64.encodeToString(read(getAssets().open(name),8000000),Base64.NO_WRAP);}
                catch(IOException e){return "";}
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
