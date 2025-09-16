import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import WebSocketClient from '../utils/websocketClient';

const GameScreen = ({ route }) => {
  const { playerName } = route.params || {};
  const [gameMode, setGameMode] = useState(false);
  const [shotCount, setShotCount] = useState(0);

  useEffect(() => {
    // Listen for game mode commands from web app
    const handleGameCommand = (command) => {
      if (command.type === 'enter_game_mode') {
        setGameMode(true);
        console.log('�� Entered Game Mode');
      } else if (command.type === 'exit_game_mode') {
        setGameMode(false);
        console.log('🎮 Exited Game Mode');
      }
    };

    // Add game command listener to WebSocket client
    WebSocketClient.addGameCommandListener(handleGameCommand);

    return () => {
      WebSocketClient.removeGameCommandListener(handleGameCommand);
    };
  }, []);

  const handleShoot = () => {
    if (!gameMode) return;

    const shotData = {
      type: 'shoot',
      playerName: playerName,
      timestamp: Date.now(),
      shotNumber: shotCount + 1
    };

    // Send shoot event to web app
    WebSocketClient.sendGameEvent(shotData);
    
    // Update local shot count
    setShotCount(prev => prev + 1);
    
    console.log(`🔫 Shot fired! (${shotCount + 1})`);
  };

  if (!gameMode) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Game Mode</Text>
        <Text style={styles.subtitle}>Waiting for game to start...</Text>
        <Text style={styles.instruction}>
          Go to the web app and click "🎮 Game Mode" to begin!
        </Text>
        <StatusBar style="auto" />
      </View>
    );
  }

  return (
    <View style={styles.gameContainer}>
      <TouchableOpacity 
        style={styles.shootButton}
        onPress={handleShoot}
        activeOpacity={0.8}
      >
        <Text style={styles.shootText}>SHOOT</Text>
        <Text style={styles.shotCount}>Shots: {shotCount}</Text>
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
    fontSize: 32,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 20,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  instruction: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  gameContainer: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  shootButton: {
    flex: 1,
    backgroundColor: '#dc3545',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 5,
    borderColor: '#fff',
  },
  shootText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
    textShadowColor: '#000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    marginBottom: 20,
  },
  shotCount: {
    fontSize: 24,
    color: '#fff',
    fontWeight: '600',
  },
});

export default GameScreen; 