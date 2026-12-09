"""Keep Android launch/background consistent with the hosted operational screens."""
import argparse
from pathlib import Path
import shutil
import xml.etree.ElementTree as ET


def configure(root: Path, icon: Path):
    res = root / 'app/src/main/res'
    drawable = res / 'drawable'
    drawable.mkdir(parents=True, exist_ok=True)
    nodpi = res / 'drawable-nodpi'
    nodpi.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(icon, nodpi / 'ponto_launch_icon.png')
    (drawable / 'ponto_launch.xml').write_text('''<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
  <item android:drawable="@color/ponto_launch_background" />
  <item android:width="96dp" android:height="96dp" android:gravity="center" android:drawable="@drawable/ponto_launch_icon" />
</layer-list>
''')
    background = '#103048' if 'quiosque' in icon.name.lower() else '#D8E6F0'
    values = res / 'values'
    (values / 'ponto_launch_colors.xml').write_text('''<?xml version="1.0" encoding="utf-8"?>
<resources><color name="ponto_launch_background">BACKGROUND</color></resources>
'''.replace('BACKGROUND', background))
    for path in res.glob('values*/styles.xml'):
        tree = ET.parse(path)
        for style in tree.getroot().findall('style'):
            name = style.get('name')
            if name not in ('AppTheme.NoActionBar', 'AppTheme.NoActionBarLaunch'):
                continue
            settings = {'android:windowBackground': '@drawable/ponto_launch'}
            if name == 'AppTheme.NoActionBarLaunch':
                settings.update({
                    'android:background': '@drawable/ponto_launch',
                    'windowSplashScreenBackground': '@color/ponto_launch_background',
                    'windowSplashScreenAnimatedIcon': '@drawable/ponto_launch_icon',
                    'postSplashScreenTheme': '@style/AppTheme.NoActionBar',
                })
            for key, value in settings.items():
                item = next((item for item in style.findall('item') if item.get('name') == key), None)
                if item is None:
                    item = ET.SubElement(style, 'item', {'name': key})
                item.text = value
        tree.write(path, encoding='utf-8', xml_declaration=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--android', type=Path, default=Path('android'))
    parser.add_argument('--icon', type=Path, required=True)
    args = parser.parse_args()
    configure(args.android, args.icon)