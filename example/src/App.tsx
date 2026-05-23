import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import tw, { useAppColorScheme, useDeviceContext } from 'twrnc';
import { TwrncProvider } from 'twrnc/provider';

function AppContent(): React.ReactElement {
  useDeviceContext(tw);
  const [scheme, toggleScheme] = useAppColorScheme(tw);

  return (
    <View style={tw`flex-1 pt-safe bg-white dark:bg-black transition-colors duration-300`}>
      <Text style={tw`text-lg p-4 text-black dark:text-white`}>
        twrnc v5 — scheme: {scheme ?? 'device'}
      </Text>
      <Pressable onPress={toggleScheme} style={tw`m-4 p-4 bg-blue-500 rounded-lg`}>
        <Text style={tw`text-white font-bold`}>Toggle theme</Text>
      </Pressable>
    </View>
  );
}

export default function App(): React.ReactElement {
  return (
    <SafeAreaProvider>
      <TwrncProvider tw={tw}>
        <AppContent />
      </TwrncProvider>
    </SafeAreaProvider>
  );
}
