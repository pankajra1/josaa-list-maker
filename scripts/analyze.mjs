import fs from 'fs';

const h = fs.readFileSync('all_JoSAA.html', 'utf8');
const names = new Set();
const re = /<span id="lblnm">([\s\S]*?)<\/span>/g;
let m;
while ((m = re.exec(h))) names.add(m[1].replace(/\s+/g, ' ').trim());

console.log('unique institutes in grid:', names.size);
const types = { IIT: 0, NIT: 0, IIIT: 0, OTHER: 0 };
for (const n of names) {
  if (/Indian Institute\s+of Technology|Indian Institute of Technology|Indian Institute of Science/i.test(n))
    types.IIT++;
  else if (/National Institute|IIEST|Engineering Science and Technology/i.test(n)) types.NIT++;
  else if (/Information Technology|IIIT/i.test(n)) types.IIIT++;
  else types.OTHER++;
}
console.log(types);
