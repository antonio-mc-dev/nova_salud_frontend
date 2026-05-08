import { useState, useEffect } from 'react';
import { Plus, X } from 'lucide-react';
import api from '../api/axios';
import ModalFormulario from '../components/ModalFormulario';

const Medicamentos = () => {
  const [items, setItems] = useState([]);
  const [laboratorios, setLaboratorios] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [presentaciones, setPresentaciones] = useState([]);
  const [unidades, setUnidades] = useState([]);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const initialState = { 
    id: null, nombre: '', principio_activo: '', descripcion: '', 
    laboratorio_id: '', categoria_id: '', presentacion_id: '',
    precios: [{ unidad_venta_id: '', precio: '', stock: '' }]
  };
  const [formData, setFormData] = useState(initialState);

  const fetchData = async () => {
    try {
      const [resMed, resLab, resCat, resPres, resUni] = await Promise.all([
        api.get('/medicamentos'),
        api.get('/laboratorios'),
        api.get('/categorias'),
        api.get('/presentaciones'),
        api.get('/unidades-venta')
      ]);
      if (resMed.data.ok) setItems(resMed.data.data);
      if (resLab.data.ok) setLaboratorios(resLab.data.data.filter(l => l.activo));
      if (resCat.data.ok) setCategorias(resCat.data.data);
      if (resPres.data.ok) setPresentaciones(resPres.data.data);
      if (resUni.data.ok) setUnidades(resUni.data.data);
    } catch (error) { console.error(error); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Formatear precios
      const payload = {
        ...formData,
        laboratorio_id: parseInt(formData.laboratorio_id),
        categoria_id: parseInt(formData.categoria_id),
        presentacion_id: parseInt(formData.presentacion_id),
        precios: formData.precios.map(p => ({
          unidad_venta_id: parseInt(p.unidad_venta_id),
          precio: parseFloat(p.precio),
          stock: parseInt(p.stock)
        }))
      };

      if (formData.id) {
        alert('Edición de medicamentos no especificada en el prompt original, solo POST fue listado como endpoint. Simulando solo POST.');
      } else {
        await api.post('/medicamentos', payload);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) { alert(error.response?.data?.mensaje || 'Error al guardar'); }
  };

  const handleAddPrecio = () => {
    setFormData({
      ...formData,
      precios: [...formData.precios, { unidad_venta_id: '', precio: '', stock: '' }]
    });
  };

  const handleRemovePrecio = (index) => {
    const newPrecios = [...formData.precios];
    newPrecios.splice(index, 1);
    setFormData({ ...formData, precios: newPrecios });
  };

  const handlePrecioChange = (index, field, value) => {
    const newPrecios = [...formData.precios];
    newPrecios[index][field] = value;
    setFormData({ ...formData, precios: newPrecios });
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Medicamentos</h1>
        <button onClick={() => { setFormData(initialState); setIsModalOpen(true); }} className="bg-verdePrincipal text-blanco px-4 py-2 rounded flex items-center hover:bg-green-700"><Plus size={20} className="mr-2"/>Agregar</button>
      </div>

      <div className="bg-blanco rounded-lg shadow overflow-hidden">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-verdeFondo text-verdePrincipal">
              <th className="py-3 px-4">Nombre</th>
              <th className="py-3 px-4">Laboratorio</th>
              <th className="py-3 px-4">Cat / Pres</th>
              <th className="py-3 px-4">Precios & Stock</th>
              <th className="py-3 px-4">Estado</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={item.id} className={index % 2 === 0 ? 'bg-blanco' : 'bg-gray-50'}>
                <td className="py-3 px-4">
                  <p className="font-semibold">{item.nombre}</p>
                  <p className="text-xs text-gray-500">{item.principio_activo}</p>
                </td>
                <td className="py-3 px-4">{item.laboratorio?.nombre}</td>
                <td className="py-3 px-4">
                  <p>{item.categoria?.nombre}</p>
                  <p className="text-xs text-gray-500">{item.presentacion?.nombre}</p>
                </td>
                <td className="py-3 px-4">
                  <div className="flex flex-wrap gap-1">
                    {item.medicamento_precio?.map(mp => (
                      <span key={mp.id} className="bg-blue-100 text-azulOscuro text-xs px-2 py-1 rounded border border-blue-200">
                        {mp.unidad_venta?.nombre}: S/ {mp.precio} (Stk: {mp.stock})
                      </span>
                    ))}
                  </div>
                </td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-1 rounded-full text-xs ${item.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{item.activo ? 'Activo' : 'Inactivo'}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ModalFormulario isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Nuevo Medicamento">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm text-grisTexto mb-1">Nombre</label>
              <input required type="text" className="w-full border rounded p-2 focus:ring-verdePrincipal" value={formData.nombre} onChange={e => setFormData({...formData, nombre: e.target.value})} />
            </div>
            <div className="col-span-2">
              <label className="block text-sm text-grisTexto mb-1">Principio Activo</label>
              <input type="text" className="w-full border rounded p-2 focus:ring-verdePrincipal" value={formData.principio_activo || ''} onChange={e => setFormData({...formData, principio_activo: e.target.value})} />
            </div>
            <div className="col-span-2">
              <label className="block text-sm text-grisTexto mb-1">Descripción</label>
              <textarea className="w-full border rounded p-2 focus:ring-verdePrincipal" rows="2" value={formData.descripcion || ''} onChange={e => setFormData({...formData, descripcion: e.target.value})}></textarea>
            </div>
            
            <div>
              <label className="block text-sm text-grisTexto mb-1">Laboratorio</label>
              <select required className="w-full border rounded p-2 focus:ring-verdePrincipal" value={formData.laboratorio_id} onChange={e => setFormData({...formData, laboratorio_id: e.target.value})}>
                <option value="">Seleccione...</option>
                {laboratorios.map(l => <option key={l.id} value={l.id}>{l.nombre}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-grisTexto mb-1">Categoría</label>
              <select required className="w-full border rounded p-2 focus:ring-verdePrincipal" value={formData.categoria_id} onChange={e => setFormData({...formData, categoria_id: e.target.value})}>
                <option value="">Seleccione...</option>
                {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-grisTexto mb-1">Presentación</label>
              <select required className="w-full border rounded p-2 focus:ring-verdePrincipal" value={formData.presentacion_id} onChange={e => setFormData({...formData, presentacion_id: e.target.value})}>
                <option value="">Seleccione...</option>
                {presentaciones.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              </select>
            </div>
          </div>

          <div className="pt-4 border-t mt-4">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-semibold text-grisTexto">Precios por unidad de venta</label>
              <button type="button" onClick={handleAddPrecio} className="text-xs bg-azulSuave text-azulOscuro px-2 py-1 rounded font-medium hover:bg-blue-200">+ Agregar precio</button>
            </div>
            
            <div className="space-y-2">
              {formData.precios.map((precio, index) => (
                <div key={index} className="flex gap-2 items-center bg-gray-50 p-2 rounded border border-gray-200">
                  <select required className="flex-1 border rounded p-1.5 text-sm" value={precio.unidad_venta_id} onChange={e => handlePrecioChange(index, 'unidad_venta_id', e.target.value)}>
                    <option value="">Unidad...</option>
                    {unidades.map(u => <option key={u.id} value={u.id}>{u.nombre}</option>)}
                  </select>
                  <input required type="number" step="0.01" min="0" placeholder="Precio" className="w-24 border rounded p-1.5 text-sm" value={precio.precio} onChange={e => handlePrecioChange(index, 'precio', e.target.value)} />
                  <input required type="number" min="0" placeholder="Stock" className="w-20 border rounded p-1.5 text-sm" value={precio.stock} onChange={e => handlePrecioChange(index, 'stock', e.target.value)} />
                  
                  {formData.precios.length > 1 && (
                    <button type="button" onClick={() => handleRemovePrecio(index)} className="text-rojoEliminar hover:text-red-700">
                      <X size={18} />
                    </button>
                  )}
                </div>
              ))}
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
export default Medicamentos;
