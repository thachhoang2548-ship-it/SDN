import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Keyboard,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getCurrentWeather, WeatherData } from '../services/weatherApi';

const HISTORY_KEY = '@weather_search_history';

const POPULAR_CITIES = [
  'Ho Chi Minh City',
  'Hanoi',
  'Da Nang',
  'Nha Trang',
  'Hai Phong',
  'Can Tho',
  'Da Lat',
  'Phu Quoc',
  'Hue',
  'Vung Tau',
  'New York',
  'London',
  'Tokyo',
  'Paris',
  'Seoul',
  'Singapore',
  'Sydney',
  'Bangkok',
  'Berlin',
  'Hong Kong',
  'Los Angeles',
  'Chicago',
  'San Francisco',
  'Toronto',
  'Khanh Hoa',
  'Kon Tum',
  'Kien Giang',
  'Kuala Lumpur',
  'Kyoto',
  'Kiev',
  'Kolkata',
  'Kobe',
  'An Giang',
  'Amsterdam',
  'Athens',
  'Abu Dhabi',
  'Bac Lieu',
  'Bac Ninh',
  'Ben Tre',
  'Binh Duong',
  'Binh Dinh',
  'Beijing',
  'Boston',
  'Brussels',
  'Budapest',
  'Buenos Aires',
  'Cape Town',
  'Copenhagen',
  'Dallas',
  'Delhi',
  'Dublin',
  'Doha',
  'Geneva',
  'Guangzhou',
  'Ha Giang',
  'Ha Nam',
  'Ha Tinh',
  'Helsinki',
  'Houston',
  'Istanbul',
  'Jakarta',
  'Lai Chau',
  'Lam Dong',
  'Lang Son',
  'Lao Cai',
  'Long An',
  'Lisbon',
  'Madrid',
  'Manila',
  'Melbourne',
  'Mexico City',
  'Miami',
  'Milan',
  'Moscow',
  'Munich',
  'Mumbai',
  'Nam Dinh',
  'Nghe An',
  'Ninh Binh',
  'Ninh Thuan',
  'New Delhi',
  'Osaka',
  'Oslo',
  'Phan Thiet',
  'Phu Yen',
  'Prague',
  'Phnom Penh',
  'Quang Binh',
  'Quang Nam',
  'Quang Ngai',
  'Quang Ninh',
  'Quang Tri',
  'Rome',
  'Rio de Janeiro',
  'Riyadh',
  'Soc Trang',
  'Son La',
  'Shanghai',
  'Seattle',
  'Stockholm',
  'Thanh Hoa',
  'Tien Giang',
  'Tra Vinh',
  'Taipei',
  'Vinh Long',
  'Vinh',
  'Vienna',
  'Vancouver',
  'Washington DC',
  'Warsaw',
  'Yen Bai',
  'Yokohama',
  'Zurich'
];

