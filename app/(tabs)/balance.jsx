// app/(tabs)/balance.jsx

import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useExpenses } from '../../context/ExpenseContext';
import { calculateBalances } from '../../utils/balanceCalculator';
import { PARTICIPANTS } from '../../constants/participants';

export default function BalanceScreen() {
  const { expenses } = useExpenses();
  const { totalSpent, averagePerPerson, debts } = calculateBalances(expenses);
  
  const getParticipantName = (id) => PARTICIPANTS.find(p => p.id === id)?.name || id;

  // 15. Muestra balances en pantalla "Balance" [cite: 41]
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.headerTitle}>Balance de Cuentas</Text>
      <Text style={styles.headerSubtitle}>¿Quién debe a quién?</Text>

      {/* Resumen de Deudas */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Resumen de Deudas</Text>
        {debts.length === 0 ? (
          <Text style={styles.noDebts}>Todo está liquidado. ¡Bien hecho!</Text>
        ) : (
          debts.map((debt, index) => (
            <View key={index} style={styles.debtItem}>
              <Text style={{ fontWeight: '600' }}>{debt.from} debe a {debt.to}</Text>
              <Text style={styles.debtAmount}>${debt.amount.toFixed(2)}</Text>
              {/* Aquí iría el botón "Marcar pagado" */}
            </View>
          ))
        )}
      </View>

      {/* Algoritmo de División - Muestra de Cálculo */}
      <View style={styles.algorithmBox}>
        <Text style={styles.algorithmTitle}>Algoritmo de División</Text>
        <Text style={styles.algorithmText}>Promedio por persona: **${averagePerPerson.toFixed(2)}**</Text> 
        <Text style={{ marginTop: 10, fontWeight: '600' }}>Gasto Total por Persona:</Text>
        {Array.from(totalSpent.entries()).map(([id, spent]) => (
          <Text key={id} style={styles.algorithmText}>{getParticipantName(id)} gastó: **${spent.toFixed(2)}**</Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: 'white' },
    headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#4A148C' },
    headerSubtitle: { marginBottom: 20, color: 'gray' },
    section: { marginBottom: 30, padding: 10, backgroundColor: '#F3E5F5', borderRadius: 8 },
    sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 10, color: '#4A148C' },
    noDebts: { marginTop: 10, fontStyle: 'italic' },
    debtItem: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#eee' },
    debtAmount: { fontWeight: 'bold', color: 'red' },
    algorithmBox: { padding: 15, backgroundColor: '#E8F5E9', borderRadius: 8 },
    algorithmTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: 'green' },
    algorithmText: { marginBottom: 3 },
});