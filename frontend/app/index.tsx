import { Redirect } from 'expo-router';

// El index raíz debe redirigir siempre al login como punto de entrada.
export default function Index() {
  return <Redirect href="/(auth)/login" />;
}
