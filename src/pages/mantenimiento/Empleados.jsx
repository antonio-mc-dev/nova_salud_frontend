import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import ModalFormulario from '../../components/ModalFormulario';

const Empleados = () => {
  const [items, setItems] = useState([]);
  const [cargos, setCargos] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ id: null, nombre: '', apellido: '', dni: '', email: '', telefono: '', cargo_id: '', contrasena: '' });

  const fetchData = async () => {
    try {
      const [resEmpleados, resCargos] = await Promise.all([
        api.get('/empleados'),
        api.get('/cargos')
      ]);
      if (resEmpleados.data.ok) setItems(resEmpleados.data.data);
      if (resCargos.data.ok) setCargos(resCargos.data.data);
    } catch (error) { console.error(error); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (formData.id) {
        // En este backend no se implementó PUT /empleados en el prompt original
        // así que simularemos que solo mostramos error si intentan editar. 
        // Si sí existe, lo llama.
        alert('Edición de empleados no habilitada en la API base. Solo registro (auth/register).');
      } else {
        await api.post('/auth/register', formData);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) { alert(error.response?.data?.mensaje || 'Error al guardar'); }
  };

  const handleEdit = (item) => { 
    setFormData({ ...item, contrasena: '' }); // No mostramos la contraseña 
    setIsModalOpen(true); 
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Empleados</h1>
        <button onClick={() => { setFormData({ id: null, nombre: '', apellido: '', dni: '', email: '', telefono: '', cargo_id: '', contrasena: '' }); setIsModalOpen(true); }} className="bg-verdePrincipal text-blanco px-4 py-2 rounded flex items-center hover:bg-green-700"><Plus size={20} className="mr-2"/>Agregar</button>
      </div>

      <div className="bg-blanco rounded-lg shadow overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-verdeFondo text-verdePrincipal">
              <th className="py-3 px-4">Nombre Completo</th>
              <th className="py-3 px-4">DNI</th>
              <th className="py-3 px-4">Email</th>
              <th className="py-3 px-4">Cargo</th>
              <th className="py-3 px-4">Estado</th>
              <th className="py-3 px-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={item.id} className={index % 2 === 0 ? 'bg-blanco' : 'bg-gray-50'}>
                <td className="py-3 px-4">{item.nombre} {item.apellido}</td>
                <td className="py-3 px-4">{item.dni}</td>
                <td className="py-3 px-4">{item.email}</td>
                <td className="py-3 px-4">{item.cargo?.nombre}</td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-1 rounded-full text-xs ${item.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{item.activo ? 'Activo' : 'Inactivo'}</span>
                </td>
                <td className="py-3 px-4 flex justify-center space-x-3">
                  <button onClick={() => handleEdit(item)} className="text-azulOscuro"><Pencil size={18}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ModalFormulario isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={formData.id ? 'Editar Empleado' : 'Nuevo Empleado'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-grisTexto mb-1">Nombre</label>
              <input required type="text" className="w-full border rounded p-2 focus:ring-verdePrincipal" value={formData.nombre} onChange={e => setFormData({...formData, nombre: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm text-grisTexto mb-1">Apellido</label>
              <input required type="text" className="w-full border rounded p-2 focus:ring-verdePrincipal" value={formData.apellido} onChange={e => setFormData({...formData, apellido: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm text-grisTexto mb-1">DNI</label>
              <input required type="text" className="w-full border rounded p-2 focus:ring-verdePrincipal" value={formData.dni} onChange={e => setFormData({...formData, dni: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm text-grisTexto mb-1">Teléfono</label>
              <input type="text" className="w-full border rounded p-2 focus:ring-verdePrincipal" value={formData.telefono || ''} onChange={e => setFormData({...formData, telefono: e.target.value})} />
            </div>
            <div className="col-span-2">
              <label className="block text-sm text-grisTexto mb-1">Email</label>
              <input required type="email" className="w-full border rounded p-2 focus:ring-verdePrincipal" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
            </div>
            {!formData.id && (
              <div className="col-span-2">
                <label className="block text-sm text-grisTexto mb-1">Contraseña</label>
                <input required type="password" className="w-full border rounded p-2 focus:ring-verdePrincipal" value={formData.contrasena} onChange={e => setFormData({...formData, contrasena: e.target.value})} />
              </div>
            )}
            <div className="col-span-2">
              <label className="block text-sm text-grisTexto mb-1">Cargo</label>
              <select required className="w-full border rounded p-2 focus:ring-verdePrincipal" value={formData.cargo_id} onChange={e => setFormData({...formData, cargo_id: e.target.value})}>
                <option value="">Seleccione...</option>
                {cargos.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
            </div>
          </div>
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border rounded">Cancelar</button>
            <button type="submit" className="px-4 py-2 bg-verdePrincipal text-blanco rounded">Guardar</button>
          </div>
        </form>
      </ModalFormulario>
    </div>
  );
};
export default Empleados;
