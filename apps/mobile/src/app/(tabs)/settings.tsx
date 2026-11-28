import Constants from 'expo-constants';
import { useState, type ReactNode } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FeedbackModal } from '@/components/FeedbackModal';
import { PrivacyModal } from '@/components/PrivacyModal';
import { ALL_CATEGORIES, CATEGORY_LABELS } from '@/lib/categories';
import { config } from '@/lib/config';
import { useFeed } from '@/lib/feed';
import {
  registerForPushNotifications,
  syncTopStoryNotifications,
  unregisterFromPushNotifications,
} from '@/lib/push';
import { useReadHistory } from '@/lib/readHistory';
import { useSettings, type Settings } from '@/lib/settings';
import { track } from '@/lib/telemetry';
import { useTheme } from '@/lib/theme';
import { relativeTime } from '@/lib/time';

const THEMES: { value: Settings['theme']; label: string }[] = [
  { value: 'dynamic', label: 'Dynamic' },
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

function Row({
  label,
  children,
  borderBottomColor,
  textColor,
  testID,
}: {
  label: string;
  children: ReactNode;
  borderBottomColor: string;
  textColor: string;
  testID?: string;
}) {
  return (
    <View style={[styles.row, { borderBottomColor }]} testID={testID}>
      <Text style={[styles.label, { color: textColor }]}>{label}</Text>
      {children}
    </View>
  );
}

function Section({
  title,
  children,
  mutedColor,
  cardColor,
}: {
  title: string;
  children: ReactNode;
  mutedColor: string;
  cardColor: string;
}) {
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: mutedColor }]}>{title}</Text>
      <View style={[styles.card, { backgroundColor: cardColor }]}>{children}</View>
    </View>
  );
}

