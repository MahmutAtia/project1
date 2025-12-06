import { IconSymbol } from '@/components/ui/icon-symbol';
import { READING_THEMES } from '@/constants/typography';
import { useSettingsStore } from '@/store/settings';
import Slider from '@react-native-community/slider';
import React from 'react';
import {
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

export default function SettingsScreen() {
  const { settings, updateSettings, updateTheme, resetSettings } = useSettingsStore();

  const ThemeButton = ({ 
    themeName, 
    themeData 
  }: { 
    themeName: 'light' | 'dark' | 'sepia' | 'night';
    themeData: typeof READING_THEMES.light;
  }) => (
    <TouchableOpacity
      style={[
        styles.themeButton,
        { backgroundColor: themeData.backgroundColor },
        settings.theme === themeName && styles.themeButtonActive,
      ]}
      onPress={() => updateTheme(themeName)}
    >
      <Text style={[styles.themeButtonText, { color: themeData.textColor }]}>
        {themeData.name}
      </Text>
      {settings.theme === themeName && (
        <IconSymbol name="checkmark.circle.fill" size={20} color={themeData.textColor} />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* Reading Theme */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reading Theme</Text>
          <View style={styles.themeGrid}>
            {Object.entries(READING_THEMES).map(([key, theme]) => (
              <ThemeButton 
                key={key} 
                themeName={key as any} 
                themeData={theme} 
              />
            ))}
          </View>
        </View>

        {/* Typography */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Typography</Text>
          
          {/* Font Size */}
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Font Size</Text>
            <Text style={styles.settingValue}>{settings.fontSize}</Text>
          </View>
          <Slider
            style={styles.slider}
            minimumValue={12}
            maximumValue={28}
            step={1}
            value={settings.fontSize}
            onValueChange={(value: number) => updateSettings({ fontSize: value })}
            minimumTrackTintColor="#007AFF"
            maximumTrackTintColor="#E0E0E0"
          />

          {/* Line Height */}
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Line Height</Text>
            <Text style={styles.settingValue}>{settings.lineHeight.toFixed(1)}</Text>
          </View>
          <Slider
            style={styles.slider}
            minimumValue={1.2}
            maximumValue={2.2}
            step={0.1}
            value={settings.lineHeight}
            onValueChange={(value: number) => updateSettings({ lineHeight: value })}
            minimumTrackTintColor="#007AFF"
            maximumTrackTintColor="#E0E0E0"
          />

          {/* Font Family */}
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Font Family</Text>
            <TouchableOpacity
              style={styles.button}
              onPress={() => updateSettings({
                fontFamily: settings.fontFamily === 'Merriweather' ? 'System' : 'Merriweather'
              })}
            >
              <Text style={styles.buttonText}>{settings.fontFamily}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Reading Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reading Preferences</Text>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Tap to Turn Page</Text>
            <Switch
              value={settings.tapToTurnPage}
              onValueChange={(value) => updateSettings({ tapToTurnPage: value })}
            />
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Page Transition</Text>
            <TouchableOpacity
              style={styles.button}
              onPress={() => {
                const transitions: ('slide' | 'fade' | 'curl')[] = ['slide', 'fade', 'curl'];
                const currentIndex = transitions.indexOf(settings.pageTransition);
                const nextIndex = (currentIndex + 1) % transitions.length;
                updateSettings({ pageTransition: transitions[nextIndex] });
              }}
            >
              <Text style={styles.buttonText}>{settings.pageTransition}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Translation */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Translation</Text>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Target Language</Text>
            <Text style={styles.settingValue}>{settings.translationLanguage.toUpperCase()}</Text>
          </View>
        </View>

        {/* AI Assistant */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI Assistant</Text>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Provider</Text>
            <TouchableOpacity
              style={styles.button}
              onPress={() => updateSettings({
                aiProvider: settings.aiProvider === 'gemini' ? 'openai' : 'gemini'
              })}
            >
              <Text style={styles.buttonText}>{settings.aiProvider}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Reset */}
        <TouchableOpacity 
          style={styles.resetButton}
          onPress={resetSettings}
        >
          <Text style={styles.resetButtonText}>Reset to Defaults</Text>
        </TouchableOpacity>

        <View style={styles.spacer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  content: {
    flex: 1,
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 16,
  },
  themeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  themeButton: {
    flex: 1,
    minWidth: '45%',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  themeButtonActive: {
    borderColor: '#007AFF',
  },
  themeButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  settingLabel: {
    fontSize: 16,
    color: '#1a1a1a',
  },
  settingValue: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  slider: {
    width: '100%',
    height: 40,
  },
  button: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  resetButton: {
    marginHorizontal: 20,
    marginTop: 32,
    padding: 16,
    backgroundColor: '#FF3B30',
    borderRadius: 12,
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  spacer: {
    height: 40,
  },
});
