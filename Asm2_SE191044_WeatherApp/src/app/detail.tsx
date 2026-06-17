import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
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
import { LinearGradient } from 'expo-linear-gradient';
import {
  ForecastData,
  getCurrentWeather,
  getWeatherForecast,
  WeatherData
} from '../services/weatherApi';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// 3D icon mapping
const weatherIconsMap: Record<string, any> = {
  "01d": require("../../assets/images/icons/w_01d.png"),
  "01n": require("../../assets/images/icons/w_01n.png"),
  "02d": require("../../assets/images/icons/w_02d.png"),
  "02n": require("../../assets/images/icons/w_02n.png"),
  "03d": require("../../assets/images/icons/w_03d.png"),
  "03n": require("../../assets/images/icons/w_03d.png"),
  "04d": require("../../assets/images/icons/w_04d.png"),
  "04n": require("../../assets/images/icons/w_04d.png"),
  "09d": require("../../assets/images/icons/w_09d.png"),
  "09n": require("../../assets/images/icons/w_09d.png"),
  "10d": require("../../assets/images/icons/w_10d.png"),
  "10n": require("../../assets/images/icons/w_10n.png"),
  "11d": require("../../assets/images/icons/w_11d.png"),
  "11n": require("../../assets/images/icons/w_11d.png"),
  "13d": require("../../assets/images/icons/w_13d.png"),
  "13n": require("../../assets/images/icons/w_13d.png"),
  "50d": require("../../assets/images/icons/w_50d.png"),
  "50n": require("../../assets/images/icons/w_50d.png"),
};

function WeatherIcon3D({ iconCode, size = 40, style }: { iconCode: string, size?: number, style?: any }) {
  const source = weatherIconsMap[iconCode] || weatherIconsMap["03d"];
  return (
    <Image
      source={source}
      style={[{ width: size, height: size }, style]}
      resizeMode="contain"
    />
  );
}

// Pressure circular dial component
interface PressureGaugeProps {
  value: number;
}

export function PressureGauge({ value }: PressureGaugeProps) {
  const mmHg = Math.round(value * 0.750062);
  const minMmHg = 700;
  const maxMmHg = 810;
  const range = maxMmHg - minMmHg;
  const percentage = Math.max(0, Math.min(100, ((mmHg - minMmHg) / range) * 100));

  const TICK_COUNT = 51;
  const MIN_ANGLE = -135;
  const MAX_ANGLE = 135;
  const RANGE_ANGLE = MAX_ANGLE - MIN_ANGLE;

  const activeIndex = Math.round((percentage / 100) * (TICK_COUNT - 1));

  return (
    <View style={styles.gaugeWrapper}>
      <View style={styles.gaugeContainer}>
        {[...Array(TICK_COUNT)].map((_, i) => {
          const angle = MIN_ANGLE + i * (RANGE_ANGLE / (TICK_COUNT - 1));
          const distance = Math.abs(i - activeIndex);

          let tickOpacity = 0.4;
          let height = 12;
          let width = 2;
          let isCoreActive = false;

          if (distance === 0) {
            tickOpacity = 1;
            height = 19;
            width = 3.5;
            isCoreActive = true;
          } else if (distance <= 6) {
            tickOpacity = 1.2 - (distance * 0.1);
            height = 12;
            width = 2.5;
          }

          return (
            <View
              key={i}
              style={{
                position: 'absolute',
                borderRadius: 999,
                backgroundColor: '#ffffff',
                width,
                height,
                opacity: tickOpacity,
                transform: [
                  { rotate: `${angle}deg` },
                  { translateY: -65 }
                ],
                ...(isCoreActive && {
                  shadowColor: "#ffffff",
                  shadowOffset: { width: 0, height: 0 },
                  shadowOpacity: 0.9,
                  shadowRadius: 6,
                  elevation: 5,
                })
              }}
            />
          );
        })}

        <View style={styles.gaugeCenterTextContainer}>
          <Text style={styles.gaugeCenterValue}>{mmHg}</Text>
          <Text style={styles.gaugeCenterUnit}>mmHg</Text>
        </View>
      </View>
    </View>
  );
}

// Sunset curve graph component
interface SunsetGraphProps {
  dt: number;
  sunrise: number;
  sunset: number;
}

