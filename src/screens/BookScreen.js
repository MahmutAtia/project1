import React, { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text } from 'react-native';
import { themes } from '../theme/colors';

// Keeping dummy text for now
const DUMMY_TEXT = `Call me Ishmael. Some years ago—never mind how long precisely—having little or no money in my purse, and nothing particular to interest me on shore, I thought I would sail about a little and see the watery part of the world.`;

export default function BookScreen() {
  const [currentTheme, setCurrentTheme] = useState('sepia');
  const activeColors = themes[currentTheme];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: activeColors.background }]}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: activeColors.text }]}>
          Moby Dick
        </Text>
        <Text style={[styles.paragraph, { color: activeColors.text }]}>
          {DUMMY_TEXT}
        </Text>
        <Text style={[styles.paragraph, { color: activeColors.text }]}>
          {DUMMY_TEXT}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  title: {
    fontFamily: 'Merriweather_700Bold', // Uses the font loaded in _layout
    fontSize: 32,
    marginBottom: 24,
    textAlign: 'center',
  },
  paragraph: {
    fontFamily: 'Merriweather_400Regular',
    fontSize: 18,
    lineHeight: 30,
    marginBottom: 20,
    textAlign: 'justify',
  },
});