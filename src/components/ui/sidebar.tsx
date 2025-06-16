import * as React from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  Modal,
  Pressable,
  ScrollView,
  Dimensions,
  ViewProps,
  TouchableOpacityProps,
  TextProps,
  ScrollViewProps,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons'; // Using MaterialIcons instead of lucide-react
import AsyncStorage from '@react-native-async-storage/async-storage'; // For persistent storage in React Native

const cn = (...args: any[]) => Object.assign({}, ...args);

const SIDEBAR_COOKIE_NAME = 'sidebar:state';
const SIDEBAR_WIDTH = 256; // 16rem in pixels (assuming 1rem = 16px)
const SIDEBAR_WIDTH_MOBILE = 288; // 18rem in pixels
const SIDEBAR_WIDTH_ICON = 48; // 3rem in pixels
const SIDEBAR_KEYBOARD_SHORTCUT = 'b';

// Hook to detect mobile device
const useIsMobile = () => {
  const [isMobile, setIsMobile] = React.useState(Dimensions.get('window').width <= 768);

  React.useEffect(() => {
    const handleResize = () => {
      setIsMobile(Dimensions.get('window').width <= 768);
    };
    Dimensions.addEventListener('change', handleResize);
    return () => {
      // Dimensions.removeEventListener is not needed in newer React Native versions
    };
  }, []);

  return isMobile;
};

type SidebarContext = {
  state: 'expanded' | 'collapsed';
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
};

const SidebarContext = React.createContext<SidebarContext | null>(null);

function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider.');
  }
  return context;
}

