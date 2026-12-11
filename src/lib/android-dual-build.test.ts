import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import kioskConfig from '../../capacitor.config.ts';
import gestorConfig from '../../capacitor.gestor.config.ts';

const workflow = readFileSync('.github/workflows/build-apk.yml', 'utf8');
const sunmiScript = readFileSync('scripts/configure-sunmi-printer.py', 'utf8');

test('APKs aguardam a suíte completa de testes antes de preparar e compilar as duas variantes', () => {
  assert.match(workflow, /tests:\s+name: Testes antes dos APKs/);
  assert.match(workflow, /uses: oven-sh\/setup-bun@v2/);
  assert.match(workflow, /run: bun install --frozen-lockfile/);
  assert.match(workflow, /run: bun run test/);
  assert.match(workflow, /build:\s+name: Compilar \$\{\{ matrix\.variant \}\}\s+needs: tests/);
  assert.doesNotMatch(workflow, /continue-on-error|bun run test\s*\|\|/);
  assert.ok(workflow.indexOf('run: bun run test') < workflow.indexOf('name: Preparar projeto Android'));
});

test('Android separa Quiosque e Gestor com IDs e destinos HTTPS corretos', () => {
  assert.equal(kioskConfig.appId, 'com.pontoprogestao.app');
  assert.equal(kioskConfig.server?.url, 'https://vippontopro.app/quiosque');
  assert.equal(gestorConfig.appId, 'com.pontoprogestao.gestor');
  assert.equal(gestorConfig.appName, 'Ponto Pro Gestor');
  assert.equal(gestorConfig.server?.url, 'https://vippontopro.app/gestor');
  assert.equal(gestorConfig.server?.cleartext, false);
});

test('automação gera os dois APKs, limita RawBT ao Quiosque e preserva seu download legado', () => {
  assert.match(workflow, /variant: quiosque[\s\S]+apk: PontoPro-Quiosque\.apk/);
  assert.match(workflow, /variant: gestor[\s\S]+apk: PontoPro-Gestor\.apk/);
  assert.match(workflow, /Habilitar impressao RawBT somente no Quiosque\s+if: matrix\.variant == 'quiosque'/);
  assert.match(workflow, /cp "\$CAPACITOR_CONFIG" capacitor\.config\.ts/);
  assert.match(workflow, /cp release\/PontoPro-Quiosque\.apk release\/Ponto-pro-gestao\.apk/);
  assert.match(workflow, /release\/PontoPro-Quiosque\.apk\s+release\/PontoPro-Gestor\.apk\s+release\/Ponto-pro-gestao\.apk/);
});

test('ponte Sunmi atende a página publicada e a prévia sem depender do RawBT', () => {
  for (const method of ['printLines(String text)', 'printerInit()', 'printText(String text)', 'lineWrap(int lines)']) {
    assert.ok(sunmiScript.includes(`@JavascriptInterface public`) && sunmiScript.includes(method), `método ausente: ${method}`);
  }
  assert.match(sunmiScript, /s\.printText\(text \+ "\\\\n", null\);/);
  assert.match(sunmiScript, /if \(s == null\) return iposPrint\(text \+ "\\\\n", 120\);/);
  assert.match(sunmiScript, /if \(p == null\) return false;/);
  assert.match(sunmiScript, /private synchronized void bindService\(\)/);
});

test('cada variante Android usa seu próprio ícone nos cinco mipmaps', () => {
  assert.match(workflow, /variant: quiosque[\s\S]+icon: public\/icon-quiosque\.png/);
  assert.match(workflow, /variant: gestor[\s\S]+icon: public\/icon-gestor\.png/);
  assert.match(workflow, /ICON_FILE: \$\{\{ matrix\.icon \}\}/);
  for (const folder of ['mipmap-mdpi', 'mipmap-hdpi', 'mipmap-xhdpi', 'mipmap-xxhdpi', 'mipmap-xxxhdpi']) assert.ok(workflow.includes(`'${folder}'`));
  for (const name of ['quiosque', 'gestor']) {
    const png = readFileSync(`public/icon-${name}.png`);
    assert.equal(png.toString('ascii', 1, 4), 'PNG');
    assert.equal(png.readUInt32BE(16), 512);
    assert.equal(png.readUInt32BE(20), 512);
  }
});
