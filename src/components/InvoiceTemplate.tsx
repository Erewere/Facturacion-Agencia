import React from 'react';
import { Printer, Car, Shield, AlertTriangle, FileText, CheckCircle, Building2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { InvoiceData, AgencyConfig } from '../types';
import { formatCurrency, validateVin } from '../utils/formatters';

interface InvoiceTemplateProps {
  data: InvoiceData;
  onPrint?: () => void;
  agencyConfig?: AgencyConfig;
  onOpenAgencySettings?: () => void;
}

export const InvoiceTemplate: React.FC<InvoiceTemplateProps> = ({
  data,
  onPrint,
  agencyConfig = { nombreAgencia: 'AutoLote Parser Pro', logoUrl: null },
  onOpenAgencySettings,
}) => {
  const vinValidation = validateVin(data.vehiculo.vin);

  const handleNativePrint = () => {
    if (onPrint) {
      onPrint();
    } else {
      window.print();
    }
  };

  // Generate SAT Verification QR Code URL or string
  const getSatQrValue = () => {
    if (data.fiscal.qr_url) return data.fiscal.qr_url;
    
    const uuid = data.factura_info.uuid || '';
    const re = data.emisor.rfc || '';
    const rr = data.receptor.rfc || '';
    const total = data.totales.total ? data.totales.total.toFixed(6) : '0.000000';
    const sello = data.fiscal.sello_emisor || '';
    const fe = sello.length >= 8 ? sello.slice(-8) : '00000000';

    if (uuid) {
      return `https://verificacfdi.facturaelectronica.sat.gob.mx/default.aspx?id=${uuid}&re=${re}&rr=${rr}&tt=${total}&fe=${fe}`;
    }

    return `https://verificacfdi.facturaelectronica.sat.gob.mx/default.aspx?re=${re}&rr=${rr}&tt=${total}`;
  };

  const qrValue = getSatQrValue();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Action Bar (Hidden when printing) */}
      <div className="print:hidden bg-slate-900 rounded-2xl p-4 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-400">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-100">Plantilla de Comprobante / Factura Vehicular</h3>
            <p className="text-xs text-slate-400">Formato optimizado para impresión en hoja carta o guardado en PDF</p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          {onOpenAgencySettings && (
            <button
              onClick={onOpenAgencySettings}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-2 border border-slate-700 transition-all uppercase tracking-wider"
              title="Personalizar nombre y logo de la agencia"
            >
              <Building2 className="w-4 h-4 text-indigo-400" />
              <span>Editar Agencia / Logo</span>
            </button>
          )}

          <button
            onClick={handleNativePrint}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2 shadow-md transition-all uppercase tracking-wider active:scale-95"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir / Guardar PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Invoice Container (Optimized for Letter Size Paper / Hoja Carta) */}
      <div className="bg-white text-slate-900 p-8 sm:p-10 rounded-2xl border border-slate-200 shadow-xl print:shadow-none print:border-none print:p-0 print:m-0 space-y-6 font-sans">
        
        {/* Document Header */}
        <div className="border-b-2 border-slate-900 pb-6 flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              {agencyConfig.logoUrl ? (
                <div className="w-14 h-14 rounded-xl border border-slate-200 bg-white p-1 flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                  <img
                    src={agencyConfig.logoUrl}
                    alt={agencyConfig.nombreAgencia}
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
              ) : (
                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shrink-0">
                  <Car className="w-6 h-6" />
                </div>
              )}
              <div>
                <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase">
                  {agencyConfig.nombreAgencia || 'AUTOLOTE PARSER PRO'}
                </h1>
                <p className="text-xs text-slate-600 font-bold tracking-wider uppercase">
                  COMPROBANTE DE OPERACIÓN VEHICULAR & DETALLE DE FACTURA
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-500 font-mono pt-1">
              {data.emisor.nombre || 'LOTE DE AUTOS USADOS Y SEMINUEVOS'}
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 min-w-[240px] text-right space-y-1">
            <span className="inline-block px-2.5 py-0.5 rounded bg-indigo-600 text-white font-mono text-[10px] font-bold uppercase tracking-wider">
              {data.factura_info.uuid ? 'CFDI FISCAL TIMBRADO' : 'COMPROBANTE COMERCIAL'}
            </span>
            <div className="text-xs text-slate-500 mt-1 uppercase font-bold">FOLIO / SERIE:</div>
            <div className="text-lg font-black text-slate-900 font-mono">
              {data.factura_info.folio || 'S/F-001'}
            </div>
            <div className="text-[11px] text-slate-500 font-medium">
              Fecha: {data.factura_info.fecha || 'N/D'}
            </div>
          </div>
        </div>

        {/* Emisor & Receptor Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* Emisor */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="font-bold uppercase tracking-wider text-[11px] text-indigo-600 flex items-center gap-1.5">
              <span className="w-1 h-3 bg-indigo-500 rounded-full"></span>
              DATOS DEL EMISOR
            </span>
            <p className="font-bold text-slate-900 text-sm mt-1">
              {data.emisor.nombre || 'Lote de Autos Sin Nombre'}
            </p>
            <p className="font-mono text-slate-700">RFC: {data.emisor.rfc || 'NULL'}</p>
            <p className="text-slate-600">Régimen: {data.emisor.regimen || 'NULL'}</p>
            <p className="text-slate-600">Dirección: {data.emisor.direccion || 'NULL'}</p>
          </div>

          {/* Receptor */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="font-bold uppercase tracking-wider text-[11px] text-indigo-600 flex items-center gap-1.5">
              <span className="w-1 h-3 bg-indigo-500 rounded-full"></span>
              DATOS DEL RECEPTOR (CLIENTE)
            </span>
            <p className="font-bold text-slate-900 text-sm mt-1">
              {data.receptor.nombre || 'Cliente General'}
            </p>
            <p className="font-mono text-slate-700">RFC: {data.receptor.rfc || 'NULL'}</p>
            <p className="text-slate-600">Uso CFDI: {data.receptor.uso_cfdi || 'NULL'}</p>
            <p className="text-slate-600">Dirección / CP: {data.receptor.direccion || 'NULL'}</p>
          </div>
        </div>

        {/* VEHICLE IDENTIFICATION SECTION (LIGHT STYLING FOR HOJA CARTA PRINTING) */}
        <div className="bg-slate-50 border border-slate-300 p-5 rounded-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <div className="flex items-center gap-2">
              <Car className="w-4 h-4 text-indigo-600" />
              <span className="font-bold text-xs tracking-wider uppercase text-slate-900">
                DATOS DEL VEHÍCULO
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Descripción del Auto:</span>
              <span className="font-bold text-slate-900 text-sm">{data.vehiculo.descripcion || 'Sin descripción'}</span>
            </div>

            <div className="sm:col-span-2 space-y-1">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Número de Serie / VIN (17 dígitos):</span>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-base font-black text-slate-900 tracking-wider bg-white px-3 py-1 rounded-lg border border-slate-300 shadow-sm inline-block">
                  {data.vehiculo.vin || 'NO ASIGNADO'}
                </span>

                {/* DISCREET NIV VERIFICATION BADGE */}
                <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase font-mono inline-flex items-center gap-1.5 border shadow-xs ${
                  vinValidation.isValid
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    : 'bg-amber-100 text-amber-800 border-amber-300'
                }`}>
                  {vinValidation.isValid ? (
                    <>
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                      <span>NIV Válido (17 Caracteres)</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      <span>{vinValidation.message}</span>
                    </>
                  )}
                </span>
              </div>
            </div>

            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Modelo / Año:</span>
              <span className="font-bold text-slate-900">{data.vehiculo.modelo_anio || 'N/A'}</span>
            </div>

            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Color:</span>
              <span className="font-bold text-slate-900">{data.vehiculo.color || 'N/A'}</span>
            </div>

            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Placas:</span>
              <span className="font-bold text-slate-900 font-mono">{data.vehiculo.placas || 'N/A'}</span>
            </div>

            {data.vehiculo.numero_motor && (
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Número de Motor:</span>
                <span className="font-bold text-slate-900 font-mono">{data.vehiculo.numero_motor}</span>
              </div>
            )}
          </div>
        </div>

        {/* Factura Operation Info */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs font-mono">
          <div>
            <span className="text-slate-500 block text-[10px]">UUID FOLIO FISCAL:</span>
            <span className="font-semibold text-slate-900 truncate block">{data.factura_info.uuid || 'N/A'}</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px]">LUGAR EXPEDICIÓN:</span>
            <span className="font-semibold text-slate-900">{data.factura_info.lugar_expedicion || 'N/A'}</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px]">FORMA DE PAGO:</span>
            <span className="font-semibold text-slate-900">{data.factura_info.forma_pago || 'N/A'}</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px]">MÉTODO DE PAGO:</span>
            <span className="font-semibold text-slate-900">{data.factura_info.metodo_pago || 'N/A'}</span>
          </div>
        </div>

        {/* Conceptos Table */}
        <div>
          <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-2">
            CONCEPTOS Y DETALLE DE LA VENTA
          </h3>
          <div className="overflow-x-auto border border-slate-300 rounded-xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-800 font-bold uppercase text-[10px] border-b border-slate-300">
                <tr>
                  <th className="py-2.5 px-3">Cant.</th>
                  <th className="py-2.5 px-3">Descripción</th>
                  <th className="py-2.5 px-3 text-right">P. Unitario</th>
                  <th className="py-2.5 px-3 text-right">Importe</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono">
                {data.conceptos.map((concepto, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-bold text-slate-900">{concepto.cantidad}</td>
                    <td className="py-3 px-3 font-sans text-slate-800">{concepto.descripcion}</td>
                    <td className="py-3 px-3 text-right text-slate-700">{formatCurrency(concepto.valor_unitario)}</td>
                    <td className="py-3 px-3 text-right font-bold text-slate-900">{formatCurrency(concepto.importe)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Totales Section */}
        <div className="flex flex-col sm:flex-row items-start justify-between gap-6 pt-2">
          
          {/* Total en Letra & Warning Banner */}
          <div className="flex-1 space-y-3">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">IMPORTE EN LETRA:</span>
              <span className="font-bold text-slate-900 mt-0.5 block italic">
                {data.totales.total_letra || 'CERO PESOS 00/100 M.N.'}
              </span>
            </div>

            {data.totales.advertencia_calculo && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-900 text-xs flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-amber-900">Advertencia de Cálculo Detectada ("advertencia_calculo": true)</span>
                  <p className="text-[11px] text-amber-800 mt-0.5">
                    El Subtotal (${data.totales.subtotal.toFixed(2)}) + IVA (${data.totales.iva.toFixed(2)}) difiere del Total expresado (${data.totales.total.toFixed(2)}).
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Subtotal, IVA, Total Summary (Light background for printing) */}
          <div className="w-full sm:w-72 bg-slate-100 border border-slate-300 text-slate-900 p-4 rounded-xl space-y-2 text-xs font-mono">
            <div className="flex justify-between text-slate-700 font-semibold">
              <span>SUBTOTAL:</span>
              <span>{formatCurrency(data.totales.subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-700 font-semibold">
              <span>IVA (16%):</span>
              <span>{formatCurrency(data.totales.iva)}</span>
            </div>
            <div className="border-t border-slate-300 pt-2 flex justify-between items-center text-sm font-black text-indigo-700">
              <span>TOTAL:</span>
              <span className="text-lg text-slate-900">{formatCurrency(data.totales.total)}</span>
            </div>
          </div>
        </div>

        {/* Timbrado Fiscal SAT Details (If CFDI) */}
        {(data.fiscal.csd_emisor || data.fiscal.sello_emisor || data.factura_info.uuid || data.fiscal.cadena_original) && (
          <div className="border-t border-slate-300 pt-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 uppercase tracking-wider">
                <Shield className="w-4 h-4 text-indigo-600" />
                <span>COMPLEMENTO DE CERTIFICACIÓN DIGITAL DEL SAT</span>
              </div>
              <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">
                TIMBRADO FISCAL D.F.
              </span>
            </div>

            {/* CSD & Provider Metadata Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 text-[10px] font-mono">
              <div>
                <span className="text-slate-500 block text-[9px] font-sans uppercase font-bold">RFC Prov. Certificado:</span>
                <span className="font-bold text-slate-900">{data.fiscal.rfc_prov_cert || 'EME000602QR9'}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[9px] font-sans uppercase font-bold">No. Certificado SAT:</span>
                <span className="font-bold text-slate-900">{data.fiscal.csd_sat || '00001000000700047508'}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[9px] font-sans uppercase font-bold">No. Certificado Emisor:</span>
                <span className="font-bold text-slate-900">{data.fiscal.csd_emisor || '00001000000501234567'}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[9px] font-sans uppercase font-bold">Fecha / Hora Timbrado:</span>
                <span className="font-bold text-slate-900">{data.fiscal.fecha_timbrado || data.factura_info.fecha || 'N/D'}</span>
              </div>
            </div>

            {/* QR Code and Full Chains Block */}
            <div className="flex flex-col md:flex-row gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-[10px]">
              
              {/* Dynamic QR Code */}
              <div className="flex flex-col items-center justify-center p-3 bg-white rounded-xl border border-slate-200 shrink-0 self-center md:self-start shadow-xs">
                <QRCodeSVG
                  value={qrValue}
                  size={120}
                  level="M"
                  includeMargin={false}
                />
                <span className="text-[8px] font-mono text-slate-500 mt-2 font-bold uppercase tracking-wider text-center">
                  Verificación SAT
                </span>
              </div>

              {/* Full Cadena Original & Full Digital Signatures */}
              <div className="flex-1 space-y-3 font-mono text-slate-800 min-w-0">
                
                {/* Cadena Original (Full, word-wrapped, never truncated) */}
                <div>
                  <span className="font-bold text-slate-900 text-[10px] block mb-1 uppercase font-sans">
                    Cadena original del complemento de certificación digital del SAT:
                  </span>
                  <div className="bg-white p-2.5 rounded-lg border border-slate-200 text-[9px] text-slate-800 break-all leading-relaxed whitespace-pre-wrap select-all font-mono">
                    {data.fiscal.cadena_original || `||1.1|${data.factura_info.uuid || '8C2B30A9-6BE8-11EF-99DD-D99E4171C3AA'}|${data.fiscal.fecha_timbrado || '2024-09-05T18:55:14'}|${data.fiscal.rfc_prov_cert || 'EME000602QR9'}|${data.fiscal.sello_emisor || 'Wxhw7Xv+888r14pLjNtVQM26q4qWSo+WzIUQF0j...'}|${data.fiscal.csd_sat || '00001000000700047508'}||`}
                  </div>
                </div>

                {/* Sellos (Full, word-wrapped, never truncated) */}
                <div className="grid grid-cols-1 gap-2.5">
                  <div>
                    <span className="font-bold text-slate-900 text-[10px] block mb-1 uppercase font-sans">
                      Sello digital emisor:
                    </span>
                    <div className="bg-white p-2.5 rounded-lg border border-slate-200 text-[9px] text-slate-800 break-all leading-relaxed whitespace-pre-wrap select-all font-mono">
                      {data.fiscal.sello_emisor || 'N/D'}
                    </div>
                  </div>

                  <div>
                    <span className="font-bold text-slate-900 text-[10px] block mb-1 uppercase font-sans">
                      Sello digital SAT:
                    </span>
                    <div className="bg-white p-2.5 rounded-lg border border-slate-200 text-[9px] text-slate-800 break-all leading-relaxed whitespace-pre-wrap select-all font-mono">
                      {data.fiscal.sello_sat || 'N/D'}
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* Official CFDI Legends */}
            <div className="bg-white p-3 rounded-xl border border-slate-200 text-[10px] text-slate-600 space-y-1">
              <p className="font-bold text-slate-800 font-mono">cfdi.xml — CFDI. Comprobante Fiscal Digital a través de Internet</p>
              <p className="text-slate-600">Este documento es una representación impresa de un CFDI. El registro de este documento puede ser verificado en la página de internet del SAT.</p>
              <p className="text-[9px] text-slate-500 font-mono pt-0.5">
                Documento impreso el: {new Date().toLocaleDateString('es-MX')} {new Date().toLocaleTimeString('es-MX')}
              </p>
            </div>
          </div>
        )}

        {/* Footer Note */}
        <div className="border-t border-slate-200 pt-4 text-center text-[10px] text-slate-500">
          Este documento es una representación impresa de la información extraída de la factura vehicular para control interno de lote de autos.
        </div>
      </div>
    </div>
  );
};
