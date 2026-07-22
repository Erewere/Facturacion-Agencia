import React, { useRef } from 'react';
import { X, Upload, Building2, Image as ImageIcon, Trash2, Check } from 'lucide-react';
import { AgencyConfig } from '../types';

interface AgencySettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  agencyConfig: AgencyConfig;
  onSaveConfig: (updated: AgencyConfig) => void;
}

export const AgencySettingsModal: React.FC<AgencySettingsModalProps> = ({
  isOpen,
  onClose,
  agencyConfig,
  onSaveConfig,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSaveConfig({
      ...agencyConfig,
      nombreAgencia: e.target.value,
    });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Por favor selecciona un archivo de imagen válido (PNG, JPG, WEBP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Url = event.target?.result as string;
      onSaveConfig({
        ...agencyConfig,
        logoUrl: base64Url,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    onSaveConfig({
      ...agencyConfig,
      logoUrl: null,
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-600 text-white">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-100">Configuración de la Agencia</h3>
              <p className="text-xs text-slate-400">Personaliza el nombre y logo para las impresiones</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 text-slate-900">
          
          {/* Agency Name Field */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Nombre de la Agencia / Lote de Autos:
            </label>
            <input
              type="text"
              value={agencyConfig.nombreAgencia}
              onChange={handleNameChange}
              placeholder="Ej. AUTO LOTE SAN PEDRO S.A. DE C.V."
              className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-sm font-semibold focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
            />
            <p className="text-[11px] text-slate-500">
              Este nombre aparecerá como encabezado oficial en el comprobante impreso y en la interfaz.
            </p>
          </div>

          {/* Agency Logo Upload */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Logo de la Agencia (PNG o JPG):
            </label>

            {agencyConfig.logoUrl ? (
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-xl border border-slate-200 bg-white p-1 flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                    <img
                      src={agencyConfig.logoUrl}
                      alt="Logo Agencia"
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Logo Personalizado Activo
                    </span>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Este logo reemplazará el ícono predeterminado en el comprobante impreso.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRemoveLogo}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-xl border border-red-200 transition-colors shrink-0"
                  title="Eliminar logo personalizado"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 hover:border-indigo-600 rounded-2xl p-6 text-center cursor-pointer bg-slate-50/50 hover:bg-indigo-50/20 transition-all flex flex-col items-center justify-center gap-2"
              >
                <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <ImageIcon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Haz clic para subir el logo de tu agencia
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Formatos recomendados: PNG o JPG con fondo transparente o blanco.
                  </p>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png, image/jpeg, image/webp"
              onChange={handleLogoUpload}
              className="hidden"
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-all"
          >
            Guardar y Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
