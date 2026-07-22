import React, { useState } from 'react';
import { Copy, Download, Check, FileJson, AlertTriangle, CheckCircle2, Code2, Eye } from 'lucide-react';
import { InvoiceData } from '../types';
import { validateVin, isCalculationValid } from '../utils/formatters';

interface JsonViewerProps {
  data: InvoiceData;
}

export const JsonViewer: React.FC<JsonViewerProps> = ({ data }) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [rawViewMode, setRawViewMode] = useState<boolean>(false);

  const jsonString = JSON.stringify(data, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `factura_${data.vehiculo.vin || data.factura_info.folio || 'auto'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const vinCheck = validateVin(data.vehiculo.vin);
  const mathOk = isCalculationValid(data.totales.subtotal, data.totales.iva, data.totales.total);
  const hasWarning = data.totales.advertencia_calculo || !mathOk;

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Validation Summary Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-white flex flex-wrap items-center justify-between gap-4 shadow-md">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {/* VIN Badge */}
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono font-bold ${
            vinCheck.isValid
              ? 'bg-emerald-950/60 border-emerald-800/80 text-emerald-400'
              : 'bg-amber-950/60 border-amber-800/80 text-amber-400'
          }`}>
            <span>VIN: {data.vehiculo.vin || 'NULL'}</span>
            <span className="text-[10px] font-sans px-1.5 py-0.5 rounded bg-slate-900 text-slate-300">
              {vinCheck.message}
            </span>
          </div>

          {/* Math Check Badge */}
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-semibold ${
            hasWarning
              ? 'bg-red-950/60 border-red-800/80 text-red-400'
              : 'bg-emerald-950/60 border-emerald-800/80 text-emerald-400'
          }`}>
            {hasWarning ? (
              <>
                <AlertTriangle className="w-4 h-4 text-red-400" />
                <span>advertencia_calculo: true</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Cálculo Exacto (Subtotal + IVA = Total)</span>
              </>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setRawViewMode(!rawViewMode)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold uppercase tracking-wider border border-slate-700 transition-all"
          >
            {rawViewMode ? <Eye className="w-3.5 h-3.5" /> : <Code2 className="w-3.5 h-3.5" />}
            <span>{rawViewMode ? 'Vista Formateada' : 'Texto Plano API'}</span>
          </button>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? '¡Copiado!' : 'Copiar JSON API'}</span>
          </button>

          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold uppercase tracking-wider border border-slate-700 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Descargar .json</span>
          </button>
        </div>
      </div>

      {/* Warning Alert if calculation discrepancy */}
      {hasWarning && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs space-y-1">
          <div className="flex items-center gap-2 font-bold text-amber-400 text-sm">
            <AlertTriangle className="w-4 h-4" />
            <span>Advertencia de Cálculo Detectada ("advertencia_calculo": true)</span>
          </div>
          <p>
            La suma matemática del subtotal (${data.totales.subtotal.toFixed(2)}) + IVA (${data.totales.iva.toFixed(2)}) es igual a ${(data.totales.subtotal + data.totales.iva).toFixed(2)}, lo cual no coincide exactamente con el Total expresado (${data.totales.total.toFixed(2)}). Se ha incluido la bandera de auditoría en la respuesta JSON.
          </p>
        </div>
      )}

      {/* Code Editor / Raw JSON Output */}
      <div className="bg-slate-950 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden font-mono text-xs">
        <div className="bg-slate-900 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-slate-400">
          <div className="flex items-center gap-2">
            <FileJson className="w-4 h-4 text-amber-400" />
            <span className="font-semibold text-slate-200">Salida Strict JSON (API Ready)</span>
          </div>
          <span className="text-[11px] bg-slate-800 px-2 py-0.5 rounded border border-slate-700 text-slate-300">
            {jsonString.length} bytes
          </span>
        </div>

        {rawViewMode ? (
          <textarea
            readOnly
            value={jsonString}
            className="w-full h-[500px] p-4 bg-slate-950 text-emerald-400 font-mono text-xs border-none focus:ring-0 resize-none selection:bg-amber-500 selection:text-slate-950"
          />
        ) : (
          <pre className="p-4 h-[500px] overflow-auto text-emerald-400 leading-relaxed selection:bg-amber-500 selection:text-slate-950 whitespace-pre">
            {jsonString}
          </pre>
        )}
      </div>
    </div>
  );
};
