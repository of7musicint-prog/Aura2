const fs = require('fs');

const content = fs.readFileSync('src/App.tsx', 'utf8');
const lines = content.split('\n');

const spanishRegex = /[áéíóúñ¡¿]/i;
const commonSpanishWords = /\b(el|la|los|las|un|una|unos|unas|de|del|al|con|para|por|en|su|sus|este|esta|estos|estas|ese|esa|esos|esas|como|pero|sino|mas|ya|muy|bien|si|no|sí|que|qué|quien|quién|cual|cuál|donde|dónde|cuando|cuándo|como|cómo|porque|porqué|usuario|socio|código|contraseña|billetera|ganancias|retiro|depósito|administrador|comprar|plan|potencia|verificación|módulo|pago|soporte|asistente|mensajes|atención|aviso|error|éxito|guardar|cancelar|editar|eliminar|crear|duplicar|baja|confirmación|atención|requerida)\b/i;

let matches = [];

lines.forEach((line, index) => {
  const lineNum = index + 1;
  const trimmed = line.trim();
  
  // Skip comments, imports, types, or console logging lines
  if (
    trimmed.startsWith('//') || 
    trimmed.startsWith('*') || 
    trimmed.startsWith('import') ||
    trimmed.startsWith('console.') ||
    trimmed.includes('console.error') ||
    trimmed.includes('console.warn') ||
    trimmed.includes('console.log') ||
    trimmed.includes('console.info')
  ) {
    return;
  }
  
  // Check if it already uses the t() translation helper
  if (trimmed.includes('t(') || trimmed.includes('t (')) {
    return;
  }
  
  // Find lines that have Spanish accented characters OR common Spanish words
  if (spanishRegex.test(line) || commonSpanishWords.test(line)) {
    // Exclude basic javascript/typescript declarations that don't have user-facing texts
    const isCodeLogicWithoutLiteral = /^(const|let|var|import|export|function|class|interface|type)\s/.test(trimmed) && !/["'`](.*)["'`]/.test(line);
    
    if (!isCodeLogicWithoutLiteral) {
      const hasStringLiteral = /["'`]([^"'`]*[a-zA-Zñáéíóúü\s]+[^"'`]*)["'`]/.test(line);
      const hasJsxText = />\s*([^<{t]*[a-zA-Zñáéíóúü\s]+[^<{t]*)\s*</.test(line) || /^\s*([^<{t\s]+[a-zA-Zñáéíóúü\s]*[^<{t\s]+)\s*$/.test(line);
      
      if (hasStringLiteral || hasJsxText) {
        // Double check no translated function
        if (!line.includes('t(')) {
          matches.push({ lineNum, text: trimmed });
        }
      }
    }
  }
});

console.log(`Found ${matches.length} potential hardcoded lines.`);
let report = `Found ${matches.length} potential hardcoded lines:\n\n`;
matches.forEach(m => {
  report += `${m.lineNum}: ${m.text}\n`;
});
fs.writeFileSync('hardcoded_report.txt', report, 'utf8');
console.log('Saved report to hardcoded_report.txt');
