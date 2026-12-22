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
import android.graphics.BitmapFactory;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Matrix;
import android.media.ExifInterface;
import android.util.AtomicFile;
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
    private static native String nativeReadAvatar(String path);
    private static native boolean nativeWriteAvatar(String path,String photo);
    private static native boolean nativeRestoreProfile(String path,String json,String photo);
    private static final int SAV_LIMIT=2000000;
    private String databasePath(){return getDatabasePath("olocoons.sqlite").getAbsolutePath();}
    private String pendingSave;
    private static final int PROFILE_PICKER=61;
    private static final Object PROFILE_LOCK=new Object();
    private volatile boolean profilePicking;
    private volatile boolean profileProcessing;
    private AtomicFile profileFile(){return new AtomicFile(new File(getFilesDir(),"profile-avatar.jpg"));}
    private String profilePhoto(){
        synchronized(PROFILE_LOCK){
            String stored=nativeReadAvatar(databasePath());
            if(stored!=null)return stored;
            // Upgrade the existing private avatar only after a successful SQLite write.
            try{
                String legacy=Base64.encodeToString(read(profileFile().openRead(),1000000),Base64.NO_WRAP);
                if(nativeWriteAvatar(databasePath(),legacy))profileFile().delete();
                return legacy;
            }catch(IOException e){return "";}
        }
    }
    private boolean removeProfilePhoto(){
        synchronized(PROFILE_LOCK){
            if(!nativeWriteAvatar(databasePath(),""))return false;
            profileFile().delete();
            return true;
        }
    }
    private static boolean validBackupAvatar(String photo){
        if(photo==null||photo.length()>1333336)return false;
        if(photo.isEmpty())return true;
        try{
            if(!photo.matches("[A-Za-z0-9+/]+={0,2}"))return false;
            byte[] bytes=Base64.decode(photo,Base64.NO_WRAP);
            if(bytes.length<4||bytes.length>1000000||bytes[0]!=(byte)255||bytes[1]!=(byte)216)return false;
            if(!Base64.encodeToString(bytes,Base64.NO_WRAP).equals(photo))return false;
            BitmapFactory.Options options=new BitmapFactory.Options();options.inJustDecodeBounds=true;
            BitmapFactory.decodeByteArray(bytes,0,bytes.length,options);
            if(!"image/jpeg".equals(options.outMimeType)||options.outWidth<1||options.outHeight<1||options.outWidth>512||options.outHeight>512)return false;
            Bitmap decoded=BitmapFactory.decodeByteArray(bytes,0,bytes.length);
            if(decoded==null)return false;
            decoded.recycle();return true;
        }catch(RuntimeException|OutOfMemoryError e){return false;}
    }
    private boolean restoreProfile(String json,String photo){
        if(json==null||json.length()>262144||!validBackupAvatar(photo))return false;
        synchronized(PROFILE_LOCK){
            if(profileProcessing||profilePicking)return false;
            if(!nativeRestoreProfile(databasePath(),json,photo))return false;
            profileFile().delete();
            return true;
        }
    }
    private void chooseProfilePhoto(){
        if(isFinishing()||isDestroyed()||profilePicking||profileProcessing)return;
        Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("image/*");
        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        try{profilePicking=true;startActivityForResult(intent,PROFILE_PICKER);}
        catch(RuntimeException e){profilePicking=false;respond("profile_photo_error","No hay un selector de imágenes disponible.");}
    }
    private static byte[] optimizeProfilePhoto(byte[] bytes) throws IOException{
        BitmapFactory.Options bounds=new BitmapFactory.Options();bounds.inJustDecodeBounds=true;
        BitmapFactory.decodeByteArray(bytes,0,bytes.length,bounds);
        if(bounds.outWidth<=0||bounds.outHeight<=0||bounds.outWidth>30000||bounds.outHeight>30000||(long)bounds.outWidth*bounds.outHeight>100000000L)throw new IOException();
        int orientation=ExifInterface.ORIENTATION_NORMAL;
        try{orientation=new ExifInterface(new ByteArrayInputStream(bytes)).getAttributeInt(ExifInterface.TAG_ORIENTATION,ExifInterface.ORIENTATION_NORMAL);}
        catch(IOException|RuntimeException ignored){}
        BitmapFactory.Options options=new BitmapFactory.Options();
        options.inPreferredConfig=Bitmap.Config.ARGB_8888;
        options.inSampleSize=1;
        while(Math.max(bounds.outWidth,bounds.outHeight)/options.inSampleSize>2048)options.inSampleSize*=2;
        Bitmap source=null,square=null,oriented=null,scaled=null,opaque=null;
        try{
            source=BitmapFactory.decodeByteArray(bytes,0,bytes.length,options);
            if(source==null)throw new IOException();
            int side=Math.min(source.getWidth(),source.getHeight());
            if(side<1)throw new IOException();
            square=Bitmap.createBitmap(source,(source.getWidth()-side)/2,(source.getHeight()-side)/2,side,side);
            Matrix matrix=new Matrix();
            switch(orientation){
                case ExifInterface.ORIENTATION_FLIP_HORIZONTAL:matrix.setScale(-1,1);break;
                case ExifInterface.ORIENTATION_ROTATE_180:matrix.setRotate(180);break;
                case ExifInterface.ORIENTATION_FLIP_VERTICAL:matrix.setScale(1,-1);break;
                case ExifInterface.ORIENTATION_TRANSPOSE:matrix.setRotate(90);matrix.postScale(-1,1);break;
                case ExifInterface.ORIENTATION_ROTATE_90:matrix.setRotate(90);break;
                case ExifInterface.ORIENTATION_TRANSVERSE:matrix.setRotate(-90);matrix.postScale(-1,1);break;
                case ExifInterface.ORIENTATION_ROTATE_270:matrix.setRotate(-90);break;
                default:break;
            }
            oriented=matrix.isIdentity()?square:Bitmap.createBitmap(square,0,0,side,side,matrix,true);
            int size=Math.min(512,side);
            scaled=Bitmap.createScaledBitmap(oriented,size,size,true);
            opaque=Bitmap.createBitmap(size,size,Bitmap.Config.ARGB_8888);
            Canvas canvas=new Canvas(opaque);canvas.drawColor(Color.WHITE);canvas.drawBitmap(scaled,0,0,null);
            ByteArrayOutputStream out=new ByteArrayOutputStream();
            if(!opaque.compress(Bitmap.CompressFormat.JPEG,88,out)||out.size()==0||out.size()>1000000)throw new IOException();
            return out.toByteArray();
        }finally{
            java.util.Set<Bitmap> images=java.util.Collections.newSetFromMap(new java.util.IdentityHashMap<Bitmap,Boolean>());
            for(Bitmap b:new Bitmap[]{source,square,oriented,scaled,opaque})if(b!=null&&images.add(b))b.recycle();
        }
    }
    private void saveProfilePhoto(Uri uri){
        profileProcessing=true;
        new Thread(()->{
            boolean success=false;
            try{
                if(uri==null||!"content".equals(uri.getScheme()))throw new IOException();
                byte[] bytes=read(getContentResolver().openInputStream(uri),20000000);
                byte[] photo=optimizeProfilePhoto(bytes);
                synchronized(PROFILE_LOCK){
                    if(!nativeWriteAvatar(databasePath(),Base64.encodeToString(photo,Base64.NO_WRAP)))throw new IOException();
                    profileFile().delete();
                }
                success=true;
            }catch(IOException|RuntimeException|OutOfMemoryError ignored){}
            final boolean saved=success;
            runOnUiThread(()->{
                profileProcessing=false;
                if(isFinishing()||isDestroyed())return;
                respond(saved?"profile_photo_saved":"profile_photo_error",saved?"":"No se pudo guardar la foto. Elige una imagen compatible de hasta 20 MB.");
            });
        }).start();
    }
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
        if(!isFinishing() && !isDestroyed() && web!=null && HOME.equals(web.getUrl()))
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
        if(code!=3&&code!=4)return;
        Intent i=new Intent(code==3?Intent.ACTION_CREATE_DOCUMENT:Intent.ACTION_OPEN_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType(code==3?"application/octet-stream":"*/*");
        if(code==3){pendingSave=data;i.putExtra(Intent.EXTRA_TITLE,"olocoons.sav");}
        try{startActivityForResult(i,code);}catch(RuntimeException ex){pendingSave=null;respond("error","No hay una aplicación disponible para esta acción.");}
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(request==PROFILE_PICKER){
            profilePicking=false;
            if(result!=RESULT_OK||data==null){respond("profile_photo_cancelled","");return;}
            saveProfilePhoto(data.getData());
            return;
        }
        if(request!=3&&request!=4)return;
        final String backup=pendingSave;pendingSave=null;
        if(result!=RESULT_OK||data==null)return;
        new Thread(()->{
            try{
                if(data.getData()==null || !"content".equals(data.getData().getScheme())) throw new IOException();
                if(request==3){
                    if(backup==null||backup.getBytes(java.nio.charset.StandardCharsets.UTF_8).length>SAV_LIMIT)throw new IOException();
                    try(OutputStream out=getContentResolver().openOutputStream(data.getData(),"wt")){
                        if(out==null)throw new IOException();
                        out.write(backup.getBytes("UTF-8"));
                    }
                    runOnUiThread(()->respond("saved",""));return;
                }
                if(request==4){
                    String json=java.nio.charset.StandardCharsets.UTF_8.newDecoder().decode(java.nio.ByteBuffer.wrap(read(getContentResolver().openInputStream(data.getData()),SAV_LIMIT))).toString();
                    runOnUiThread(()->respond("import",json));return;
                }
            }catch(Exception e){runOnUiThread(()->respond("error","No se pudo procesar la partida."));}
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
        profilePicking=state!=null&&state.getBoolean("profilePicking",false);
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
                if((code==3||code==4)&&data!=null&&data.length()<=SAV_LIMIT)runOnUiThread(()->open(code,data));
            }
            @JavascriptInterface public String profilePhoto(){return MainActivity.this.profilePhoto();}
            @JavascriptInterface public boolean validBackupAvatar(String photo){return MainActivity.validBackupAvatar(photo);}
            @JavascriptInterface public boolean restoreProfile(String state,String photo){return MainActivity.this.restoreProfile(state,photo);}
            @JavascriptInterface public void chooseProfilePhoto(){runOnUiThread(()->MainActivity.this.chooseProfilePhoto());}
            @JavascriptInterface public boolean removeProfilePhoto(){return MainActivity.this.removeProfilePhoto();}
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
    @Override protected void onSaveInstanceState(Bundle state){
        state.putBoolean("profilePicking",profilePicking);
        super.onSaveInstanceState(state);
    }
    @Override public void onBackPressed() {
        web.evaluateJavascript("window.backToGenerations ? window.backToGenerations() : false", result -> {
            if (!"true".equals(result)) finish();
        });
    }
    @Override protected void onDestroy() {
        if (web != null) { WebView old=web; web=null; old.removeJavascriptInterface("Olocoons"); old.destroy(); }
        super.onDestroy();
    }
}
