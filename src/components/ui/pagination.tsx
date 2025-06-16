import * as React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, ViewProps, TextProps, TouchableOpacityProps } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons'; // Using MaterialIcons instead of lucide-react

const cn = (...args: any[]) => Object.assign({}, ...args);

const buttonVariants = {
  outline: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  default: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  icon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
};

interface PaginationProps extends ViewProps {
  children: React.ReactNode;
}

const Pagination = ({ style, ...props }: PaginationProps) => (
  <View
    accessibilityRole="navigation"
    accessibilityLabel="pagination"
    style={[styles.pagination, style]}
    {...props}
  />
);
Pagination.displayName = 'Pagination';

const PaginationContent = React.forwardRef<View, ViewProps>(
  ({ style, ...props }, ref) => (
    <View
      ref={ref}
      style={[styles.content, style]}
      {...props}
    />
  )
);
PaginationContent.displayName = 'PaginationContent';

const PaginationItem = React.forwardRef<View, ViewProps>(
  ({ style, ...props }, ref) => (
    <View
      ref={ref}
      style={[style]}
      {...props}
    />
  )
);
PaginationItem.displayName = 'PaginationItem';

interface PaginationLinkProps extends TouchableOpacityProps {
  isActive?: boolean;
  size?: 'default' | 'icon';
}

const PaginationLink = ({ style, isActive, size = 'icon', children, ...props }: PaginationLinkProps) => (
  <TouchableOpacity
    accessibilityRole="link"
    accessibilityState={{ selected: isActive }}
    style={[
      styles.link,
      buttonVariants[isActive ? 'outline' : 'ghost'],
      buttonVariants[size],
      style,
    ]}
    activeOpacity={0.7}
    {...props}
  >
    {children}
  </TouchableOpacity>
);
PaginationLink.displayName = 'PaginationLink';

const PaginationPrevious = ({ style, ...props }: PaginationLinkProps) => (
  <PaginationLink
    accessibilityLabel="Go to previous page"
    size="default"
    style={[styles.previous, style]}
    {...props}
  >
    <MaterialIcons name="chevron-left" size={16} color="#1f2937" />
    <Text style={styles.linkText}>Previous</Text>
  </PaginationLink>
);
PaginationPrevious.displayName = 'PaginationPrevious';

const PaginationNext = ({ style, ...props }: PaginationLinkProps) => (
  <PaginationLink
    accessibilityLabel="Go to next page"
    size="default"
    style={[styles.next, style]}
    {...props}
  >
    <Text style={styles.linkText}>Next</Text>
    <MaterialIcons name="chevron-right" size={16} color="#1f2937" />
  </PaginationLink>
);
PaginationNext.displayName = 'PaginationNext';

const PaginationEllipsis = ({ style, ...props }: TextProps) => (
  <View
    accessibilityElementsHidden
    style={[styles.ellipsis, style]}
    {...props}
  >
    <MaterialIcons name="more-horiz" size={16} color="#1f2937" />
    <Text accessibilityHidden style={styles.srOnly}>
      More pages
    </Text>
  </View>
);
PaginationEllipsis.displayName = 'PaginationEllipsis';

const styles = StyleSheet.create({
  pagination: {
    marginHorizontal: 'auto',
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  link: {
    borderRadius: 6,
  },
  linkText: {
    fontSize: 14,
    color: '#1f2937',
  },
  previous: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingLeft: 10,
  },
  next: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingRight: 10,
  },
  ellipsis: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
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
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
};