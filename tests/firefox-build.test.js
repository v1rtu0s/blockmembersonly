import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import {
  generateFirefoxManifest,
  buildTarget,
  INCLUDE_FILES,
} from '../scripts/build.mjs';

describe('Firefox Packaging Pipeline', () => {
  const rootDir = path.resolve(__dirname, '..');
  const distDir = path.join(rootDir, 'dist');
  let baseManifest;

  beforeEach(() => {
    baseManifest = JSON.parse(fs.readFileSync(path.join(rootDir, 'manifest.json'), 'utf8'));
  });

  describe('generateFirefoxManifest', () => {
    it('generates a valid Firefox MV3 manifest with gecko settings', () => {
      const ffManifest = generateFirefoxManifest(baseManifest);

      expect(ffManifest.manifest_version).toBe(3);
      expect(ffManifest.name).toBe(baseManifest.name);
      expect(ffManifest.version).toBe(baseManifest.version);
      expect(ffManifest.description).toBe(baseManifest.description);

      // Gecko browser_specific_settings
      expect(ffManifest.browser_specific_settings).toBeDefined();
      expect(ffManifest.browser_specific_settings.gecko).toBeDefined();
      expect(ffManifest.browser_specific_settings.gecko.id).toBe('clearfeed@v1rtu0s.github.io');
      expect(ffManifest.browser_specific_settings.gecko.data_collection_permissions).toEqual({
        required: ['none'],
      });

      // Background scripts array instead of service_worker
      expect(ffManifest.background.scripts).toEqual(['src/background.js']);
      expect(ffManifest.background.service_worker).toBeUndefined();

      // Preserved permissions & assets
      expect(ffManifest.permissions).toEqual(baseManifest.permissions);
      expect(ffManifest.host_permissions).toEqual(baseManifest.host_permissions);
      expect(ffManifest.content_scripts).toEqual(baseManifest.content_scripts);
      expect(ffManifest.action).toEqual(baseManifest.action);
      expect(ffManifest.icons).toEqual(baseManifest.icons);
    });

    it('does not mutate the input baseManifest object', () => {
      const copy = JSON.parse(JSON.stringify(baseManifest));
      generateFirefoxManifest(baseManifest);
      expect(baseManifest).toEqual(copy);
    });
  });

  describe('buildTarget(firefox)', () => {
    it('creates Firefox .xpi and .zip packages containing all extension assets', async () => {
      const result = await buildTarget('firefox');
      expect(result.target).toBe('firefox');
      expect(result.version).toBe(baseManifest.version);

      const xpiPath = path.join(distDir, `clearfeed-youtube-members-hider-v${baseManifest.version}-firefox.xpi`);
      const zipPath = path.join(distDir, `clearfeed-youtube-members-hider-v${baseManifest.version}-firefox.zip`);
      const latestXpi = path.join(distDir, 'clearfeed-youtube-members-hider-firefox.xpi');
      const unpackedManifest = path.join(distDir, 'unpacked', 'firefox', 'manifest.json');

      expect(fs.existsSync(xpiPath)).toBe(true);
      expect(fs.existsSync(zipPath)).toBe(true);
      expect(fs.existsSync(latestXpi)).toBe(true);
      expect(fs.existsSync(unpackedManifest)).toBe(true);

      // Verify unpacked manifest
      const unpackedParsed = JSON.parse(fs.readFileSync(unpackedManifest, 'utf8'));
      expect(unpackedParsed.browser_specific_settings.gecko.id).toBe('clearfeed@v1rtu0s.github.io');
      expect(unpackedParsed.browser_specific_settings.gecko.data_collection_permissions).toEqual({
        required: ['none'],
      });
      expect(unpackedParsed.background.scripts).toEqual(['src/background.js']);

      // Inspect .xpi archive contents using JSZip
      const xpiBuffer = fs.readFileSync(xpiPath);
      const zip = await JSZip.loadAsync(xpiBuffer);

      for (const relPath of INCLUDE_FILES) {
        const fileInZip = zip.file(relPath);
        expect(fileInZip, `Expected ${relPath} to exist inside Firefox package`).not.toBeNull();
      }

      // Read manifest from inside .xpi
      const zippedManifestData = await zip.file('manifest.json').async('string');
      const zippedManifest = JSON.parse(zippedManifestData);
      expect(zippedManifest.browser_specific_settings.gecko.id).toBe('clearfeed@v1rtu0s.github.io');
      expect(zippedManifest.background.scripts).toEqual(['src/background.js']);
    });
  });

  describe('buildTarget(chrome)', () => {
    it('creates Chrome .zip package retaining service_worker', async () => {
      const result = await buildTarget('chrome');
      expect(result.target).toBe('chrome');

      const chromeZip = path.join(distDir, `clearfeed-youtube-members-hider-v${baseManifest.version}-chrome.zip`);
      expect(fs.existsSync(chromeZip)).toBe(true);

      const buffer = fs.readFileSync(chromeZip);
      const zip = await JSZip.loadAsync(buffer);
      const zippedManifestData = await zip.file('manifest.json').async('string');
      const zippedManifest = JSON.parse(zippedManifestData);

      expect(zippedManifest.background.service_worker).toBe('src/background.js');
      expect(zippedManifest.browser_specific_settings).toBeUndefined();
    });
  });
});
