import fs from 'node:fs';

const manifestPath = 'android/app/src/main/AndroidManifest.xml';
let xml = fs.readFileSync(manifestPath, 'utf8');

const permissions = [
  'android.permission.READ_EXTERNAL_STORAGE',
  'android.permission.WRITE_EXTERNAL_STORAGE',
  'android.permission.READ_MEDIA_IMAGES',
  'android.permission.READ_MEDIA_VIDEO',
  'android.permission.READ_MEDIA_AUDIO',
  'android.permission.MANAGE_EXTERNAL_STORAGE',
]
  .map((p) => `    <uses-permission android:name="${p}" />`)
  .join('\n');

if (!xml.includes('READ_EXTERNAL_STORAGE')) {
  xml = xml.replace('</manifest>', `${permissions}\n</manifest>`);
}

if (!xml.includes('requestLegacyExternalStorage')) {
  xml = xml.replace(
    /<application\b/,
    '<application\n        android:requestLegacyExternalStorage="true"'
  );
}

fs.writeFileSync(manifestPath, xml, 'utf8');
