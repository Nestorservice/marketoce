import * as React from 'react';
import { ScrollView, View, StyleSheet, ScrollViewProps, ViewProps } from 'react-native';

const cn = (...args: any[]) => Object.assign({}, ...args);

interface ScrollAreaProps extends ScrollViewProps {
  children: React.ReactNode;
}

const ScrollArea = React.forwardRef<ScrollView, ScrollAreaProps>(
  ({ style, children, ...props }, ref) => (
    <ScrollView
      ref={ref}
      style={[styles.root, style]}
      showsVerticalScrollIndicator={true}
      showsHorizontalScrollIndicator={true}
      {...props}
    >
      <View style={styles.viewport}>{children}</View>
    </ScrollView>
  )
);
ScrollArea.displayName = 'ScrollArea';

interface ScrollBarProps extends ViewProps {
  orientation?: 'vertical' | 'horizontal';
}

const ScrollBar = React.forwardRef<View, ScrollBarProps>(
  ({ style, orientation = 'vertical', ...props }, ref) => (
    <View
      ref={ref}
      style={[
        styles.scrollbar,
        orientation === 'vertical' ? styles.scrollbarVertical : styles.scrollbarHorizontal,
        style,
      ]}
      {...props}
    >
      <View style={styles.thumb} />
    </View>
  )
);
ScrollBar.displayName = 'ScrollBar';

const styles = StyleSheet.create({
  root: {
    flex: 1,
    overflow: 'hidden',
  },
  viewport: {
    width: '100%',
    height: '100%',
  },
  scrollbar: {
    position: 'absolute',
    backgroundColor: 'transparent',
  },
  scrollbarVertical: {
    right: 0,
    top: 0,
    height: '100%',
    width: 10,
    padding: 1,
  },
  scrollbarHorizontal: {
    bottom: 0,
    left: 0,
    width: '100%',
    height: 10,
    padding: 1,
    flexDirection: 'column',
  },
  thumb: {
    flex: 1,
    backgroundColor: '#d1d5db', // bg-border
    borderRadius: 9999, // rounded-full
  },
});

export { ScrollArea, ScrollBar };