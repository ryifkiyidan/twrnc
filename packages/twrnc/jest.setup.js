import { __useJsEngineForTests } from 'twrnc-native';
jest.mock('react-native-nitro-modules', () => ({
    NitroModules: {
        createHybridObject: () => {
            throw new Error('Nitro not available in Jest');
        },
    },
}));
__useJsEngineForTests();
