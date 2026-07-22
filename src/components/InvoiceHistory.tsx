import React, { useState } from 'react';
import { History, Search, Trash2, ArrowUpRight, Download, Car, Calendar, FileCode } from 'lucide-react';
import { SavedInvoice, InvoiceData } from '../types';
import { formatCurrency } from '../utils/formatters';

interface InvoiceHistoryProps {
  history: SavedInvoice[];
  onSelectInvoice: (data: InvoiceData) => void;
  onClearHistory: () => void;
  onDeleteSingle: (id: string) => void;
}

export const InvoiceHistory: React.FC<InvoiceHistoryProps> = ({
  history,
  onSelectInvoice,
  onClearHistory,
  onDeleteSingle,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = history.filter((item) => {
    const term = searchTerm.toLowerCase();
    const vin = item.data.vehiculo.vin?.toLowerCase() || '';
    const desc = item.data.vehiculo.descripcion?.toLowerCase() || '';
    const client = item.data.receptor.nombre?.toLowerCase() || '';
    const folio = item.data.factura_info.folio?.toLowerCase() || '';
    return vin.includes(term) || desc.includes(term) || client.includes(term) || folio.includes(term);
  });

  const handleExportBatch = () => {
    const jsonString = JSON.stringify(history, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lote_autos_historial_facturas.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold mb-2">
            <History className="w-3.5 h-3.5" />
            Registro Local de Procesamiento
          </div>
          <h2 className="text-xl font-bold text-slate-100">
            Historial de Facturas Vehiculares Procesadas
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Consulta, filtra o recarga facturas guardadas en la sesión local.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {history.length > 0 && (
            <>
              <button
                onClick={handleExportBatch}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border border-slate-700"
              >
                <Download className="w-4 h-4" />
                <span>Exportar Batch (.json)</span>
              </button>

              <button
                onClick={onClearHistory}
                className="px-3.5 py-2 rounded-xl bg-red-950/60 hover:bg-red-900/80 text-red-300 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 border border-red-800/60"
              >
                <Trash2 className="w-4 h-4" />
                <span>Vaciar Historial</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center gap-3">
        <Search className="w-5 h-5 text-slate-400 shrink-0" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar por VIN, cliente, modelo de vehículo o folio de factura..."
          className="w-full text-sm border-none focus:ring-0 bg-transparent text-slate-900 placeholder:text-slate-400 font-medium"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            className="text-xs text-slate-500 hover:text-slate-800 underline font-medium"
          >
            Limpiar
          </button>
        )}
      </div>

      {/* History List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-sm space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Car className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 text-base">Sin registros en el historial</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Las facturas que proceses con el motor se guardarán aquí automáticamente para su consulta rápida.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-all space-y-3"
            >
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-600 text-white inline-block mb-1">
                    VIN: {item.data.vehiculo.vin || 'SIN VIN'}
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm line-clamp-1">
                    {item.data.vehiculo.descripcion || 'Auto Sin Descripción'}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Cliente: {item.data.receptor.nombre || 'Cliente General'}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-sm font-black font-mono text-slate-900 block">
                    {formatCurrency(item.data.totales.total)}
                  </span>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1 justify-end mt-0.5">
                    <Calendar className="w-3 h-3" />
                    {new Date(item.timestamp).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-slate-500 font-mono">
                  Folio: {item.data.factura_info.folio || 'N/A'}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onDeleteSingle(item.id)}
                    className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-all"
                    title="Eliminar de historial"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => onSelectInvoice(item.data)}
                    className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1 transition-all shadow-sm"
                  >
                    <span>Cargar en Parser</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