export function SunsetGraph({ dt, sunrise, sunset }: SunsetGraphProps) {
  let progress = 0.5;
  const midTime = (sunrise + sunset) / 2;

  if (dt >= sunrise && dt <= sunset) {
    if (dt <= midTime) {
      progress = 0.0;
    } else {
      progress = ((dt - midTime) / (sunset - midTime)) * 0.5;
    }
  } else if (dt > sunset) {
    const diff = dt - sunset;
    const transitionPeriod = 4 * 3600;
    progress = 0.5 + Math.min(1, diff / transitionPeriod) * 0.5;
  } else {
    progress = 1.0;
  }

  const WIDTH = 160;
  const HEIGHT = 60;
  const AMPLITUDE = 25;
  const CENTER_Y = HEIGHT / 2;
  const PATH_SEGMENTS = 60;

  const clampedProgress = Math.max(0, Math.min(1, progress));
  const sunAngle = Math.PI / 2 + clampedProgress * Math.PI;
  const sunX = clampedProgress * WIDTH;
  const sunY = CENTER_Y - AMPLITUDE * Math.sin(sunAngle);

  return (
    <View style={styles.sunsetGraphWrapper}>
      <View style={{ width: WIDTH, height: HEIGHT, position: 'relative', justifyContent: 'center' }}>
        <View style={styles.sunsetHorizonLine} />

        {[...Array(PATH_SEGMENTS)].map((_, i) => {
          const p = i / (PATH_SEGMENTS - 1);
          const x = p * WIDTH;
          const angle = Math.PI / 2 + p * Math.PI;
          const y = CENTER_Y - AMPLITUDE * Math.sin(angle);
          const opacity = 0.9 - (p * 0.7);
          const derivative = -AMPLITUDE * Math.cos(angle) * (Math.PI / WIDTH);
          const rotation = Math.atan(derivative) * (180 / Math.PI);

          return (
            <View
              key={i}
              style={{
                position: 'absolute',
                backgroundColor: '#ffffff',
                left: x,
                top: y,
                width: 4.5,
                height: 1.5,
                opacity: opacity,
                transform: [
                  { translateX: -2.25 },
                  { translateY: -0.75 },
                  { rotate: `${rotation}deg` }
                ],
                borderRadius: 1,
              }}
            />
          );
        })}

        <View
          style={{
            position: 'absolute',
            left: sunX,
            top: sunY,
            width: 12,
            height: 12,
            borderRadius: 6,
            backgroundColor: "#ffffff",
            transform: [{ translateX: -6 }, { translateY: -6 }],
            shadowColor: "#ffffff",
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 1,
            shadowRadius: 8,
            elevation: 8,
          }}
        >
          <View style={styles.sunHaloRing} />
        </View>
      </View>
    </View>
  );
}

