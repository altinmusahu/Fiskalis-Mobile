import { useState } from 'react';

import { useSession } from '@/state/session';

/** Account tab: who is signed in, logout. */
export function useAccountViewModel() {
  const { me, signOut } = useSession();
  const [signingOut, setSigningOut] = useState(false);

  const self = me?.self;
  const name = self ? `${self.firstName} ${self.lastName}`.trim() : (me?.user.name ?? '');

  return {
    name: name || (me?.user.email ?? ''),
    email: me?.user.email ?? '',
    initials: initialsOf(name || me?.user.email || ''),
    signingOut,
    signOut: async () => {
      setSigningOut(true);
      try {
        await signOut();
      } finally {
        setSigningOut(false);
      }
    },
  };
}

function initialsOf(text: string) {
  const parts = text.split(/[\s@.]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || '?';
}
