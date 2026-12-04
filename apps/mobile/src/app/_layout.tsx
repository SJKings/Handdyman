import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BookingProvider } from '../lib/booking';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <BookingProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: '#FAFBFA' } }}>
          <Stack.Screen name="index" options={{ animation: 'none' }} />
          <Stack.Screen name="services" options={{ animation: 'none' }} />
          <Stack.Screen name="track" options={{ animation: 'none' }} />
          <Stack.Screen name="help" options={{ animation: 'none' }} />
          <Stack.Screen name="confirm" options={{ gestureEnabled: false }} />
        </Stack>
      </BookingProvider>
    </SafeAreaProvider>
  );
}
