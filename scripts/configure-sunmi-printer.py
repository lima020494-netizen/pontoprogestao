"""Kiosk APK only: expose the built-in printer to the hosted page as window.SunmiPrinter.
Order: official Sunmi SDK, then iPosPrinter AIDL service (NEWPAS Q2I / Newpos Q-Series)."""
from pathlib import Path
import re

ROOT = Path('android/app')
gradle = ROOT / 'build.gradle'
g = gradle.read_text()
if 'com.sunmi:printerlibrary' not in g:
    g = re.sub(r'dependencies\s*\{', "dependencies {\n    implementation 'com.sunmi:printerlibrary:1.0.23'", g, count=1)
    gradle.write_text(g)
g = gradle.read_text()
if 'aidl true' not in g:
    g = g.replace('android {', 'android {\n    buildFeatures {\n        aidl true\n    }', 1)
    gradle.write_text(g)

aidl_dir = ROOT / 'src/main/aidl/com/iposprinter/iposprinterservice'
aidl_dir.mkdir(parents=True, exist_ok=True)
(aidl_dir / 'IPosPrinterCallback.aidl').write_text('''package com.iposprinter.iposprinterservice;

interface IPosPrinterCallback {
    oneway void onRunResult(boolean isSuccess);
    oneway void onReturnString(String result);
}
''')
(aidl_dir / 'IPosPrinterService.aidl').write_text('''package com.iposprinter.iposprinterservice;

import com.iposprinter.iposprinterservice.IPosPrinterCallback;
import android.graphics.Bitmap;

interface IPosPrinterService {
    int getPrinterStatus();
    void printerInit(in IPosPrinterCallback callback);
    void setPrinterPrintDepth(int depth, in IPosPrinterCallback callback);
    void setPrinterPrintFontType(String typeface, in IPosPrinterCallback callback);
    void setPrinterPrintFontSize(int fontsize, in IPosPrinterCallback callback);
    void setPrinterPrintAlignment(int alignment, in IPosPrinterCallback callback);
    void printerFeedLines(int lines, in IPosPrinterCallback callback);
    void printBlankLines(int lines, int height, in IPosPrinterCallback callback);
    void printText(String text, in IPosPrinterCallback callback);
    void printSpecifiedTypeText(String text, String typeface, int fontsize, in IPosPrinterCallback callback);
    void PrintSpecFormatText(String text, String typeface, int fontsize, int alignment, in IPosPrinterCallback callback);
    void printColumnsText(in String[] colsTextArr, in int[] colsWidthArr, in int[] colsAlign, int isContinuousPrint, in IPosPrinterCallback callback);
    void printBitmap(int alignment, int bitmapSize, in Bitmap mBitmap, in IPosPrinterCallback callback);
    void printBarCode(String data, int symbology, int height, int width, int textposition, in IPosPrinterCallback callback);
    void printQRCode(String data, int modulesize, int mErrorCorrectionLevel, in IPosPrinterCallback callback);
    void printRawData(in byte[] rawPrintData, in IPosPrinterCallback callback);
    void sendUserCMDData(in byte[] data, in IPosPrinterCallback callback);
    void printerPerformPrint(int feedlines, in IPosPrinterCallback callback);
}
''')

manifest = ROOT / 'src/main/AndroidManifest.xml'
m = manifest.read_text()
if 'woyou.aidlservice.jiuiv5' not in m:
    m = m.replace('<application', '  <queries>\n    <package android:name="woyou.aidlservice.jiuiv5" />\n  </queries>\n\n  <application', 1)
    manifest.write_text(m)
m = manifest.read_text()
if 'com.iposprinter.iposprinterservice' not in m:
    m = m.replace('<application', '  <queries>\n    <package android:name="com.iposprinter.iposprinterservice" />\n  </queries>\n\n  <application', 1)
    manifest.write_text(m)

