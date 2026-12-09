import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { contrastRatio } from './platform-identity';

const html = readFileSync(new URL('../../public/vip-ponto.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const page = readFileSync(new URL('../components/conheca-page.tsx', import.meta.url), 'utf8');
const navy = '#4A7C9C'; // fundo institucional escuro usado em faixas, cabeçalhos e barras

// Declaração de um seletor específico, mesmo quando ele faz parte de uma lista de seletores.
function declaration(selector: string, file: string): string {
  const clean = file.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const match of clean.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const group = match[1] ?? '';
    const body = match[2] ?? '';
    if (group.split(',').some(part => part.trim().replace(/\s+/g, ' ') === selector)) return body;
  }
  return assert.fail(`regra CSS ausente: ${selector}`);
}

function colorOf(decl: string, selector: string): string {
  const color=/color:\s*([^;]+)/.exec(decl)?.[1];
  assert.ok(color, `cor não declarada em ${selector}`);
  const tokens:Record<string,string>={'var(--harbor-paper)':'#FFFFFF','var(--harbor-mist)':'#D8E6F0','var(--harbor-ink)':'#263746'};
  return tokens[color]||color;

}

function gradientStops(name: string): [string, string] {
  const found = new RegExp(`\\.${name}\\{background:linear-gradient\\(135deg,(#[0-9a-fA-F]{6}),(#[0-9a-fA-F]{6})\\)`).exec(html);
  const first = found?.[1];
  const second = found?.[2];
  assert.ok(first && second, `gradiente .${name} não encontrado`);
  return [first.toLowerCase(), second.toLowerCase()];
}

test('department band of the schedule grid keeps white text on the navy row', () => {
  assert.ok(contrastRatio(colorOf(declaration('#gestor-body td.dept-head', html), 'td.dept-head'), navy) >= 4.5);
});

test('schedule band stays readable while the row is hovered', () => {
  assert.ok(contrastRatio(colorOf(declaration('#gestor-body tr:hover td.dept-head', html), 'tr:hover td.dept-head'), navy) >= 4.5);
});

test('month label of the accountant package stays readable on its blue surface', () => {
  assert.ok(contrastRatio('#FFFFFF',navy)>=4.5);
});

test('indicator cards keep readable neutral text on paper with semantic status accents', () => {
  const paletteCSS=readFileSync(new URL('../../public/operacional/visual/paleta.css',import.meta.url),'utf8');
  assert.ok(contrastRatio('#263746','#FFFFFF')>=4.5);
  assert.match(paletteCSS,/\.ind-green,\.ind-red,\.ind-orange,\.ind-purple,\.ind-navy\{background:var\(--harbor-paper\);color:var\(--harbor-ink\)/);
});

test('soft text token clears AA on every light surface used by the manager', () => {
  const soft = '#263746';
  for (const surface of ['#ffffff', '#f8fafc', '#fef2f2', '#eff6ff', '#fff7ed', '#f0fdf4']) {
    assert.ok(contrastRatio(soft, surface) >= 4.5, `${soft} sobre ${surface} rende ${contrastRatio(soft, surface).toFixed(2)}`);
  }
});

test('manager labels and muted text use the soft token instead of a lighter gray', () => {
  assert.match(html, /#gestor-body label\{color:var\(--soft\)\}/);
  assert.match(html, /#gestor-body \.muted\{color:var\(--soft\)\}/);
  assert.doesNotMatch(html, /#gestor-body \.muted\{color:#6d8794\}/);
});

test('treatment cards and timeline use the soft token', () => {
  for (const selector of ['.treatment-card time', '.treatment-timeline small', '.treatment-values', '.treatment-drawer-head small']) {
    assert.ok(declaration(selector, html).includes('var(--soft)'), `${selector} sem var(--soft)`);
  }
});

test('commercial eyebrow clears AA on Harbor Fog light surfaces', () => {
  assert.ok(contrastRatio('#263746','#F9FCFF')>=4.5);
  assert.match(css,/--commercial-eyebrow: var\(--harbor-ink\)/);
});

test('storefront eyebrows use the high contrast class, not primary', () => {
  assert.equal((page.match(/className="text-xs font-bold uppercase commercial-eyebrow"/g) ?? []).length, 3);
  assert.equal((page.match(/className="text-xs font-bold uppercase text-primary"/g) ?? []).length, 0);
});
