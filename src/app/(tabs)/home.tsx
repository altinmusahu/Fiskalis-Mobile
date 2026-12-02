import { RefreshControl, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AdvisorMessageCard } from '@/components/home/advisor-message-card';
import { DossierCard } from '@/components/home/dossier-card';
import { HandoverCard } from '@/components/home/handover-card';
import { HomeHeader } from '@/components/home/home-header';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Screen } from '@/components/ui/screen';
import { useI18n } from '@/i18n';
import { colors } from '@/theme';
import { useHomeViewModel } from '@/viewmodels/home/use-home-view-model';

/** Staggered fade-up for each section on first render. */
const enter = (i: number) => FadeInDown.duration(450).delay(60 + i * 70);

export default function HomeScreen() {
  const { t } = useI18n();
  const vm = useHomeViewModel();

  return (
    <Screen
      refreshControl={
        <RefreshControl refreshing={vm.refreshing} onRefresh={vm.refresh} tintColor={colors.navy} />
      }>
      <Animated.View entering={enter(0)}>
        <HomeHeader {...vm.header} />
      </Animated.View>

      <Animated.View entering={enter(1)}>
        <DossierCard {...vm.dossierCard} />
      </Animated.View>

      {vm.loadError ? (
        <Card style={styles.error}>
          <AppText variant="bodyMedium">{t('home.loadError')}</AppText>
          <Button variant="outline" size="sm" label={t('common.retry')} icon="refresh" onPress={vm.retry} />
        </Card>
      ) : null}

      <Animated.View entering={enter(2)}>
        <AdvisorMessageCard {...vm.advisorCard} />
      </Animated.View>

      {!vm.loading && !vm.loadError ? (
        <Animated.View entering={enter(3)}>
          <HandoverCard {...vm.handover} onSubmit={vm.handover.submit} />
        </Animated.View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  error: { gap: 12, alignItems: 'flex-start' },
});
