import React from 'react';
import { View, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import GyroscopeDisplay from '../components/GyroscopeDisplay';

const GyroscopeScreen = ({ route }) => {
  const { playerName } = route.params || {};

  return (
    <View style={styles.container}>
      <GyroscopeDisplay playerName={playerName} />
      <StatusBar style="auto" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});

export default GyroscopeScreen;