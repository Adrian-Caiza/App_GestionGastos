// app/(tabs)/_layout.jsx

import { Tabs } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons'; 

export default function TabLayout() {
  return (
    <Tabs>
      [cite_start]{/* 26. 4 Tabs funcionan: Home, Balance, Recibos, Reporte [cite: 51] */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color }) => <FontAwesome name="home" color={color} size={28} />,
        }}
      />
      <Tabs.Screen
        name="balance"
        options={{
          title: 'Balance',
          tabBarIcon: ({ color }) => <FontAwesome name="calculator" color={color} size={28} />,
        }}
      />
      <Tabs.Screen
        name="recibos"
        options={{
          title: 'Recibos',
          tabBarIcon: ({ color }) => <FontAwesome name="image" color={color} size={28} />,
        }}
      />
      <Tabs.Screen
        name="reporte"
        options={{
          title: 'Reporte',
          tabBarIcon: ({ color }) => <FontAwesome name="file-pdf-o" color={color} size={28} />,
        }}
      />
    </Tabs>
  );
}