export default function SettingsScreen() {
  const theme = useTheme();
  const { settings, update, toggleCategory } = useSettings();
  const { resetReadHistory } = useReadHistory();
  const { cards, checkedAt } = useFeed();
  const [feedbackVisible, setFeedbackVisible] = useState(false);
  const [privacyVisible, setPrivacyVisible] = useState(false);
  const [updatingNotifications, setUpdatingNotifications] = useState(false);

  const openSocial = async (platform: 'instagram' | 'youtube') => {
    if (platform === 'instagram') {
      const appUrl = 'instagram://user?username=aishortapp';
      const canOpen = await Linking.canOpenURL(appUrl).catch(() => false);
      if (canOpen) {
        await Linking.openURL(appUrl).catch(() => Linking.openURL(config.instagramUrl));
      } else {
        await Linking.openURL(config.instagramUrl);
      }
    } else {
      const appUrl = 'vnd.youtube://www.youtube.com/@aishortapp';
      const canOpen = await Linking.canOpenURL(appUrl).catch(() => false);
      if (canOpen) {
        await Linking.openURL(appUrl).catch(() => Linking.openURL(config.youtubeUrl));
      } else {
        await Linking.openURL(config.youtubeUrl);
      }
    }
  };

  const setNotifications = async (on: boolean) => {
    if (updatingNotifications) return;

    if (!on) {
      update({ notifications: false });
      setUpdatingNotifications(true);
      try {
        await unregisterFromPushNotifications();
      } finally {
        setUpdatingNotifications(false);
      }
      return;
    }

    // 1. Optimistic immediate UI update: flip switch instantly to ON (0ms delay)
    update({ notifications: true });
    setUpdatingNotifications(true);

    try {
      // 2. Perform native APNs / FCM + Expo + Supabase registration in background
      const result = await registerForPushNotifications();
      const isRegistered = result.status === 'registered';

      if (isRegistered) {
        track('notifications_enabled');
        void syncTopStoryNotifications(cards);
        Alert.alert('Notifications enabled', 'You will receive top stories (max 2 a day).');
      } else {
        // Roll back switch to OFF if permission denied or unavailable
        update({ notifications: false });

        if (result.status === 'denied') {
          Alert.alert(
            'Notifications are off',
            'Allow notifications for AIShort in your device Settings to receive top stories.',
          );
        } else if (result.status === 'unavailable') {
          Alert.alert('Notice', result.reason || 'Notifications are not available on this device.');
        } else {
          Alert.alert('Something went wrong', result.message || 'Please try again later.');
        }
      }
    } catch {
      update({ notifications: false });
      Alert.alert('Something went wrong', 'Unable to enable notifications. Please try again.');
    } finally {
      setUpdatingNotifications(false);
    }
  };

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.content}
    >
      <Section title="APPEARANCE" mutedColor={theme.muted} cardColor={theme.card}>
        <View style={styles.segmented}>
          {THEMES.map(({ value, label }) => {
            const active = settings.theme === value;
            return (
              <Pressable
                key={value}
                onPress={() => update({ theme: value })}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                testID={`theme-${value}`}
                style={[styles.segment, { backgroundColor: active ? theme.accent : theme.chip }]}
              >
                <Text
                  numberOfLines={1}
                  style={{
                    color: active ? theme.accentText : theme.text,
                    fontWeight: '600',
                    fontSize: 13,
                  }}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Section>

      <Section title="FOLLOW US" mutedColor={theme.muted} cardColor={theme.card}>
        <View style={styles.socialRow}>
          <Text style={[styles.socialText, { color: theme.text }]}>Follow us on social media</Text>
          <View style={styles.socialIcons}>
            <Pressable
              onPress={() => void openSocial('instagram')}
              style={[styles.socialButton, { backgroundColor: theme.chip }]}
              accessibilityRole="link"
              accessibilityLabel="Follow AIShort on Instagram"
              testID="social-instagram"
            >
              <Ionicons name="logo-instagram" size={20} color="#E1306C" />
            </Pressable>
            <Pressable
              onPress={() => void openSocial('youtube')}
              style={[styles.socialButton, { backgroundColor: theme.chip }]}
              accessibilityRole="link"
              accessibilityLabel="Follow AIShort on YouTube Shorts"
              testID="social-youtube"
            >
              <Ionicons name="logo-youtube" size={20} color="#FF0000" />
            </Pressable>
          </View>
        </View>
      </Section>

      <Section title="CATEGORIES IN YOUR FEED" mutedColor={theme.muted} cardColor={theme.card}>
        {ALL_CATEGORIES.map((category) => (
          <Row
            key={`row-cat-${category}`}
            label={CATEGORY_LABELS[category]}
            borderBottomColor={theme.border}
            textColor={theme.text}
          >
            <Switch
              key={`category-switch-${category}`}
              value={settings.categories.includes(category)}
              onValueChange={(val) => toggleCategory(category, val)}
              trackColor={{ false: theme.border, true: theme.accent }}
              accessibilityLabel={`Show ${CATEGORY_LABELS[category]}`}
              testID={`category-${category}`}
            />
          </Row>
        ))}
      </Section>

      <Section title="NOTIFICATIONS" mutedColor={theme.muted} cardColor={theme.card}>
        <Pressable
          onPress={() => void setNotifications(!settings.notifications)}
          disabled={updatingNotifications}
          style={[styles.row, { borderBottomColor: theme.border }]}
          accessibilityRole="switch"
          accessibilityState={{
            checked: settings.notifications === true,
            disabled: updatingNotifications,
          }}
          accessibilityLabel="Top stories notifications (max 2 a day)"
          testID="notifications-row"
        >
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={[styles.label, { color: theme.text }]}>Top stories (max 2 a day)</Text>
          </View>
          <Switch
            key="notifications-switch"
            value={settings.notifications === true}
            disabled={updatingNotifications}
            onValueChange={(on) => void setNotifications(on)}
            trackColor={{ false: theme.border, true: theme.accent }}
            accessibilityLabel="Top story notifications"
            testID="notifications"
          />
        </Pressable>
      </Section>

      <Section title="PRIVACY" mutedColor={theme.muted} cardColor={theme.card}>
        <Row
          label="Analytics & crash reports"
          borderBottomColor={theme.border}
          textColor={theme.text}
        >
          <Switch
            key="analytics-switch"
            value={settings.analytics}
            onValueChange={(on) => update({ analytics: on })}
            trackColor={{ false: theme.border, true: theme.accent }}
            accessibilityLabel="Analytics and crash reports"
            testID="analytics"
          />
        </Row>
        <Row label="Clear read history" borderBottomColor={theme.border} textColor={theme.text}>
          <Pressable
            onPress={() => {
              Alert.alert(
                'Reset reading history?',
                'This will mark all stories as unread so you can read through them again.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Reset',
                    style: 'destructive',
                    onPress: () => {
                      resetReadHistory();
                      Alert.alert('Reset complete', 'All stories have been marked as unread.');
                    },
                  },
                ],
              );
            }}
            accessibilityRole="button"
            accessibilityLabel="Clear read history"
          >
            <Text style={{ color: theme.accent, fontWeight: '600', fontSize: 15 }}>Reset</Text>
          </Pressable>
        </Row>
        <Pressable
          onPress={() => setPrivacyVisible(true)}
          style={[styles.row, { borderBottomColor: theme.border }]}
          accessibilityRole="button"
          accessibilityLabel="Privacy policy"
        >
          <Text style={[styles.label, { color: theme.accent }]}>Privacy policy</Text>
          <Ionicons name="shield-checkmark-outline" size={18} color={theme.accent} />
        </Pressable>
        <Pressable
          onPress={() => setFeedbackVisible(true)}
          style={[styles.row, { borderBottomColor: theme.border }]}
          accessibilityRole="button"
          accessibilityLabel="Support & feedback"
        >
          <Text style={[styles.label, { color: theme.accent }]}>Support & feedback</Text>
          <Ionicons name="chatbubble-ellipses-outline" size={18} color={theme.accent} />
        </Pressable>
      </Section>

      <Text style={[styles.footer, { color: theme.muted }]}>
        Version {Constants.expoConfig?.version ?? '?'}
        {checkedAt ? ` · Feed checked ${relativeTime(checkedAt)}` : ''}
        {'\n'}Summaries are written by AI from the linked articles and may contain mistakes.
      </Text>

      <FeedbackModal visible={feedbackVisible} onClose={() => setFeedbackVisible(false)} />
      <PrivacyModal visible={privacyVisible} onClose={() => setPrivacyVisible(false)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 20 },
  section: { gap: 8 },
  sectionTitle: { fontSize: 12, fontWeight: '600', letterSpacing: 0.5, marginLeft: 4 },
  card: { borderRadius: 12, overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  label: { fontSize: 16 },
  segmented: { flexDirection: 'row', gap: 6, padding: 8 },
  segment: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 8 },
  footer: { fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 8 },
  socialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  socialText: {
    fontSize: 15,
    fontWeight: '500',
  },
  socialIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  socialButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
