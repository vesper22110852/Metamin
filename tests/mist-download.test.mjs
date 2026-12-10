import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const root = new URL('../', import.meta.url);
const text = name => readFileSync(new URL(name, root), 'utf8');

test('MIST installer and slab project downloads match the public checksums', () => {
  const home = text('index.html');
  const installerLink = home.match(/<a class="mist-download" href="(assets\/mist\/([^/]+)\/([^"]+))" download="([^"]+)"/);
  assert.ok(installerLink);
  const [, installerHref, version, installerName, installerDownload] = installerLink;
  assert.equal(installerName, 'MIST-' + version + '-Windows-x64-Setup.exe');
  assert.equal(installerDownload, installerName);
  assert.ok(home.includes('Research software · Version ' + version));

  const slabLink = home.match(/<a href="([^"]+\/MIST-Install-Check-Slab\.mist)" download="(MIST-Install-Check-Slab\.mist)"/);
  assert.ok(slabLink);
  const [, slabHref, slabName] = slabLink;
  const dir = installerHref.slice(0, installerHref.lastIndexOf('/') + 1);
  assert.equal(slabHref, dir + slabName);

  const installer = readFileSync(new URL(installerHref, root));
  const slab = readFileSync(new URL(slabHref, root));
  assert.equal(installer.toString('ascii', 0, 2), 'MZ');
  assert.deepEqual(slab.subarray(0, 4), Buffer.from([0x50, 0x4b, 0x03, 0x04]));
  const checksumLine = (bytes, filename) => createHash('sha256').update(bytes).digest('hex') + '  ' + filename;
  assert.deepEqual(text(dir + 'SHA256SUMS.txt').trim().split(/\r?\n/), [
    checksumLine(installer, installerName),
    checksumLine(slab, slabName),
  ]);
  const guide = text(dir + 'INSTALL.txt');
  assert.ok(guide.includes(installerName));
  assert.ok(guide.includes(slabName));
  assert.match(home, /Windows 10\/11 x64/);
});
