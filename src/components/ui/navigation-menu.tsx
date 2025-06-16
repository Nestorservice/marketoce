import * as React from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  Pressable,
  ViewProps,
  TouchableOpacityProps,
  TextProps,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons'; // Using MaterialIcons instead of lucide-react

const cn = (...args: any[]) => Object.assign({}, ...args);

const navigationMenuTriggerStyle = {
  base: {
    flexDirection: 'row',
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
  },
  active: {
    backgroundColor: '#f3f4f6',
  },
};

interface NavigationMenuProps extends ViewProps {
  children: React.ReactNode;
}

const NavigationMenu = React.forwardRef<View, NavigationMenuProps>(
  ({ style, children, ...props }, ref) => {
    const [activeIndex, setActiveIndex] = React.useState<number | null>(null);

    return (
      <View
        ref={ref}
        style={[styles.root, style]}
        {...props}
      >
        <NavigationMenuContext.Provider value={{ activeIndex, setActiveIndex }}>
          {children}
          <NavigationMenuViewport />
        </NavigationMenuContext.Provider>
      </View>
    );
  }
);
NavigationMenu.displayName = 'NavigationMenu';

const NavigationMenuList = React.forwardRef<View, ViewProps>(
  ({ style, ...props }, ref) => (
    <View
      ref={ref}
      style={[styles.list, style]}
      {...props}
    />
  )
);
NavigationMenuList.displayName = 'NavigationMenuList';

const NavigationMenuItem: React.FC<ViewProps> = ({ children, ...props }) => (
  <View {...props}>{children}</View>
);

interface NavigationMenuTriggerProps extends TouchableOpacityProps {
  index?: number;
}

const NavigationMenuTrigger = React.forwardRef<TouchableOpacity, NavigationMenuTriggerProps>(
  ({ style, children, index, ...props }, ref) => {
    const { activeIndex, setActiveIndex } = React.useContext(NavigationMenuContext);
    const isActive = index === activeIndex;
    const rotateAnim = React.useRef(new Animated.Value(isActive ? 180 : 0)).current;

    React.useEffect(() => {
      Animated.timing(rotateAnim, {
        toValue: isActive ? 180 : 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }, [isActive]);

    return (
      <TouchableOpacity
        ref={ref}
        style={[styles.trigger, isActive && styles.triggerActive, style]}
        activeOpacity={0.7}
        onPress={() => setActiveIndex(isActive ? null : index)}
        {...props}
      >
        <Text style={styles.triggerText}>{children}</Text>
        <Animated.View style={{ transform: [{ rotate: rotateAnim.interpolate({ inputRange: [0, 180], outputRange: ['0deg', '180deg'] }) }] }}>
          <MaterialIcons name="keyboard-arrow-down" size={12} color="#1f2937" />
        </Animated.View>
      </TouchableOpacity>
    );
  }
);
NavigationMenuTrigger.displayName = 'NavigationMenuTrigger';

interface NavigationMenuContentProps extends ViewProps {
  children: React.ReactNode;
}

const NavigationMenuContent = React.forwardRef<View, NavigationMenuContentProps>(
  ({ style, children, ...props }, ref) => {
    const { activeIndex } = React.useContext(NavigationMenuContext);
    const fadeAnim = React.useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
      Animated.timing(fadeAnim, {
        toValue: activeIndex !== null ? 1 : 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }, [activeIndex]);

    if (activeIndex === null) return null;

    return (
      <Animated.View
        ref={ref}
        style={[styles.content, { opacity: fadeAnim }, style]}
        {...props}
      >
        {children}
      </Animated.View>
    );
  }
);
NavigationMenuContent.displayName = 'NavigationMenuContent';

const NavigationMenuLink: React.FC<TextProps> = ({ children, style, ...props }) => (
  <Text style={[styles.link, style]} {...props}>
    {children}
  </Text>
);

const NavigationMenuViewport = React.forwardRef<View, ViewProps>(
  ({ style, ...props }, ref) => {
    const { activeIndex } = React.useContext(NavigationMenuContext);
    const scaleAnim = React.useRef(new Animated.Value(0.95)).current;

    React.useEffect(() => {
      Animated.timing(scaleAnim, {
        toValue: activeIndex !== null ? 1 : 0.95,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }, [activeIndex]);

    if (activeIndex === null) return null;

    return (
      <Animated.View
        ref={ref}
        style={[styles.viewport, { transform: [{ scale: scaleAnim }] }, style]}
        {...props}
      />
    );
  }
);
NavigationMenuViewport.displayName = 'NavigationMenuViewport';

const NavigationMenuIndicator = React.forwardRef<View, ViewProps>(
  ({ style, ...props }, ref) => {
    const { activeIndex } = React.useContext(NavigationMenuContext);
    const fadeAnim = React.useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
      Animated.timing(fadeAnim, {
        toValue: activeIndex !== null ? 1 : 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }, [activeIndex]);

    if (activeIndex === null) return null;

    return (
      <Animated.View
        ref={ref}
        style={[styles.indicator, { opacity: fadeAnim }, style]}
        {...props}
      >
        <View style={styles.indicatorDot} />
      </Animated.View>
    );
  }
);
NavigationMenuIndicator.displayName = 'NavigationMenuIndicator';

interface NavigationMenuContextType {
  activeIndex: number | null;
  setActiveIndex: (index: number | null) => void;
}

const NavigationMenuContext = React.createContext<NavigationMenuContextType>({
  activeIndex: null,
  setActiveIndex: () => {},
});

const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    maxWidth: 'max-content',
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  list: {
    flexDirection: 'row',
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  trigger: {
    flexDirection: 'row',
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  triggerActive: {
    backgroundColor: '#f3f4f6',
  },
  triggerText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
    marginRight: 4,
  },
  content: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  link: {
    fontSize: 14,
    color: '#1f2937',
  },
  viewport: {
    marginTop: 6,
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    overflow: 'hidden',
  },
  indicator: {
    height: 6,
    alignItems: 'center',
    justifyContent: 'flex-end',
    zIndex: 1,
  },
  indicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 1,
    backgroundColor: '#d1d5db',
    transform: [{ rotate: '45deg' }],
    marginTop: 2,
  },
});

export {
  navigationMenuTriggerStyle,
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuContent,
  NavigationMenuTrigger,
  NavigationMenuLink,
  NavigationMenuIndicator,
  NavigationMenuViewport,
};