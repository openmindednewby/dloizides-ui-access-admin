/**
 * Web-only harness: `react-native` resolves to `react-native-web`, which is what all
 * seven portals actually ship. There is no native project here (unlike `ui-layout`)
 * because this package renders no accessibility props of its own — every control it
 * mounts comes from `ui-buttons` / `ui-forms`, whose own suites own that guarantee.
 */
/** @type {import('jest').Config} */
module.exports = {
  roots: ['<rootDir>/src'],
  displayName: 'web',
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  testMatch: ['**/*.test.ts', '**/*.test.tsx'],
  moduleNameMapper: {
    '^react-native$': 'react-native-web',
    // react-native-svg ships untranspiled source that Jest cannot load; the panel
    // renders no SVGs, so it is stubbed. See src/__testing__/reactNativeSvgMock.js.
    '^react-native-svg$': '<rootDir>/src/__testing__/reactNativeSvgMock.js',
  },
  transform: {
    '^.+\.(ts|tsx)$': ['ts-jest', { tsconfig: 'tsconfig.test.json' }],
  },
  collectCoverageFrom: ['src/**/*.ts', 'src/**/*.tsx', '!src/**/*.d.ts', '!src/**/index.ts'],
  coverageReporters: ['text', 'lcov', 'html'],
};
