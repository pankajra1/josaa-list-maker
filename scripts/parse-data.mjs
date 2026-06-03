import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

const htmlFiles = [
  'all_JoSAA.html',
  'JoSAA.html',
  'iiit_JoSAA.html',
  'gfti_JoSAA.html',
];

function readHtml(filename) {
  const filePath = path.join(root, filename);
  if (!fs.existsSync(filePath)) {
    console.warn(`Skipping missing file: ${filename}`);
    return null;
  }
  return fs.readFileSync(filePath, 'utf8');
}

function getInstituteType(code) {
  const n = parseInt(code, 10);
  if (n >= 101 && n <= 124) return 'IIT';
  if (n >= 201 && n <= 232) return 'NIT';
  if (n >= 301 && n <= 327) return 'IIIT';
  return 'GFTI';
}

function parseInstitutes(html) {
  const match = html.match(
    /id="ctl00_ContentPlaceHolder1_ddlInstitute"[^>]*>([\s\S]*?)<\/select>/
  );
  const map = new Map();
  if (!match) return map;

  const optRe = /<option[^>]*value="([^"]+)"[^>]*>([\s\S]*?)<\/option>/g;
  let m;
  while ((m = optRe.exec(match[1])) !== null) {
    const code = m[1].trim();
    const name = m[2].replace(/\s+/g, ' ').trim();
    if (code === '0') continue;
    map.set(name, { code, name, type: getInstituteType(code) });
  }
  return map;
}

function normalize(s) {
  return s.replace(/\s+/g, ' ').trim();
}

function parseGridPairs(html, instituteMap) {
  const pairs = new Map();
  const rowRe =
    /<span id="lblnm">([\s\S]*?)<\/span>[\s\S]*?<span id="lblAcademicProgram">([\s\S]*?)<\/span>/g;
  let rm;
  while ((rm = rowRe.exec(html)) !== null) {
    const institute = normalize(rm[1]);
    const program = normalize(rm[2]);
    const key = `${institute}|||${program}`;
    if (pairs.has(key)) continue;

    const inst = instituteMap.get(institute);
    let type = inst?.type ?? 'GFTI';
    if (!inst) {
      if (/Indian Institute\s+of Technology|Indian Institute of Technology|Indian Institute of Science/i.test(institute))
        type = 'IIT';
      else if (/National Institute of Technology|IIEST|Engineering Science and Technology/i.test(institute))
        type = 'NIT';
      else if (/Information Technology|IIIT/i.test(institute)) type = 'IIIT';
    }

    pairs.set(key, {
      id: key,
      institute,
      program,
      type,
      instituteCode: inst?.code ?? null,
    });
  }
  return pairs;
}

const allInstitutes = new Map();
const allPairs = new Map();

for (const filename of htmlFiles) {
  const html = readHtml(filename);
  if (!html) continue;

  const institutes = parseInstitutes(html);
  for (const [name, data] of institutes) {
    if (!allInstitutes.has(name)) allInstitutes.set(name, data);
  }

  const pairs = parseGridPairs(html, allInstitutes);
  for (const [key, val] of pairs) {
    if (!allPairs.has(key)) allPairs.set(key, val);
  }

  console.log(`${filename}: +${pairs.size} pairs`);
}

const options = Array.from(allPairs.values()).sort(
  (a, b) => a.institute.localeCompare(b.institute) || a.program.localeCompare(b.program)
);

const institutes = Array.from(allInstitutes.values()).sort((a, b) =>
  a.name.localeCompare(b.name)
);

const outDir = path.join(root, 'src', 'data');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  path.join(outDir, 'josaa-options.json'),
  JSON.stringify({ options, institutes }, null, 0)
);

console.log(`Extracted ${options.length} institute-program options`);
console.log(
  'By type:',
  options.reduce((acc, o) => {
    acc[o.type] = (acc[o.type] || 0) + 1;
    return acc;
  }, {})
);
console.log(`Institutes: ${institutes.length}`);
