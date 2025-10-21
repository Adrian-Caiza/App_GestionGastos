// app/(tabs)/reporte.jsx

import React from 'react';
import { View, Text, Button, StyleSheet, Alert, ScrollView, TouchableOpacity } from 'react-native';
import { useExpenses } from '../../context/ExpenseContext';
import { calculateBalances } from '../../utils/balanceCalculator';
import { generateAndSharePdf } from '../../utils/pdfGenerator'; // Se implementará a continuación
import { FontAwesome } from '@expo/vector-icons';

export default function ReporteScreen() {
  const { expenses } = useExpenses();
  const balances = calculateBalances(expenses);
  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);

  const handleGenerateAndShare = async (action) => {
    if (expenses.length === 0) {
      Alert.alert('Advertencia', 'No hay gastos registrados para generar un reporte.');
      return;
    }
    // Llama a la función que usa expo-print y expo-sharing
    await generateAndSharePdf(expenses, action); 
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.screenTitle}>Reporte Mensual</Text>
      
      <View style={styles.summaryContainer}>
          <View style={styles.summaryBox}>
              <Text style={styles.summaryLabel}>Total Gastos</Text>
              <Text style={styles.summaryValue}>${totalAmount.toFixed(2)}</Text>
          </View>
          <View style={styles.summaryBox}>
              <Text style={styles.summaryLabel}>Promedio/persona</Text>
              <Text style={styles.summaryValue}>${balances.averagePerPerson.toFixed(2)}</Text>
          </View>
      </View>
      
      {/* 22. Botón "Generar PDF" funciona [cite: 49] */}
      <TouchableOpacity 
        onPress={() => handleGenerateAndShare('generate')} 
        style={[styles.reportButton, { backgroundColor: '#4A148C' }]}
      >
        <FontAwesome name="download" size={20} color="white" style={{ marginRight: 8 }} />
        <Text style={styles.reportButtonText}>Generar PDF</Text>
      </TouchableOpacity>
      
      {/* Botón para Compartir Reporte [cite: 20] */}
      <TouchableOpacity 
        onPress={() => handleGenerateAndShare('share')} 
        style={[styles.reportButton, { backgroundColor: 'white', borderWidth: 2, borderColor: '#4A148C' }]}
      >
        <FontAwesome name="share-alt" size={20} color="#4A148C" style={{ marginRight: 8 }} />
        <Text style={[styles.reportButtonText, { color: '#4A148C' }]}>Compartir Reporte</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: 'white' },
    screenTitle: { fontSize: 28, fontWeight: 'bold', marginBottom: 30, color: '#4A148C' },
    summaryContainer: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 40 },
    summaryBox: { alignItems: 'center', padding: 15, backgroundColor: '#F3E5F5', borderRadius: 8, width: '48%' },
    summaryLabel: { fontSize: 16, color: 'gray' },
    summaryValue: { fontSize: 24, fontWeight: 'bold', color: '#4A148C' },
    reportButton: { 
        padding: 15, 
        borderRadius: 8, 
        marginTop: 15, 
        flexDirection: 'row', 
        justifyContent: 'center', 
        alignItems: 'center' 
    },
    reportButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
});