const fs = require('fs');
const path = require('path');
const { withDangerousMod } = require('expo/config-plugins');

const DOMAINS = ['root', 'file', 'database', 'sharedpref', 'external', 'device_root', 'device_file', 'device_database', 'device_sharedpref'];
const excludes = DOMAINS.map((d) => `    <exclude domain="${d}" path="." />`).join('\n');
const XML = `<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
  <cloud-backup>
${excludes}
  </cloud-backup>
  <device-transfer>
${excludes}
  </device-transfer>
</data-extraction-rules>
`;

// Writes the rules file that withHardenedAndroid points the manifest to.
module.exports = (config) =>
  withDangerousMod(config, [
    'android',
    (c) => {
      const dir = path.join(c.modRequest.platformProjectRoot, 'app/src/main/res/xml');
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'no_data_extraction.xml'), XML);
      return c;
    },
  ]);
