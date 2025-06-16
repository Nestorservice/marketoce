import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, PanResponder, Platform } from 'react-native';
import { X } from 'lucide-react-native';

const cn = (...styles) => {
  return styles.reduce((acc, style) => {
    if (typeof style === 'object' && style !== null) {
      return { ...acc, ...style };
    }
    return acc;
  }, {});
};

const ToastContext = React.createContext(null);

const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = (toast) => {
    setToasts((prev) => [...prev, { id: Date.now(), ...toast }]);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <ToastViewport toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
};

const ToastViewport = ({ toasts, removeToast }) => {
  return (
    <View style={styles.viewport}>
      {toasts.map((toast) => (
        <Toast key={toast.id} {...toast} onClose={() => removeToast(toast.id)} />
      ))}
    </View>
  );
};

const toastVariants = (variant) => {
  return cn(
    styles.toast,
    variant === 'destructive'
      ? styles.toastDestructive
      : styles.toastDefault
  );
};

const Toast = React.forwardRef(({ className, variant = 'default', title, description, action, duration = 3000, onClose, ...props }, ref) => {
  const [fadeAnim] = useState(new Animated.Value(0));
  const [translateX] = useState(new Animated.Value(0));
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(() => {
      handleClose();
    }, duration);

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsClosing(true);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(translateX, {
        toValue: 300,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => onClose());
  };

  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (evt, gestureState) => {
      if (gestureState.dx > 0) {
        translateX.setValue(gestureState.dx);
      }
    },
    onPanResponderRelease: (evt, gestureState) => {
      if (gestureState.dx > 100) {
        handleClose();
      } else {
        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
      }
    },
  });

  return (
    <Animated.View
      ref={ref}
      style={[
        cn(toastVariants(variant), className),
        { opacity: fadeAnim, transform: [{ translateX }] },
      ]}
      {...panResponder.panHandlers}
      {...props}
    >
      <View style={styles.content}>
        {title && <ToastTitle>{title}</ToastTitle>}
        {description && <ToastDescription>{description}</ToastDescription>}
      </View>
      {action && <ToastAction {...action.props}>{action.props.children}</ToastAction>}
      <ToastClose onPress={handleClose} />
    </Animated.View>
  );
});
Toast.displayName = 'Toast';

const ToastAction = React.forwardRef(({ className, altText, ...props }, ref) => {
  return (
    <TouchableOpacity
      ref={ref}
      style={cn(styles.action, className)}
      accessibilityLabel={altText}
      {...props}
    >
      <Text style={styles.actionText}>{props.children}</Text>
    </TouchableOpacity>
  );
});
ToastAction.displayName = 'ToastAction';

const ToastClose = React.forwardRef(({ className, onPress, ...props }, ref) => {
  return (
    <TouchableOpacity
      ref={ref}
      style={cn(styles.close, className)}
      onPress={onPress}
      {...props}
    >
      <X size={16} color="#6b7280" />
    </TouchableOpacity>
  );
});
ToastClose.displayName = 'ToastClose';

const ToastTitle = React.forwardRef(({ className, ...props }, ref) => {
  return (
    <Text
      ref={ref}
      style={cn(styles.title, className)}
      {...props}
    />
  );
});
ToastTitle.displayName = 'ToastTitle';

const ToastDescription = React.forwardRef(({ className, ...props }, ref) => {
  return (
    <Text
      ref={ref}
      style={cn(styles.description, className)}
      {...props}
    />
  );
});
ToastDescription.displayName = 'ToastDescription';

const styles = StyleSheet.create({
  viewport: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    padding: 16,
    maxWidth: 420,
    zIndex: 100,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    padding: 16,
    paddingRight: 32,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  toastDefault: {
    borderColor: '#e5e7eb',
    backgroundColor: '#ffffff',
    color: '#111827',
  },
  toastDestructive: {
    borderColor: '#ef4444',
    backgroundColor: '#ef4444',
    color: '#ffffff',
  },
  content: {
    flex: 1,
  },
  action: {
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  close: {
    position: 'absolute',
    top: 8,
    right: 8,
    padding: 4,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  description: {
    fontSize: 14,
    opacity: 0.9,
    color: '#6b7280',
  },
});

export {
  ToastProvider,
  ToastViewport,
  Toast,
  ToastTitle,
  ToastDescription,
  ToastClose,
  ToastAction,
};