import React, { useEffect, useState } from 'react';
import { X, Users, RefreshCw, Search, Building2, Phone, Mail, MapPin, Calendar, ShieldCheck, Download } from 'lucide-react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile } from '../types';

interface AdminUsersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminUsersModal: React.FC<AdminUsersModalProps> = ({ isOpen, onClose }) => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);

      const list: UserProfile[] = [];
      querySnapshot.forEach((docSnap) => {
        list.push(docSnap.data() as UserProfile);
      });

      setUsers(list);
    } catch (err: any) {
      console.error('Error fetching registered users:', err);
      // Fallback query if index or ordering issues
      try {
        const usersRef = collection(db, 'users');
        const querySnapshot = await getDocs(usersRef);
        const list: UserProfile[] = [];
        querySnapshot.forEach((docSnap) => {
          list.push(docSnap.data() as UserProfile);
        });
        setUsers(list);
      } catch (fallbackErr: any) {
        setError('No se pudieron cargar los usuarios. Verifica que tengas permisos de administrador.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchUsers();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredUsers = users.filter((u) => {
    const term = searchTerm.toLowerCase();
    return (
      (u.nombre || '').toLowerCase().includes(term) ||
      (u.correo || '').toLowerCase().includes(term) ||
      (u.telefono || '').toLowerCase().includes(term) ||
      (u.nombreAgencia || '').toLowerCase().includes(term) ||
      (u.ciudad || '').toLowerCase().includes(term) ||
      (u.estado || '').toLowerCase().includes(term)
    );
  });

  const handleExportCSV = () => {
    if (users.length === 0) return;

    const headers = ['UID', 'Nombre', 'Correo', 'Telefono', 'Agencia', 'Ciudad', 'Estado', 'Rol', 'FechaRegistro'];
    const rows = users.map((u) => [
      `"${u.uid || ''}"`,
      `"${u.nombre || ''}"`,
      `"${u.correo || ''}"`,
      `"${u.telefono || ''}"`,
      `"${u.nombreAgencia || ''}"`,
      `"${u.ciudad || ''}"`,
      `"${u.estado || ''}"`,
      `"${u.role || 'user'}"`,
      `"${u.createdAt || ''}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `usuarios_registrados_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-5xl w-full p-6 shadow-2xl border border-slate-200 relative max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-md shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">Base de Datos de Usuarios Registrados</h2>
                <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-bold uppercase">
                  Solo Administrador
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Consulta privada de usuarios y agencias registradas en la plataforma ({users.length} registros totales)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-4">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nombre, agencia, correo..."
              className="w-full pl-9 pr-3 py-2 border rounded-xl border-slate-200 text-xs focus:outline-none focus:border-indigo-600"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={fetchUsers}
              disabled={loading}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-600' : ''}`} />
              <span>Actualizar</span>
            </button>

            <button
              onClick={handleExportCSV}
              disabled={users.length === 0}
              className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar Excel / CSV</span>
            </button>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3 mb-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {error}
          </div>
        )}

        {/* Content Table / Cards */}
        <div className="flex-1 overflow-y-auto min-h-0 border border-slate-200 rounded-xl bg-slate-50/50">
          {loading ? (
            <div className="p-12 text-center text-slate-500 text-xs space-y-2">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-indigo-600" />
              <p>Cargando registros desde la base de datos...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-xs space-y-2">
              <Users className="w-8 h-8 mx-auto text-slate-300" />
              <p className="font-bold text-slate-700">No hay registros que coincidan</p>
              <p className="text-[11px] text-slate-400">Los usuarios que completen el formulario de registro aparecerán aquí.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-[10px] border-b border-slate-200 sticky top-0">
                  <tr>
                    <th className="py-3 px-4">Usuario / Nombre</th>
                    <th className="py-3 px-4">Agencia / Lote</th>
                    <th className="py-3 px-4">Contacto</th>
                    <th className="py-3 px-4">Ubicación</th>
                    <th className="py-3 px-4">Registro</th>
                    <th className="py-3 px-4 text-center">Rol</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {filteredUsers.map((user) => (
                    <tr key={user.uid} className="hover:bg-indigo-50/30 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 font-bold flex items-center justify-center text-xs border border-slate-200">
                            {(user.nombre || 'U').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span className="block text-slate-900 font-bold">{user.nombre || 'Sin nombre'}</span>
                            <span className="text-[10px] text-slate-400 font-mono block">{user.correo}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 font-bold text-indigo-600">
                          <Building2 className="w-3.5 h-3.5 shrink-0 text-indigo-500" />
                          <span>{user.nombreAgencia || 'Sin agencia'}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="space-y-0.5 text-[11px]">
                          <div className="flex items-center gap-1 text-slate-700">
                            <Phone className="w-3 h-3 text-slate-400" />
                            <span>{user.telefono || 'N/D'}</span>
                          </div>
                          <div className="flex items-center gap-1 text-slate-500">
                            <Mail className="w-3 h-3 text-slate-400" />
                            <span className="truncate max-w-[140px]">{user.correo}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1 text-slate-700 text-[11px]">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>
                            {user.ciudad || 'N/D'}{user.estado ? `, ${user.estado}` : ''}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-slate-500 text-[10px] font-mono whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          <span>
                            {user.createdAt ? new Date(user.createdAt).toLocaleDateString('es-MX') : 'N/D'}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          user.role === 'admin'
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}>
                          {user.role === 'admin' ? 'Admin' : 'Usuario'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="pt-4 mt-2 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
          <span>Mostrando {filteredUsers.length} de {users.length} usuarios registrados</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-all"
          >
            Cerrar
          </button>
        </div>

      </div>
    </div>
  );
};
