import React, { useState, useRef } from 'react';
import { Upload, FileText, Sparkles, AlertCircle, Play, FileCode2, Zap } from 'lucide-react';
import { InvoiceData } from '../types';

interface InvoiceUploaderProps {
  onParseSuccess: (data: InvoiceData, sourceType: 'file' | 'text' | 'sample', rawTextOrName?: string) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  error: string | null;
  setError: (err: string | null) => void;
}

export const InvoiceUploader: React.FC<InvoiceUploaderProps> = ({
  onParseSuccess,
  isLoading,
  setIsLoading,
  error,
  setError,
}) => {
  const [activeInputType, setActiveInputType] = useState<'file' | 'text'>('file');
  const [pastedText, setPastedText] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setError(null);

      // Create preview if image
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFilePreview(reader.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        setFilePreview(null);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      setError(null);
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFilePreview(reader.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        setFilePreview(null);
      }
    }
  };

  const handleProcess = async () => {
    setError(null);
    setIsLoading(true);

    try {
      if (activeInputType === 'text') {
        if (!pastedText.trim()) {
          throw new Error('Por favor ingresa o pega el texto/XML de la factura.');
        }

        const res = await fetch('/api/parse-invoice', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: pastedText }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || 'Error al procesar el texto con la API.');
        }

        const data: InvoiceData = await res.json();
        onParseSuccess(data, 'text', 'Texto/XML Pegado');
      } else if (activeInputType === 'file') {
        if (!selectedFile) {
          throw new Error('Por favor selecciona un archivo de factura (Imagen o PDF).');
        }

        const reader = new FileReader();
        reader.readAsDataURL(selectedFile);
        reader.onload = async () => {
          try {
            const base64Data = reader.result as string;
            const res = await fetch('/api/parse-invoice', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                fileData: base64Data,
                mimeType: selectedFile.type,
              }),
            });

            if (!res.ok) {
              const errData = await res.json().catch(() => ({}));
              throw new Error(errData.error || 'Error al procesar el archivo con la API.');
            }

            const data: InvoiceData = await res.json();
            onParseSuccess(data, 'file', selectedFile.name);
          } catch (err: any) {
            setError(err.message || 'Error al procesar el archivo.');
            setIsLoading(false);
          }
        };
        reader.onerror = () => {
          throw new Error('No se pudo leer el archivo seleccionado.');
        };
      }
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error inesperado durante el procesamiento.');
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* Introduction Banner */}
      <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-60 h-60 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5 text-white" />
              Procesamiento de Facturas con IA Gemini
            </div>
            <h2 className="text-xl md:text-2xl font-black tracking-tight text-white">
              Motor Extractor y Parser CFDI Vehicular
            </h2>
            <p className="text-xs md:text-sm text-indigo-100 mt-1 max-w-2xl font-medium">
              Carga una foto, PDF o texto/XML de cualquier factura comercial o CFDI. Extraeremos con precisión matemática el emisor, receptor, datos del vehículo (VIN, placas, motor), conceptos e importes en formato JSON estandarizado.
            </p>
          </div>
          
          <div className="flex items-center gap-2 bg-indigo-700/80 px-3 py-2 rounded-xl border border-indigo-500/50">
            <Zap className="w-5 h-5 text-amber-300" />
            <span className="text-xs text-indigo-100 font-semibold">Auto-Validación VIN + IVA</span>
          </div>
        </div>
      </div>

      {/* Input Mode Selector */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-4">
          <button
            onClick={() => { setActiveInputType('file'); setError(null); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all ${
              activeInputType === 'file'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>Subir Archivo (Imagen / PDF)</span>
          </button>

          <button
            onClick={() => { setActiveInputType('text'); setError(null); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all ${
              activeInputType === 'text'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <FileCode2 className="w-4 h-4" />
            <span>Pegar Texto o CFDI XML</span>
          </button>
        </div>

        {/* Mode 2: File Upload */}
        {activeInputType === 'file' && (
          <div className="space-y-4">
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 hover:border-indigo-600 rounded-2xl p-8 text-center cursor-pointer bg-slate-50/50 hover:bg-indigo-50/30 transition-all flex flex-col items-center justify-center gap-3"
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*,.pdf,.xml"
                className="hidden"
              />

              <div className="w-14 h-14 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center shadow-inner">
                <Upload className="w-7 h-7" />
              </div>

              <div>
                <p className="font-bold text-slate-800 text-base">
                  Arrastra tu factura aquí o <span className="text-indigo-600 underline">examina archivos</span>
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Soporta imágenes JPG, PNG, WEBP o documentos PDF/XML (Máximo 20 MB)
                </p>
              </div>

              {selectedFile && (
                <div className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-mono">
                  <FileText className="w-4 h-4 text-indigo-400" />
                  <span>{selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)</span>
                </div>
              )}
            </div>

            {filePreview && (
              <div className="p-3 bg-slate-100 rounded-xl max-w-xs mx-auto border border-slate-200">
                <p className="text-xs font-medium text-slate-600 mb-2 text-center">Vista previa del archivo:</p>
                <img src={filePreview} alt="Preview" className="max-h-48 rounded-lg object-contain mx-auto border shadow-sm" />
              </div>
            )}
          </div>
        )}

        {/* Mode 3: Text Paste */}
        {activeInputType === 'text' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                <FileCode2 className="w-4 h-4 text-indigo-600" />
                Pega el texto plano o código XML del CFDI:
              </label>
              <button
                onClick={() => setPastedText('')}
                className="text-xs text-slate-500 hover:text-slate-800 underline"
              >
                Limpiar campo
              </button>
            </div>

            <textarea
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder="Ejemplo: <cfdi:Comprobante ...> o 'LOTE DE AUTOS SAN PEDRO, FACTURA 90812, VEHICULO NISSAN VERSA 2022 VIN 3N1AB8CV4NY128492...'"
              rows={8}
              className="w-full p-4 font-mono text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50 text-slate-900 placeholder:text-slate-400"
            />
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Error de Procesamiento</p>
              <p className="text-xs mt-0.5 text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Main Action Button */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={handleProcess}
            disabled={isLoading}
            className={`w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-3 transition-all shadow-md ${
              isLoading
                ? 'bg-slate-800 text-slate-400 cursor-wait'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20 active:scale-[0.99]'
            }`}
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-slate-400 border-t-white rounded-full animate-spin"></div>
                <span>Extrayendo Datos con Gemini AI...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>Procesar Factura y Generar JSON</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
