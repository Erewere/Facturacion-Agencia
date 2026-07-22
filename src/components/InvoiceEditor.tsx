import React from 'react';
import { Save, Plus, Trash2, Calculator, AlertTriangle, RefreshCw, Sparkles } from 'lucide-react';
import { InvoiceData, Concepto } from '../types';

interface InvoiceEditorProps {
  data: InvoiceData;
  onChange: (updatedData: InvoiceData) => void;
}

export const InvoiceEditor: React.FC<InvoiceEditorProps> = ({ data, onChange }) => {
  
  const handleNestedChange = (section: keyof InvoiceData, field: string, value: any) => {
    const updated = {
      ...data,
      [section]: {
        ...(data[section] as any),
        [field]: value,
      },
    };
    onChange(updated);
  };

  const handleConceptChange = (index: number, field: keyof Concepto, value: any) => {
    const newConceptos = [...data.conceptos];
    const item = { ...newConceptos[index], [field]: value };
    
    // Auto calculate importe if quantity or unit price changes
    if (field === 'cantidad' || field === 'valor_unitario') {
      const qty = field === 'cantidad' ? parseFloat(value) || 0 : item.cantidad;
      const unitVal = field === 'valor_unitario' ? parseFloat(value) || 0 : item.valor_unitario;
      item.importe = Number((qty * unitVal).toFixed(2));
    }
    
    newConceptos[index] = item;
    
    // Recalculate subtotal
    const newSubtotal = newConceptos.reduce((acc, curr) => acc + (curr.importe || 0), 0);
    const newIva = Number((newSubtotal * 0.16).toFixed(2));
    const newTotal = Number((newSubtotal + newIva).toFixed(2));

    onChange({
      ...data,
      conceptos: newConceptos,
      totales: {
        ...data.totales,
        subtotal: Number(newSubtotal.toFixed(2)),
        iva: newIva,
        total: newTotal,
      },
    });
  };

  const handleAddConcept = () => {
    const newConcept: Concepto = {
      cantidad: 1,
      descripcion: 'VEHÍCULO USADO',
      valor_unitario: 100000,
      importe: 100000,
    };
    onChange({
      ...data,
      conceptos: [...data.conceptos, newConcept],
    });
  };

  const handleRemoveConcept = (index: number) => {
    const updatedConceptos = data.conceptos.filter((_, i) => i !== index);
    onChange({
      ...data,
      conceptos: updatedConceptos,
    });
  };

  const handleCapitalizeVin = () => {
    if (data.vehiculo.vin) {
      handleNestedChange('vehiculo', 'vin', data.vehiculo.vin.toUpperCase().trim());
    }
  };

  const handleAutoRecalculateTotals = () => {
    const subtotal = data.conceptos.reduce((acc, curr) => acc + (curr.importe || 0), 0);
    const iva = Number((subtotal * 0.16).toFixed(2));
    const total = Number((subtotal + iva).toFixed(2));

    onChange({
      ...data,
      totales: {
        ...data.totales,
        subtotal: Number(subtotal.toFixed(2)),
        iva,
        total,
        advertencia_calculo: false,
      },
    });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* Editor Title Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-md">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <span>Editor Interactivo de Datos de la Factura</span>
          </h2>
          <p className="text-xs text-slate-400">Modifica cualquier valor y actualiza automáticamente el JSON y el comprobante impreso.</p>
        </div>

        <button
          onClick={handleAutoRecalculateTotals}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2 shadow-md transition-all uppercase tracking-wider"
        >
          <Calculator className="w-4 h-4" />
          <span>Recalcular Subtotal e IVA (16%)</span>
        </button>
      </div>

      {/* Editor Form Grid */}
      <div className="space-y-6">
        
        {/* Section 1: Vehicle Data */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b pb-3 border-slate-100">
            <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider text-indigo-600 flex items-center gap-2">
              <span className="w-1 h-3 bg-indigo-500 rounded-full"></span>
              1. Datos del Vehículo
            </h3>
            <button
              onClick={handleCapitalizeVin}
              className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-lg font-mono font-bold uppercase"
            >
              Convertir VIN a Mayúsculas
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="md:col-span-2">
              <label className="block text-slate-700 font-semibold mb-1">Descripción del Auto:</label>
              <input
                type="text"
                value={data.vehiculo.descripcion || ''}
                onChange={(e) => handleNestedChange('vehiculo', 'descripcion', e.target.value)}
                className="w-full p-2.5 border rounded-lg bg-slate-50 border-slate-200 focus:ring-2 focus:ring-indigo-500 font-medium"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">VIN / Número de Serie (17 Dígitos):</label>
              <input
                type="text"
                maxLength={17}
                value={data.vehiculo.vin || ''}
                onChange={(e) => handleNestedChange('vehiculo', 'vin', e.target.value.toUpperCase())}
                className="w-full p-2.5 border rounded-lg bg-slate-900 text-indigo-400 border-slate-800 font-mono font-bold uppercase tracking-wider focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Modelo / Año:</label>
              <input
                type="text"
                value={data.vehiculo.modelo_anio || ''}
                onChange={(e) => handleNestedChange('vehiculo', 'modelo_anio', e.target.value)}
                className="w-full p-2.5 border rounded-lg bg-slate-50 border-slate-200 focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Color:</label>
              <input
                type="text"
                value={data.vehiculo.color || ''}
                onChange={(e) => handleNestedChange('vehiculo', 'color', e.target.value)}
                className="w-full p-2.5 border rounded-lg bg-slate-50 border-slate-200 focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Placas:</label>
              <input
                type="text"
                value={data.vehiculo.placas || ''}
                onChange={(e) => handleNestedChange('vehiculo', 'placas', e.target.value.toUpperCase())}
                className="w-full p-2.5 border rounded-lg bg-slate-50 border-slate-200 font-mono focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Número de Motor (si aplica):</label>
              <input
                type="text"
                value={data.vehiculo.numero_motor || ''}
                onChange={(e) => handleNestedChange('vehiculo', 'numero_motor', e.target.value)}
                className="w-full p-2.5 border rounded-lg bg-slate-50 border-slate-200 font-mono focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Emisor & Receptor */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Emisor */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b pb-2 border-slate-100 text-indigo-600 flex items-center gap-2">
              <span className="w-1 h-3 bg-indigo-500 rounded-full"></span>
              2. Datos del Emisor
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Nombre / Razón Social:</label>
                <input
                  type="text"
                  value={data.emisor.nombre || ''}
                  onChange={(e) => handleNestedChange('emisor', 'nombre', e.target.value)}
                  className="w-full p-2 border rounded-lg bg-slate-50 border-slate-200"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">RFC Emisor:</label>
                  <input
                    type="text"
                    value={data.emisor.rfc || ''}
                    onChange={(e) => handleNestedChange('emisor', 'rfc', e.target.value.toUpperCase())}
                    className="w-full p-2 border rounded-lg bg-slate-50 border-slate-200 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Régimen Fiscal:</label>
                  <input
                    type="text"
                    value={data.emisor.regimen || ''}
                    onChange={(e) => handleNestedChange('emisor', 'regimen', e.target.value)}
                    className="w-full p-2 border rounded-lg bg-slate-50 border-slate-200"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Dirección Completa:</label>
                <input
                  type="text"
                  value={data.emisor.direccion || ''}
                  onChange={(e) => handleNestedChange('emisor', 'direccion', e.target.value)}
                  className="w-full p-2 border rounded-lg bg-slate-50 border-slate-200"
                />
              </div>
            </div>
          </div>

          {/* Receptor */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b pb-2 border-slate-100 text-indigo-600 flex items-center gap-2">
              <span className="w-1 h-3 bg-indigo-500 rounded-full"></span>
              3. Datos del Receptor (Cliente)
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Nombre / Razón Social:</label>
                <input
                  type="text"
                  value={data.receptor.nombre || ''}
                  onChange={(e) => handleNestedChange('receptor', 'nombre', e.target.value)}
                  className="w-full p-2 border rounded-lg bg-slate-50 border-slate-200"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">RFC Receptor:</label>
                  <input
                    type="text"
                    value={data.receptor.rfc || ''}
                    onChange={(e) => handleNestedChange('receptor', 'rfc', e.target.value.toUpperCase())}
                    className="w-full p-2 border rounded-lg bg-slate-50 border-slate-200 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Uso de CFDI:</label>
                  <input
                    type="text"
                    value={data.receptor.uso_cfdi || ''}
                    onChange={(e) => handleNestedChange('receptor', 'uso_cfdi', e.target.value)}
                    className="w-full p-2 border rounded-lg bg-slate-50 border-slate-200"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Dirección / CP:</label>
                <input
                  type="text"
                  value={data.receptor.direccion || ''}
                  onChange={(e) => handleNestedChange('receptor', 'direccion', e.target.value)}
                  className="w-full p-2 border rounded-lg bg-slate-50 border-slate-200"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Conceptos */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b pb-3 border-slate-100">
            <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider text-indigo-600 flex items-center gap-2">
              <span className="w-1 h-3 bg-indigo-500 rounded-full"></span>
              4. Conceptos e Importes
            </h3>
            <button
              onClick={handleAddConcept}
              className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Agregar Concepto</span>
            </button>
          </div>

          <div className="space-y-3">
            {data.conceptos.map((concepto, idx) => (
              <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-3 items-end text-xs">
                <div className="md:col-span-1">
                  <label className="block text-[10px] text-slate-500 uppercase">Cant.</label>
                  <input
                    type="number"
                    value={concepto.cantidad}
                    onChange={(e) => handleConceptChange(idx, 'cantidad', parseFloat(e.target.value) || 0)}
                    className="w-full p-2 border rounded-lg bg-white"
                  />
                </div>

                <div className="md:col-span-6">
                  <label className="block text-[10px] text-slate-500 uppercase">Descripción:</label>
                  <input
                    type="text"
                    value={concepto.descripcion}
                    onChange={(e) => handleConceptChange(idx, 'descripcion', e.target.value)}
                    className="w-full p-2 border rounded-lg bg-white font-medium"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[10px] text-slate-500 uppercase">P. Unitario ($):</label>
                  <input
                    type="number"
                    step="0.01"
                    value={concepto.valor_unitario}
                    onChange={(e) => handleConceptChange(idx, 'valor_unitario', parseFloat(e.target.value) || 0)}
                    className="w-full p-2 border rounded-lg bg-white font-mono"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[10px] text-slate-500 uppercase">Importe ($):</label>
                  <input
                    type="number"
                    step="0.01"
                    value={concepto.importe}
                    onChange={(e) => handleConceptChange(idx, 'importe', parseFloat(e.target.value) || 0)}
                    className="w-full p-2 border rounded-lg bg-white font-mono font-bold"
                  />
                </div>

                <div className="md:col-span-1 flex justify-end">
                  <button
                    onClick={() => handleRemoveConcept(idx)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg border border-transparent hover:border-red-200"
                    title="Eliminar concepto"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 4: Totales & Warnings */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b pb-2 border-slate-100 text-indigo-600 flex items-center gap-2">
            <span className="w-1 h-3 bg-indigo-500 rounded-full"></span>
            5. Totales y Bandera de Auditoría
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Subtotal ($):</label>
              <input
                type="number"
                step="0.01"
                value={data.totales.subtotal}
                onChange={(e) => handleNestedChange('totales', 'subtotal', parseFloat(e.target.value) || 0)}
                className="w-full p-2.5 border rounded-lg bg-slate-50 border-slate-200"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">IVA / Impuestos ($):</label>
              <input
                type="number"
                step="0.01"
                value={data.totales.iva}
                onChange={(e) => handleNestedChange('totales', 'iva', parseFloat(e.target.value) || 0)}
                className="w-full p-2.5 border rounded-lg bg-slate-50 border-slate-200"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Total Final ($):</label>
              <input
                type="number"
                step="0.01"
                value={data.totales.total}
                onChange={(e) => handleNestedChange('totales', 'total', parseFloat(e.target.value) || 0)}
                className="w-full p-2.5 border rounded-lg bg-slate-900 text-indigo-400 font-bold border-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="md:col-span-2">
              <label className="block text-slate-700 font-semibold mb-1">Total en Letra:</label>
              <input
                type="text"
                value={data.totales.total_letra || ''}
                onChange={(e) => handleNestedChange('totales', 'total_letra', e.target.value)}
                className="w-full p-2.5 border rounded-lg bg-slate-50 border-slate-200 font-medium italic"
              />
            </div>

            <div className="flex items-end">
              <label className="flex items-center gap-2 p-2.5 rounded-lg border bg-slate-50 border-slate-200 w-full cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!data.totales.advertencia_calculo}
                  onChange={(e) => handleNestedChange('totales', 'advertencia_calculo', e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                />
                <span className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  Activar advertencia_calculo
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Section 6: Timbrado Fiscal SAT */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b pb-2 border-slate-100 text-indigo-600 flex items-center gap-2">
            <span className="w-1 h-3 bg-indigo-500 rounded-full"></span>
            6. Timbrado Fiscal SAT y Cadenas Digitales
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
            <div>
              <label className="block text-slate-700 font-sans font-semibold mb-1">RFC Prov. Certificado (PAC):</label>
              <input
                type="text"
                value={data.fiscal.rfc_prov_cert || ''}
                onChange={(e) => handleNestedChange('fiscal', 'rfc_prov_cert', e.target.value.toUpperCase())}
                placeholder="Ej. EME000602QR9"
                className="w-full p-2.5 border rounded-lg bg-slate-50 border-slate-200 uppercase font-bold"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-sans font-semibold mb-1">No. Certificado CSD Emisor:</label>
              <input
                type="text"
                value={data.fiscal.csd_emisor || ''}
                onChange={(e) => handleNestedChange('fiscal', 'csd_emisor', e.target.value)}
                placeholder="000010000005..."
                className="w-full p-2.5 border rounded-lg bg-slate-50 border-slate-200"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-sans font-semibold mb-1">No. Certificado SAT:</label>
              <input
                type="text"
                value={data.fiscal.csd_sat || ''}
                onChange={(e) => handleNestedChange('fiscal', 'csd_sat', e.target.value)}
                placeholder="000010000007..."
                className="w-full p-2.5 border rounded-lg bg-slate-50 border-slate-200"
              />
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Cadena Original del Complemento de Certificación SAT:</label>
              <textarea
                rows={3}
                value={data.fiscal.cadena_original || ''}
                onChange={(e) => handleNestedChange('fiscal', 'cadena_original', e.target.value)}
                placeholder="||1.1|8C2B30A9-6BE8-11EF-99DD-D99E4171C3AA|2024-09-05T18:55:14|EME000602QR9|..."
                className="w-full p-2.5 border rounded-lg bg-slate-50 border-slate-200 font-mono text-[11px] leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Sello Digital Emisor:</label>
                <textarea
                  rows={3}
                  value={data.fiscal.sello_emisor || ''}
                  onChange={(e) => handleNestedChange('fiscal', 'sello_emisor', e.target.value)}
                  className="w-full p-2.5 border rounded-lg bg-slate-50 border-slate-200 font-mono text-[11px] leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Sello Digital SAT:</label>
                <textarea
                  rows={3}
                  value={data.fiscal.sello_sat || ''}
                  onChange={(e) => handleNestedChange('fiscal', 'sello_sat', e.target.value)}
                  className="w-full p-2.5 border rounded-lg bg-slate-50 border-slate-200 font-mono text-[11px] leading-relaxed"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
