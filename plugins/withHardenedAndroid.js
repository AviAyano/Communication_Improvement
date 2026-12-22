const { AndroidConfig, withAndroidManifest } = require('expo/config-plugins');

// Android manifest hardening that app.json has no setting for.
module.exports = (config) =>
  withAndroidManifest(config, (c) => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(c.modResults);
    const activity = AndroidConfig.Manifest.getMainActivityOrThrow(c.modResults);
    // An empty task affinity stops another app from placing its own screen in this app's task (StrandHogg).
    activity.$['android:taskAffinity'] = '';
    // Android 12+ can move data to a new phone even when allowBackup is false, so exclude everything explicitly.
    app.$['android:dataExtractionRules'] = '@xml/no_data_extraction';
    app.$['android:fullBackupContent'] = 'false';
    return c;
  });
