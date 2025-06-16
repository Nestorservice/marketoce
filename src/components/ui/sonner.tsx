import * as React from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity, Dimensions, ViewProps, TextProps } from 'react-native';
import { useTheme } from 'react-native-paper'; // Using react-native-paper for theme management

// Define toast types
type ToastType = 'info' | 'success' | 'error' | 'warning';

interface ToastOptions {
  type?: ToastType;
  description?: string;
  action?: {
    label: string;
    onPress: () => void;
  };
  cancel?: {
    label: string;
    onPress: () => void;
  };
  duration?: number;
}

interface Toast {
  id: string;
  message: string;
  options: ToastOptions;
}

interface ToasterProps extends ViewProps {
  theme?: 'light' | 'dark' | 'system';
  position?: 'top' | 'bottom';
}

const ToastContext = React.createContext<{
  showToast: (message: string, options?: ToastOptions) => void;
  hideToast: (id: string) => void;
}>({
  showToast: () => {},
  hideToast: () => {},
});

const Toaster: React.FC<ToasterProps> = ({ style, theme: propTheme = 'system', position = 'top', ...props }) => {
  const paperTheme = useTheme();
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  // Determine theme based on prop or system
  const resolvedTheme = propTheme === 'system' ? paperTheme.dark ? 'dark' : 'light' : propTheme;

  const showToast = React.useCallback((message: string, options: ToastOptions = {}) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message, options }]);

    // Auto-dismiss after duration
    if (options.duration !== 0) {
      setTimeout(() => {
        hideToast(id);
      }, options.duration || 3000);
    }
  }, []);

  const hideToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, hideToast }}>
      <View style={[styles.container, position === 'top' ? styles.top : styles.bottom, style]} {...props}>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} hideToast={hideToast} theme={resolvedTheme} />
        ))}
      </View>
    </ToastContext.Provider>
  );
};

interface ToastItemProps {
  toast: Toast;
  hideToast: (id: string) => void;
  theme: 'light' | 'dark';
}

const ToastItem: React.FC<ToastItemProps> = ({ toast, hideToast, theme }) => {
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const translateYAnim = React.useRef(new Animated.Value(-50)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(translateYAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    return () => {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(translateYAnim, {
          toValue: -50,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    };
  }, []);

  const backgroundColor = theme === 'dark' ? '#1f2937' : '#ffffff'; // bg-background
  const textColor = theme === 'dark' ? '#ffffff' : '#1f2937'; // text-foreground
  const borderColor = theme === 'dark' ? '#374151' : '#d1d5db'; // border-border
  const descriptionColor = theme === 'dark' ? '#9ca3af' : '#6b7280'; // text-muted-foreground
  const actionBgColor = '#3b82f6'; // bg-primary
  const actionTextColor = '#ffffff'; // text-primary-foreground
  const cancelBgColor = '#e5e7eb'; // bg-muted
  const cancelTextColor = '#6b7280'; // text-muted-foreground

  return (
    <Animated.View
      style={[
        styles.toast,
        {
          backgroundColor,
          borderColor,
          opacity: fadeAnim,
          transform: [{ translateY: translateYAnim }],
        },
      ]}
    >
      <View style={styles.toastContent}>
        <Text style={[styles.toastMessage, { color: textColor }]}>{toast.message}</Text>
        {toast.options.description && (
          <Text style={[styles.description, { color: descriptionColor }]}>
            {toast.options.description}
          </Text>
        )}
        {(toast.options.action || toast.options.cancel) && (
          <View style={styles.buttonContainer}>
            {toast.options.action && (
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: actionBgColor }]}
                onPress={() => {
                  toast.options.action?.onPress();
                  hideToast(toast.id);
                }}
              >
                <Text style={[styles.buttonText, { color: actionTextColor }]}>
                  {toast.options.action.label}
                </Text>
              </TouchableOpacity>
            )}
            {toast.options.cancel && (
              <TouchableOpacity
                style={[styles.cancelButton, { backgroundColor: cancelBgColor }]}
                onPress={() => {
                  toast.options.cancel?.onPress();
                  hideToast(toast.id);
                }}
              >
                <Text style={[styles.buttonText, { color: cancelTextColor }]}>
                  {toast.options.cancel.label}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => hideToast(toast.id)}
      >
        <MaterialIcons name="close" size={16} color={textColor} />
      </TouchableOpacity>
    </Animated.View>
  );
};

// Hook to trigger toasts from anywhere
const useToast = () => {
  const { showToast } = React.useContext(ToastContext);

  const toast = React.useCallback(
    (message: string, options: ToastOptions = {}) => {
      showToast(message, options);
    },
    [showToast]
  );

  return { toast };
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 1000,
    padding: 16,
  },
  top: {
    top: 16,
  },
  bottom: {
    bottom: 16,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  toastContent: {
    flex: 1,
  },
  toastMessage: {
    fontSize: 14,
    fontWeight: '500',
  },
  description: {
    fontSize: 12,
    marginTop: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  actionButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  cancelButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  buttonText: {
    fontSize: 14,
  },
  closeButton: {
    padding: 8,
  },
});

export { Toaster, useToast as toast };