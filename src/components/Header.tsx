import React from 'react';
import { Car, FileCode, Printer, Edit3, History, CheckCircle2, AlertTriangle, ShieldCheck, Building2, UserPlus, Users, UserCheck } from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { AgencyConfig, UserProfile } from '../types';

interface HeaderProps {
  activeTab: 'upload' | 'json' | 'preview' | 'edit' | 'history';
  setActiveTab: (tab: 'upload' | 'json' | 'preview' | 'edit' | 'history') => void;
  hasData: boolean;
  hasWarning: boolean;
  historyCount: number;
  agencyConfig: AgencyConfig;
  onOpenAgencySettings: () => void;
  currentUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  onOpenAuthModal: () => void;
  onOpenAdminUsersModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  hasData,
  hasWarning,
  historyCount,
  agencyConfig,
  onOpenAgencySettings,
  currentUser,
  userProfile,
  onOpenAuthModal,
  onOpenAdminUsersModal,
}) => {
  const isAdmin = userProfile?.role === 'admin' || currentUser?.email?.toLowerCase() === 'luisfj@gmail.com';

  return (
    <header className="bg-white border-b border-slate-200 text-slate-900 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3 gap-3">
          
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            {agencyConfig.logoUrl ? (
              <div className="h-10 w-10 rounded-lg border border-slate-200 bg-white p-0.5 flex items-center justify-center overflow-hidden shadow-sm shrink-0">
                <img
                  src={agencyConfig.logoUrl}
                  alt={agencyConfig.nombreAgencia}
                  className="max-w-full max-h-full object-contain"
                />
              </div>
            ) : (
              <div className="h-10 w-10 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-black shadow-md shrink-0">
                <Car className="w-6 h-6 stroke-[2.5]" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-slate-800">
                  {agencyConfig.nombreAgencia || 'AutoLote Parser Pro'}
                </h1>
                <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                  Sistema Activo
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Motor de Procesamiento Interno CFDI
              </p>
            </div>
          </div>

          {/* User Auth, Admin Panel & System Status */}
          <div className="flex items-center flex-wrap gap-2 sm:gap-3">
            {/* User Registration / Profile Button */}
            <button
              onClick={onOpenAuthModal}
              className={`flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg font-bold uppercase tracking-wider border transition-all shadow-sm ${
                currentUser && userProfile
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                  : 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-500'
              }`}
              title={currentUser ? 'Ver mi perfil de usuario' : 'Registrar datos de usuario y agencia'}
            >
              {currentUser && userProfile ? (
                <>
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="truncate max-w-[120px]">{userProfile.nombre.split(' ')[0]}</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Registrarme</span>
                </>
              )}
            </button>

            {/* Admin Database View Button (Accessible to Admin or Owner) */}
            {isAdmin && (
              <button
                onClick={onOpenAdminUsersModal}
                className="flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold uppercase tracking-wider transition-all shadow-sm"
                title="Base de datos de usuarios registrados (Solo Administrador)"
              >
                <Users className="w-3.5 h-3.5 text-amber-600" />
                <span>Base Usuarios</span>
              </button>
            )}

            {/* Agency Settings */}
            <button
              onClick={onOpenAgencySettings}
              className="flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold uppercase tracking-wider border border-slate-200 transition-all shadow-sm"
              title="Personalizar nombre y logo de la agencia"
            >
              <Building2 className="w-3.5 h-3.5 text-indigo-600" />
              <span>Mi Agencia</span>
            </button>

            {hasData && (
              <div className="hidden sm:flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
                {hasWarning ? (
                  <span className="flex items-center gap-1.5 text-amber-600 font-bold">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Advertencia
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-emerald-600 font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Verificado
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pt-1 pb-2 border-t border-slate-100 text-sm">
          <button
            onClick={() => setActiveTab('upload')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all text-xs sm:text-sm whitespace-nowrap uppercase tracking-wider ${
              activeTab === 'upload'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Car className="w-4 h-4" />
            <span>1. Procesar Documento</span>
          </button>

          <button
            onClick={() => setActiveTab('json')}
            disabled={!hasData}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all text-xs sm:text-sm whitespace-nowrap uppercase tracking-wider ${
              !hasData
                ? 'opacity-40 cursor-not-allowed text-slate-400'
                : activeTab === 'json'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <FileCode className="w-4 h-4" />
            <span>2. JSON API Strict</span>
            {hasData && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('preview')}
            disabled={!hasData}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all text-xs sm:text-sm whitespace-nowrap uppercase tracking-wider ${
              !hasData
                ? 'opacity-40 cursor-not-allowed text-slate-400'
                : activeTab === 'preview'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Printer className="w-4 h-4" />
            <span>3. Plantilla / Comprobante</span>
          </button>

          <button
            onClick={() => setActiveTab('edit')}
            disabled={!hasData}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all text-xs sm:text-sm whitespace-nowrap uppercase tracking-wider ${
              !hasData
                ? 'opacity-40 cursor-not-allowed text-slate-400'
                : activeTab === 'edit'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Edit3 className="w-4 h-4" />
            <span>Editar Datos</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all text-xs sm:text-sm ml-auto whitespace-nowrap uppercase tracking-wider ${
              activeTab === 'history'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Historial ({historyCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
};
