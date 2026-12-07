// Quelltext-Lint für eingebettete GLSL-Deklarationen; kein Shader-Compiler.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import ts from 'typescript';

const reserved = new Set('patch sample input output filter common partition active resource buffer shared superp noperspective centroid subroutine'.split(' '));
const types = /^(?:void|bool|int|uint|float|[biu]?vec[234]|mat[234](?:x[234])?|[iu]?sampler(?:2D|3D|Cube|2DArray)(?:Shadow)?)$/;
const root = resolve(process.argv[2] ?? 'src');
let files = 0, errors = 0;

function check(file, raw, start) {
  // Kommentare und Template-Lücken dürfen keine Deklarationen vortäuschen.
  const clean = raw.replace(/\/\*[\s\S]*?\*\/|\/\/[^\r\n]*/g, match => match.replace(/[^\r\n]/g, ' '));
  const tokens = [...clean.matchAll(/\b[A-Za-z_]\w*\b|[^\s]/g)];
  const structs = new Set([...clean.matchAll(/\bstruct\s+(\w+)\s*\{/g)].map(m => m[1]));
  const reported = new Set();
  function report(token) {
    if (!token || !reserved.has(token[0]) || reported.has(token.index)) return;
    reported.add(token.index);
    const { line, character } = file.getLineAndCharacterOfPosition(start + token.index);
    console.error(`${relative(process.cwd(), file.fileName)}:${line + 1}:${character + 1}: reservierter GLSL-Bezeichner '${token[0]}' als Deklarationsname`);
    errors++;
  }
  for (let i = 0; i + 1 < tokens.length; i++) {
    if (!types.test(tokens[i][0]) && !structs.has(tokens[i][0])) continue;
    if (!/^[A-Za-z_]\w*$/.test(tokens[i + 1][0])) continue;
    const next = tokens[i + 2]?.[0];
    if (next && !['(', ')', '[', ';', ',', '='].includes(next)) continue;
    report(tokens[i + 1]);
    if (next === '(') continue; // Funktion; ihre Parameter tragen eigene Typen.
    let depth = 0;
    for (let j = i + 2; j < tokens.length; j++) {
      const token = tokens[j][0];
      if (!depth && [';', ')', '{', '}'].includes(token)) break;
      if (token === '(' || token === '[') depth++;
      if (token === ')' || token === ']') depth--;
      if (!depth && token === ',') report(tokens[j + 1]);
    }
  }
}

function scan(path) {
  const source = readFileSync(path, 'utf8');
  const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
  function visit(node) {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      check(file, source.slice(node.getStart(file) + 1, node.end - 1), node.getStart(file) + 1);
    } else if (ts.isTemplateExpression(node)) {
      const start = node.getStart(file) + 1;
      let text = source.slice(start, node.head.end - 2);
      let end = node.head.end - 2;
      for (const span of node.templateSpans) {
        const from = span.literal.getStart(file) + 1;
        text += source.slice(end, from).replace(/[^\r\n]/g, ' ');
        end = span.literal.end - (span.literal.kind === ts.SyntaxKind.TemplateTail ? 1 : 2);
        text += source.slice(from, end);
      }
      check(file, text, start);
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  files++;
}
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (entry.isFile() && path.endsWith('.ts')) scan(path);
  }
}
walk(root);
if (errors) {
  console.error(`GLSL-Check: ${errors} reservierte Deklaration(en) in ${files} geprüften TS-Dateien.`);
  process.exitCode = 1;
} else console.log(`GLSL-Check: ${files} TS-Dateien geprüft, keine reservierten Deklarationen.`);
