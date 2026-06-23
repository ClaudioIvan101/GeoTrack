import { Stack, Redirect } from 'expo-router';
import { useAppState } from '@/state/AppContext';

export default function AuthLayout() {
  const { session, hydrating } = useAppState();
  if (!hydrating && session) return <Redirect href="/select-establishment" />;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
    </Stack>
  );
}
