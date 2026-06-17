import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, Dimensions, TouchableOpacity, FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '../../src/constants/theme';
import { Button } from '../../src/components/ui/Button';

const { width, height } = Dimensions.get('window');

const SLIDES = [
  {
    emoji: '🐾',
    title: 'Discover Pets Nearby',
    subtitle: 'Find adorable cats, dogs, and more waiting to brighten your day',
    gradient: ['#6366F1', '#8B5CF6'] as const,
    accent: '#A855F7',
  },
  {
    emoji: '📅',
    title: 'Book Sessions Easily',
    subtitle: 'Schedule interaction sessions with pets for stress relief and companionship',
    gradient: ['#EC4899', '#F472B6'] as const,
    accent: '#FB7185',
  },
  {
    emoji: '💬',
    title: 'Chat with Owners',
    subtitle: 'Connect directly with pet owners, share preferences, and plan your visit',
    gradient: ['#14B8A6', '#2DD4BF'] as const,
    accent: '#5EEAD4',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const colors = useTheme();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatRef = useRef<FlatList>(null);

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      flatRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    } else {
      router.replace('/(auth)/login');
    }
  };

  const renderSlide = ({ item, index }: { item: typeof SLIDES[0]; index: number }) => (
    <View style={[styles.slide, { width }]}>
      <LinearGradient
        colors={[item.gradient[0], item.gradient[1]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.slideGradient}
      >
        {/* Decorative elements */}
        <View style={[styles.deco, styles.deco1, { backgroundColor: item.accent + '30' }]} />
        <View style={[styles.deco, styles.deco2, { backgroundColor: item.accent + '20' }]} />
        <View style={[styles.deco, styles.deco3, { borderColor: item.accent + '25' }]} />

        <View style={styles.emojiContainer}>
          <View style={[styles.emojiRing, { borderColor: 'rgba(255,255,255,0.2)' }]}>
            <View style={[styles.emojiInner, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
              <Text style={styles.emoji}>{item.emoji}</Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.textContent}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{item.title}</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{item.subtitle}</Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SafeAreaView style={{ flex: 1 }}>
        {/* Skip button */}
        <TouchableOpacity style={styles.skipBtn} onPress={() => router.replace('/(auth)/login')}>
          <Text style={[styles.skipText, { color: colors.textTertiary }]}>Skip</Text>
        </TouchableOpacity>

        <FlatList
          ref={flatRef}
          data={SLIDES}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(_, i) => String(i)}
          renderItem={renderSlide}
          onMomentumScrollEnd={(e) => {
            setCurrentIndex(Math.round(e.nativeEvent.contentOffset.x / width));
          }}
        />

        {/* Bottom Controls */}
        <View style={styles.bottom}>
          {/* Dots */}
          <View style={styles.dotsRow}>
            {SLIDES.map((s, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  {
                    width: i === currentIndex ? 28 : 8,
                    backgroundColor: i === currentIndex ? SLIDES[currentIndex].gradient[0] : colors.border,
                  },
                ]}
              />
            ))}
          </View>

          <Button
            title={currentIndex === SLIDES.length - 1 ? "Let's Get Started 🚀" : 'Next'}
            onPress={handleNext}
            style={{ marginHorizontal: Spacing.xl }}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  skipBtn: { position: 'absolute', top: 60, right: 24, zIndex: 10 },
  skipText: { fontSize: Typography.fontSize.sm, fontWeight: '700' },

  slide: { flex: 1 },
  slideGradient: {
    flex: 0.6,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  deco: { position: 'absolute', borderRadius: 999 },
  deco1: { width: 220, height: 220, top: -40, right: -40 },
  deco2: { width: 160, height: 160, bottom: 20, left: -50 },
  deco3: { width: 120, height: 120, top: 60, right: 40, borderWidth: 3, backgroundColor: 'transparent' },

  emojiContainer: { alignItems: 'center', justifyContent: 'center' },
  emojiRing: {
    width: 160, height: 160, borderRadius: 80,
    borderWidth: 3, alignItems: 'center', justifyContent: 'center',
  },
  emojiInner: {
    width: 120, height: 120, borderRadius: 60,
    alignItems: 'center', justifyContent: 'center',
  },
  emoji: { fontSize: 56 },

  textContent: { flex: 0.4, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing['2xl'] },
  title: {
    fontSize: Typography.fontSize['2xl'], fontWeight: '900',
    textAlign: 'center',
    letterSpacing: -0.5, marginBottom: Spacing.md,
  },
  subtitle: {
    fontSize: Typography.fontSize.base,
    textAlign: 'center', lineHeight: 24, fontWeight: '500',
  },

  bottom: { paddingBottom: Spacing['2xl'] },
  dotsRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, marginBottom: Spacing.xl,
  },
  dot: { height: 8, borderRadius: 4 },
});
