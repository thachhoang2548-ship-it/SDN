import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ForecastData,
  getCurrentWeather,
  getWeatherForecast,
  WeatherData
} from '../services/weatherApi';

const { width } = Dimensions.get('window');

export default function ForecastScreen() {
  const { city } = useLocalSearchParams<{ city: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<ForecastData | null>(null);

  useEffect(() => {
    if (city) {
      fetchForecast();
    }
  }, [city]);

  const fetchForecast = async () => {
    setLoading(true);
    setError(null);
    try {
      const [weatherData, forecastData] = await Promise.all([
        getCurrentWeather(city),
        getWeatherForecast(city)
      ]);
      setWeather(weatherData);
      setForecast(forecastData);
    } catch (err: any) {
      setError(err.message || 'Failed to load forecast.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: '#090812' }]}>
        <StatusBar barStyle="light-content" />
        <ActivityIndicator size="large" color="#3c6cc4" />
        <Text style={styles.loadingText}>Loading forecast details...</Text>
      </View>
    );
  }

  if (error || !weather || !forecast) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: '#090812' }]}>
        <StatusBar barStyle="light-content" />
        <Ionicons name="alert-circle" size={64} color="#ff5a5a" />
        <Text style={styles.errorText}>{error || 'Failed to retrieve forecast data.'}</Text>
        <TouchableOpacity style={styles.backButtonError} onPress={() => router.back()}>
          <Text style={styles.backButtonErrorText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Get Today's Date representation
  const todayDateStr = forecast.daily[0]?.dateStr || 'Today';
  // Skip today for the upcoming list
  const upcomingDays = forecast.daily.slice(1);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Premium Dark Gradient Background */}
      <LinearGradient
        colors={['#08080f', '#0c0b16', '#121123']}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView style={styles.safeArea}>
        {/* Floating Back Button */}
        <TouchableOpacity onPress={() => router.back()} style={styles.floatingBackButton}>
          <Ionicons name="chevron-back" size={24} color="#ffffff" />
        </TouchableOpacity>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header Title Left Aligned */}
          <View style={styles.titleSection}>
            <Text style={styles.headerTitleLine1}>5 DAY WEATHER</Text>
            <Text style={styles.headerTitleLine2}>FORECAST</Text>
          </View>

          {/* Today's Large Card */}
          <View style={styles.todayCard}>
            <View style={styles.todayCardLeft}>
              <Text style={styles.todayDate}>{todayDateStr}</Text>
              <Text style={styles.todayDayName}>Today</Text>
              <Text style={styles.todayTempRange}>
                {weather.tempMax}°  <Text style={styles.todayTempMin}>{weather.tempMin}°</Text>
              </Text>
              <Text style={styles.todayCondition}>{weather.description}</Text>
            </View>
            <View style={styles.todayCardRight}>
              <Image
                source={{ uri: `https://openweathermap.org/img/wn/${weather.icon}@4x.png` }}
                style={styles.todayWeatherIcon}
              />
            </View>
          </View>

          {/* Separation line */}
          <View style={styles.divider} />

          {/* Forecast Days List */}
          <View style={styles.listContainer}>
            {upcomingDays.map((day, index) => (
              <View key={index} style={styles.listItemRow}>
                {/* Date & Day Name */}
                <View style={styles.listItemDateCol}>
                  <Text style={styles.listItemDate}>{day.dateStr}</Text>
                  <Text style={styles.listItemDayName}>{day.dayName}</Text>
                </View>

                {/* Weather Icon (Centered) */}
                <View style={styles.listItemIconCol}>
                  <Image
                    source={{ uri: `https://openweathermap.org/img/wn/${day.icon}@2x.png` }}
                    style={styles.listItemIcon}
                  />
                </View>

                {/* Temp range (Right Aligned) */}
                <View style={styles.listItemTempCol}>
                  <Text style={styles.listItemTempMax}>{day.tempMax}°</Text>
                  <Text style={styles.listItemTempMin}>{day.tempMin}°</Text>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0c0b16',
  },
  safeArea: {
    flex: 1,
  },
  floatingBackButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 99,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 100,
    paddingBottom: 40,
  },
  titleSection: {
    marginBottom: 35,
  },
  headerTitleLine1: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 2,
  },
  headerTitleLine2: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 1.5,
    marginTop: -4,
  },
  todayCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    marginBottom: 20,
  },
  todayCardLeft: {
    flex: 1.2,
  },
  todayCardRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  todayDate: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 13,
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  todayDayName: {
    color: '#ffffff',
    fontSize: 38,
    fontWeight: 'bold',
    marginVertical: 4,
  },
  todayTempRange: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '500',
  },
  todayTempMin: {
    color: 'rgba(255, 255, 255, 0.5)',
  },
  todayCondition: {
    color: '#3c6cc4',
    fontSize: 14,
    fontWeight: '500',
    marginTop: 6,
    textTransform: 'capitalize',
  },
  todayWeatherIcon: {
    width: 130,
    height: 130,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    marginBottom: 10,
  },
  listContainer: {
    width: '100%',
  },
  listItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  listItemDateCol: {
    flex: 2,
  },
  listItemDate: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 12,
    fontWeight: '500',
  },
  listItemDayName: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 2,
  },
  listItemIconCol: {
    flex: 1.5,
    alignItems: 'center',
  },
  listItemIcon: {
    width: 44,
    height: 44,
  },
  listItemTempCol: {
    flex: 1.5,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 16,
  },
  listItemTempMax: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
    width: 32,
    textAlign: 'right',
  },
  listItemTempMin: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 16,
    fontWeight: 'bold',
    width: 32,
    textAlign: 'right',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 15,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 16,
  },
  errorText: {
    color: '#ffaaaa',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '500',
    lineHeight: 22,
  },
  backButtonError: {
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 0,
    marginTop: 8,
  },
  backButtonErrorText: {
    color: '#090812',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
