import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { InvoiceUploader } from './components/InvoiceUploader';
import { JsonViewer } from './components/JsonViewer';
import { InvoiceTemplate } from './components/InvoiceTemplate';
import { InvoiceEditor } from './components/InvoiceEditor';
import { InvoiceHistory } from './components/InvoiceHistory';
import { AgencySettingsModal } from './components/AgencySettingsModal';
import { InvoiceData, SavedInvoice, AgencyConfig } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'upload' | 'json' | 'preview' | 'edit' | 'history'>('upload');
  const [invoiceData, setInvoiceData] = useState<InvoiceData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<SavedInvoice[]>([]);
  const [isAgencyModalOpen, setIsAgencyModalOpen] = useState<boolean>(false);

  // Agency Configuration State
  const [agencyConfig, setAgencyConfig] = useState<AgencyConfig>(() => {
    try {
      const saved = localStorage.getItem('autolote_agency_config');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Error loading agency config:', e);
    }
    return {
      nombreAgencia: 'AutoLote Parser Pro',
      logoUrl: null,
    };
  });

  // Save Agency Config to localStorage
  const handleSaveAgencyConfig = (updated: AgencyConfig) => {
    setAgencyConfig(updated);
    try {
      localStorage.setItem('autolote_agency_config', JSON.stringify(updated));
    } catch (e) {
      console.error('Error saving agency config:', e);
    }
  };

  // Load history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('autolote_invoices_history');
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Error loading history:', e);
    }
  }, []);

  // Save history to localStorage
  const saveToHistory = (data: InvoiceData, sourceType: 'file' | 'text' | 'sample', filename?: string) => {
    const newItem: SavedInvoice = {
      id: `inv-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      timestamp: new Date().toISOString(),
      filename,
      sourceType,
      data,
    };

    setHistory((prev) => {
      const updated = [newItem, ...prev.filter((item) => item.data.vehiculo.vin !== data.vehiculo.vin || !data.vehiculo.vin)];
      localStorage.setItem('autolote_invoices_history', JSON.stringify(updated.slice(0, 50)));
      return updated;
    });
  };

  const handleParseSuccess = (data: InvoiceData, sourceType: 'file' | 'text' | 'sample', name?: string) => {
    setInvoiceData(data);
    setIsLoading(false);
    setError(null);
    saveToHistory(data, sourceType, name);
    // Automatically switch to JSON view as per requirements
    setActiveTab('json');
  };

  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem('autolote_invoices_history');
  };

  const handleDeleteSingleHistory = (id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      localStorage.setItem('autolote_invoices_history', JSON.stringify(updated));
      return updated;
    });
  };

  const handleSelectFromHistory = (data: InvoiceData) => {
    setInvoiceData(data);
    setActiveTab('preview');
  };

  const hasWarning = !!invoiceData?.totales?.advertencia_calculo;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      
      {/* Header Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        hasData={!!invoiceData}
        hasWarning={hasWarning}
        historyCount={history.length}
        agencyConfig={agencyConfig}
        onOpenAgencySettings={() => setIsAgencyModalOpen(true)}
      />

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        
        {/* Tab 1: Upload / Input */}
        {activeTab === 'upload' && (
          <InvoiceUploader
            onParseSuccess={handleParseSuccess}
            isLoading={isLoading}
            setIsLoading={setIsLoading}
            error={error}
            setError={setError}
          />
        )}

        {/* Tab 2: JSON API View */}
        {activeTab === 'json' && invoiceData && (
          <JsonViewer data={invoiceData} />
        )}

        {/* Tab 3: Template / Voucher Preview */}
        {activeTab === 'preview' && invoiceData && (
          <InvoiceTemplate
            data={invoiceData}
            agencyConfig={agencyConfig}
            onOpenAgencySettings={() => setIsAgencyModalOpen(true)}
          />
        )}

        {/* Tab 4: Manual Form Editor */}
        {activeTab === 'edit' && invoiceData && (
          <InvoiceEditor
            data={invoiceData}
            onChange={(updated) => setInvoiceData(updated)}
          />
        )}

        {/* Tab 5: History */}
        {activeTab === 'history' && (
          <InvoiceHistory
            history={history}
            onSelectInvoice={handleSelectFromHistory}
            onClearHistory={handleClearHistory}
            onDeleteSingle={handleDeleteSingleHistory}
          />
        )}
      </main>

      {/* Agency Settings Modal */}
      <AgencySettingsModal
        isOpen={isAgencyModalOpen}
        onClose={() => setIsAgencyModalOpen(false)}
        agencyConfig={agencyConfig}
        onSaveConfig={handleSaveAgencyConfig}
      />

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-900 py-4 text-center text-xs text-slate-500">
        Motor de Procesamiento de Facturas de Autos © {new Date().getFullYear()} — Lote de Autos CFDI Parser Engine
      </footer>
    </div>
  );
}
