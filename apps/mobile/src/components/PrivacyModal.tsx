import React from 'react';
import {
  Alert,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { config } from '@/lib/config';
import { useTheme } from '@/lib/theme';

interface PrivacyModalProps {
  visible: boolean;
  onClose: () => void;
}

export function PrivacyModal({ visible, onClose }: PrivacyModalProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const openEmail = () => {
    const mailto = `mailto:${config.supportEmail}?subject=${encodeURIComponent(
      'AIShort Privacy Question',
    )}`;
    Linking.openURL(mailto).catch(() => {
      Alert.alert('Email us', `You can reach our team directly at: ${config.supportEmail}`);
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        {/* Header */}
        <View
          style={[
            styles.header,
            {
              borderBottomColor: theme.border,
              paddingTop: Math.max(insets.top, 16),
            },
          ]}
        >
          <View style={styles.headerTitleRow}>
            <Ionicons name="shield-checkmark-outline" size={22} color={theme.accent} />
            <Text style={[styles.headerTitle, { color: theme.text }]}>Privacy Policy</Text>
          </View>
          <Pressable
            onPress={onClose}
            hitSlop={12}
            style={styles.closeButton}
            accessibilityRole="button"
            accessibilityLabel="Close privacy policy"
          >
            <Ionicons name="close" size={24} color={theme.muted} />
          </Pressable>
        </View>

        {/* Scrollable Policy Body */}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 24) + 32 },
          ]}
          showsVerticalScrollIndicator={true}
        >
          <Text style={[styles.lead, { color: theme.muted }]}>
            Effective November 2026. Applies to the AIShort mobile app.
          </Text>

          <View style={[styles.card, { backgroundColor: theme.card }]}>
            <Text style={[styles.sectionHeading, { color: theme.text }]}>Summary</Text>
            <Text style={[styles.paragraph, { color: theme.muted }]}>
              AIShort has no accounts and does not ask for your name, email address, location or
              contacts. We do not sell your personal data.
            </Text>
          </View>

          <View style={[styles.card, { backgroundColor: theme.card }]}>
            <Text style={[styles.sectionHeading, { color: theme.text }]}>
              What stays on your device
            </Text>
            <Text style={[styles.paragraph, { color: theme.muted }]}>
              Bookmarks, settings (theme, categories, notification and analytics preferences) and a
              cached copy of the news feed are stored only on your device. Deleting the app deletes
              them.
            </Text>
          </View>

          <View style={[styles.card, { backgroundColor: theme.card }]}>
            <Text style={[styles.sectionHeading, { color: theme.text }]}>
              Push notifications (optional)
            </Text>
            <Text style={[styles.paragraph, { color: theme.muted }]}>
              If you allow notifications, your device's push token and platform (iOS or Android) are
              stored in our database so we can deliver top-story alerts (max 2 a day). The token does
              not identify you. Tokens that stop working are removed automatically. You can disable
              notifications at any time in the app or your device settings.
            </Text>
          </View>

          <View style={[styles.card, { backgroundColor: theme.card }]}>
            <Text style={[styles.sectionHeading, { color: theme.text }]}>
              Crash reports and usage analytics (optional)
            </Text>
            <Text style={[styles.paragraph, { color: theme.muted }]}>
              To fix crashes and improve performance, anonymous diagnostic events may be collected via
              Sentry and PostHog. These never contain personal names, contacts or advertising IDs.
              You can turn this off at any time in Settings.
            </Text>
          </View>

          <View style={[styles.card, { backgroundColor: theme.card }]}>
            <Text style={[styles.sectionHeading, { color: theme.text }]}>News content & links</Text>
            <Text style={[styles.paragraph, { color: theme.muted }]}>
              The app downloads the news feed from our secure servers. Tapping &quot;Read full
              story&quot; opens the original publisher&apos;s article in your browser, subject to the
              publisher&apos;s own privacy terms.
            </Text>
          </View>

          <View style={[styles.card, { backgroundColor: theme.card }]}>
            <Text style={[styles.sectionHeading, { color: theme.text }]}>Service providers</Text>
            <Text style={[styles.paragraph, { color: theme.muted }]}>
              Supabase (database for push tokens), Expo (push notification relay), Sentry (crash
              reporting) and PostHog (analytics). They process data only to provide these essential
              services.
            </Text>
          </View>

          <View style={[styles.card, { backgroundColor: theme.card }]}>
            <Text style={[styles.sectionHeading, { color: theme.text }]}>Children&apos;s privacy</Text>
            <Text style={[styles.paragraph, { color: theme.muted }]}>
              AIShort is not directed at children under 13 and does not knowingly collect personal
              data from children.
            </Text>
          </View>

          <View style={[styles.card, { backgroundColor: theme.card }]}>
            <Text style={[styles.sectionHeading, { color: theme.text }]}>Questions & Contact</Text>
            <Text style={[styles.paragraph, { color: theme.muted }]}>
              Have questions, feedback or data requests regarding privacy? Contact our team directly
              at:
            </Text>
            <Pressable
              onPress={openEmail}
              style={[styles.contactButton, { backgroundColor: theme.chip }]}
              accessibilityRole="button"
              accessibilityLabel="Contact privacy team"
            >
              <Ionicons name="mail-outline" size={18} color={theme.accent} />
              <Text style={[styles.contactEmail, { color: theme.accent }]}>
                {config.supportEmail}
              </Text>
            </Pressable>
          </View>

          {/* Footer Close Button */}
          <Pressable
            onPress={onClose}
            style={[styles.doneButton, { backgroundColor: theme.accent }]}
            accessibilityRole="button"
            accessibilityLabel="Done reviewing privacy policy"
          >
            <Text style={[styles.doneButtonText, { color: theme.accentText }]}>Done</Text>
          </Pressable>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  closeButton: {
    padding: 4,
    borderRadius: 16,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 12,
  },
  lead: {
    fontSize: 13,
    marginBottom: 4,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    gap: 6,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 2,
  },
  paragraph: {
    fontSize: 14,
    lineHeight: 20,
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  contactEmail: {
    fontSize: 14,
    fontWeight: '600',
  },
  doneButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 8,
  },
  doneButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
