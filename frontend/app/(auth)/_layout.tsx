import { Slot, Redirect } from 'expo-router';
import { useAppState } from '@/state/AppContext';

export default function AuthLayout() {
  const { hydrating } = useAppState();

  // No redirigimos desde el grupo auth. El login controla la navegación final.
  if (hydrating) {
    return null;
  }

  return <Slot />;
}
