import { Redirect } from 'expo-router';

import { useSession } from '@/state/session';

/** Entry point: send the user to the right place for their session state. */
export default function Index() {
  const { status } = useSession();
  if (status === 'active') return <Redirect href="/home" />;
  if (status === 'onboarding') return <Redirect href="/dossier" />;
  return <Redirect href="/welcome" />;
}
