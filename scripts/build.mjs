import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(rootDir, 'dist');

export const INCLUDE_FILES = [
  'manifest.json',
  'src/background.js',
  'src/content.css',
  'src/content.js',
  'src/popup.html',
  'src/popup.css',
  'src/popup.js',
  'icons/icon16.png',
  'icons/icon48.png',
  'icons/icon128.png',
];

export function generateFirefoxManifest(baseManifest) {
  const firefoxManifest = JSON.parse(JSON.stringify(baseManifest));

  // Firefox MV3 uses background.scripts instead of background.service_worker
  firefoxManifest.background = {
    scripts: [baseManifest.background?.service_worker || 'src/background.js'],
  };

  // Required gecko settings for Firefox MV3 extension ID and AMO data consent policy
  firefoxManifest.browser_specific_settings = {
    gecko: {
      id: 'clearfeed@v1rtu0s.github.io',
      data_collection_permissions: {
        required: ['none'],
      },
    },
  };

  return firefoxManifest;
}

export async function buildTarget(target = 'chrome') {
  const isFirefox = target === 'firefox';
  const targetDir = path.join(distDir, 'unpacked', target);
  fs.mkdirSync(targetDir, { recursive: true });

  const baseManifest = JSON.parse(fs.readFileSync(path.join(rootDir, 'manifest.json'), 'utf8'));
  const version = baseManifest.version;
  const manifestData = isFirefox ? generateFirefoxManifest(baseManifest) : baseManifest;

  const zip = new JSZip();

  for (const relPath of INCLUDE_FILES) {
    const srcPath = path.join(rootDir, relPath);
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Missing required extension file: ${relPath}`);
    }

    const destPath = path.join(targetDir, relPath);
    fs.mkdirSync(path.dirname(destPath), { recursive: true });

    let fileData;
    if (relPath === 'manifest.json') {
      fileData = Buffer.from(JSON.stringify(manifestData, null, 2), 'utf8');
      fs.writeFileSync(destPath, fileData);
    } else {
      fileData = fs.readFileSync(srcPath);
      fs.copyFileSync(srcPath, destPath);
    }

    zip.file(relPath, fileData);
  }

  const zipBuffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  });

  const filesWritten = [];

  if (isFirefox) {
    const versionedXpi = `clearfeed-youtube-members-hider-v${version}-firefox.xpi`;
    const versionedZip = `clearfeed-youtube-members-hider-v${version}-firefox.zip`;
    const latestXpi = 'clearfeed-youtube-members-hider-firefox.xpi';
    const latestZip = 'clearfeed-youtube-members-hider-firefox.zip';

    fs.writeFileSync(path.join(distDir, versionedXpi), zipBuffer);
    fs.writeFileSync(path.join(distDir, versionedZip), zipBuffer);
    fs.writeFileSync(path.join(distDir, latestXpi), zipBuffer);
    fs.writeFileSync(path.join(distDir, latestZip), zipBuffer);

    filesWritten.push(versionedXpi, versionedZip, latestXpi, latestZip);
  } else {
    const versionedZip = `clearfeed-youtube-members-hider-v${version}-chrome.zip`;
    const latestZip = 'clearfeed-youtube-members-hider-chrome.zip';
    const legacyVersionedZip = `clearfeed-youtube-members-hider-v${version}.zip`;
    const legacyLatestZip = 'clearfeed-youtube-members-hider.zip';

    fs.writeFileSync(path.join(distDir, versionedZip), zipBuffer);
    fs.writeFileSync(path.join(distDir, latestZip), zipBuffer);
    fs.writeFileSync(path.join(distDir, legacyVersionedZip), zipBuffer);
    fs.writeFileSync(path.join(distDir, legacyLatestZip), zipBuffer);

    filesWritten.push(versionedZip, latestZip, legacyVersionedZip, legacyLatestZip);
  }

  const kb = (zipBuffer.length / 1024).toFixed(1);
  console.log(`Built [${target}] package: ${kb} KB (${filesWritten[0]})`);
  return { target, version, zipBuffer, filesWritten };
}

export async function build(target = 'all') {
  if (target === 'chrome') {
    return [await buildTarget('chrome')];
  }
  if (target === 'firefox') {
    return [await buildTarget('firefox')];
  }

  // Clean output directory for full build
  fs.rmSync(distDir, { recursive: true, force: true });
  fs.mkdirSync(distDir, { recursive: true });

  const chromeResult = await buildTarget('chrome');
  const firefoxResult = await buildTarget('firefox');
  return [chromeResult, firefoxResult];
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const target = process.argv[2] || 'all';
  build(target).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
