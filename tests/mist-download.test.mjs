import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
const root = new URL('../', import.meta.url);
const text = name => readFileSync(new URL(name, root), 'utf8');

test('MIST installer and slab project downloads match the public checksums', () => {
  const projectUrl = new URL('research/mist.html', root);
  const project = text('research/mist.html');
  const installerLink = project.match(/<a class="mist-download" href="(\.\.\/assets\/mist\/([^/]+)\/([^"]+))" download="([^"]+)"/);
  assert.ok(installerLink);
  const [, installerHref, version, installerName, installerDownload] = installerLink;
  assert.equal(installerName, 'MIST-' + version + '-Windows-x64-Setup.exe');
  assert.equal(installerDownload, installerName);
  assert.ok(project.includes('Version ' + version));

  const slabLink = project.match(/<a class="mist-file-link" href="([^"]+\/MIST-Install-Check-Slab\.mist)" download="(MIST-Install-Check-Slab\.mist)"/);
  assert.ok(slabLink);
  const [, slabHref, slabName] = slabLink;
  const dir = installerHref.slice(0, installerHref.lastIndexOf('/') + 1);
  assert.equal(slabHref, dir + slabName);

  const installer = readFileSync(new URL(installerHref, projectUrl));
  const slab = readFileSync(new URL(slabHref, projectUrl));
  assert.equal(installer.toString('ascii', 0, 2), 'MZ');
  assert.deepEqual(slab.subarray(0, 4), Buffer.from([0x50, 0x4b, 0x03, 0x04]));
  const checksumLine = (bytes, filename) => createHash('sha256').update(bytes).digest('hex') + '  ' + filename;
  const guideDir = new URL(dir, projectUrl);
  assert.deepEqual(readFileSync(new URL('SHA256SUMS.txt', guideDir), 'utf8').trim().split(/\r?\n/), [
    checksumLine(installer, installerName),
    checksumLine(slab, slabName),
  ]);
  const guide = readFileSync(new URL('INSTALL.txt', guideDir), 'utf8');
  assert.ok(guide.includes(installerName));
  assert.ok(guide.includes(slabName));
  assert.match(project, /Windows 10\/11 x64/);
});

test('all hosted MIST installation guides use English instructions', () => {
  const releases = readdirSync(new URL('assets/mist/', root), { withFileTypes: true });
  for (const release of releases.filter(entry => entry.isDirectory())) {
    const path = `assets/mist/${release.name}/INSTALL.txt`;
    const guide = text(path);
    assert.match(guide, /^Installation$/m, path);
    assert.doesNotMatch(guide, /\p{Script=Hangul}/u, path);
  }
});
