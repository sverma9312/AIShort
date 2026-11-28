import React from 'react';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react-native';
import { Linking } from 'react-native';
import SettingsScreen from '../settings';

jest.mock('@/components/FeedbackModal', () => ({
  FeedbackModal: () => null,
}));

jest.mock('@/components/PrivacyModal', () => ({
  PrivacyModal: () => null,
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

jest.mock('@/lib/settings', () => ({
  useSettings: () => ({
    settings: {
      theme: 'dynamic',
      categories: ['models', 'research', 'products'],
      notifications: false,
      analytics: true,
    },
    update: jest.fn(),
    toggleCategory: jest.fn(),
  }),
}));

jest.mock('@/lib/feed', () => ({
  useFeed: () => ({
    cards: [],
    checkedAt: null,
  }),
}));

jest.mock('@/lib/readHistory', () => ({
  useReadHistory: () => ({
    resetReadHistory: jest.fn(),
  }),
}));

jest.mock('@/lib/theme', () => ({
  useTheme: () => ({
    background: '#0B0F19',
    card: '#161F30',
    text: '#F8FAFC',
    muted: '#94A3B8',
    border: '#1E293B',
    accent: '#6366F1',
    accentText: '#FFFFFF',
    chip: '#1E293B',
  }),
}));

jest.mock('@/lib/push', () => ({
  registerForPushNotifications: jest.fn(),
  syncTopStoryNotifications: jest.fn(),
  unregisterFromPushNotifications: jest.fn(),
}));

jest.mock('@/lib/telemetry', () => ({
  track: jest.fn(),
}));

describe('SettingsScreen - Social Media Links', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('renders Follow us on social media section with Instagram and YouTube buttons', async () => {
    const { getByText, getByTestId } = await render(<SettingsScreen />);

    expect(getByText('FOLLOW US')).toBeTruthy();
    expect(getByText('Follow us on social media')).toBeTruthy();
    expect(getByTestId('social-instagram')).toBeTruthy();
    expect(getByTestId('social-youtube')).toBeTruthy();
  });

  it('handles clicking Instagram link', async () => {
    const canOpenSpy = jest.spyOn(Linking, 'canOpenURL').mockResolvedValue(false);
    const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(true as never);

    const { getByTestId } = await render(<SettingsScreen />);
    const instaBtn = getByTestId('social-instagram');

    fireEvent.press(instaBtn);

    await waitFor(() => {
      expect(canOpenSpy).toHaveBeenCalledWith('instagram://user?username=aishortapp');
      expect(openSpy).toHaveBeenCalledWith('https://www.instagram.com/aishortapp');
    });
  });

  it('handles clicking YouTube link', async () => {
    const canOpenSpy = jest.spyOn(Linking, 'canOpenURL').mockResolvedValue(false);
    const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(true as never);

    const { getByTestId } = await render(<SettingsScreen />);
    const ytBtn = getByTestId('social-youtube');

    fireEvent.press(ytBtn);

    await waitFor(() => {
      expect(canOpenSpy).toHaveBeenCalledWith('vnd.youtube://www.youtube.com/@aishortapp');
      expect(openSpy).toHaveBeenCalledWith('https://www.youtube.com/@aishortapp');
    });
  });
});
