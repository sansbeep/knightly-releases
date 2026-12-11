/* Embed the Knightly icon and product info into a Windows exe (no wine needed). usage: node tools/set-icon.js <exe> <ico> */
const fs = require('fs'), ResEdit = require('resedit');
const [exePath, icoPath] = process.argv.slice(2);
const exe = ResEdit.NtExecutable.from(fs.readFileSync(exePath));
const res = ResEdit.NtExecutableResource.from(exe);
const icon = ResEdit.Data.IconFile.from(fs.readFileSync(icoPath));
const groups = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
const ids = groups.length ? groups.map(g => ({ id: g.id, lang: g.lang })) : [{ id: 1, lang: 1033 }];
ids.forEach(g => ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, g.id, g.lang, icon.icons.map(i => i.data)));
const vi = ResEdit.Resource.VersionInfo.fromEntries(res.entries)[0];
if (vi) {
  const lang = vi.getAllLanguagesForStringValues()[0] || { lang: 1033, codepage: 1200 };
  vi.setStringValues(lang, { FileDescription: 'Knightly', ProductName: 'Knightly', CompanyName: 'Knightly', LegalCopyright: 'Knightly', OriginalFilename: 'Knightly.exe', InternalName: 'Knightly' });
  vi.outputToResourceEntries(res.entries);
}
res.outputResource(exe);
fs.writeFileSync(exePath, Buffer.from(exe.generate()));
console.log('icon set:', exePath, ids.length, 'icon group(s)');
