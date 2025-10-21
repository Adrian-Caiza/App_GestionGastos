
import React from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, TouchableOpacity } from 'react-native';
import { Link } from 'expo-router';
import { useExpenses } from '../../context/ExpenseContext';
import { PARTICIPANTS } from '../../constants/participants';
import { FontAwesome } from '@expo/vector-icons';
import { Alert } from 'react-native';

const ExpenseItem = ({ expense, onRemove }) => {
  const pagador = PARTICIPANTS.find(p => p.id === expense.paidBy)?.name || 'Desconocido';
  const date = new Date(expense.date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
  const participantsList = expense.participants.map(id => id[0].toUpperCase()).join('');
  
  const handleDelete = () => {
    Alert.alert(
      "Confirmar Eliminación",
      `¿Estás seguro de que quieres eliminar el gasto "${expense.description}" de $${expense.amount.toFixed(2)}? El recibo también será eliminado.`,
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Eliminar", style: "destructive", onPress: () => onRemove(expense.id) }
      ]
    );
  };

  return (
    // 18. Los usuarios deben poder ver detalles de cada gasto [cite: 18]
    <Pressable onLongPress={handleDelete} style={styles.itemContainer}>
      {/* 17. Lista muestra: título, monto, fecha, pagador [cite: 47] */}
      <View style={styles.iconPlaceholder}>
        <FontAwesome name="money" size={24} color="#4A148C" />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.itemTitle} numberOfLines={1}>{expense.description}</Text>
        <Text style={styles.itemSubtitle}>Pagó: {pagador} | {date}</Text>
        <Text style={styles.participantsBadge}>{participantsList}</Text>
        <TouchableOpacity onPress={handleDelete}> 
          <FontAwesome name="trash" size={16} color="red" /> 
        </TouchableOpacity>
      </View>
      <Text style={styles.itemAmount}>${expense.amount.toFixed(2)}</Text>
    </Pressable>
  );
};

export default function HomeScreen() {
  const { expenses, removeExpense } = useExpenses();
  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <View style={styles.container}>
      {/* Botón para agregar nuevo gasto - Usa el modal [cite: 30, 31] */}
      <Link href="/new_expense" asChild>
        <Pressable style={styles.addButton}>
          <FontAwesome name="plus" size={20} color="white" />
        </Pressable>
      </Link>
      
      {/* 16. Pantalla Inicio lista gastos creados [cite: 47] */}
      <FlatList
        data={expenses}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <ExpenseItem expense={item} onRemove={removeExpense}/>}
        ListEmptyComponent={<Text style={styles.emptyText}>No hay gastos registrados. ¡Empieza agregando uno!</Text>}
      />
      <Link href="/new_expense" asChild>
        <Pressable style={styles.addButton}>
          <FontAwesome name="plus" size={24} color="white" />
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: 'white' },
    addButton: { 
        position: 'absolute', 
        bottom: 20, 
        right: 20, 
        backgroundColor: '#4A148C', 
        width: 50, 
        height: 50, 
        borderRadius: 25, 
        justifyContent: 'center', 
        alignItems: 'center',
        zIndex: 10,
        elevation: 5,
    },
    itemContainer: {
        flexDirection: 'row',
        padding: 15,
        borderBottomWidth: 1,
        borderColor: '#eee',
        alignItems: 'center',
    },
    iconPlaceholder: { marginRight: 15 },
    textContainer: { flex: 1 },
    itemTitle: { fontWeight: 'bold', fontSize: 16 },
    itemSubtitle: { color: 'gray' },
    itemAmount: { color: 'green', fontWeight: 'bold', fontSize: 16 },
    emptyText: { padding: 20, textAlign: 'center', color: 'gray' },
});