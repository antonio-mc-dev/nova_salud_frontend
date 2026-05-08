import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { LogOut, Cross } from 'lucide-react';

const Navbar = () => {
  const { empleado, logout } = useContext(AuthContext);

  return (
    <nav className="bg-blanco border-b border-gray-200 px-6 py-3 flex justify-between items-center fixed w-full top-0 z-20 h-16">
      <div className="flex items-center space-x-2">
        <div className="bg-verdePrincipal p-1.5 rounded-md">
          <Cross className="text-blanco" size={24} />
        </div>
        <span className="text-xl font-bold text-verdePrincipal">Nova Salud</span>
      </div>

      <div className="flex items-center space-x-4">
        <div className="text-sm">
          <span className="text-gray-500">Hola, </span>
          <span className="font-medium text-gray-800">
            {empleado?.nombre} {empleado?.apellido}
          </span>
        </div>
        <button
          onClick={logout}
          className="flex items-center space-x-1 text-gray-500 hover:text-rojoEliminar transition-colors"
          title="Cerrar sesión"
        >
          <LogOut size={20} />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
