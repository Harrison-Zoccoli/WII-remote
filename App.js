import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from './screens/HomeScreen';
import GyroscopeScreen from './screens/GyroscopeScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="Home"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#f8f9fa',
          },
          headerTintColor: '#000',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        <Stack.Screen 
          name="Home" 
          component={HomeScreen}
          options={{ title: 'WII Remote' }}
        />
        <Stack.Screen 
          name="Gyroscope" 
          component={GyroscopeScreen}
          options={{ title: 'WII Remote - Gyroscope' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
