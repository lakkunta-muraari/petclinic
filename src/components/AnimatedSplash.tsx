import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, Image } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  withSequence, 
  withDelay, 
  Easing,
  runOnJS,
  withRepeat,
  interpolate,
  interpolateColor,
  withSpring
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as SplashScreen from 'expo-splash-screen';

const { width, height } = Dimensions.get('window');

interface AnimatedSplashProps {
  onFinish: () => void;
}

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const CHAR_HEIGHT = 50;

const RollingChar = ({ targetChar, delay }: { targetChar: string, delay: number }) => {
  const scrollY = useSharedValue(0);
  const opacity = useSharedValue(0);
  
  const [sequence] = useState(() => {
    const seq = [];
    for (let i = 0; i < 12; i++) {
      seq.push(CHARS[Math.floor(Math.random() * CHARS.length)]);
    }
    seq.push(targetChar);
    return seq;
  });

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 400 }));
    scrollY.value = withDelay(
      delay, 
      withSpring(-(sequence.length - 1) * CHAR_HEIGHT, { 
        damping: 14, 
        stiffness: 100, 
        mass: 1 
      })
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    height: CHAR_HEIGHT,
    transform: [{ translateY: scrollY.value }],
    opacity: opacity.value,
  }));

  return (
    <View style={styles.charContainer}>
      <Animated.View style={style}>
        {sequence.map((char, index) => (
          <Text key={index} style={styles.charText}>{char}</Text>
        ))}
      </Animated.View>
    </View>
  );
};

const Particle = ({ delay, icon }: { delay: number; icon: string }) => {
  const y = useSharedValue(height + 50);
  const x = useSharedValue(Math.random() * width);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(Math.random() * 0.4 + 0.2);

  useEffect(() => {
    y.value = withDelay(delay, withRepeat(withTiming(-100, { duration: 7000, easing: Easing.linear }), -1, false));
    opacity.value = withDelay(delay, withRepeat(withSequence(withTiming(0.3, { duration: 1500 }), withTiming(0, { duration: 4500 })), -1, false));
  }, []);

  const style = useAnimatedStyle(() => ({
    position: 'absolute',
    top: y.value,
    left: x.value,
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={style}>
      <Ionicons name={icon as any} size={24} color="rgba(255,255,255,0.2)" />
    </Animated.View>
  );
};

export const AnimatedSplash: React.FC<AnimatedSplashProps> = ({ onFinish }) => {
  const phase = useSharedValue(0); 
  const logoSwing = useSharedValue(0);
  const logoScale = useSharedValue(0.8);
  const glowOpacity = useSharedValue(0);
  const bgOpacity = useSharedValue(1);
  const progress = useSharedValue(0);

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});

    const phaseTimeout = setTimeout(() => {
      phase.value = withTiming(1, { duration: 1200, easing: Easing.bezier(0.4, 0, 0.2, 1) });
      logoScale.value = withSpring(1.1, { damping: 10, stiffness: 80 });
      
      logoSwing.value = withRepeat(
        withSequence(
          withTiming(5, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
          withTiming(-5, { duration: 1500, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );

      glowOpacity.value = withRepeat(
        withSequence(
          withTiming(0.6, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.3, { duration: 2000, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );

      progress.value = withTiming(1, { duration: 3500 });
    }, 1000);

    const finishTimeout = setTimeout(() => {
      bgOpacity.value = withTiming(0, { duration: 800 }, () => {
        runOnJS(onFinish)();
      });
    }, 6000);

    return () => {
      clearTimeout(phaseTimeout);
      clearTimeout(finishTimeout);
    };
  }, []);

  const containerStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(phase.value, [0, 0.5], ['#FFFFFF', '#4F46E5']),
    opacity: bgOpacity.value,
  }));

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: phase.value,
  }));

  const logoStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: logoScale.value },
      { rotate: `${logoSwing.value}deg` }
    ],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value * phase.value,
    transform: [{ scale: interpolate(glowOpacity.value, [0.3, 0.6], [1, 1.2]) }],
  }));

  const progressBarStyle = useAnimatedStyle(() => ({
    width: progress.value * (width * 0.7),
    opacity: interpolate(phase.value, [0.4, 0.8], [0, 1]),
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: phase.value,
  }));

  const appName = "PETCLINIC";
  const icons = ['paw', 'heart', 'star', 'sunny'];

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      <Animated.View style={[StyleSheet.absoluteFill, overlayStyle]}>
        <LinearGradient colors={['#4F46E5', '#7C3AED', '#C026D3']} style={StyleSheet.absoluteFill} />
        {[...Array(20)].map((_, i) => (
          <Particle key={i} delay={i * 201} icon={icons[i % icons.length]} />
        ))}
      </Animated.View>

      <View style={styles.content}>
        <Animated.View style={[styles.logoGlow, glowStyle]} />
        <Animated.View style={logoStyle}>
          <View style={styles.glassCard}>
            <Image 
              source={require('../../assets/app-logo.png')} 
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
        </Animated.View>
        
        <View style={styles.textContainer}>
          <View style={styles.rollingRow}>
            {appName.split('').map((char, i) => (
              <RollingChar key={i} targetChar={char} delay={1500 + i * 80} />
            ))}
          </View>
          
          <Animated.View style={[styles.taglineRow, taglineStyle]}>
            <View style={styles.dash} />
            <Text style={styles.tagline}>ELITE PET CARE SERVICES</Text>
            <View style={styles.dash} />
          </Animated.View>
        </View>
      </View>

      <View style={styles.footer}>
        <Animated.View style={[styles.progressBarBg, progressBarStyle]}>
          <View style={styles.progressBarFill} />
        </Animated.View>
        <Animated.Text style={[styles.footerText, taglineStyle]}>
          Securely loading clinical data
        </Animated.Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    zIndex: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoGlow: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  glassCard: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  textContainer: {
    marginTop: 40,
    alignItems: 'center',
    height: 80,
  },
  rollingRow: {
    flexDirection: 'row',
    height: CHAR_HEIGHT,
    overflow: 'hidden',
  },
  charContainer: {
    height: CHAR_HEIGHT,
    width: 32,
    alignItems: 'center',
  },
  charText: {
    fontSize: 44,
    fontWeight: '900',
    color: '#FFFFFF',
    height: CHAR_HEIGHT,
    lineHeight: CHAR_HEIGHT,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 10,
  },
  taglineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 10,
  },
  tagline: {
    fontSize: 9,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 4,
  },
  dash: {
    width: 15,
    height: 1.5,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  footer: {
    position: 'absolute',
    bottom: 80,
    alignItems: 'center',
  },
  progressBarBg: {
    width: width * 0.7,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 2,
    marginBottom: 16,
    overflow: 'hidden',
  },
  progressBarFill: {
    width: '100%',
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
  },
  footerText: {
    fontSize: 8,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
});

