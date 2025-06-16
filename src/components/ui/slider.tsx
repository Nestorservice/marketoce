import * as React from 'react';
import { View, StyleSheet, ViewProps } from 'react-native';

const cn = (...args: any[]) => Object.assign({}, ...args);

interface SkeletonProps extends ViewProps {
  children?: React.ReactNode;
}

const Skeleton: React.FC<SkeletonProps> = ({ style, children, ...props }) => {
  return (
    <View
      style={[styles.skeleton, style]}
      {...props}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: '#e5e7eb', // bg-muted
    borderRadius: 6, // rounded-md
    opacity: 0.7, // Simulate animate-pulse effect
  },
});

export { Skeleton };