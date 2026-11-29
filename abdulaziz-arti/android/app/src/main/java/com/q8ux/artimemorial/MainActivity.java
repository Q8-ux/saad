package com.q8ux.artimemorial;
import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.net.Uri;
import android.graphics.Color;
import android.webkit.*;
public class MainActivity extends Activity {
 private WebView web;
 @Override public void onCreate(Bundle state){
  super.onCreate(state);
  getWindow().setStatusBarColor(Color.rgb(37,46,41));getWindow().setNavigationBarColor(Color.rgb(37,46,41));
  web=new WebView(this);web.setBackgroundColor(Color.rgb(248,245,238));setContentView(web);
  WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowContentAccess(false);s.setAllowFileAccess(false);s.setAllowFileAccessFromFileURLs(false);s.setAllowUniversalAccessFromFileURLs(false);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setSupportMultipleWindows(false);
  web.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest req){return req.isForMainFrame() && open(req.getUrl());}
   @Override public boolean shouldOverrideUrlLoading(WebView view,String url){return open(Uri.parse(url));}
   private boolean open(Uri uri){if("file".equals(uri.getScheme())&&"/android_asset/index.html".equals(uri.getPath()))return false;
    if("https".equals(uri.getScheme()))try{startActivity(new Intent(Intent.ACTION_VIEW,uri));}catch(Exception ignored){}return true;}
  });web.setWebChromeClient(new WebChromeClient());
  if(state==null)web.loadUrl("file:///android_asset/index.html");else web.restoreState(state);
 }
 @Override protected void onSaveInstanceState(Bundle out){super.onSaveInstanceState(out);web.saveState(out);}
 @Override public void onBackPressed(){if(web.canGoBack())web.goBack();else super.onBackPressed();}
 @Override protected void onDestroy(){web.destroy();super.onDestroy();}
}
