import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radii } from '@/theme/theme';

interface ProgressBarProps {
  progress: number; // 0 - 1
  color?: string;
  height?: number;
}

export function ProgressBar({
  progress,
  color = colors.primary,
  height = 8,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));

  return (
    <View style={[styles.track, { height }]}>
      <View
        style={[
          styles.fill,
          {
            width: `${Math.round(clamped * 100)}%`,
            backgroundColor: color,
            height,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    backgroundColor: colors.surfaceElevated,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: radii.pill,
  },
});
