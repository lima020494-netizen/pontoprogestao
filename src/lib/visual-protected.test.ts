import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const html=readFileSync('public/vip-ponto.html','utf8');
const digest=(a:string,b:string)=>createHash('sha256').update(html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)))).digest('hex');
test('receipt content retains original 58mm fiscal text',()=>assert.equal(digest('async function comprovanteTexto(b){','async function imprimirComprovante(b,manual=false){'),'0b32fdae0aafa905fec2fb7fd9a9863d0057f44a086398c6255759e85ef59c6a'));
test('native print cascade remains unchanged',()=>assert.equal(digest('async function imprimirComprovante(b,manual=false){','function imprimirNavegador(){'),'94ec3d7a7d26bf2e1eebe87a3a61529cd005f83f9e56274545269c24ff2de537'));