interface SidebarProviderProps extends ViewProps {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const SidebarProvider = React.forwardRef<View, SidebarProviderProps>(
  (
    {
      defaultOpen = true,
      open: openProp,
      onOpenChange: setOpenProp,
      style,
      children,
      ...props
    },
    ref
  ) => {
    const isMobile = useIsMobile();
    const [openMobile, setOpenMobile] = React.useState(false);
    const [_open, _setOpen] = React.useState(defaultOpen);
    const open = openProp ?? _open;

    const setOpen = React.useCallback(
      async (value: boolean | ((value: boolean) => boolean)) => {
        const openState = typeof value === 'function' ? value(open) : value;
        if (setOpenProp) {
          setOpenProp(openState);
        } else {
          _setOpen(openState);
        }
        // Save state to AsyncStorage
        try {
          await AsyncStorage.setItem(SIDEBAR_COOKIE_NAME, openState.toString());
        } catch (e) {
          console.error('Failed to save sidebar state:', e);
        }
      },
      [setOpenProp, open]
    );

    const toggleSidebar = React.useCallback(() => {
      return isMobile
        ? setOpenMobile((open) => !open)
        : setOpen((open) => !open);
    }, [isMobile, setOpen, setOpenMobile]);

    // Keyboard shortcut (simulated for React Native, might need accessibility support)
    React.useEffect(() => {
      // Note: Keyboard events are less common in React Native; consider using accessibility features or gestures
      // This is a placeholder for potential keyboard support in environments like tablets with keyboards
    }, [toggleSidebar]);

    const state = open ? 'expanded' : 'collapsed';

    const contextValue = React.useMemo<SidebarContext>(
      () => ({
        state,
        open,
        setOpen,
        isMobile,
        openMobile,
        setOpenMobile,
        toggleSidebar,
      }),
      [state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar]
    );

    return (
      <SidebarContext.Provider value={contextValue}>
        <View
          ref={ref}
          style={[styles.wrapper, style]}
          {...props}
        >
          {children}
        </View>
      </SidebarContext.Provider>
    );
  }
);
SidebarProvider.displayName = 'SidebarProvider';

interface SidebarProps extends ViewProps {
  side?: 'left' | 'right';
  variant?: 'sidebar' | 'floating' | 'inset';
  collapsible?: 'offcanvas' | 'icon' | 'none';
}

const Sidebar = React.forwardRef<View, SidebarProps>(
  (
    {
      side = 'left',
      variant = 'sidebar',
      collapsible = 'offcanvas',
      style,
      children,
      ...props
    },
    ref
  ) => {
    const { isMobile, state, openMobile, setOpenMobile } = useSidebar();

    if (collapsible === 'none') {
      return (
        <View
          ref={ref}
          style={[styles.sidebar, { width: SIDEBAR_WIDTH }, style]}
          {...props}
        >
          {children}
        </View>
      );
    }

    if (isMobile) {
      return (
        <Modal
          visible={openMobile}
          transparent
          animationType="slide"
          onRequestClose={() => setOpenMobile(false)}
          {...props}
        >
          <View style={styles.sheetOverlay} />
          <View
            style={[
              styles.sheetContent,
              side === 'left' ? styles.sheetLeft : styles.sheetRight,
              { width: SIDEBAR_WIDTH_MOBILE },
            ]}
          >
            <View style={styles.sheetInner}>{children}</View>
          </View>
        </Modal>
      );
    }

    const widthAnim = React.useRef(new Animated.Value(state === 'expanded' ? SIDEBAR_WIDTH : collapsible === 'icon' ? SIDEBAR_WIDTH_ICON : 0)).current;

    React.useEffect(() => {
      Animated.timing(widthAnim, {
        toValue:
          state === 'expanded'
            ? SIDEBAR_WIDTH
            : collapsible === 'icon'
            ? variant === 'floating' || variant === 'inset'
              ? SIDEBAR_WIDTH_ICON + 16 // + spacing.4 (4 * 4px)
              : SIDEBAR_WIDTH_ICON
            : 0,
        duration: 200,
        useNativeDriver: false,
      }).start();
    }, [state, collapsible, variant]);

    return (
      <View
        ref={ref}
        style={styles.sidebarContainer}
        // data attributes as metadata
        {...{
          'data-state': state,
          'data-collapsible': state === 'collapsed' ? collapsible : '',
          'data-variant': variant,
          'data-side': side,
        }}
      >
        <Animated.View
          style={[
            styles.sidebarGap,
            {
              width: widthAnim,
              [side]: 0,
            },
          ]}
        />
        <Animated.View
          style={[
            styles.sidebar,
            {
              width: widthAnim,
              [side]: 0,
              padding: variant === 'floating' || variant === 'inset' ? 8 : 0,
              borderRightWidth: side === 'left' && variant === 'sidebar' && state === 'expanded' ? 1 : 0,
              borderLeftWidth: side === 'right' && variant === 'sidebar' && state === 'expanded' ? 1 : 0,
              borderColor: '#d1d5db',
              borderRadius: variant === 'floating' ? 8 : 0,
              shadowColor: variant === 'floating' ? '#000' : 'transparent',
              shadowOffset: variant === 'floating' ? { width: 0, height: 2 } : { width: 0, height: 0 },
              shadowOpacity: variant === 'floating' ? 0.25 : 0,
              shadowRadius: variant === 'floating' ? 4 : 0,
              elevation: variant === 'floating' ? 5 : 0,
            },
            style,
          ]}
          {...props}
        >
          <View style={styles.sidebarInner}>{children}</View>
        </Animated.View>
      </View>
    );
  }
);
Sidebar.displayName = 'Sidebar';

const SidebarTrigger = React.forwardRef<TouchableOpacity, TouchableOpacityProps>(
  ({ style, onPress, children, ...props }, ref) => {
    const { toggleSidebar } = useSidebar();

    return (
      <TouchableOpacity
        ref={ref}
        style={[styles.trigger, style]}
        activeOpacity={0.7}
        onPress={(e) => {
          toggleSidebar();
          onPress?.(e);
        }}
        accessibilityLabel="Toggle Sidebar"
        {...props}
      >
        <MaterialIcons name="menu" size={24} color="#1f2937" />
        <Text style={styles.srOnly}>Toggle Sidebar</Text>
        {children}
      </TouchableOpacity>
    );
  }
);
SidebarTrigger.displayName = 'SidebarTrigger';

const SidebarRail = React.forwardRef<TouchableOpacity, TouchableOpacityProps>(
  ({ style, ...props }, ref) => {
    const { toggleSidebar, state, isMobile } = useSidebar();

    if (isMobile) return null;

    return (
      <TouchableOpacity
        ref={ref}
        style={[
          styles.rail,
          state === 'collapsed' ? styles.railCollapsed : styles.railExpanded,
          style,
        ]}
        activeOpacity={0.7}
        onPress={toggleSidebar}
        accessibilityLabel="Toggle Sidebar"
        {...props}
      >
        <View style={styles.railIndicator} />
      </TouchableOpacity>
    );
  }
);
SidebarRail.displayName = 'SidebarRail';

const SidebarInset = React.forwardRef<View, ViewProps>(
  ({ style, ...props }, ref) => {
    const { isMobile, state } = useSidebar();

    return (
      <View
        ref={ref}
        style={[
          styles.inset,
          !isMobile && state === 'collapsed' && styles.insetCollapsed,
          style,
        ]}
        {...props}
      />
    );
  }
);
SidebarInset.displayName = 'SidebarInset';

const SidebarInput = React.forwardRef<View, ViewProps>(
  ({ style, ...props }, ref) => (
    <View
      ref={ref}
      style={[styles.input, style]}
      {...props}
    />
  )
);
SidebarInput.displayName = 'SidebarInput';

const SidebarHeader = React.forwardRef<View, ViewProps>(
  ({ style, ...props }, ref) => (
    <View
      ref={ref}
      style={[styles.header, style]}
      {...props}
    />
  )
);
SidebarHeader.displayName = 'SidebarHeader';

const SidebarFooter = React.forwardRef<View, ViewProps>(
  ({ style, ...props }, ref) => (
    <View
      ref={ref}
      style={[styles.footer, style]}
      {...props}
    />
  )
);
SidebarFooter.displayName = 'SidebarFooter';

const SidebarSeparator = React.forwardRef<View, ViewProps>(
  ({ style, ...props }, ref) => (
    <View
      ref={ref}
      style={[styles.separator, style]}
      {...props}
    />
  )
);
SidebarSeparator.displayName = 'SidebarSeparator';

const SidebarContent = React.forwardRef<ScrollView, ScrollViewProps>(
  ({ style, ...props }, ref) => (
    <ScrollView
      ref={ref}
      style={[styles.content, style]}
      showsVerticalScrollIndicator={false}
      {...props}
    />
  )
);
SidebarContent.displayName = 'SidebarContent';

const SidebarGroup = React.forwardRef<View, ViewProps>(
  ({ style, ...props }, ref) => (
    <View
      ref={ref}
      style={[styles.group, style]}
      {...props}
    />
  )
);
SidebarGroup.displayName = 'SidebarGroup';

interface SidebarGroupLabelProps extends ViewProps {
  asChild?: boolean;
}

const SidebarGroupLabel = React.forwardRef<View, SidebarGroupLabelProps>(
  ({ asChild = false, style, children, ...props }, ref) => {
    const Comp = asChild ? React.Fragment : View;
    const { state } = useSidebar();

    return (
      <Comp>
        <View
          ref={ref}
          style={[
            styles.groupLabel,
            state === 'collapsed' && styles.groupLabelCollapsed,
            style,
          ]}
          {...props}
        >
          {children}
        </View>
      </Comp>
    );
  }
);
SidebarGroupLabel.displayName = 'SidebarGroupLabel';

interface SidebarGroupActionProps extends TouchableOpacityProps {
  asChild?: boolean;
}

const SidebarGroupAction = React.forwardRef<TouchableOpacity, SidebarGroupActionProps>(
  ({ asChild = false, style, ...props }, ref) => {
    const Comp = asChild ? React.Fragment : TouchableOpacity;
    const { state } = useSidebar();

    if (state === 'collapsed') return null;

    return (
      <Comp>
        <TouchableOpacity
          ref={ref}
          style={[styles.groupAction, style]}
          activeOpacity={0.7}
          {...props}
        />
      </Comp>
    );
  }
);
SidebarGroupAction.displayName = 'SidebarGroupAction';

const SidebarGroupContent = React.forwardRef<View, ViewProps>(
  ({ style, ...props }, ref) => (
    <View
      ref={ref}
      style={[styles.groupContent, style]}
      {...props}
    />
  )
);
SidebarGroupContent.displayName = 'SidebarGroupContent';

const SidebarMenu = React.forwardRef<View, ViewProps>(
  ({ style, ...props }, ref) => (
    <View
      ref={ref}
      style={[styles.menu, style]}
      {...props}
    />
  )
);
SidebarMenu.displayName = 'SidebarMenu';

const SidebarMenuItem = React.forwardRef<View, ViewProps>(
  ({ style, ...props }, ref) => (
    <View
      ref={ref}
      style={[styles.menuItem, style]}
      {...props}
    />
  )
);
SidebarMenuItem.displayName = 'SidebarMenuItem';

const sidebarMenuButtonVariants = {
  default: {
    backgroundColor: 'transparent',
  },
  outline: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  defaultSize: {
    height: 32,
    fontSize: 14,
  },
  sm: {
    height: 28,
    fontSize: 12,
  },
  lg: {
    height: 48,
    fontSize: 14,
  },
  icon: {
    width: 32,
    height: 32,
    padding: 8,
  },
};

interface SidebarMenuButtonProps extends TouchableOpacityProps {
  asChild?: boolean;
  isActive?: boolean;
  variant?: 'default' | 'outline';
  size?: 'default' | 'sm' | 'lg';
  tooltip?: string;
}

const SidebarMenuButton = React.forwardRef<TouchableOpacity, SidebarMenuButtonProps>(
  (
    {
      asChild = false,
      isActive = false,
      variant = 'default',
      size = 'default',
      tooltip,
      style,
      children,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? React.Fragment : TouchableOpacity;
    const { isMobile, state } = useSidebar();

    const button = (
      <TouchableOpacity
        ref={ref}
        style={[
          styles.menuButton,
          sidebarMenuButtonVariants[variant],
          sidebarMenuButtonVariants[state === 'collapsed' ? 'icon' : size],
          isActive && styles.menuButtonActive,
          style,
        ]}
        activeOpacity={0.7}
        accessibilityState={{ selected: isActive }}
        {...props}
      >
        {children}
      </TouchableOpacity>
    );

    if (!tooltip || state !== 'collapsed' || isMobile) {
      return <Comp>{button}</Comp>;
    }

    return (
      <Comp>
        <View style={styles.tooltipContainer}>
          {button}
          <View style={styles.tooltipContent}>
            <Text style={styles.tooltipText}>{tooltip}</Text>
          </View>
        </View>
      </Comp>
    );
  }
);
SidebarMenuButton.displayName = 'SidebarMenuButton';

interface SidebarMenuActionProps extends TouchableOpacityProps {
  asChild?: boolean;
  showOnHover?: boolean;
}

const SidebarMenuAction = React.forwardRef<TouchableOpacity, SidebarMenuActionProps>(
  ({ asChild = false, showOnHover = false, style, ...props }, ref) => {
    const Comp = asChild ? React.Fragment : TouchableOpacity;
    const { state } = useSidebar();

    if (state === 'collapsed') return null;

    return (
      <Comp>
        <TouchableOpacity
          ref={ref}
          style={[styles.menuAction, showOnHover && styles.menuActionHover, style]}
          activeOpacity={0.7}
          {...props}
        />
      </Comp>
    );
  }
);
SidebarMenuAction.displayName = 'SidebarMenuAction';

const SidebarMenuBadge = React.forwardRef<View, ViewProps>(
  ({ style, ...props }, ref) => {
    const { state } = useSidebar();

    if (state === 'collapsed') return null;

    return (
      <View
        ref={ref}
        style={[styles.menuBadge, style]}
        {...props}
      />
    );
  }
);
SidebarMenuBadge.displayName = 'SidebarMenuBadge';

interface SidebarMenuSkeletonProps extends ViewProps {
  showIcon?: boolean;
}

const SidebarMenuSkeleton = React.forwardRef<View, SidebarMenuSkeletonProps>(
  ({ showIcon = false, style, ...props }, ref) => {
    const width = React.useMemo(() => `${Math.floor(Math.random() * 40) + 50}%`, []);

    return (
      <View
        ref={ref}
        style={[styles.menuSkeleton, style]}
        {...props}
      >
        {showIcon && <View style={styles.skeletonIcon} />}
        <View style={[styles.skeletonText, { width }]} />
      </View>
    );
  }
);
SidebarMenuSkeleton.displayName = 'SidebarMenuSkeleton';

const SidebarMenuSub = React.forwardRef<View, ViewProps>(
  ({ style, ...props }, ref) => {
    const { state } = useSidebar();

    if (state === 'collapsed') return null;

    return (
      <View
        ref={ref}
        style={[styles.menuSub, style]}
        {...props}
      />
    );
  }
);
SidebarMenuSub.displayName = 'SidebarMenuSub';

const SidebarMenuSubItem = React.forwardRef<View, ViewProps>(
  ({ style, ...props }, ref) => (
    <View
      ref={ref}
      style={style}
      {...props}
    />
  )
);
SidebarMenuSubItem.displayName = 'SidebarMenuSubItem';

interface SidebarMenuSubButtonProps extends TouchableOpacityProps {
  asChild?: boolean;
  size?: 'sm' | 'md';
  isActive?: boolean;
}

const SidebarMenuSubButton = React.forwardRef<TouchableOpacity, SidebarMenuSubButtonProps>(
  ({ asChild = false, size = 'md', isActive, style, ...props }, ref) => {
    const Comp = asChild ? React.Fragment : TouchableOpacity;
    const { state } = useSidebar();

    if (state === 'collapsed') return null;

    return (
      <Comp>
        <TouchableOpacity
          ref={ref}
          style={[
            styles.menuSubButton,
            size === 'sm' && styles.menuSubButtonSm,
            isActive && styles.menuSubButtonActive,
            style,
          ]}
          activeOpacity={0.7}
          accessibilityState={{ selected: isActive }}
          {...props}
        />
      </Comp>
    );
  }
);
SidebarMenuSubButton.displayName = 'SidebarMenuSubButton';

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    minHeight: '100%',
    width: '100%',
    backgroundColor: '#f3f4f6', // bg-sidebar
  },
  sidebarContainer: {
    flexDirection: 'row',
    display: 'none',
  },
  sidebar: {
    position: 'absolute',
    height: '100%',
    backgroundColor: '#f3f4f6', // bg-sidebar
    flexDirection: 'column',
    zIndex: 10,
  },
  sidebarGap: {
    height: '100%',
    backgroundColor: 'transparent',
  },
  sidebarInner: {
    flex: 1,
    flexDirection: 'column',
    width: '100%',
  },
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  sheetContent: {
    position: 'absolute',
    height: '100%',
    backgroundColor: '#f3f4f6', // bg-sidebar
    padding: 0,
  },
  sheetLeft: {
    left: 0,
  },
  sheetRight: {
    right: 0,
  },
  trigger: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
  },
  rail: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 16,
    zIndex: 20,
    right: -8,
  },
  railCollapsed: {
    cursor: 'ew-resize',
  },
  railExpanded: {
    cursor: 'w-resize',
  },
  railIndicator: {
    position: 'absolute',
    left: '50%',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: '#d1d5db', // sidebar-border
  },
  inset: {
    flex: 1,
    flexDirection: 'column',
    backgroundColor: '#ffffff', // bg-background
    minHeight: '100%',
  },
  insetCollapsed: {
    marginLeft: 8,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  input: {
    height: 32,
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#d1d5db',
    paddingHorizontal: 12,
  },
  header: {
    flexDirection: 'column',
    gap: 8,
    padding: 8,
  },
  footer: {
    flexDirection: 'column',
    gap: 8,
    padding: 8,
  },
  separator: {
    marginHorizontal: 8,
    height: 1,
    backgroundColor: '#d1d5db', // bg-sidebar-border
  },
  content: {
    flex: 1,
    flexDirection: 'column',
    gap: 8,
    overflow: 'hidden',
  },
  group: {
    flexDirection: 'column',
    padding: 8,
    width: '100%',
  },
  groupLabel: {
    height: 32,
    alignItems: 'center',
    paddingHorizontal: 8,
    borderRadius: 6,
    fontSize: 12,
    color: '#6b7280', // text-sidebar-foreground/70
  },
  groupLabelCollapsed: {
    marginTop: -32,
    opacity: 0,
  },
  groupAction: {
    position: 'absolute',
    right: 12,
    top: 14,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
  },
  groupContent: {
    width: '100%',
    fontSize: 14,
  },
  menu: {
    flexDirection: 'column',
    gap: 4,
    width: '100%',
  },
  menuItem: {
    position: 'relative',
  },
  menuButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 8,
    borderRadius: 6,
    width: '100%',
    color: '#1f2937', // text-sidebar-foreground
  },
  menuButtonActive: {
    backgroundColor: '#e5e7eb', // bg-sidebar-accent
    color: '#1f2937', // text-sidebar-accent-foreground
    fontWeight: '500',
  },
  tooltipContainer: {
    position: 'relative',
  },
  tooltipContent: {
    position: 'absolute',
    left: SIDEBAR_WIDTH_ICON + 16,
    top: '50%',
    transform: [{ translateY: '-50%' }],
    backgroundColor: '#1f2937',
    padding: 8,
    borderRadius: 6,
    zIndex: 50,
  },
  tooltipText: {
    color: '#ffffff',
    fontSize: 12,
  },
  menuAction: {
    position: 'absolute',
    right: 4,
    top: 6,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
  },
  menuActionHover: {
    opacity: 0,
  },
  menuBadge: {
    position: 'absolute',
    right: 4,
    top: 6,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    fontSize: 12,
    color: '#1f2937', // text-sidebar-foreground
  },
  menuSkeleton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 8,
    height: 32,
    borderRadius: 6,
  },
  skeletonIcon: {
    width: 16,
    height: 16,
    borderRadius: 6,
    backgroundColor: '#e5e7eb',
  },
  skeletonText: {
    height: 16,
    backgroundColor: '#e5e7eb',
    borderRadius: 6,
  },
  menuSub: {
    marginLeft: 14,
    flexDirection: 'column',
    gap: 4,
    borderLeftWidth: 1,
    borderColor: '#d1d5db', // border-sidebar-border
    paddingLeft: 10,
    paddingVertical: 2,
  },
  menuSubButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 8,
    borderRadius: 6,
    color: '#1f2937', // text-sidebar-foreground
    fontSize: 14,
  },
  menuSubButtonSm: {
    fontSize: 12,
    height: 28,
  },
  menuSubButtonActive: {
    backgroundColor: '#e5e7eb', // bg-sidebar-accent
    color: '#1f2937', // text-sidebar-accent-foreground
  },
  srOnly: {
    position: 'absolute',
    width: 1,
    height: 1,
    padding: 0,
    margin: -1,
    overflow: 'hidden',
  },
});

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
};