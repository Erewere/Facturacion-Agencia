export interface Emisor {
  nombre: string | null;
  rfc: string | null;
  regimen: string | null;
  direccion: string | null;
}

export interface Receptor {
  nombre: string | null;
  rfc: string | null;
  uso_cfdi: string | null;
  direccion: string | null;
}

export interface Vehiculo {
  descripcion: string | null;
  vin: string | null;
  placas: string | null;
  color: string | null;
  modelo_anio: string | null;
  numero_motor?: string | null;
}

export interface FacturaInfo {
  uuid: string | null;
  folio: string | null;
  fecha: string | null;
  lugar_expedicion: string | null;
  forma_pago: string | null;
  metodo_pago: string | null;
}

export interface Concepto {
  cantidad: number;
  descripcion: string;
  valor_unitario: number;
  importe: number;
}

export interface Totales {
  subtotal: number;
  iva: number;
  total: number;
  total_letra: string | null;
  advertencia_calculo?: boolean;
}

export interface Fiscal {
  csd_emisor: string | null;
  csd_sat: string | null;
  sello_emisor: string | null;
  sello_sat: string | null;
  cadena_original: string | null;
  rfc_prov_cert?: string | null;
  fecha_timbrado?: string | null;
  qr_url?: string | null;
}

export interface AgencyConfig {
  nombreAgencia: string;
  logoUrl: string | null;
}

export interface InvoiceData {
  emisor: Emisor;
  receptor: Receptor;
  vehiculo: Vehiculo;
  factura_info: FacturaInfo;
  conceptos: Concepto[];
  totales: Totales;
  fiscal: Fiscal;
}

export interface SavedInvoice {
  id: string;
  timestamp: string;
  filename?: string;
  data: InvoiceData;
  sourceType: 'file' | 'text' | 'sample';
}

export interface UserProfile {
  uid: string;
  nombre: string;
  correo: string;
  telefono: string;
  nombreAgencia: string;
  ciudad: string;
  estado: string;
  role?: 'admin' | 'user';
  createdAt?: string;
}