export default function HomeScreen() {
  const [cityInput, setCityInput] = useState('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);

  // Filter and sort suggestions: prefix matches first, then contains matches
  const suggestions = cityInput.trim().length >= 1
    ? POPULAR_CITIES.filter(city => 
        city.toLowerCase().includes(cityInput.toLowerCase()) && 
        city.toLowerCase() !== cityInput.trim().toLowerCase()
      )
      .sort((a, b) => {
        const aStarts = a.toLowerCase().startsWith(cityInput.toLowerCase());
        const bStarts = b.toLowerCase().startsWith(cityInput.toLowerCase());
        if (aStarts && !bStarts) return -1;
        if (!aStarts && bStarts) return 1;
        return a.localeCompare(b);
      })
      .slice(0, 5)
    : [];

  const handleSuggestionPress = (city: string) => {
    setCityInput('');
    saveToHistory(city);
    Keyboard.dismiss();
    router.push({
      pathname: '/detail',
      params: { city }
    });
  };

  // Load search history on mount
  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const storedHistory = await AsyncStorage.getItem(HISTORY_KEY);
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (e) {
      console.error('Failed to load history', e);
    }
  };

  const saveToHistory = async (cityName: string) => {
    try {
      // Clean and normalize city name
      const formattedName = cityName.trim();
      if (!formattedName) return;

      // Filter out existing occurrences, insert at the beginning, limit to 5
      const updatedHistory = [
        formattedName,
        ...history.filter(item => item.toLowerCase() !== formattedName.toLowerCase())
      ].slice(0, 5);

      setHistory(updatedHistory);
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
    } catch (e) {
      console.error('Failed to save history', e);
    }
  };

  const clearHistory = async () => {
    try {
      await AsyncStorage.removeItem(HISTORY_KEY);
      setHistory([]);
    } catch (e) {
      console.error('Failed to clear history', e);
    }
  };

  const handleSearch = async (cityName?: string) => {
    const targetCity = cityName || cityInput;
    if (!targetCity.trim()) return;

    Keyboard.dismiss();
    setLoading(true);
    setError(null);

    try {
      const data = await getCurrentWeather(targetCity);
      setWeather(data);
      // Save searched city to history
      await saveToHistory(data.name);
      if (!cityName) {
        setCityInput('');
      }
    } catch (err: any) {
      setWeather(null);
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const navigateToDetail = () => {
    if (weather) {
      router.push({
        pathname: '/detail',
        params: { city: weather.name }
      });
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

        {/* Background Gradient */}
        <LinearGradient
          colors={['#0c0b17', '#111026', '#171638']}
          style={StyleSheet.absoluteFill}
        />

        <SafeAreaView style={styles.safeArea}>
          <ScrollView
            contentContainerStyle={styles.scrollContainer}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Header with Back Button */}
            <View style={styles.headerRow}>
              <TouchableOpacity onPress={() => router.push('/')} style={styles.backButton}>
                <Ionicons name="chevron-back" size={24} color="#ffffff" />
              </TouchableOpacity>
              <View style={styles.headerTextContainer}>
                <Text style={styles.appName}>WEATHER FLOW</Text>
                <Text style={styles.appSubtitle}>Search and track weather globally</Text>
              </View>
            </View>

            {/* Search Input Container */}
            <View style={styles.searchContainer}>
              <View style={styles.inputWrapper}>
                <Ionicons name="search" size={20} color="#a09ebb" style={styles.searchIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter city name... (e.g. Hanoi)"
                  placeholderTextColor="#6c6a85"
                  value={cityInput}
                  onChangeText={setCityInput}
                  onSubmitEditing={() => handleSearch()}
                  returnKeyType="search"
                  autoCorrect={false}
                />
                {cityInput.length > 0 && (
                  <TouchableOpacity onPress={() => setCityInput('')}>
                    <Ionicons name="close-circle" size={18} color="#a09ebb" style={styles.clearIcon} />
                  </TouchableOpacity>
                )}
              </View>
              <TouchableOpacity
                style={styles.searchButton}
                onPress={() => handleSearch()}
                activeOpacity={0.8}
              >
                <Text style={styles.searchButtonText}>Search</Text>
              </TouchableOpacity>
            </View>

            {/* Autocomplete Suggestions */}
            {suggestions.length > 0 && (
              <View style={styles.suggestionsContainer}>
                {suggestions.map((city, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.suggestionItem}
                    onPress={() => handleSuggestionPress(city)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="location-outline" size={18} color="#a09ebb" style={{ marginRight: 10 }} />
                    <Text style={styles.suggestionText}>{city}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Error Message */}
            {error && (
              <View style={styles.errorContainer}>
                <Ionicons name="alert-circle" size={24} color="#ff5a5a" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* Loading Indicator */}
            {loading && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#3c6cc4" />
                <Text style={styles.loadingText}>Fetching weather data...</Text>
              </View>
            )}

            {/* Weather Result Card */}
            {!loading && weather && (
              <TouchableOpacity
                style={styles.cardContainer}
                onPress={navigateToDetail}
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={['#3c6cc4', '#264e9a']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.cardGradient}
                >
                  <View style={styles.cardHeader}>
                    <View>
                      <Text style={styles.cityName}>{weather.name}</Text>
                      <Text style={styles.countryName}>{weather.country}</Text>
                    </View>
                    <Image
                      source={{ uri: `https://openweathermap.org/img/wn/${weather.icon}@2x.png` }}
                      style={styles.weatherIcon}
                    />
                  </View>

                  <View style={styles.cardBody}>
                    <Text style={styles.tempText}>{weather.temp}°C</Text>
                    <View style={styles.conditionContainer}>
                      <Text style={styles.conditionText}>{weather.description}</Text>
                      <Text style={styles.tempRangeText}>
                        H: {weather.tempMax}°  L: {weather.tempMin}°
                      </Text>
                    </View>
                  </View>

                  <View style={styles.cardFooter}>
                    <Text style={styles.footerHint}>Tap to view details</Text>
                    <Ionicons name="arrow-forward" size={16} color="#ffffff" />
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            )}

            {/* Search History */}
            {!loading && history.length > 0 && (
              <View style={styles.historyContainer}>
                <View style={styles.historyHeader}>
                  <Text style={styles.historyTitle}>Recent Searches</Text>
                  <TouchableOpacity onPress={clearHistory}>
                    <Text style={styles.clearHistoryText}>Clear All</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.historyList}>
                  {history.map((cityName, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.historyItem}
                      onPress={() => {
                        router.push({
                          pathname: '/detail',
                          params: { city: cityName }
                        });
                      }}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="time-outline" size={18} color="#a09ebb" />
                      <Text style={styles.historyItemText}>{cityName}</Text>
                      <Ionicons name="chevron-forward" size={16} color="#6c6a85" style={{ marginLeft: 'auto' }} />
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* If no searches yet */}
            {!weather && !loading && history.length === 0 && (
              <View style={styles.emptyContainer}>
                <Ionicons name="cloudy-outline" size={80} color="rgba(160, 158, 187, 0.15)" />
                <Text style={styles.emptyText}>Find weather in your city</Text>
                <Text style={styles.emptySubtext}>Type a city name above to get started</Text>
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0c0b17',
  },
  safeArea: {
    flex: 1,
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
    gap: 15,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTextContainer: {
    flex: 1,
  },
  appName: {
    fontSize: 24,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: 2,
  },
  appSubtitle: {
    fontSize: 14,
    color: '#a09ebb',
    marginTop: 4,
    fontWeight: '400',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 10,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 12,
    height: 52,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    color: '#ffffff',
    fontSize: 15,
    height: '100%',
  },
  clearIcon: {
    marginLeft: 4,
  },
  suggestionsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    marginTop: -10,
    marginBottom: 20,
    overflow: 'hidden',
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  suggestionText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '500',
  },
  searchButton: {
    backgroundColor: '#3c6cc4',
    borderRadius: 12,
    height: 52,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3c6cc4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  searchButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 90, 90, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 90, 90, 0.3)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    gap: 12,
  },
  errorText: {
    color: '#ffaaaa',
    fontSize: 14,
    flex: 1,
    fontWeight: '500',
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  loadingText: {
    color: '#a09ebb',
    fontSize: 14,
  },
  cardContainer: {
    width: '100%',
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 25,
    shadowColor: '#3c6cc4',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 6,
  },
  cardGradient: {
    padding: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cityName: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  countryName: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '500',
    marginTop: 2,
  },
  weatherIcon: {
    width: 64,
    height: 64,
  },
  cardBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 15,
    marginBottom: 15,
  },
  tempText: {
    fontSize: 54,
    fontWeight: '900',
    color: '#ffffff',
  },
  conditionContainer: {
    alignItems: 'flex-end',
  },
  conditionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    textTransform: 'capitalize',
  },
  tempRangeText: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.15)',
    paddingTop: 12,
  },
  footerHint: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '500',
  },
  historyContainer: {
    width: '100%',
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  clearHistoryText: {
    fontSize: 13,
    color: '#3c6cc4',
    fontWeight: '600',
  },
  historyList: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 16,
    overflow: 'hidden',
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    gap: 12,
  },
  historyItemText: {
    fontSize: 15,
    color: '#e0dff2',
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#a09ebb',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6c6a85',
    textAlign: 'center',
  },
});
