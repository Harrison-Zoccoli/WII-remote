import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import GyroscopeManager from '../utils/gyroscope';
import WebSocketClient from '../utils/websocketClient';

const GyroscopeDisplay = ({ playerName }) => {
  const [gyroscopeData, setGyroscopeData] = useState(null);
  const [isAvailable, setIsAvailable] = useState(true);
  const [error, setError] = useState(null);
  const [wsStatus, setWsStatus] = useState('Disconnected');

  useEffect(() => {
    let unsubscribe;

    const initializeGyroscope = async () => {
      try {
        const available = await GyroscopeManager.isAvailable();
        setIsAvailable(available);

        if (available) {
          // Connect to web server
          if (playerName) {
            WebSocketClient.connect(playerName);
            setWsStatus('Connecting...');
          }

          unsubscribe = GyroscopeManager.subscribe((data) => {
            if (data.error) {
              setError(data.error);
            } else {
              setGyroscopeData(data);
              setError(null);
              
              // Send data to web server
              if (playerName) {
                WebSocketClient.sendGyroscopeData(data);
                
                // Update WebSocket status
                const status = WebSocketClient.getConnectionStatus();
                setWsStatus(status.isConnected ? 'Connected' : 'Disconnected');
              }
            }
          });
        } else {
          setError('Gyroscope not available on this device');
        }
      } catch (err) {
        setError('Failed to initialize gyroscope');
        console.error('Gyroscope initialization error:', err);
      }
    };

    initializeGyroscope();

    // Cleanup on unmount
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
      WebSocketClient.disconnect();
    };
  }, [playerName]);

  if (!isAvailable || error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>
          {error || 'Gyroscope not available'}
        </Text>
      </View>
    );
  }

  if (!gyroscopeData) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Initializing gyroscope...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Gyroscope Data</Text>
      
      <View style={styles.statusContainer}>
        <Text style={styles.statusLabel}>Web Server:</Text>
        <Text style={[
          styles.statusText,
          wsStatus === 'Connected' ? styles.statusConnected : styles.statusDisconnected
        ]}>
          {wsStatus}
        </Text>
      </View>
      
      <View style={styles.dataContainer}>
        <View style={styles.dataRow}>
          <Text style={styles.label}>X (Pitch):</Text>
          <Text style={styles.value}>{gyroscopeData.x} rad/s</Text>
        </View>
        
        <View style={styles.dataRow}>
          <Text style={styles.label}>Y (Roll):</Text>
          <Text style={styles.value}>{gyroscopeData.y} rad/s</Text>
        </View>
        
        <View style={styles.dataRow}>
          <Text style={styles.label}>Z (Yaw):</Text>
          <Text style={styles.value}>{gyroscopeData.z} rad/s</Text>
        </View>
      </View>

      <Text style={styles.instruction}>
        Move your phone to see the gyroscope values change!
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 20,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    padding: 10,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  statusConnected: {
    color: '#28a745',
  },
  statusDisconnected: {
    color: '#dc3545',
  },
  dataContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    padding: 20,
    marginBottom: 30,
    width: '100%',
    maxWidth: 300,
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  value: {
    fontSize: 16,
    color: '#007AFF',
    fontFamily: 'monospace',
  },
  instruction: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#dc3545',
    textAlign: 'center',
  },
});

export default GyroscopeDisplay; 