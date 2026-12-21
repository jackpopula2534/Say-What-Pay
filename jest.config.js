/** เทสต์เฉพาะ logic ใน src/core (ไม่ขึ้นกับ React Native) */
module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/src/core'],
  transform: { '^.+\\.ts$': ['ts-jest', { diagnostics: false }] },
};
