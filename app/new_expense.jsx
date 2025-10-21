// app/new_expense.jsx

import React, { useState } from 'react';
import { View, Text, TextInput, Alert, ScrollView, StyleSheet, TouchableOpacity, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker'; // 2. Image Picker [cite: 36]
import { Picker } from '@react-native-picker/picker'; 
import { router } from 'expo-router';
import { useExpenses } from '../context/ExpenseContext';
import { PARTICIPANTS } from '../constants/participants';
import { FontAwesome } from '@expo/vector-icons';

export default function NewExpenseModal() {
  // 1. Formulario tiene: descripción, monto, pagador, participantes [cite: 7, 36]
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState(PARTICIPANTS[0].id); 
  const [participants, setParticipants] = useState(PARTICIPANTS.map(p => p.id));
  const [receiptUri, setReceiptUri] = useState(null); // Uri de la foto
  const { addExpense } = useExpenses();

  const handleParticipantToggle = (id) => {
    setParticipants(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const pickImage = async () => {
    // 2. Image Picker toma foto (pide permisos) [cite: 36]
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso Requerido', 'Necesitamos permiso de la cámara para adjuntar el recibo.');
      return;
    }
    
    let result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setReceiptUri(result.assets[0].uri); 
    }
  };

  const validateAndSave = () => {
    const numericAmount = parseFloat(amount);
    
    // 9. Los datos deben validarse antes de guardar [cite: 9]
    if (!description.trim() || isNaN(numericAmount) || numericAmount <= 0) {
      Alert.alert('Error', 'Debe ingresar una descripción y un monto válido.');
      return;
    }
    if (participants.length === 0) {
      Alert.alert('Error', 'Debe haber al menos un participante.');
      return;
    }
    // 4. NO permite guardar sin foto (validación) & 5. Muestra error claro si falta recibo [cite: 8, 36]
    if (!receiptUri) {
      Alert.alert('Recibo Obligatorio', 'Cada gasto DEBE tener una foto del recibo adjunta para guardar el gasto.');
      return;
    }

    // 6. Gasto se guarda correctamente con todos los datos [cite: 36]
    const newExpense = {
      description,
      amount: numericAmount,
      paidBy,
      participants,
      receiptUri, 
    };

    addExpense(newExpense);
    router.back(); 
  };

  return (
    <View style={styles.container}>
        <View style={styles.header}>
            <Text style={styles.title}>Nuevo Gasto</Text>
            <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
                <FontAwesome name="close" size={24} color="gray" />
            </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
            {/* Descripción */}
            <Text style={styles.label}>Descripción</Text>
            <TextInput 
                placeholder="Ej: Cena con amigos" 
                value={description} 
                onChangeText={setDescription} 
                style={styles.input} 
            />
            
            {/* Monto */}
            <Text style={styles.label}>Monto</Text>
            <View style={styles.amountContainer}>
                <Text style={styles.currency}>$</Text>
                <TextInput 
                    placeholder="0.00" 
                    keyboardType="numeric" 
                    value={amount} 
                    onChangeText={setAmount} 
                    style={styles.amountInput}
                />
            </View>
            
            {/* Quién pagó */}
            <Text style={styles.label}>¿Quién pagó?</Text>
            <View style={styles.pickerWrapper}>
                <Picker selectedValue={paidBy} onValueChange={(itemValue) => setPaidBy(itemValue)}>
                    {PARTICIPANTS.map(p => (
                        <Picker.Item key={p.id} label={p.name} value={p.id} />
                    ))}
                </Picker>
            </View>
            
            {/* Participantes */}
            <Text style={styles.label}>Participantes</Text>
            <View style={styles.participantsContainer}>
                {PARTICIPANTS.map(p => (
                    <TouchableOpacity 
                        key={p.id} 
                        onPress={() => handleParticipantToggle(p.id)} 
                        style={[
                            styles.participantChip, 
                            { backgroundColor: participants.includes(p.id) ? '#4A148C' : '#E0E0E0' }
                        ]}
                    >
                        <Text style={{ color: participants.includes(p.id) ? 'white' : 'black' }}>{p.name}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Foto del Recibo */}
            <View style={styles.receiptBox}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
                    <Text style={{ fontWeight: 'bold' }}>Foto del Recibo </Text>
                    <Text style={styles.requiredChip}>* Obligatorio</Text>
                </View>
                
                <TouchableOpacity onPress={pickImage} style={styles.cameraIconContainer}>
                    {receiptUri ? (
                        // 3. Muestra preview de la foto capturada [cite: 36]
                        <Image source={{ uri: receiptUri }} style={styles.receiptPreview} />
                    ) : (
                        <>
                            <FontAwesome name="camera" size={36} color="#4A148C" />
                            <Text style={{ marginTop: 5 }}>Tomar Foto del Recibo</Text>
                            <Text style={{ fontSize: 12, color: 'gray' }}>Es necesario para registrar el gasto</Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>

            {/* Botón Guardar */}
            <TouchableOpacity onPress={validateAndSave} style={styles.saveButton}>
                <FontAwesome name="save" size={20} color="white" style={{ marginRight: 8 }} />
                <Text style={styles.saveButtonText}>Guardar Gasto con Recibo</Text>
            </TouchableOpacity>
        </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1, paddingTop: 50, backgroundColor: 'white' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#eee' },
    title: { fontSize: 24, fontWeight: 'bold' },
    scrollContent: { padding: 20 },
    label: { marginTop: 15, marginBottom: 5, fontWeight: 'bold' },
    input: { borderWidth: 1, borderColor: '#ccc', padding: 12, borderRadius: 5 },
    amountContainer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#ccc', borderRadius: 5, padding: 12 },
    currency: { marginRight: 5, fontSize: 16 },
    amountInput: { flex: 1, fontSize: 16 },
    pickerWrapper: { borderWidth: 1, borderColor: '#ccc', borderRadius: 5, overflow: 'hidden' },
    participantsContainer: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: 10 },
    participantChip: { paddingVertical: 8, paddingHorizontal: 15, borderRadius: 20 },
    receiptBox: { marginTop: 20, borderWidth: 2, borderColor: '#ccc', borderStyle: 'dashed', padding: 20, borderRadius: 10, alignItems: 'center' },
    requiredChip: { backgroundColor: '#FFCDD2', color: 'red', paddingHorizontal: 5, borderRadius: 3, fontSize: 12 },
    cameraIconContainer: { alignItems: 'center', padding: 10 },
    receiptPreview: { width: 150, height: 150, resizeMode: 'cover', borderRadius: 5, marginVertical: 10 },
    saveButton: { backgroundColor: '#4A148C', padding: 15, borderRadius: 8, marginTop: 30, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
    saveButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
});