import React, { useState } from 'react';
import { X, UserCheck, Mail, Lock, Phone, Building2, MapPin, User, LogIn, UserPlus, ShieldAlert } from 'lucide-react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { UserProfile } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  onProfileUpdated: (profile: UserProfile | null) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  userProfile,
  onProfileUpdated,
}) => {
  const [mode, setMode] = useState<'login' | 'register' | 'profile'>('register');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState(userProfile?.nombre || '');
  const [telefono, setTelefono] = useState(userProfile?.telefono || '');
  const [nombreAgencia, setNombreAgencia] = useState(userProfile?.nombreAgencia || '');
  const [ciudad, setCiudad] = useState(userProfile?.ciudad || '');
  const [estado, setEstado] = useState(userProfile?.estado || '');

  if (!isOpen) return null;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!nombre.trim() || !email.trim() || !password || !nombreAgencia.trim() || !telefono.trim()) {
      setError('Por favor completa todos los campos requeridos (*)');
      return;
    }

    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setLoading(true);
    try {
      // 1. Create Auth Account
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const user = userCredential.user;

      // 2. Prepare Profile Document
      const isAdminUser = email.trim().toLowerCase() === 'luisfj@gmail.com';
      const newProfile: UserProfile = {
        uid: user.uid,
        nombre: nombre.trim(),
        correo: email.trim().toLowerCase(),
        telefono: telefono.trim(),
        nombreAgencia: nombreAgencia.trim(),
        ciudad: ciudad.trim(),
        estado: estado.trim(),
        role: isAdminUser ? 'admin' : 'user',
        createdAt: new Date().toISOString(),
      };

      // 3. Save profile to Firestore
      await setDoc(doc(db, 'users', user.uid), newProfile);

      onProfileUpdated(newProfile);
      setSuccessMsg('¡Registro completado exitosamente!');
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err: any) {
      console.error('Registration error:', err);
      if (err.code === 'auth/email-already-in-use') {
        setError('Este correo electrónico ya está registrado. Intenta iniciar sesión.');
      } else if (err.code === 'auth/invalid-email') {
        setError('El correo electrónico no tiene un formato válido.');
      } else if (err.code === 'auth/weak-password') {
        setError('La contraseña es demasiado débil (mínimo 6 caracteres).');
      } else {
        setError(err.message || 'Error al completar el registro. Intenta nuevamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!email.trim() || !password) {
      setError('Ingresa tu correo y contraseña.');
      return;
    }

    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const user = userCredential.user;

      // Fetch user profile from Firestore
      const docRef = doc(db, 'users', user.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const fetchedProfile = docSnap.data() as UserProfile;
        onProfileUpdated(fetchedProfile);
      } else {
        // Fallback profile if doc missing
        const fallback: UserProfile = {
          uid: user.uid,
          nombre: user.displayName || 'Usuario Registrado',
          correo: user.email || '',
          telefono: '',
          nombreAgencia: 'Agencia Registrada',
          ciudad: '',
          estado: '',
          role: user.email?.toLowerCase() === 'luisfj@gmail.com' ? 'admin' : 'user',
          createdAt: new Date().toISOString(),
        };
        onProfileUpdated(fallback);
      }

      setSuccessMsg('¡Sesión iniciada correctamente!');
      setTimeout(() => {
        onClose();
      }, 800);
    } catch (err: any) {
      console.error('Login error:', err);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        setError('Correo o contraseña incorrectos.');
      } else {
        setError(err.message || 'Error al iniciar sesión.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      onProfileUpdated(null);
      setMode('login');
      onClose();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-md shrink-0">
            {mode === 'register' ? <UserPlus className="w-5 h-5" /> : mode === 'login' ? <LogIn className="w-5 h-5" /> : <UserCheck className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {currentUser && userProfile ? 'Mi Perfil de Usuario' : mode === 'register' ? 'Registro de Usuario / Agencia' : 'Iniciar Sesión'}
            </h2>
            <p className="text-xs text-slate-500">
              {currentUser && userProfile
                ? 'Datos registrados en el sistema'
                : mode === 'register'
                ? 'Ingresa tus datos para registrar tu cuenta y agencia'
                : 'Ingresa con tu correo y contraseña'}
            </p>
          </div>
        </div>

        {/* Error / Success Alerts */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2">
            <UserCheck className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Mode: Logged in Profile View */}
        {currentUser && userProfile ? (
          <div className="space-y-4 text-xs">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                <span className="font-bold text-slate-500 uppercase">Estado:</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold uppercase text-[10px]">
                  {userProfile.role === 'admin' ? 'Administrador' : 'Usuario Activo'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Nombre:</span>
                  <span className="font-bold text-slate-800">{userProfile.nombre}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Correo:</span>
                  <span className="font-bold text-slate-800">{userProfile.correo}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Teléfono:</span>
                  <span className="font-bold text-slate-800">{userProfile.telefono || 'N/D'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Agencia:</span>
                  <span className="font-bold text-indigo-600">{userProfile.nombreAgencia}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Ciudad / Estado:</span>
                  <span className="font-bold text-slate-800">{userProfile.ciudad || 'N/D'}, {userProfile.estado || 'N/D'}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs transition-all uppercase tracking-wider"
            >
              Cerrar Sesión
            </button>
          </div>
        ) : mode === 'register' ? (
          /* Mode: Register Form */
          <form onSubmit={handleRegister} className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Nombre Completo *</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. Juan Pérez González"
                  required
                  className="w-full pl-9 pr-3 py-2 border rounded-xl border-slate-200 focus:outline-none focus:border-indigo-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Correo Electrónico *</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="correo@ejemplo.com"
                    required
                    className="w-full pl-9 pr-3 py-2 border rounded-xl border-slate-200 focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Contraseña *</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    required
                    className="w-full pl-9 pr-3 py-2 border rounded-xl border-slate-200 focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Teléfono de Contacto *</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="tel"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  placeholder="Ej. 55 1234 5678"
                  required
                  className="w-full pl-9 pr-3 py-2 border rounded-xl border-slate-200 focus:outline-none focus:border-indigo-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Nombre de la Agencia / Lote *</label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={nombreAgencia}
                  onChange={(e) => setNombreAgencia(e.target.value)}
                  placeholder="Ej. Seminuevos del Norte"
                  required
                  className="w-full pl-9 pr-3 py-2 border rounded-xl border-slate-200 focus:outline-none focus:border-indigo-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Ciudad</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={ciudad}
                    onChange={(e) => setCiudad(e.target.value)}
                    placeholder="Ej. Monterrey"
                    className="w-full pl-9 pr-3 py-2 border rounded-xl border-slate-200 focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Estado</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={estado}
                    onChange={(e) => setEstado(e.target.value)}
                    placeholder="Ej. Nuevo León"
                    className="w-full pl-9 pr-3 py-2 border rounded-xl border-slate-200 focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all uppercase tracking-wider shadow-md disabled:opacity-50"
            >
              {loading ? 'Registrando...' : 'Registrar Mis Datos'}
            </button>

            <div className="text-center pt-2">
              <span className="text-slate-500 text-[11px]">¿Ya tienes una cuenta registrada? </span>
              <button
                type="button"
                onClick={() => { setMode('login'); setError(null); }}
                className="text-indigo-600 font-bold hover:underline text-[11px]"
              >
                Iniciar Sesión
              </button>
            </div>
          </form>
        ) : (
          /* Mode: Login Form */
          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Correo Electrónico *</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  required
                  className="w-full pl-9 pr-3 py-2 border rounded-xl border-slate-200 focus:outline-none focus:border-indigo-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Contraseña *</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Tu contraseña"
                  required
                  className="w-full pl-9 pr-3 py-2 border rounded-xl border-slate-200 focus:outline-none focus:border-indigo-600"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all uppercase tracking-wider shadow-md disabled:opacity-50"
            >
              {loading ? 'Ingresando...' : 'Iniciar Sesión'}
            </button>

            <div className="text-center pt-2">
              <span className="text-slate-500 text-[11px]">¿Aún no te has registrado? </span>
              <button
                type="button"
                onClick={() => { setMode('register'); setError(null); }}
                className="text-indigo-600 font-bold hover:underline text-[11px]"
              >
                Crear Registro Gratis
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
