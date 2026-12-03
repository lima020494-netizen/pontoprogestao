"""Kiosk APK only: expose the official Sunmi printer SDK to the hosted page as window.SunmiPrinter."""
from pathlib import Path
import re

ROOT = Path('android/app')
gradle = ROOT / 'build.gradle'
g = gradle.read_text()
if 'com.sunmi:printerlibrary' not in g:
    g = re.sub(r'dependencies\s*\{', "dependencies {\n    implementation 'com.sunmi:printerlibrary:1.0.23'", g, count=1)
    gradle.write_text(g)

manifest = ROOT / 'src/main/AndroidManifest.xml'
m = manifest.read_text()
if 'woyou.aidlservice.jiuiv5' not in m:
    m = m.replace('<application', '  <queries>\n    <package android:name="woyou.aidlservice.jiuiv5" />\n  </queries>\n\n  <application', 1)
    manifest.write_text(m)

main = next(ROOT.glob('src/main/java/**/MainActivity.java'))
pkg = re.search(r'package\s+([\w.]+);', main.read_text()).group(1)
(main.parent / 'SunmiPrinterBridge.java').write_text(f'''package {pkg};

import android.content.Context;
import android.webkit.JavascriptInterface;
import com.sunmi.peripheral.printer.InnerPrinterCallback;
import com.sunmi.peripheral.printer.InnerPrinterManager;
import com.sunmi.peripheral.printer.SunmiPrinterService;

public class SunmiPrinterBridge {{
  private final Context context;
  private volatile SunmiPrinterService service;
  private volatile boolean binding;

  public SunmiPrinterBridge(Context ctx) {{
    context = ctx.getApplicationContext();
    bindService();
  }}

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
  @JavascriptInterface public boolean isReady() {{ return readyService() != null; }}

  /** Prints the whole receipt atomically for the current hosted page. */
  @JavascriptInterface public synchronized boolean printLines(String text) {{
    SunmiPrinterService s = readyService();
    if (s == null) return false;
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
    if (s == null) return false;
    try {{ s.printerInit(null); return true; }} catch (Exception e) {{ return false; }}
  }}

  @JavascriptInterface public boolean printText(String text) {{
    SunmiPrinterService s = readyService();
    if (s == null) return false;
    try {{ s.printText(text, null); return true; }} catch (Exception e) {{ return false; }}
  }}

  @JavascriptInterface public boolean lineWrap(int lines) {{
    SunmiPrinterService s = readyService();
    if (s == null) return false;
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
print('Ponte Sunmi aplicada em', main)
