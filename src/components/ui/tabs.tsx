import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

// Simuler la fonction `cn` pour fusionner les styles
const cn = (...styles) => {
  return styles.reduce((acc, style) => {
    if (typeof style === 'object' && style !== null) {
      return { ...acc, ...style };
    }
    return acc;
  }, {});
};

// Composant Tabs (équivalent à TabsPrimitive.Root)
const Tabs = ({ defaultValue, onValueChange, children, ...props }) => {
  const [activeTab, setActiveTab] = useState(defaultValue || '');

  const handleTabChange = (value) => {
    setActiveTab(value);
    if (onValueChange) {
      onValueChange(value);
    }
  };

  return (
    <View {...props}>
      {React.Children.map(children, (child) =>
        React.cloneElement(child, { activeTab, onValueChange: handleTabChange })
      )}
    </View>
  );
};

// Composant TabsList (équivalent à TabsPrimitive.List)
const TabsList = React.forwardRef(({ className, activeTab, onValueChange, children, ...props }, ref) => {
  return (
    <View
      ref={ref}
      style={cn(
        styles.tabsList,
        className
      )}
      {...props}
    >
      {React.Children.map(children, (child) =>
        React.cloneElement(child, { activeTab, onValueChange })
      )}
    </View>
  );
});
TabsList.displayName = 'TabsList';

// Composant TabsTrigger (équivalent à TabsPrimitive.Trigger)
const TabsTrigger = React.forwardRef(({ className, value, activeTab, onValueChange, children, disabled, ...props }, ref) => {
  const isActive = activeTab === value;

  return (
    <TouchableOpacity
      ref={ref}
      style={cn(
        styles.tabsTrigger,
        isActive ? styles.tabsTriggerActive : {},
        disabled ? styles.tabsTriggerDisabled : {},
        className
      )}
      onPress={() => !disabled && onValueChange(value)}
      disabled={disabled}
      {...props}
    >
      <Text
        style={cn(
          styles.tabsTriggerText,
          isActive ? styles.tabsTriggerTextActive : {},
          disabled ? styles.tabsTriggerTextDisabled : {}
        )}
      >
        {children}
      </Text>
    </TouchableOpacity>
  );
});
TabsTrigger.displayName = 'TabsTrigger';

// Composant TabsContent (équivalent à TabsPrimitive.Content)
const TabsContent = React.forwardRef(({ className, value, activeTab, children, ...props }, ref) => {
  if (activeTab !== value) return null;

  return (
    <View
      ref={ref}
      style={cn(
        styles.tabsContent,
        className
      )}
      {...props}
    >
      {children}
    </View>
  );
});
TabsContent.displayName = 'TabsContent';

// Styles adaptés pour React Native
const styles = StyleSheet.create({
  tabsList: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e5e7eb', // Approximation de bg-muted
    padding: 4,
    borderRadius: 8,
  },
  tabsTrigger: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 2,
  },
  tabsTriggerActive: {
    backgroundColor: '#ffffff', // Approximation de bg-background
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2, // Pour Android
  },
  tabsTriggerDisabled: {
    opacity: 0.5,
  },
  tabsTriggerText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280', // Approximation de text-muted-foreground
  },
  tabsTriggerTextActive: {
    color: '#111827', // Approximation de text-foreground
  },
  tabsTriggerTextDisabled: {
    color: '#9ca3af', // Approximation pour disabled
  },
  tabsContent: {
    marginTop: 8,
  },
});

export { Tabs, TabsList, TabsTrigger, TabsContent };