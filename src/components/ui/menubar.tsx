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
import { Ionicons } from '@expo/vector-icons'; // Using Ionicons for icons as a replacement for lucide-react

const cn = (...args: any[]) => Object.assign({}, ...args);

const MenubarMenu: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <>{children}</>
);

const MenubarGroup: React.FC<ViewProps> = ({ children, ...props }) => (
  <View {...props}>{children}</View>
);

const MenubarPortal: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <>{children}</>
);

const MenubarSub: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <>{children}</>
);

const MenubarRadioGroup: React.FC<ViewProps> = ({ children, ...props }) => (
  <View {...props}>{children}</View>
);

interface MenubarProps extends ViewProps {
  children: React.ReactNode;
}

const Menubar = React.forwardRef<View, MenubarProps>(
  ({ style, children, ...props }, ref) => (
    <View
      ref={ref}
      style={[styles.menubar, style]}
      {...props}
    >
      {children}
    </View>
  )
);
Menubar.displayName = 'Menubar';

const MenubarTrigger = React.forwardRef<TouchableOpacity, TouchableOpacityProps>(
  ({ style, children, ...props }, ref) => (
    <TouchableOpacity
      ref={ref}
      style={[styles.trigger, style]}
      activeOpacity={0.7}
      {...props}
    >
      <Text style={styles.triggerText}>{children}</Text>
    </TouchableOpacity>
  )
);
MenubarTrigger.displayName = 'MenubarTrigger';

interface MenubarSubTriggerProps extends TouchableOpacityProps {
  inset?: boolean;
}

const MenubarSubTrigger = React.forwardRef<TouchableOpacity, MenubarSubTriggerProps>(
  ({ style, children, inset, ...props }, ref) => (
    <TouchableOpacity
      ref={ref}
      style={[styles.subTrigger, inset && styles.inset, style]}
      activeOpacity={0.7}
      {...props}
    >
      <Text style={styles.subTriggerText}>{children}</Text>
      <Ionicons name="chevron-forward" size={16} color="#4b5563" style={styles.chevron} />
    </TouchableOpacity>
  )
);
MenubarSubTrigger.displayName = 'MenubarSubTrigger';

interface MenubarSubContentProps extends ViewProps {
  children: React.ReactNode;
}

const MenubarSubContent = React.forwardRef<View, MenubarSubContentProps>(
  ({ style, children, ...props }, ref) => {
    const fadeAnim = React.useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }, []);

    return (
      <Animated.View
        ref={ref}
        style={[styles.subContent, { opacity: fadeAnim }, style]}
        {...props}
      >
        {children}
      </Animated.View>
    );
  }
);
MenubarSubContent.displayName = 'MenubarSubContent';

interface MenubarContentProps extends ViewProps {
  align?: 'start' | 'center' | 'end';
  alignOffset?: number;
  sideOffset?: number;
}

const MenubarContent = React.forwardRef<View, MenubarContentProps>(
  ({ style, children, align = 'start', alignOffset = -4, sideOffset = 8, ...props }, ref) => {
    const fadeAnim = React.useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }, []);

    const alignStyles = {
      start: { left: alignOffset },
      center: { alignSelf: 'center', marginLeft: alignOffset },
      end: { alignSelf: 'flex-end', marginRight: alignOffset },
    };

    return (
      <Animated.View
        ref={ref}
        style={[styles.content, { marginTop: sideOffset, opacity: fadeAnim }, alignStyles[align], style]}
        {...props}
      >
        {children}
      </Animated.View>
    );
  }
);
MenubarContent.displayName = 'MenubarContent';

interface MenubarItemProps extends TouchableOpacityProps {
  inset?: boolean;
}

const MenubarItem = React.forwardRef<TouchableOpacity, MenubarItemProps>(
  ({ style, inset, children, ...props }, ref) => (
    <TouchableOpacity
      ref={ref}
      style={[styles.item, inset && styles.inset, style]}
      activeOpacity={0.7}
      {...props}
    >
      <Text style={styles.itemText}>{children}</Text>
    </TouchableOpacity>
  )
);
MenubarItem.displayName = 'MenubarItem';

