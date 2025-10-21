// utils/pdfGenerator.js

import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy'; // Necesario para leer archivos locales
import { calculateBalances } from './balanceCalculator';
import { PARTICIPANTS } from '../constants/participants';
import { Alert } from 'react-native';

/**
 * Convierte el URI local de la imagen del recibo a una cadena Base64
 * y lo adjunta al objeto de gasto.
 */
const embedReceiptsInExpenses = async (expenses) => {
  const embeddedExpenses = [];
  for (const expense of expenses) {
    if (expense.receiptUri) {
      try {
        // Lee el archivo local y lo codifica como Base64
        const base64 = await FileSystem.readAsStringAsync(expense.receiptUri, {
          encoding: FileSystem.EncodingType.Base64,
        });
        // Crea la URL de datos para incrustar en HTML
        expense.base64Image = `data:image/jpeg;base64,${base64}`;
      } catch (error) {
        console.error(`Error al leer el recibo para ${expense.description}:`, error);
        expense.base64Image = null; // En caso de error, no incrustar imagen
      }
    }
    embeddedExpenses.push(expense);
  }
  return embeddedExpenses;
};


const generateHtml = (expenses, balances) => {
  // Ahora cada gasto en 'expenses' tiene 'base64Image'
  const expensesHtml = expenses.map(e => `
    <div class="expense-item">
        <h3>${e.description} - $${e.amount.toFixed(2)}</h3>
        <p>Pagador: ${PARTICIPANTS.find(p => p.id === e.paidBy)?.name || 'N/A'}</p>
        <p>Fecha: ${new Date(e.date).toLocaleDateString()}</p>
        
        <h4>Recibo Adjunto:</h4>
        ${e.base64Image ? 
        
            `<img src="${e.base64Image}" class="receipt-image" />` 
            : '<p style="color:red;">Recibo no encontrado.</p>'}
    </div>
  `).join('<hr>');

  const debtsHtml = balances.debts.map(d => `
    <li>**${d.from}** debe a **${d.to}**: **$${d.amount.toFixed(2)}**</li>
  `).join('');

  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);

  return `
    <html>
      <head>
        <style>
          /* Estilos para que el PDF se vea similar a la aplicación */
          body { font-family: sans-serif; padding: 20px; color: #333; }
          h1 { color: #4A148C; border-bottom: 2px solid #ddd; padding-bottom: 10px; }
          .summary-box { background-color: #F3E5F5; padding: 15px; border-radius: 8px; margin-bottom: 20px; }
          h2 { color: #4A148C; margin-top: 25px; }
          .expense-item { padding: 10px 0; }
          .receipt-image { width: 100%; max-width: 300px; height: auto; border: 1px solid #ccc; margin-top: 10px; }
          hr { border: 0; border-top: 1px dashed #eee; margin: 20px 0; }
          ul { list-style: none; padding: 0; }
          li { background-color: #E8F5E9; padding: 8px; margin-bottom: 5px; border-radius: 4px; }
        </style>
      </head>
      <body>
        <h1>Reporte de Gastos Compartidos</h1>
        
        <div class="summary-box">
            <p>Total de Gastos: <strong>$${totalAmount.toFixed(2)}</strong></p>
            <p>Promedio por Persona: <strong>$${balances.averagePerPerson.toFixed(2)}</strong></p>
        </div>
        
        <h2>Balances y Deudas Pendientes</h2>
        <ul>${debtsHtml || '<li>¡No hay deudas pendientes!</li>'}</ul>

        <h2>Detalle de Gastos y Recibos</h2>
        ${expensesHtml}
      </body>
    </html>
  `;
};

export const generateAndSharePdf = async (expenses) => {
  if (expenses.length === 0) {
      Alert.alert('Advertencia', 'No hay gastos registrados para generar un reporte.');
      return;
  }
  
  // 1. Convertir imágenes a Base64 antes de calcular balances y generar HTML
  const expensesWithImages = await embedReceiptsInExpenses(expenses);
  
  const balances = calculateBalances(expensesWithImages);
  const html = generateHtml(expensesWithImages, balances);

  try {
    const { uri } = await Print.printToFileAsync({ html });
    
    // Compartir Reporte (22. Botón "Generar PDF" funciona)
    const fileName = `ReporteGastos_${new Date().toISOString().slice(0, 10)}.pdf`;
    
    await Sharing.shareAsync(uri, { 
      mimeType: 'application/pdf', 
      dialogTitle: 'Compartir Reporte de Gastos',
      UTI: 'com.adobe.pdf',
      filename: fileName
    });

  } catch (error) {
    console.error("Error generando o compartiendo PDF:", error);
    Alert.alert('Error', 'Ocurrió un error al generar o compartir el PDF. Revise la consola para detalles.');
  }
};