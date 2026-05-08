import { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [empleado, setEmpleado] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedEmpleado = localStorage.getItem('empleado');

    if (storedToken && storedEmpleado) {
      setToken(storedToken);
      setEmpleado(JSON.parse(storedEmpleado));
    }
    setLoading(false);
  }, []);

  const login = (newToken, nuevoEmpleado) => {
    setToken(newToken);
    setEmpleado(nuevoEmpleado);
    localStorage.setItem('token', newToken);
    localStorage.setItem('empleado', JSON.stringify(nuevoEmpleado));
  };

  const logout = () => {
    setToken(null);
    setEmpleado(null);
    localStorage.removeItem('token');
    localStorage.removeItem('empleado');
  };

  return (
    <AuthContext.Provider value={{ empleado, token, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
