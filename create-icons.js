// Este script crea archivos de iconos PNG básicos usando caracteres ASCII
// No es una solución ideal para producción, pero funciona para desarrollo

const fs = require('fs');
const { createCanvas } = require('canvas');

// Función para crear un icono básico
function createIcon(size, color, text) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  
  // Fondo
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);
  
  // Texto
  ctx.fillStyle = 'white';
  ctx.font = `bold ${size/3}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, size/2, size/2);
  
  return canvas.toBuffer();
}

// Crear directorio de iconos si no existe
if (!fs.existsSync('./icons')) {
  fs.mkdirSync('./icons');
}

// Crear iconos
try {
  const icon192 = createIcon(192, '#4285f4', 'RE');
  const icon512 = createIcon(512, '#4285f4', 'RE');
  
  fs.writeFileSync('./icons/icon-192x192.png', icon192);
  fs.writeFileSync('./icons/icon-512x512.png', icon512);
  
  console.log('Iconos creados correctamente');
} catch (error) {
  console.error('Error al crear los iconos:', error);
}
