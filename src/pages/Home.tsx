import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  ChefHat,
  Calendar,
  Bot,
  ShoppingCart,
  MapPin,
  ArrowRight,
  Utensils,
  Heart,
  Users,
} from 'lucide-react-native';
import { useLanguage } from '../contexts/LanguageContext';
import LanguageSelector from '../components/LanguageSelector';

const Home = () => {
  const { t } = useLanguage();
  const navigation = useNavigation();

  const features = [
    {
      icon: Calendar,
      title: t('home.features.planning'),
      description: t('home.features.planningDesc'),
    },
    {
      icon: Bot,
      title: t('home.features.ai'),
      description: t('home.features.aiDesc'),
    },
    {
      icon: ShoppingCart,
      title: t('home.features.shopping'),
      description: t('home.features.shoppingDesc'),
    },
    {
      icon: MapPin,
      title: t('home.features.markets'),
      description: t('home.features.marketsDesc'),
    },
  ];

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.nav}>
          <View style={styles.logoContainer}>
            <View style={styles.logoIcon}>
              <ChefHat size={24} color="#ffffff" />
            </View>
            <Text style={styles.logoText}>{t('home.title')}</Text>
          </View>
          <View style={styles.navActions}>
            <LanguageSelector />
            <TouchableOpacity
              onPress={() => navigation.navigate('Login')}
              style={styles.navLink}
            >
              <Text style={styles.navLinkText}>{t('auth.login')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => navigation.navigate('Register')}
              style={styles.navButton}
            >
              <Text style={styles.navButtonText}>{t('auth.register')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Hero Section */}
      <View style={styles.hero}>
        <View style={styles.heroContent}>
          <Text style={styles.heroTitle}>{t('home.title')}</Text>
          <Text style={styles.heroSubtitle}>{t('home.subtitle')}</Text>
          <Text style={styles.heroDescription}>{t('home.description')}</Text>
          <View style={styles.heroButtons}>
            <TouchableOpacity
              onPress={() => navigation.navigate('Register')}
              style={styles.heroCtaButton}
            >
              <Text style={styles.heroCtaText}>{t('home.cta')}</Text>
              <ArrowRight size={20} color="#ffffff" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => navigation.navigate('Login')}
              style={styles.heroLoginButton}
            >
              <Text style={styles.heroLoginText}>{t('auth.login')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Features Section */}
      <View style={styles.features}>
        <View style={styles.featuresContent}>
          <Text style={styles.featuresTitle}>{t('home.features.title')}</Text>
          <Text style={styles.featuresSubtitle}>{t('home.features.subtitle')}</Text>
          <View style={styles.featuresGrid}>
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <View key={index} style={styles.featureCard}>
                  <View style={styles.featureIcon}>
                    <Icon size={28} color="#ffffff" />
                  </View>
                  <Text style={styles.featureTitle}>{feature.title}</Text>
                  <Text style={styles.featureDescription}>{feature.description}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>

      {/* Stats Section */}
      <View style={styles.stats}>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Utensils size={48} color="#ffffff" />
            <Text style={styles.statValue}>1000+</Text>
            <Text style={styles.statLabel}>{t('home.stats.recipes')}</Text>
          </View>
          <View style={styles.statItem}>
            <Users size={48} color="#ffffff" />
            <Text style={styles.statValue}>5000+</Text>
            <Text style={styles.statLabel}>{t('home.stats.users')}</Text>
          </View>
          <View style={styles.statItem}>
            <Heart size={48} color="#ffffff" />
            <Text style={styles.statValue}>98%</Text>
            <Text style={styles.statLabel}>{t('home.stats.satisfaction')}</Text>
          </View>
        </View>
      </View>

      {/* CTA Section */}
      <View style={styles.cta}>
        <Text style={styles.ctaTitle}>{t('home.cta.title')}</Text>
        <Text style={styles.ctaSubtitle}>{t('home.cta.subtitle')}</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('Register')}
          style={styles.ctaButton}
        >
          <Text style={styles.ctaButtonText}>{t('home.cta.startFree')}</Text>
          <ArrowRight size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.footerContent}>
          <View style={styles.footerLogo}>
            <View style={styles.footerLogoIcon}>
              <ChefHat size={20} color="#ffffff" />
            </View>
            <Text style={styles.footerLogoText}>{t('home.title')}</Text>
          </View>
          <Text style={styles.footerDescription}>{t('home.footer.description')}</Text>
          <View style={styles.footerDivider} />
          <Text style={styles.footerCopyright}>{t('home.footer.copyright')}</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 24,
    backgroundColor: '#ffffff',
  },
  nav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoIcon: {
    width: 40,
    height: 40,
    backgroundColor: '#16a34a',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  logoText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#15803d',
  },
  navActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  navLink: {
    display: 'none', // Hidden on small screens
  },
  navLinkText: {
    fontSize: 16,
    color: '#15803d',
    fontWeight: '500',
  },
  navButton: {
    backgroundColor: '#16a34a',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  navButtonText: {
    fontSize: 16,
    color: '#ffffff',
    fontWeight: '600',
  },
  hero: {
    paddingHorizontal: 16,
    paddingVertical: 80,
  },
  heroContent: {
    alignItems: 'center',
    maxWidth: 896,
    marginHorizontal: 'auto',
  },
  heroTitle: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 24,
  },
  heroSubtitle: {
    fontSize: 24,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 32,
    maxWidth: 672,
  },
  heroDescription: {
    fontSize: 18,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 48,
    maxWidth: 512,
  },
  heroButtons: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
  },
  heroCtaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16a34a',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
    gap: 12,
  },
  heroCtaText: {
    fontSize: 18,
    color: '#ffffff',
    fontWeight: '600',
  },
  heroLoginButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  heroLoginText: {
    fontSize: 16,
    color: '#374151',
    fontWeight: '500',
  },
  features: {
    paddingHorizontal: 16,
    paddingVertical: 80,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  featuresContent: {
    maxWidth: 896,
    marginHorizontal: 'auto',
  },
  featuresTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 16,
  },
  featuresSubtitle: {
    fontSize: 20,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 64,
    maxWidth: 512,
    marginHorizontal: 'auto',
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 32,
  },
  featureCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 32,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  featureIcon: {
    width: 56,
    height: 56,
    backgroundColor: '#16a34a',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  featureTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  featureDescription: {
    fontSize: 16,
    color: '#6b7280',
  },
  stats: {
    paddingHorizontal: 16,
    paddingVertical: 80,
    backgroundColor: '#16a34a',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 32,
    maxWidth: 896,
    marginHorizontal: 'auto',
  },
  statItem: {
    flex: 1,
    minWidth: '30%',
    alignItems: 'center',
  },
  statValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#ffffff',
    marginVertical: 16,
  },
  statLabel: {
    fontSize: 18,
    color: '#f3f4f6',
    opacity: 0.9,
  },
  cta: {
    paddingHorizontal: 16,
    paddingVertical: 80,
    alignItems: 'center',
  },
  ctaTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 24,
  },
  ctaSubtitle: {
    fontSize: 20,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 40,
    maxWidth: 512,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f97316',
    paddingHorizontal: 40,
    paddingVertical: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
    gap: 12,
  },
  ctaButtonText: {
    fontSize: 18,
    color: '#ffffff',
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 48,
    backgroundColor: '#111827',
  },
  footerContent: {
    alignItems: 'center',
    maxWidth: 896,
    marginHorizontal: 'auto',
  },
  footerLogo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  footerLogoIcon: {
    width: 32,
    height: 32,
    backgroundColor: '#16a34a',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerLogoText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  footerDescription: {
    fontSize: 16,
    color: '#9ca3af',
    textAlign: 'center',
    marginBottom: 24,
  },
  footerDivider: {
    width: '100%',
    height: 1,
    backgroundColor: '#374151',
    marginVertical: 24,
  },
  footerCopyright: {
    fontSize: 14,
    color: '#6b7280',
  },
});

export default Home;