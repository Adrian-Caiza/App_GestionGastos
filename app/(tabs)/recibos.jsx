// app/(tabs)/recibos.jsx

import React, { useState } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { useExpenses } from '../../context/ExpenseContext';
import { FontAwesome } from '@expo/vector-icons';
import { PARTICIPANTS } from '../../constants/participants';

const ReceiptModal = ({ isVisible, expense, onClose }) => {
  if (!expense) return null;
  const pagador = PARTICIPANTS.find(p => p.id === expense.paidBy)?.name || 'N/A';
  
  // 20. Modal muestra datos del gasto [cite: 47]
  return (
    <Modal visible={isVisible} onRequestClose={onClose} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>{expense.description}</Text>
          <Text>Pagó: {pagador} | Participantes: {expense.participants.length}</Text>
          <Text style={styles.modalAmount}>Monto: ${expense.amount.toFixed(2)}</Text>
          {/* 19. Click en recibo abre modal con imagen grande [cite: 47] */}
          <Image source={{ uri: expense.receiptUri }} style={styles.fullReceiptImage} />
          <TouchableOpacity onPress={onClose} style={styles.closeModalButton}>
            <Text style={{ color: 'white', fontWeight: 'bold' }}>Cerrar Galería</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default function RecibosScreen() {
  const { expenses } = useExpenses();
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const openReceiptModal = (expense) => {
    setSelectedExpense(expense);
    setIsModalVisible(true);
  };
  
  // 18. Galería muestra grid de recibos (fotos) [cite: 47]
  return (
    <View style={styles.container}>
      <Text style={styles.screenTitle}>Galería de Recibos</Text>
      <Text style={styles.receiptCount}>{expenses.length} recibos registrados</Text>
      
      <FlatList
        data={expenses}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.gridItem} 
            onPress={() => openReceiptModal(item)}
          >
            <Image source={{ uri: item.receiptUri }} style={styles.receiptImage} />
            <Text style={styles.itemText} numberOfLines={1}>{item.description}</Text>
            <Text style={styles.itemAmount}>${item.amount.toFixed(2)}</Text>
            <View style={styles.zoomIcon}><FontAwesome name="search-plus" size={16} color="white" /></View>
          </TouchableOpacity>
        )}
      />
      
      <ReceiptModal 
        isVisible={isModalVisible} 
        expense={selectedExpense} 
        onClose={() => setIsModalVisible(false)} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 10, backgroundColor: 'white' },
    screenTitle: { fontSize: 24, fontWeight: 'bold', color: 'orangered', padding: 10 },
    receiptCount: { paddingHorizontal: 10, marginBottom: 15, color: 'gray' },
    gridItem: { flex: 1, margin: 5, padding: 10, borderWidth: 1, borderColor: '#ccc', borderRadius: 8, alignItems: 'center', position: 'relative' },
    receiptImage: { width: '100%', height: 120, resizeMode: 'cover', borderRadius: 5, marginBottom: 5 },
    itemText: { fontWeight: 'bold' },
    itemAmount: { color: 'green' },
    zoomIcon: { position: 'absolute', top: 15, right: 15, backgroundColor: 'rgba(0,0,0,0.5)', padding: 5, borderRadius: 10 },
    
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center' },
    modalContent: { width: '90%', backgroundColor: 'white', padding: 20, borderRadius: 10, alignItems: 'center' },
    modalTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 5 },
    modalAmount: { fontSize: 18, color: 'green', marginVertical: 10 },
    fullReceiptImage: { width: '100%', height: 400, resizeMode: 'contain', marginVertical: 15, borderWidth: 1, borderColor: '#eee' },
    closeModalButton: { marginTop: 15, padding: 10, backgroundColor: 'red', borderRadius: 5, width: '100%', alignItems: 'center' }
});