export default function DetailScreen() {
  const { city } = useLocalSearchParams<{ city: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<ForecastData | null>(null);
  const [activeTab, setActiveTab] = useState<'current' | 'forecast'>('current');
  const scrollViewRef = useRef<ScrollView>(null);

  // Animated value to track horizontal scroll position
  const scrollX = useRef(new Animated.Value(0)).current;

  // Interpolate scroll position to control background image opacity
  const bgOpacity = scrollX.interpolate({
    inputRange: [0, SCREEN_WIDTH],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  useEffect(() => {
    if (city) {
      fetchDetails();
    }
  }, [city]);

  const fetchDetails = async () => {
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
      setError(err.message || 'Failed to load details.');
    } finally {
      setLoading(false);
    }
  };

  const formatLocalTime = (timestamp: number, timezoneOffset: number) => {
    const localTimeMs = (timestamp + timezoneOffset) * 1000;
    const date = new Date(localTimeMs);
    const hours = date.getUTCHours();
    const minutes = date.getUTCMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    const displayMinutes = minutes < 10 ? `0${minutes}` : minutes;
    return `${displayHours}:${displayMinutes} ${ampm}`;
  };

  const getWindDirection = (deg: number) => {
    const directions = ['North', 'Northeast', 'East', 'Southeast', 'South', 'Southwest', 'West', 'Northwest'];
    const index = Math.round(((deg % 360) / 45)) % 8;
    return directions[index];
  };

  const handleTabPress = (tab: 'current' | 'forecast') => {
    setActiveTab(tab);
    const pageIndex = tab === 'current' ? 0 : 1;
    scrollViewRef.current?.scrollTo({
      x: pageIndex * SCREEN_WIDTH,
      animated: true,
    });
  };

  const handleScroll = (event: any) => {
    const scrollX = event.nativeEvent.contentOffset.x;
    const pageIndex = Math.round(scrollX / SCREEN_WIDTH);
    const newTab = pageIndex === 0 ? 'current' : 'forecast';
    if (newTab !== activeTab) {
      setActiveTab(newTab);
    }
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: '#090812' }]}>
        <StatusBar barStyle="light-content" />
        <ActivityIndicator size="large" color="#ffffff" />
        <Text style={styles.loadingText}>Loading weather details...</Text>
      </View>
    );
  }

  if (error || !weather || !forecast) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: '#090812' }]}>
        <StatusBar barStyle="light-content" />
        <Ionicons name="alert-circle" size={64} color="#ff5a5a" />
        <Text style={styles.errorText}>{error || 'Failed to retrieve data.'}</Text>
        <TouchableOpacity style={styles.backButtonError} onPress={() => router.back()}>
          <Text style={styles.backButtonErrorText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Determine day/night theme for cover backgrounds
  const isNight = weather.icon.endsWith('n');

  const todayDateStr = forecast.daily[0]?.dateStr || 'Today';
  const upcomingDays = forecast.daily.slice(1);

  return (
    <View style={[styles.container, { backgroundColor: '#0c0b16' }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Fluid Fade Background Image */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: bgOpacity }]}>
        {isNight ? (
          <Image source={require("../../assets/images/bg/bg-night.png")} style={styles.backgroundImage} resizeMode="cover" />
        ) : (
          <LinearGradient
            colors={['#2266d6', '#4f94e8']}
            style={styles.backgroundImage}
          />
        )}
      </Animated.View>

      <SafeAreaView style={styles.safeArea}>
        {/* Navigation Header Bar */}
        <View style={styles.headerBar}>
          <TouchableOpacity
            onPress={() => router.push('/home')}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <Ionicons name="chevron-back" size={26} color="#ffffff" />
          </TouchableOpacity>

          <View style={styles.segmentedControl}>
            <TouchableOpacity
              onPress={() => handleTabPress('current')}
              style={[
                styles.segmentTab,
                activeTab === 'current' ? styles.segmentTabActive : null
              ]}
              activeOpacity={0.8}
            >
              <Text style={[
                styles.segmentTabText,
                activeTab === 'current' ? styles.segmentTabTextActive : styles.segmentTabTextInactive
              ]}>Current</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleTabPress('forecast')}
              style={[
                styles.segmentTab,
                activeTab === 'forecast' ? styles.segmentTabActive : null
              ]}
              activeOpacity={0.8}
            >
              <Text style={[
                styles.segmentTabText,
                activeTab === 'forecast' ? styles.segmentTabTextActive : styles.segmentTabTextInactive
              ]}>Forecast</Text>
            </TouchableOpacity>
          </View>

          {/* Spacer to center the segmented control */}
          <View style={{ width: 40 }} />
        </View>

        {/* Horizontal Swiping Container */}
        <Animated.ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            {
              useNativeDriver: true,
              listener: handleScroll
            }
          )}
          scrollEventThrottle={16}
          style={{ flex: 1 }}
        >
          {/* PAGE 1: CURRENT WEATHER */}
          <View style={{ width: SCREEN_WIDTH }}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
              {/* Title Left Aligned */}
              <View style={styles.titleSection}>
                <Text style={styles.headerTitleLine1}>WEATHER</Text>
                <Text style={styles.headerTitleLine2}>IN {weather.name.toUpperCase()}</Text>
              </View>

              {/* Row 1 Metrics: Temp & Wind */}
              <View style={styles.gridRow}>
                {/* Temperature Cell */}
                <View style={[styles.gridCell, styles.gridCellRightBorder]}>
                  <View style={styles.gridCellHeader}>
                    <Text style={styles.gridCellLabel}>Temperature</Text>
                    <Ionicons name="arrow-forward-outline" size={20} color="rgba(255, 255, 255, 0.8)" />
                  </View>
                  <Text style={styles.gridCellTempValue}>{weather.temp}°</Text>
                  <View style={styles.gridCellFooter}>
                    <Text style={styles.gridCellSubtext}>Feels like {weather.feelsLike}°</Text>
                    <View style={styles.tempRangeRow}>
                      <Text style={styles.gridCellSubtext}>Max: {weather.tempMax}°</Text>
                      <Text style={[styles.gridCellSubtext, { marginLeft: 10 }]}>Min: {weather.tempMin}°</Text>
                    </View>
                  </View>
                </View>

                {/* Wind Cell */}
                <View style={styles.gridCell}>
                  <View style={styles.gridCellHeader}>
                    <Text style={styles.gridCellLabel}>Wind</Text>
                    <Ionicons name="arrow-forward-outline" size={20} color="rgba(255, 255, 255, 0.8)" />
                  </View>
                  <View style={styles.windValueContainer}>
                    <Text style={styles.windValue}>{weather.windSpeed}</Text>
                    <Text style={styles.windUnit}>m/s</Text>
                  </View>
                  <View style={styles.gridCellFooter}>
                    <Text style={styles.gridCellSubtext}>{getWindDirection(weather.windDeg)}</Text>
                    <Text style={styles.gridCellSubtext}>Gusts up to {Math.round(weather.windSpeed * 1.3)} m/s</Text>
                  </View>
                </View>
              </View>

              {/* Hourly Forecast */}
              {forecast.hourly.length > 0 && (
                <View style={styles.hourlySection}>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.hourlyScrollViewContent}
                  >
                    {/* Real-time Current "Now" item */}
                    <View style={styles.hourlyColumn}>
                      <Text style={styles.hourlyTemp}>{weather.temp}°</Text>
                      <WeatherIcon3D iconCode={weather.icon} size={34} style={{ marginVertical: 6 }} />
                      <Text style={styles.hourlyTime}>Now</Text>
                    </View>

                    {/* Upcoming hours */}
                    {forecast.hourly.slice(0, 24).map((hour, index) => (
                      <View key={index} style={styles.hourlyColumn}>
                        <Text style={styles.hourlyTemp}>{hour.temp}°</Text>
                        <WeatherIcon3D iconCode={hour.icon} size={34} style={{ marginVertical: 6 }} />
                        <Text style={styles.hourlyTime}>{hour.time}</Text>
                      </View>
                    ))}
                  </ScrollView>
                </View>
              )}

              {/* Row 2 Metrics: Pressure & Sunset */}
              <View style={styles.gridRow}>
                {/* Pressure Cell */}
                <View style={[styles.gridCell, styles.gridCellRightBorder]}>
                  <View style={styles.gridCellHeader}>
                    <Text style={styles.gridCellLabel}>Pressure</Text>
                    <Ionicons name="arrow-forward-outline" size={20} color="rgba(255, 255, 255, 0.8)" />
                  </View>
                  <PressureGauge value={weather.pressure} />
                </View>

                {/* Sunset Cell */}
                <View style={styles.gridCell}>
                  <View style={styles.gridCellHeader}>
                    <Text style={styles.gridCellLabel}>Sunset</Text>
                    <Ionicons name="arrow-forward-outline" size={20} color="rgba(255, 255, 255, 0.8)" />
                  </View>
                  <SunsetGraph dt={weather.dt} sunrise={weather.sunrise} sunset={weather.sunset} />
                  <Text style={styles.sunsetTimeLabel}>
                    Sunset at {formatLocalTime(weather.sunset, weather.timezone)}
                  </Text>
                </View>
              </View>

              {/* Horizontal 5-Day Forecast Cards */}
              <View style={styles.dailyForecastSection}>
                <Text style={styles.dailyForecastTitle}>5-Day Forecast</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.dailyForecastScrollContent}
                >
                  {forecast.daily.map((day, index) => {
                    const shortDayName = day.dayName.slice(0, 3);
                    return (
                      <View key={index} style={styles.dailyCard}>
                        <Text style={styles.dailyCardDay}>{shortDayName}</Text>
                        <Text style={styles.dailyCardDate}>{day.dateStr}</Text>
                        <WeatherIcon3D iconCode={day.icon} size={36} style={{ marginVertical: 8 }} />
                        <Text style={styles.dailyCardCondition} numberOfLines={1}>{day.condition}</Text>
                        <View style={styles.dailyCardTempRow}>
                          <Text style={styles.dailyCardTempMax}>{day.tempMax}°</Text>
                          <Text style={styles.dailyCardTempMin}>{day.tempMin}°</Text>
                        </View>
                      </View>
                    );
                  })}
                </ScrollView>
              </View>
            </ScrollView>
          </View>

          {/* PAGE 2: 10 DAY FORECAST */}
          <View style={{ width: SCREEN_WIDTH, backgroundColor: '#0c0b16' }}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
              {/* Title Left Aligned */}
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
                </View>
                <View style={styles.todayCardRight}>
                  <WeatherIcon3D iconCode={weather.icon} size={130} />
                </View>
              </View>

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
                      <WeatherIcon3D iconCode={day.icon} size={48} />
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
          </View>
        </Animated.ScrollView>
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
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    zIndex: 99,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 20,
    padding: 3,
    width: 180,
    height: 38,
    alignItems: 'center',
  },
  segmentTab: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 17,
  },
  segmentTabActive: {
    backgroundColor: '#ffffff',
  },
  segmentTabText: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  segmentTabTextActive: {
    color: '#0c0b16',
  },
  segmentTabTextInactive: {
    color: 'rgba(255, 255, 255, 0.6)',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 15,
    paddingBottom: 40,
  },
  titleSection: {
    marginBottom: 25,
  },
  headerTitleLine1: {
    fontSize: 42,
    fontWeight: 'normal',
    color: '#ffffff',
    letterSpacing: 1,
  },
  headerTitleLine2: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 1,
    marginTop: -4,
  },
  gridRow: {
    flexDirection: 'row',
    borderTopWidth: 0.5,
    borderBottomWidth: 0.5,
    borderColor: '#ffffff',
    marginHorizontal: -24,
  },
  gridCell: {
    width: '50%',
    paddingVertical: 32,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },
  gridCellRightBorder: {
    borderRightWidth: 0.5,
    borderColor: '#ffffff',
  },
  gridCellHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  gridCellLabel: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '300',
    letterSpacing: 1,
  },
  gridCellTempValue: {
    color: '#ffffff',
    fontSize: 54,
    fontWeight: 'bold',
    marginVertical: 8,
    letterSpacing: -1,
  },
  gridCellFooter: {
    marginTop: 12,
    gap: 3,
  },
  gridCellSubtext: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
  },
  tempRangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  windValueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginVertical: 8,
  },
  windValue: {
    color: '#ffffff',
    fontSize: 54,
    fontWeight: 'bold',
    letterSpacing: -1,
  },
  windUnit: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 4,
    letterSpacing: 1,
  },
  gaugeWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 15,
  },
  gaugeContainer: {
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  gaugeCenterTextContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gaugeCenterValue: {
    fontSize: 32,
    fontWeight: '800',
    color: '#ffffff',
  },
  gaugeCenterUnit: {
    fontSize: 10,
    color: '#ffffff',
    fontWeight: '500',
    marginTop: -2,
  },
  sunsetGraphWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 15,
    marginBottom: 8,
  },
  sunsetHorizonLine: {
    position: 'absolute',
    width: '100%',
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    top: 30,
  },
  sunHaloRing: {
    width: 24,
    height: 24,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 1,
    position: 'absolute',
    transform: [{ translateX: -6 }, { translateY: -6 }],
  },
  sunsetTimeLabel: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 13,
    fontWeight: '500',
    marginTop: 10,
    textTransform: 'uppercase',
  },
  hourlySection: {
    borderTopWidth: 0.5,
    borderBottomWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 20,
    marginHorizontal: -24,
  },
  hourlyScrollViewContent: {
    paddingHorizontal: 24,
    gap: 16,
  },
  hourlyColumn: {
    alignItems: 'center',
    width: 65,
  },
  hourlyTemp: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  hourlyTime: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    fontWeight: '400',
  },
  dailyForecastSection: {
    marginTop: 25,
    marginBottom: 10,
  },
  dailyForecastTitle: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 13,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginBottom: 12,
    letterSpacing: 1,
  },
  dailyForecastScrollContent: {
    gap: 12,
  },
  dailyCard: {
    width: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  dailyCardDay: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  dailyCardDate: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 11,
    marginTop: 2,
  },
  dailyCardCondition: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 6,
    textAlign: 'center',
  },
  dailyCardTempRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dailyCardTempMax: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  dailyCardTempMin: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    fontWeight: '400',
  },
  todayCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
  },
  todayCardLeft: {
    flex: 1.2,
  },
  todayCardRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  todayDate: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 14,
    fontWeight: 'normal',
  },
  todayDayName: {
    color: '#ffffff',
    fontSize: 26,
    fontWeight: '500',
    marginTop: 4,
  },
  todayTempRange: {
    color: '#ffffff',
    fontSize: 44,
    fontWeight: '300',
    marginTop: 10,
  },
  todayTempMin: {
    color: 'rgba(255, 255, 255, 0.4)',
  },
  listContainer: {
    width: '100%',
  },
  listItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
  },
  listItemDateCol: {
    flex: 2,
  },
  listItemDate: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 13,
    fontWeight: 'normal',
  },
  listItemDayName: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '500',
    marginTop: 2,
  },
  listItemIconCol: {
    flex: 1.5,
    alignItems: 'center',
  },
  listItemTempCol: {
    flex: 1.5,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 12,
  },
  listItemTempMax: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '500',
    width: 40,
    textAlign: 'right',
  },
  listItemTempMin: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 20,
    fontWeight: '500',
    width: 40,
    textAlign: 'right',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    color: 'rgba(255, 255, 255, 0.8)',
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
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
});
