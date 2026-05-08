import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import ModalFormulario from '../../components/ModalFormulario';

const Categorias = () => {
  const [items, setItems] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ id: null, nombre: '', descripcion: '' });

  const fetchData = async () => {
    try {
      const res = await api.get('/categorias');
      if (res.data.ok) setItems(res.data.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (formData.id) await api.put(`/categorias/${formData.id}`, formData);
      else await api.post('/categorias', formData);
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.mensaje || 'Error al guardar');
    }
  };

  const handleEdit = (item) => { setFormData(item); setIsModalOpen(true); };
  const handleDelete = async (id) => {
    if (window.confirm('¿Eliminar registro?')) {
      try { await api.delete(`/categorias/${id}`); fetchData(); } 
      catch (error) { alert('Error al eliminar'); }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Categorías</h1>
        <button onClick={() => { setFormData({ id: null, nombre: '', descripcion: '' }); setIsModalOpen(true); }} className="bg-verdePrincipal text-blanco px-4 py-2 rounded flex items-center hover:bg-green-700"><Plus size={20} className="mr-2"/>Agregar</button>
      </div>

      <div className="bg-blanco rounded-lg shadow overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-verdeFondo text-verdePrincipal">
              <th className="py-3 px-4">Nombre</th>
              <th className="py-3 px-4">Descripción</th>
              <th className="py-3 px-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={item.id} className={index % 2 === 0 ? 'bg-blanco' : 'bg-gray-50'}>
                <td className="py-3 px-4">{item.nombre}</td>
                <td className="py-3 px-4">{item.descripcion || '-'}</td>
                <td className="py-3 px-4 flex justify-center space-x-3">
                  <button onClick={() => handleEdit(item)} className="text-azulOscuro"><Pencil size={18}/></button>
                  <button onClick={() => handleDelete(item.id)} className="text-rojoEliminar"><Trash2 size={18}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ModalFormulario isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={formData.id ? 'Editar Categoría' : 'Nueva Categoría'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-grisTexto mb-1">Nombre</label>
            <input required type="text" className="w-full border rounded p-2 focus:ring-verdePrincipal" value={formData.nombre} onChange={e => setFormData({...formData, nombre: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm text-grisTexto mb-1">Descripción</label>
            <input type="text" className="w-full border rounded p-2 focus:ring-verdePrincipal" value={formData.descripcion || ''} onChange={e => setFormData({...formData, descripcion: e.target.value})} />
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
export default Categorias;
