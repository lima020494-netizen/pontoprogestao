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
  private volatile SunmiPrinterService service;

  public SunmiPrinterBridge(Context ctx) {{
    try {{
      InnerPrinterManager.getInstance().bindService(ctx.getApplicationContext(), new InnerPrinterCallback() {{
        @Override protected void onConnected(SunmiPrinterService s) {{ service = s; }}
        @Override protected void onDisconnected() {{ service = null; }}
      }});
    }} catch (Exception ignored) {{ service = null; }}
  }}

  /** True only when the built-in printer is bound and reports a normal state (1). */
  @JavascriptInterface public boolean isReady() {{
    try {{ return service != null && service.updatePrinterState() == 1; }} catch (Exception e) {{ return false; }}
  }}

  /** Prints the receipt lines (separated by \\n). Returns false so the page can fall back. */
  @JavascriptInterface public boolean printLines(String text) {{
    SunmiPrinterService s = service;
    if (s == null) return false;
    try {{
      if (s.updatePrinterState() != 1) return false;
      s.printerInit(null);
      s.setAlignment(1, null);
      s.printText(text + "\\n", null);
      s.lineWrap(3, null);
      return true;
    }} catch (Exception e) {{ return false; }}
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
