import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';

const HomeScreen = ({ navigation }) => {
  const [playerName, setPlayerName] = useState('');

  const handleStart = () => {
    if (playerName.trim()) {
      // Print to terminal (this will show in your Expo development server logs)
      console.log(`🎮 Player "${playerName}" started the WII Remote!`);
      
      // Navigate to gyroscope screen with the player name
      navigation.navigate('Gyroscope', { playerName: playerName.trim() });
    } else {
      Alert.alert('Name Required', 'Please enter your name before starting!');
    }
  };

  const isStartDisabled = !playerName.trim();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>WII</Text>
      
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Enter Your Name:</Text>
        <TextInput
          style={styles.textInput}
          value={playerName}
          onChangeText={setPlayerName}
          placeholder="Your name here..."
          placeholderTextColor="#999"
          maxLength={20}
          autoCapitalize="words"
          autoCorrect={false}
        />
      </View>

      <TouchableOpacity 
        style={[
          styles.startButton,
          isStartDisabled && styles.startButtonDisabled
        ]}
        onPress={handleStart}
        disabled={isStartDisabled}
      >
        <Text style={[
          styles.buttonText,
          isStartDisabled && styles.buttonTextDisabled
        ]}>
          Start
        </Text>
      </TouchableOpacity>
      
      <StatusBar style="auto" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 40,
    textAlign: 'center',
  },
  inputContainer: {
    width: '100%',
    maxWidth: 300,
    marginBottom: 30,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  textInput: {
    borderWidth: 2,
    borderColor: '#007AFF',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    backgroundColor: '#f8f9fa',
    textAlign: 'center',
  },
  startButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 25,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  startButtonDisabled: {
    backgroundColor: '#ccc',
    elevation: 0,
    shadowOpacity: 0,
  },
  buttonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  buttonTextDisabled: {
    color: '#999',
  },
});

export default HomeScreen; 