interface MenubarCheckboxItemProps extends TouchableOpacityProps {
  checked?: boolean;
}

const MenubarCheckboxItem = React.forwardRef<TouchableOpacity, MenubarCheckboxItemProps>(
  ({ style, children, checked, ...props }, ref) => (
    <TouchableOpacity
      ref={ref}
      style={[styles.checkboxItem, style]}
      activeOpacity={0.7}
      {...props}
    >
      <View style={styles.checkboxIndicator}>
        {checked && <Ionicons name="checkmark" size={16} color="#1f2937" />}
      </View>
      <Text style={styles.checkboxItemText}>{children}</Text>
    </TouchableOpacity>
  )
);
MenubarCheckboxItem.displayName = 'MenubarCheckboxItem';

interface MenubarRadioItemProps extends TouchableOpacityProps {
  value: string;
}

const MenubarRadioItem = React.forwardRef<TouchableOpacity, MenubarRadioItemProps>(
  ({ style, children, ...props }, ref) => (
    <TouchableOpacity
      ref={ref}
      style={[styles.radioItem, style]}
      activeOpacity={0.7}
      {...props}
    >
      <View style={styles.radioIndicator}>
        <View style={styles.radioDot} />
      </View>
      <Text style={styles.radioItemText}>{children}</Text>
    </TouchableOpacity>
  )
);
MenubarRadioItem.displayName = 'MenubarRadioItem';

interface MenubarLabelProps extends TextProps {
  inset?: boolean;
}

const MenubarLabel = React.forwardRef<Text, MenubarLabelProps>(
  ({ style, inset, ...props }, ref) => (
    <Text
      ref={ref}
      style={[styles.label, inset && styles.inset, style]}
      {...props}
    />
  )
);
MenubarLabel.displayName = 'MenubarLabel';

const MenubarSeparator = React.forwardRef<View, ViewProps>(
  ({ style, ...props }, ref) => (
    <View
      ref={ref}
      style={[styles.separator, style]}
      {...props}
    />
  )
);
MenubarSeparator.displayName = 'MenubarSeparator';

const MenubarShortcut = ({ style, children, ...props }: TextProps) => (
  <Text
    style={[styles.shortcut, style]}
    {...props}
  >
    {children}
  </Text>
);
MenubarShortcut.displayName = 'MenubarShortcut';

const styles = StyleSheet.create({
  menubar: {
    flexDirection: 'row',
    height: 40,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
    padding: 4,
    borderRadius: 6,
  },
  trigger: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  triggerText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
  },
  subTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 4,
  },
  subTriggerText: {
    fontSize: 14,
    color: '#1f2937',
  },
  chevron: {
    marginLeft: 'auto',
  },
  subContent: {
    minWidth: 128,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    padding: 4,
    borderRadius: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 50,
  },
  content: {
    minWidth: 192,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    padding: 4,
    borderRadius: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 50,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 4,
  },
  itemText: {
    fontSize: 14,
    color: '#1f2937',
  },
  checkboxItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingRight: 8,
    paddingLeft: 32,
    borderRadius: 4,
  },
  checkboxItemText: {
    fontSize: 14,
    color: '#1f2937',
  },
  checkboxIndicator: {
    position: 'absolute',
    left: 8,
    width: 14,
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingRight: 8,
    paddingLeft: 32,
    borderRadius: 4,
  },
  radioItemText: {
    fontSize: 14,
    color: '#1f2937',
  },
  radioIndicator: {
    position: 'absolute',
    left: 8,
    width: 14,
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#1f2937',
  },
  label: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  separator: {
    marginVertical: 4,
    height: 1,
    backgroundColor: '#e5e7eb',
    marginHorizontal: -4,
  },
  shortcut: {
    marginLeft: 'auto',
    fontSize: 12,
    color: '#6b7280',
  },
  inset: {
    paddingLeft: 32,
  },
});

export {
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarItem,
  MenubarSeparator,
  MenubarLabel,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarPortal,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarGroup,
  MenubarSub,
  MenubarShortcut,
};