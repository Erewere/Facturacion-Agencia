export function formatCurrency(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(amount)) return '$0.00';
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function validateVin(vin: string | null | undefined): { isValid: boolean; length: number; message: string } {
  if (!vin) return { isValid: false, length: 0, message: 'VIN no presente' };
  const cleanVin = vin.trim().toUpperCase();
  const length = cleanVin.length;
  if (length === 17) {
    return { isValid: true, length: 17, message: 'VIN de 17 caracteres (Estándar V.I.N. Válido)' };
  }
  return { isValid: false, length, message: `VIN con ${length} caracteres (Requerido: 17)` };
}

export function isCalculationValid(subtotal: number, iva: number, total: number): boolean {
  const sum = (subtotal || 0) + (iva || 0);
  const diff = Math.abs(sum - (total || 0));
  return diff <= 0.05;
}
