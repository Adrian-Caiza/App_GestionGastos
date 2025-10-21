// app/_layout.jsx (Root Layout)

import { Stack } from 'expo-router';
import { ExpenseProvider } from '../context/ExpenseContext';

export default function RootLayout() {
  return (
    <ExpenseProvider>
      <Stack>
        {/* (tabs) contiene las 4 secciones navegables [cite: 23, 26, 51] */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        {/* new_expense.jsx se maneja como un Modal [cite: 25, 27, 51] */}
        <Stack.Screen 
          name="new_expense" 
          options={{ 
            presentation: 'modal', 
            headerShown: false // Ocultamos el header para un control total del diseño
          }} 
        /> 
      </Stack>
    </ExpenseProvider>
  );
}