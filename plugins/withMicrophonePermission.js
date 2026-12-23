const { withInfoPlist } = require('@expo/config-plugins');

module.exports = function withMicrophonePermission(config) {
  return withInfoPlist(config, (config) => {
    config.modResults.NSMicrophoneUsageDescription = 
      'Say What Pay ใช้ไมโครโฟนเพื่อฟังราคาที่ผู้ขายพูด';
    return config;
  });
};
