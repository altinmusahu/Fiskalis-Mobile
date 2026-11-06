import Animated, { FadeInDown } from 'react-native-reanimated';

import { AdvisorMessageCard } from '@/components/home/advisor-message-card';
import { DossierCard } from '@/components/home/dossier-card';
import { HandoverCard } from '@/components/home/handover-card';
import { HomeHeader } from '@/components/home/home-header';
import { Screen } from '@/components/ui/screen';
import { useAdvisor, useConversation, useCurrentUser, useDossier } from '@/data/hooks';
import { documentProgress } from '@/lib/dossier';

/** Staggered fade-up for each section on first render. */
const enter = (i: number) => FadeInDown.duration(450).delay(60 + i * 70);

export default function HomeScreen() {
  const user = useCurrentUser();
  const advisor = useAdvisor();
  const dossier = useDossier();
  const conversation = useConversation();

  const progress = documentProgress(dossier);
  const advisorMessages = conversation.messages.filter((m) => m.authorId === advisor.id);
  const latest = advisorMessages[advisorMessages.length - 1];
  const unread = conversation.messages.filter((m) => !m.read).length;

  return (
    <Screen>
      <Animated.View entering={enter(0)}>
        <HomeHeader
          firstName={user.firstName}
          subtitle={progress.complete ? 'all set.' : 'nearly there.'}
          hasNotifications={unread > 0}
        />
      </Animated.View>

      <Animated.View entering={enter(1)}>
        <DossierCard
          year={dossier.year}
          canton={dossier.canton}
          status={dossier.status}
          remaining={progress.remaining}
          advisorEmoji={advisor.avatarEmoji}
        />
      </Animated.View>

      {latest ? (
        <Animated.View entering={enter(2)}>
          <AdvisorMessageCard advisor={advisor} message={latest} unread={unread} />
        </Animated.View>
      ) : null}

      <Animated.View entering={enter(3)}>
        <HandoverCard received={progress.received} total={progress.total} advisorName={advisor.name} />
      </Animated.View>
    </Screen>
  );
}
