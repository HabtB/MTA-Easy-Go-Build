import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { 
  Card, 
  Title, 
  Text, 
  Switch, 
  Button, 
  List, 
  Divider,
  TextInput,
  Avatar,
  Chip
} from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const API_BASE_URL = 'http://192.168.1.134:3000/api/v1';

const ProfileScreen = ({ navigation }) => {
  const [user, setUser] = useState(null);
  const [preferences, setPreferences] = useState({
    wheelchairAccessible: false,
    highContrastMode: false,
    largeTextMode: false,
    voiceAnnouncementsOn: false,
    pushNotificationsOn: true,
    locationSharingOn: false,
    preferFasterRoutes: true,
    avoidTransfers: false,
    defaultTransportMode: 'subway',
    maxWalkingDistance: 800,
  });
  const [savedPlaces, setSavedPlaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newPlace, setNewPlace] = useState('');

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      const response = await axios.get(`${API_BASE_URL}/users/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data) {
        setUser(response.data);
        if (response.data.preferences) {
          setPreferences({ ...preferences, ...response.data.preferences });
        }
        setSavedPlaces(response.data.savedPlaces || []);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      Alert.alert('Error', 'Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const updatePreferences = async (key, value) => {
    const newPrefs = { ...preferences, [key]: value };
    setPreferences(newPrefs);

    try {
      const token = await AsyncStorage.getItem('token');
      await axios.put(`${API_BASE_URL}/users/preferences`, newPrefs, {
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (error) {
      console.error('Error updating preferences:', error);
      // Revert the change on error
      setPreferences(preferences);
      Alert.alert('Error', 'Failed to update preferences');
    }
  };

  const addSavedPlace = async () => {
    if (!newPlace.trim()) {
      Alert.alert('Error', 'Please enter a place name');
      return;
    }

    try {
      const token = await AsyncStorage.getItem('token');
      const response = await axios.post(
        `${API_BASE_URL}/users/saved-places`,
        { place: newPlace.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setSavedPlaces(response.data.savedPlaces);
        setNewPlace('');
        Alert.alert('Success', 'Place saved successfully!');
      }
    } catch (error) {
      console.error('Error adding saved place:', error);
      Alert.alert('Error', 'Failed to save place');
    }
  };

  const removeSavedPlace = async (place) => {
    Alert.alert(
      'Remove Place',
      `Are you sure you want to remove "${place}" from your saved places?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('token');
              // Note: This endpoint would need to be implemented in the backend
              const newPlaces = savedPlaces.filter(p => p !== place);
              setSavedPlaces(newPlaces);
              Alert.alert('Success', 'Place removed successfully!');
            } catch (error) {
              console.error('Error removing saved place:', error);
              Alert.alert('Error', 'Failed to remove place');
            }
          },
        },
      ]
    );
  };

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.multiRemove(['token', 'user']);
              navigation.reset({
                index: 0,
                routes: [{ name: 'Login' }],
              });
            } catch (error) {
              console.error('Error signing out:', error);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* User Info */}
      <Card style={styles.card}>
        <Card.Content style={styles.userInfoContent}>
          <Avatar.Text 
            size={80} 
            label={user?.firstName?.charAt(0) || 'U'} 
            style={styles.avatar}
          />
          <View style={styles.userDetails}>
            <Title style={styles.userName}>
              {user?.firstName} {user?.lastName}
            </Title>
            <Text style={styles.userEmail}>{user?.email}</Text>
            <View style={styles.profileStatus}>
              <Chip 
                icon={user?.profileComplete ? "check-circle" : "alert-circle"}
                style={[
                  styles.statusChip,
                  user?.profileComplete ? styles.completeChip : styles.incompleteChip
                ]}
                textStyle={styles.statusChipText}
              >
                {user?.profileComplete ? 'Profile Complete' : 'Profile Incomplete'}
              </Chip>
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* Accessibility Preferences */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>♿ Accessibility</Title>
          
          <List.Item
            title="Wheelchair Accessible Routes"
            description="Only show step-free routes"
            left={(props) => <List.Icon {...props} icon="wheelchair-accessibility" />}
            right={() => (
              <Switch
                value={preferences.wheelchairAccessible}
                onValueChange={(value) => updatePreferences('wheelchairAccessible', value)}
              />
            )}
          />
          <Divider />
          
          <List.Item
            title="High Contrast Mode"
            description="Improve text visibility"
            left={(props) => <List.Icon {...props} icon="contrast" />}
            right={() => (
              <Switch
                value={preferences.highContrastMode}
                onValueChange={(value) => updatePreferences('highContrastMode', value)}
              />
            )}
          />
          <Divider />
          
          <List.Item
            title="Large Text Mode"
            description="Increase text size"
            left={(props) => <List.Icon {...props} icon="format-size" />}
            right={() => (
              <Switch
                value={preferences.largeTextMode}
                onValueChange={(value) => updatePreferences('largeTextMode', value)}
              />
            )}
          />
          <Divider />
          
          <List.Item
            title="Voice Announcements"
            description="Audio navigation guidance"
            left={(props) => <List.Icon {...props} icon="volume-high" />}
            right={() => (
              <Switch
                value={preferences.voiceAnnouncementsOn}
                onValueChange={(value) => updatePreferences('voiceAnnouncementsOn', value)}
              />
            )}
          />
        </Card.Content>
      </Card>

      {/* Travel Preferences */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>🚇 Travel Preferences</Title>
          
          <List.Item
            title="Prefer Faster Routes"
            description="Prioritize speed over convenience"
            left={(props) => <List.Icon {...props} icon="speedometer" />}
            right={() => (
              <Switch
                value={preferences.preferFasterRoutes}
                onValueChange={(value) => updatePreferences('preferFasterRoutes', value)}
              />
            )}
          />
          <Divider />
          
          <List.Item
            title="Avoid Transfers"
            description="Minimize route changes"
            left={(props) => <List.Icon {...props} icon="swap-horizontal" />}
            right={() => (
              <Switch
                value={preferences.avoidTransfers}
                onValueChange={(value) => updatePreferences('avoidTransfers', value)}
              />
            )}
          />
          <Divider />
          
          <List.Item
            title="Default Transport Mode"
            description={`Currently: ${preferences.defaultTransportMode}`}
            left={(props) => <List.Icon {...props} icon="train" />}
            onPress={() => {
              Alert.alert(
                'Default Transport Mode',
                'Choose your preferred transport mode',
                [
                  { text: 'Subway', onPress: () => updatePreferences('defaultTransportMode', 'subway') },
                  { text: 'Bus', onPress: () => updatePreferences('defaultTransportMode', 'bus') },
                  { text: 'Walk', onPress: () => updatePreferences('defaultTransportMode', 'walk') },
                  { text: 'Cancel', style: 'cancel' },
                ]
              );
            }}
          />
        </Card.Content>
      </Card>

      {/* Notifications */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>🔔 Notifications</Title>
          
          <List.Item
            title="Push Notifications"
            description="Service alerts and trip updates"
            left={(props) => <List.Icon {...props} icon="bell" />}
            right={() => (
              <Switch
                value={preferences.pushNotificationsOn}
                onValueChange={(value) => updatePreferences('pushNotificationsOn', value)}
              />
            )}
          />
          <Divider />
          
          <List.Item
            title="Location Sharing"
            description="For personalized alerts"
            left={(props) => <List.Icon {...props} icon="map-marker" />}
            right={() => (
              <Switch
                value={preferences.locationSharingOn}
                onValueChange={(value) => updatePreferences('locationSharingOn', value)}
              />
            )}
          />
        </Card.Content>
      </Card>

      {/* Saved Places */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>📍 Saved Places</Title>
          
          <View style={styles.addPlaceContainer}>
            <TextInput
              label="Add new place"
              value={newPlace}
              onChangeText={setNewPlace}
              style={styles.addPlaceInput}
              placeholder="e.g., Times Square, Home, Work"
            />
            <Button
              mode="contained"
              onPress={addSavedPlace}
              style={styles.addPlaceButton}
              contentStyle={styles.buttonContent}
            >
              Add
            </Button>
          </View>

          {savedPlaces.length > 0 ? (
            savedPlaces.map((place, index) => (
              <View key={index}>
                <List.Item
                  title={place}
                  left={(props) => <List.Icon {...props} icon="map-marker" />}
                  right={(props) => (
                    <Button
                      {...props}
                      mode="text"
                      onPress={() => removeSavedPlace(place)}
                      textColor="#dc2626"
                    >
                      Remove
                    </Button>
                  )}
                  onPress={() => {
                    navigation.navigate('Plan', {
                      screen: 'TripPlanner',
                      params: { to: place }
                    });
                  }}
                />
                {index < savedPlaces.length - 1 && <Divider />}
              </View>
            ))
          ) : (
            <Text style={styles.noPlacesText}>
              No saved places yet. Add your favorite locations for quick trip planning!
            </Text>
          )}
        </Card.Content>
      </Card>

      {/* Account Actions */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>⚙️ Account</Title>
          
          <Button
            mode="outlined"
            onPress={() => navigation.navigate('Payments')}
            style={styles.accountButton}
            icon="credit-card"
          >
            Manage OMNY Wallet
          </Button>
          
          <Button
            mode="outlined"
            onPress={handleSignOut}
            style={[styles.accountButton, styles.signOutButton]}
            textColor="#dc2626"
            icon="logout"
          >
            Sign Out
          </Button>
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  card: {
    margin: 16,
    elevation: 2,
    borderRadius: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 16,
  },
  userInfoContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
  },
  avatar: {
    backgroundColor: '#059669',
    marginRight: 20,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
  },
  profileStatus: {
    flexDirection: 'row',
  },
  statusChip: {
    alignSelf: 'flex-start',
  },
  completeChip: {
    backgroundColor: '#dcfce7',
  },
  incompleteChip: {
    backgroundColor: '#fef3c7',
  },
  statusChipText: {
    fontSize: 12,
  },
  addPlaceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  addPlaceInput: {
    flex: 1,
    marginRight: 12,
    backgroundColor: '#ffffff',
  },
  addPlaceButton: {
    backgroundColor: '#059669',
  },
  buttonContent: {
    paddingVertical: 8,
  },
  noPlacesText: {
    textAlign: 'center',
    color: '#6b7280',
    fontStyle: 'italic',
    marginTop: 16,
  },
  accountButton: {
    marginBottom: 12,
    borderColor: '#059669',
  },
  signOutButton: {
    borderColor: '#dc2626',
  },
});

export default ProfileScreen;
