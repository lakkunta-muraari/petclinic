import React, { useEffect } from 'react';
import { View, StyleSheet, ViewStyle, Dimensions } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withRepeat, 
  withTiming, 
  Easing,
  interpolate
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/theme';

const { width } = Dimensions.get('window');

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width: w = '100%',
  height = 20,
  borderRadius = 8,
  style,
}) => {
  const shimmerPos = useSharedValue(-1);

  useEffect(() => {
    shimmerPos.value = withRepeat(
      withTiming(1, { duration: 1500, easing: Easing.bezier(0.4, 0, 0.2, 1) }),
      -1,
      false
    );
  }, []);

  const shimmerStyle = useAnimatedStyle(() => ({
    ...StyleSheet.absoluteFill,
    transform: [{ translateX: interpolate(shimmerPos.value, [-1, 1], [-width, width]) }],
  }));

  return (
    <View
      style={[
        { 
          width: w as any, 
          height, 
          borderRadius, 
          backgroundColor: '#E5E7EB', 
          overflow: 'hidden',
          position: 'relative'
        },
        style,
      ]}
    >
      <Animated.View style={shimmerStyle}>
        <LinearGradient
          colors={['transparent', 'rgba(255,255,255,0.4)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{ flex: 1 }}
        />
      </Animated.View>
    </View>
  );
};

export const PetCardSkeleton: React.FC = () => (
  <View style={styles.card}>
    <Skeleton height={140} borderRadius={16} />
    <View style={{ padding: 12, gap: 10 }}>
      <Skeleton height={18} width="80%" />
      <Skeleton height={14} width="50%" />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
        <Skeleton height={14} width="30%" />
        <Skeleton height={24} width={24} borderRadius={12} />
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    flex: 1,
    margin: 4,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
});
