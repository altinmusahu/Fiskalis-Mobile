import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { useConversation } from '@/data/hooks';
import { colors, fonts, shadow } from '@/theme';

const BAR_HEIGHT = 62;
const ICON_SIZE = 24;
const INACTIVE = '#3B4567';

/** Bottom padding a screen needs so its content can scroll clear of the tab bar. */
export function useTabBarSpace() {
  const insets = useSafeAreaInsets();
  return BAR_HEIGHT + Math.max(insets.bottom, 10) + 28;
}

type IconProps = { focused: boolean };

/** Outline icon, with the filled version in yellow underneath when active. */
function LayeredIonicon({
  focused,
  filled,
  outline,
}: IconProps & { filled: keyof typeof Ionicons.glyphMap; outline: keyof typeof Ionicons.glyphMap }) {
  return (
    <View style={styles.iconBox}>
      {focused ? (
        <Ionicons name={filled} size={ICON_SIZE} color={colors.yellow} style={StyleSheet.absoluteFill} />
      ) : null}
      <Ionicons name={outline} size={ICON_SIZE} color={focused ? colors.navy : INACTIVE} />
    </View>
  );
}

const TABS: Record<string, { label: string; icon: (p: IconProps) => ReactNode }> = {
  index: {
    label: 'Home',
    icon: (p) => <LayeredIonicon {...p} filled="home" outline="home-outline" />,
  },
  checklist: {
    label: 'Checklist',
    icon: ({ focused }) => (
      <View style={styles.iconBox}>
        <MaterialCommunityIcons
          name="format-list-checks"
          size={ICON_SIZE}
          color={focused ? colors.navy : INACTIVE}
        />
      </View>
    ),
  },
  messages: {
    label: 'Messages',
    icon: (p) => <LayeredIonicon {...p} filled="chatbox" outline="chatbox-outline" />,
  },
  account: {
    label: 'Account',
    icon: (p) => <LayeredIonicon {...p} filled="person" outline="person-outline" />,
  },
};

/** Tabs to the left of the camera button; the rest go to the right. */
const LEFT_TAB_COUNT = 2;

export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const conversation = useConversation();
  const unread = conversation.messages.filter((m) => !m.read).length;

  const renderTab = (route: (typeof state.routes)[number], index: number) => {
    const config = TABS[route.name];
    if (!config) return null;
    const focused = state.index === index;

    const onPress = () => {
      const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
      if (!focused && !event.defaultPrevented) {
        Haptics.selectionAsync();
        navigateToTab(route.key);
      }
    };

    return (
      <Pressable
        key={route.key}
        onPress={onPress}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={config.label}
        style={styles.tab}>
        <View>
          {config.icon({ focused })}
          {route.name === 'messages' && unread > 0 ? <View style={styles.unreadDot} /> : null}
        </View>
        <AppText
          variant="label"
          color={focused ? colors.navy : INACTIVE}
          style={focused ? styles.labelFocused : null}>
          {config.label}
        </AppText>
      </Pressable>
    );
  };

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {state.routes.slice(0, LEFT_TAB_COUNT).map((r, i) => renderTab(r, i))}

      <View style={styles.centerSlot}>
        <PressableScale
          haptic
          scaleTo={0.92}
          accessibilityRole="button"
          accessibilityLabel="Scan a document"
          onPress={() => router.push('/scan')}
          style={styles.cameraButtonWrap}>
          <View style={styles.cameraButton}>
            <Ionicons name="camera-outline" size={27} color={colors.navy} />
          </View>
        </PressableScale>
      </View>

      {state.routes.slice(LEFT_TAB_COUNT).map((r, i) => renderTab(r, i + LEFT_TAB_COUNT))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingTop: 12,
    paddingHorizontal: 6,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    ...Platform.select({
      android: { elevation: 16 },
      default: {
        shadowColor: '#3B2F1E',
        shadowOpacity: 0.07,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: -4 },
      },
    }),
  },
  tab: { flex: 1, alignItems: 'center', gap: 5, minHeight: BAR_HEIGHT - 12 },
  iconBox: { width: ICON_SIZE, height: ICON_SIZE },
  labelFocused: { fontFamily: fonts.semibold },
  unreadDot: {
    position: 'absolute',
    top: -2,
    right: -4,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.accent,
    borderWidth: 1.5,
    borderColor: colors.surface,
  },
  centerSlot: { width: 84, alignItems: 'center' },
  cameraButtonWrap: { marginTop: -38 },
  cameraButton: {
    width: 62,
    height: 62,
    borderRadius: 20,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-8deg' }],
    ...shadow(3, colors.accent),
  },
});
