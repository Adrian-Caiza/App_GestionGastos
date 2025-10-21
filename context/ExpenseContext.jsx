// context/ExpenseContext.jsx

import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';

const EXPENSES_STORAGE_KEY = 'shared_expenses';
const ExpenseContext = createContext();

export const ExpenseProvider = ({ children }) => {
  const [expenses, setExpenses] = useState([]); // 8. Estado global de gastos en Context [cite: 38]
  const [isLoading, setIsLoading] = useState(true);
  
  // Función para cargar los gastos (11. AsyncStorage CARGA gastos al abrir app [cite: 38])
  useEffect(() => {
    const loadExpenses = async () => {
      try {
        const storedExpenses = await AsyncStorage.getItem(EXPENSES_STORAGE_KEY);
        if (storedExpenses) {
          setExpenses(JSON.parse(storedExpenses));
        }
      } catch (error) {
        console.error("Error loading expenses:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadExpenses();
  }, []);

  // Función auxiliar para guardar en AsyncStorage
  const saveExpenses = async (newExpenses) => {
    try {
      // 10. AsyncStorage GUARDA gastos al crear [cite: 38]
      await AsyncStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(newExpenses));
    } catch (error) {
      console.error("Error saving expenses:", error);
    }
  };

  // 9. Función agregar gasto en Context [cite: 38]
  const addExpense = useCallback(async (newExpense) => {
    const expenseWithId = { 
      ...newExpense, 
      id: Date.now().toString(), 
      date: new Date().toISOString() 
    };
    setExpenses(prevExpenses => {
      const updatedExpenses = [expenseWithId, ...prevExpenses];
      saveExpenses(updatedExpenses); // Guarda en AsyncStorage
      return updatedExpenses;
    });
  }, []);

  // Función para eliminar un gasto y su archivo asociado
  const removeExpense = useCallback(async (expenseId) => {
    setExpenses(prevExpenses => {
      const expenseToDelete = prevExpenses.find(e => e.id === expenseId);
      
      // 1. Eliminar archivo físico (Recibo)
      if (expenseToDelete && expenseToDelete.receiptUri) {
        try {
          // Usa FileSystem para eliminar el archivo del sistema de archivos local
          FileSystem.deleteAsync(expenseToDelete.receiptUri, { idempotent: true });
        } catch (error) {
          console.error("Error deleting receipt file:", error);
        }
      }

      // 2. Eliminar gasto del estado
      const updatedExpenses = prevExpenses.filter(e => e.id !== expenseId);
      
      // 3. Actualizar AsyncStorage
      saveExpenses(updatedExpenses); 
      
      return updatedExpenses;
    });
  }, []);

  const value = {
    expenses,
    isLoading,
    addExpense,
    removeExpense,
  };

  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>; // 7. Context API creado y Provider envuelve la app [cite: 38]
};

export const useExpenses = () => useContext(ExpenseContext);