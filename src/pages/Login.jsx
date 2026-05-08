import { useState, useContext } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { Cross, Eye, EyeOff } from 'lucide-react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login, token } = useContext(AuthContext);
  const navigate = useNavigate();

  if (token) {
    return <Navigate to="/ventas" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await api.post('/auth/login', { email, contrasena });
      if (response.data.ok) {
        login(response.data.token, response.data.empleado);
        navigate('/ventas');
      }
    } catch (err) {
      setError(err.response?.data?.mensaje || 'Error al iniciar sesión');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-verdeFondo flex flex-col justify-center items-center p-4">
      <div className="max-w-md w-full bg-blanco rounded-xl shadow-lg p-8">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-verdePrincipal p-3 rounded-full mb-4">
            <Cross className="text-blanco" size={40} />
          </div>
          <h1 className="text-2xl font-bold text-verdePrincipal">Nova Salud</h1>
          <p className="text-grisTexto mt-2">Ingreso al sistema</p>
        </div>

        {error && (
          <div className="bg-rojoEliminar bg-opacity-10 text-rojoEliminar p-3 rounded-md mb-4 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-grisTexto mb-1">Email</label>
            <input
              type="email"
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-verdePrincipal focus:border-verdePrincipal outline-none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="correo@novasalud.pe"
            />
          </div>

          <div className="relative">
            <label className="block text-sm font-medium text-grisTexto mb-1">Contraseña</label>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-verdePrincipal focus:border-verdePrincipal outline-none"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              placeholder="••••••••"
            />
            <button
              type="button"
              className="absolute right-3 top-[34px] text-gray-500 hover:text-gray-700"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-verdePrincipal text-blanco py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-verdePrincipal transition-colors font-medium disabled:opacity-70"
          >
            {isLoading ? 'Iniciando...' : 'Iniciar sesión'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