main = next(ROOT.glob('src/main/java/**/MainActivity.java'))
pkg = re.search(r'package\s+([\w.]+);', main.read_text()).group(1)
(main.parent / 'SunmiPrinterBridge.java').write_text(f'''package {pkg};

import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.ServiceConnection;
import android.os.IBinder;
import com.iposprinter.iposprinterservice.IPosPrinterCallback;
import com.iposprinter.iposprinterservice.IPosPrinterService;
import android.webkit.JavascriptInterface;
import com.sunmi.peripheral.printer.InnerPrinterCallback;
import com.sunmi.peripheral.printer.InnerPrinterManager;
import com.sunmi.peripheral.printer.SunmiPrinterService;

public class SunmiPrinterBridge {{
  private final Context context;
  private volatile SunmiPrinterService service;
  private volatile boolean binding;
  private volatile IPosPrinterService ipos;
  private volatile boolean iposBinding;
  private final IPosPrinterCallback.Stub iposCb = new IPosPrinterCallback.Stub() {{
    @Override public void onRunResult(boolean ok) {{}}
    @Override public void onReturnString(String r) {{}}
  }};
  private final ServiceConnection iposConn = new ServiceConnection() {{
    @Override public void onServiceConnected(ComponentName n, IBinder b) {{ ipos = IPosPrinterService.Stub.asInterface(b); iposBinding = false; }}
    @Override public void onServiceDisconnected(ComponentName n) {{ ipos = null; iposBinding = false; }}
  }};

  public SunmiPrinterBridge(Context ctx) {{
    context = ctx.getApplicationContext();
    bindService();
    bindIPos();
  }}

  private synchronized void bindIPos() {{
    if (ipos != null || iposBinding) return;
    try {{
      Intent i = new Intent("com.iposprinter.iposprinterservice.IPosPrintService");
      i.setPackage("com.iposprinter.iposprinterservice");
      iposBinding = context.bindService(i, iposConn, Context.BIND_AUTO_CREATE);
    }} catch (Exception e) {{ iposBinding = false; }}
  }}

  /** iPosPrinter status 0 = normal; anything else (no paper, overheat, busy) is not ready. */
  private IPosPrinterService readyIPos() {{
    bindIPos();
    IPosPrinterService p = ipos;
    try {{ return p != null && p.getPrinterStatus() == 0 ? p : null; }}
    catch (Exception e) {{ return null; }}
  }}

  private boolean iposPrint(String text, int feed) {{
    IPosPrinterService p = readyIPos();
    if (p == null) return false;
    try {{
      p.printerInit(iposCb);
      p.setPrinterPrintAlignment(1, iposCb);
      p.printText(text, iposCb);
      p.printerPerformPrint(feed, iposCb);
      return true;
    }} catch (Exception e) {{ return false; }}
  }}

  private final StringBuilder pending = new StringBuilder();

  private synchronized void bindService() {{
    if (service != null || binding) return;
    binding = true;
    try {{
      InnerPrinterManager.getInstance().bindService(context, new InnerPrinterCallback() {{
        @Override protected void onConnected(SunmiPrinterService s) {{ service = s; binding = false; }}
        @Override protected void onDisconnected() {{ service = null; binding = false; }}
      }});
    }} catch (Exception ignored) {{ service = null; binding = false; }}
  }}

  private SunmiPrinterService readyService() {{
    bindService();
    SunmiPrinterService s = service;
    try {{ return s != null && s.updatePrinterState() == 1 ? s : null; }}
    catch (Exception e) {{ return null; }}
  }}

  /** True only when the built-in printer is bound and reports a normal state (1). */
  @JavascriptInterface public boolean isReady() {{ return readyService() != null || readyIPos() != null; }}

  /** Prints the whole receipt atomically for the current hosted page. */
  @JavascriptInterface public synchronized boolean printLines(String text) {{
    SunmiPrinterService s = readyService();
    if (s == null) return iposPrint(text + "\\n", 120);
    try {{
      s.printerInit(null);
      s.setAlignment(1, null);
      s.printText(text + "\\n", null);
      s.lineWrap(3, null);
      return true;
    }} catch (Exception e) {{ return false; }}
  }}

  /* Compatibility with the public page already loaded by existing APKs.
     That page calls printerInit(), printText() for each line and lineWrap(). */
  @JavascriptInterface public boolean printerInit() {{
    SunmiPrinterService s = readyService();
    if (s == null) {{ synchronized (pending) {{ pending.setLength(0); }} return readyIPos() != null; }}
    try {{ s.printerInit(null); return true; }} catch (Exception e) {{ return false; }}
  }}

  @JavascriptInterface public boolean printText(String text) {{
    SunmiPrinterService s = readyService();
    if (s == null) {{ if (readyIPos() == null) return false; synchronized (pending) {{ pending.append(text); }} return true; }}
    try {{ s.printText(text, null); return true; }} catch (Exception e) {{ return false; }}
  }}

  @JavascriptInterface public boolean lineWrap(int lines) {{
    SunmiPrinterService s = readyService();
    if (s == null) {{ String t; synchronized (pending) {{ t = pending.toString(); pending.setLength(0); }} return iposPrint(t, Math.max(lines, 1) * 40); }}
    try {{ s.lineWrap(lines, null); return true; }} catch (Exception e) {{ return false; }}
  }}
}}
''')

src = main.read_text()
if 'SunmiPrinterBridge' not in src:
    if 'import android.os.Bundle;' not in src:
        src = src.replace(f'package {pkg};', f'package {pkg};\n\nimport android.os.Bundle;', 1)
    body = '''
  @Override
  public void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    if (getBridge() != null) getBridge().getWebView().addJavascriptInterface(new SunmiPrinterBridge(this), "SunmiPrinter");
  }
'''
    if 'onCreate(' in src:
        src = src.replace('super.onCreate(savedInstanceState);', 'super.onCreate(savedInstanceState);\n    if (getBridge() != null) getBridge().getWebView().addJavascriptInterface(new SunmiPrinterBridge(this), "SunmiPrinter");', 1)
    else:
        src = re.sub(r'(extends BridgeActivity\s*\{)', r'\1' + body.replace('\\', '\\\\'), src, count=1)
    main.write_text(src)
print('Ponte Sunmi + iPosPrinter aplicada em', main)
