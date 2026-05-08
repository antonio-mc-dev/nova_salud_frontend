import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import ModalFormulario from '../../components/ModalFormulario';

const Laboratorios = () => {
  const [laboratorios, setLaboratorios] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ id: null, nombre: '', pais: '', telefono: '', email: '' });

  const fetchLaboratorios = async () => {
    try {
      const res = await api.get('/laboratorios');
      if (res.data.ok) setLaboratorios(res.data.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchLaboratorios();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (formData.id) {
        await api.put(`/laboratorios/${formData.id}`, formData);
      } else {
        await api.post('/laboratorios', formData);
      }
      setIsModalOpen(false);
      fetchLaboratorios();
    } catch (error) {
      alert(error.response?.data?.mensaje || 'Error al guardar');
    }
  };

  const handleEdit = (lab) => {
    setFormData(lab);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Eliminar laboratorio?')) {
      try {
        await api.delete(`/laboratorios/${id}`);
        fetchLaboratorios();
      } catch (error) {
        alert('Error al eliminar');
      }
    }
  };

  const toggleEstado = async (id, activo) => {
    try {
      await api.patch(`/laboratorios/${id}`, { activo: !activo });
      fetchLaboratorios();
    } catch (error) {
      alert('Error al cambiar estado');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Laboratorios</h1>
        <button 
          onClick={() => { setFormData({ id: null, nombre: '', pais: '', telefono: '', email: '' }); setIsModalOpen(true); }}
          className="bg-verdePrincipal text-blanco px-4 py-2 rounded-md flex items-center hover:bg-green-700 transition"
        >
          <Plus size={20} className="mr-2" /> Agregar
        </button>
      </div>

      <div className="bg-blanco rounded-lg shadow overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-verdeFondo text-verdePrincipal">
              <th className="py-3 px-4 font-semibold">Nombre</th>
              <th className="py-3 px-4 font-semibold">País</th>
              <th className="py-3 px-4 font-semibold">Teléfono</th>
              <th className="py-3 px-4 font-semibold">Email</th>
              <th className="py-3 px-4 font-semibold">Estado</th>
              <th className="py-3 px-4 font-semibold text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {laboratorios.map((lab, index) => (
              <tr key={lab.id} className={index % 2 === 0 ? 'bg-blanco' : 'bg-gray-50'}>
                <td className="py-3 px-4">{lab.nombre}</td>
                <td className="py-3 px-4">{lab.pais}</td>
                <td className="py-3 px-4">{lab.telefono || '-'}</td>
                <td className="py-3 px-4">{lab.email || '-'}</td>
                <td className="py-3 px-4">
                  <button 
                    onClick={() => toggleEstado(lab.id, lab.activo)}
                    className={`px-3 py-1 rounded-full text-xs font-medium ${lab.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}
                  >
                    {lab.activo ? 'Activo' : 'Inactivo'}
                  </button>
                </td>
                <td className="py-3 px-4 flex justify-center space-x-3">
                  <button onClick={() => handleEdit(lab)} className="text-azulOscuro hover:text-blue-700">
                    <Pencil size={18} />
                  </button>
                  <button onClick={() => handleDelete(lab.id)} className="text-rojoEliminar hover:text-red-700">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {laboratorios.length === 0 && (
              <tr><td colSpan="6" className="text-center py-4 text-gray-500">No hay laboratorios registrados</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <ModalFormulario 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={formData.id ? 'Editar Laboratorio' : 'Nuevo Laboratorio'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-grisTexto mb-1">Nombre</label>
            <input required type="text" className="w-full border rounded p-2 focus:ring-verdePrincipal focus:border-verdePrincipal" value={formData.nombre} onChange={e => setFormData({...formData, nombre: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm text-grisTexto mb-1">País</label>
            <input required type="text" className="w-full border rounded p-2 focus:ring-verdePrincipal focus:border-verdePrincipal" value={formData.pais} onChange={e => setFormData({...formData, pais: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm text-grisTexto mb-1">Teléfono</label>
            <input type="text" className="w-full border rounded p-2 focus:ring-verdePrincipal focus:border-verdePrincipal" value={formData.telefono} onChange={e => setFormData({...formData, telefono: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm text-grisTexto mb-1">Email</label>
            <input type="email" className="w-full border rounded p-2 focus:ring-verdePrincipal focus:border-verdePrincipal" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
          </div>
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-50">Cancelar</button>
            <button type="submit" className="px-4 py-2 bg-verdePrincipal text-blanco rounded hover:bg-green-700">Guardar</button>
          </div>
        </form>
      </ModalFormulario>
    </div>
  );
};

export default Laboratorios;
