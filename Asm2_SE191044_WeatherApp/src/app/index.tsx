import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import { Dimensions, Image, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

export default function WelcomeScreen() {
  const handleGetStarted = () => {
    router.replace({
      pathname: '/detail',
      params: { city: 'Ho Chi Minh City' }
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Background Gradient */}
      <LinearGradient
        colors={['#050409', '#090815', '#0c0b1a']}
        style={StyleSheet.absoluteFill}
      />

      {/* Decorative Stars/Dots (Simulated) */}
      <View style={[styles.star, { top: '15%', left: '20%', opacity: 0.3 }]} />
      <View style={[styles.star, { top: '25%', right: '15%', opacity: 0.6 }]} />
      <View style={[styles.star, { top: '45%', left: '75%', opacity: 0.4 }]} />
      <View style={[styles.star, { top: '60%', left: '10%', opacity: 0.2 }]} />

      {/* Glowing Moon / Celestial Sphere from the bottom */}
      <View style={styles.planetContainer}>
        <Image
          source={require('../../assets/images/moon.png')}
          style={styles.moonImage}
          resizeMode="cover"
        />
        <LinearGradient
          colors={['rgba(0, 0, 0, 0)', 'rgba(12, 11, 26, 0.4)', '#0c0b1a']}
          style={styles.planetOverlay}
        />
      </View>

      {/* Screen Content */}
      <SafeAreaView style={styles.contentContainer}>
        <View style={styles.headerSection}>
          <Text style={styles.welcomeText}>Welcome to</Text>
          <Text style={styles.brandTitle}>WEATHER</Text>
          <Text style={styles.brandSubtitle}>FLOW</Text>
        </View>

        <View style={styles.footerSection}>
          <Text style={styles.descriptionText}>
            We're here to keep you updated{"\n"}on the weather, so you can plan your day{"\n"}without surprises
          </Text>

          <TouchableOpacity
            style={styles.button}
            activeOpacity={0.8}
            onPress={handleGetStarted}
          >
            <Text style={styles.buttonText}>GET STARTED</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0c0b1a',
  },
  star: {
    position: 'absolute',
    width: 3,
    height: 3,
    backgroundColor: '#ffffff',
    borderRadius: 1.5,
  },
  planetContainer: {
    position: 'absolute',
    bottom: -width * 0.45,
    alignSelf: 'center',
    width: width * 1.6,
    height: width * 1.6,
    borderRadius: (width * 1.6) / 2,
    overflow: 'hidden',
  },
  moonImage: {
    width: '100%',
    height: '100%',
  },
  planetOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '35%',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 30,
    paddingTop: 80,
    paddingBottom: 50,
    zIndex: 10,
  },
  headerSection: {
    alignItems: 'center',
    marginTop: 40,
  },
  welcomeText: {
    fontSize: 16,
    color: '#a09ebb',
    fontWeight: '400',
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  brandTitle: {
    fontSize: 56,
    color: '#ffffff',
    fontWeight: 'bold',
    letterSpacing: 6,
    textAlign: 'center',
  },
  brandSubtitle: {
    fontSize: 56,
    color: '#ffffff',
    fontWeight: 'bold',
    letterSpacing: 6,
    textAlign: 'center',
    marginTop: -5,
  },
  footerSection: {
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 10,
  },
  descriptionText: {
    fontSize: 14,
    color: '#a09ebb',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 35,
    fontWeight: '400',
  },
  button: {
    width: '100%',
    height: 52,
    borderWidth: 1,
    borderColor: '#ffffff',
    borderRadius: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  buttonText: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: '400',
    letterSpacing: 2,
  },
});
