// app.json holds the settings. Builds meant for real users (test and store) are locked
// down further here, because development builds need the network to load the code.
module.exports = ({ config }) => {
  if (!['preview', 'production'].includes(process.env.EAS_BUILD_PROFILE)) return config;
  return {
    ...config,
    android: {
      ...config.android,
      blockedPermissions: [
        ...config.android.blockedPermissions,
        // Without INTERNET, Android itself guarantees that the app cannot send anything out.
        'android.permission.INTERNET',
        'android.permission.ACCESS_NETWORK_STATE',
        'android.permission.ACCESS_WIFI_STATE',
        'android.permission.SYSTEM_ALERT_WINDOW',
      ],
    },
    ios: {
      ...config.ios,
      infoPlist: {
        ...config.ios.infoPlist,
        NSAppTransportSecurity: { NSAllowsArbitraryLoads: false, NSAllowsLocalNetworking: false },
      },
    },
  };
};
