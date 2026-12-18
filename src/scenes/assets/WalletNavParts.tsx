import { useCallback, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { EgButtonGlass } from '@/eds/button-glass';
import { useTranslation } from 'react-i18next';

import { NavNoticeGlassButton } from '@/scenes/shared/NavNoticeGlassButton';
import { formatNotificationCountBadge } from '@/scenes/messages/messagesFormat';
import {
  MESSAGE_MOCK_ITEMS,
  messageTotalUnreadCount,
} from '@/scenes/messages/messagesMock';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { AssetsStackParamList } from '@/navigation/types';
import { useHomeStore } from '@/store';

const glassIconDefaults = {
  kind: 'icon' as const,
  iconCount: 1 as const,
  size: 'md' as const,
};

function useWalletOpenMessages() {
  const navigation = useNavigation<StackNavigationProp<AssetsStackParamList>>();
  return useCallback(() => navigation.navigate('Messages'), [navigation]);
}

function useWalletNoticeBadgeLabel(): string | undefined {
  const notificationsMarkedRead = useHomeStore((state) => state.notificationsMarkedRead);
  return useMemo(() => {
    const count = notificationsMarkedRead ? 0 : messageTotalUnreadCount(MESSAGE_MOCK_ITEMS);
    return formatNotificationCountBadge(count);
  }, [notificationsMarkedRead]);
}

export function WalletNavServicesGlass() {
  const { mode } = useEdsTheme();
  const { t } = useTranslation();

  return (
    <EgButtonGlass
      {...glassIconDefaults}
      mode={mode}
      icon="eds-grid-layout"
      accessibilityLabel={t('scenes.walletServices')}
      testID="wallet-nav-services"
    />
  );
}

export function WalletNavNoticeGlass() {
  const openMessages = useWalletOpenMessages();
  const badgeLabel = useWalletNoticeBadgeLabel();

  return (
    <NavNoticeGlassButton
      badgeLabel={badgeLabel}
      onPress={openMessages}
      glassTestID="wallet-nav-notice"
      messageTestID="wallet-nav-notice-message"
    />
  );
}

/** iOS 26+ 系统栏 — `eds-notice`（与 `HomeNavNoticeGlassNav` 同款徽章定位）。 */
export function WalletNavNoticeGlassNav() {
  return <WalletNavNoticeGlass />;
}

export function WalletNavLeading() {
  return <WalletNavServicesGlass />;
}

export function WalletNavTrailing() {
  return (
    <View style={styles.trailing}>
      <View style={styles.trailingCapsules}>
        <WalletNavNoticeGlass />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  trailing: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    overflow: 'visible',
  },
  trailingCapsules: {
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'visible',
  },
});