import { useState, useEffect, useContext } from 'react';
import { Search, ShoppingCart, Trash2, FileText, Download, RotateCcw } from 'lucide-react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';

import ModalFormulario from '../components/ModalFormulario';

const Ventas = () => {
  const { empleado } = useContext(AuthContext);
  const [medicamentos, setMedicamentos] = useState([]);
  const [filtroMed, setFiltroMed] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [medSelected, setMedSelected] = useState(null);
  
  // Carrito
  const [carrito, setCarrito] = useState([]);
  
  // Cliente & Comprobante
  const [tipoComprobante, setTipoComprobante] = useState(1); // 1: Boleta, 2: Factura
  const [dniRucBusqueda, setDniRucBusqueda] = useState('');
  const [clienteSel, setClienteSel] = useState({ id: null, nombre: '', apellido: '', dni: '', ruc: '', direccion: '', telefono: '' });
  const [busquedaRealizada, setBusquedaRealizada] = useState(false);
  
  // Estado Post-Venta
  const [comprobanteGenerado, setComprobanteGenerado] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchMedicamentos();
  }, []);

  const fetchMedicamentos = async () => {
    try {
      const res = await api.get('/medicamentos');
      if (res.data.ok) setMedicamentos(res.data.data.filter(m => m.activo));
    } catch (error) { console.error(error); }
  };

  const medicamentosFiltrados = medicamentos.filter(m => 
    m.nombre.toLowerCase().includes(filtroMed.toLowerCase()) || 
    m.principio_activo?.toLowerCase().includes(filtroMed.toLowerCase())
  );

  const agregarAlCarrito = (med, precioObj) => {
    if (precioObj.stock <= 0) return alert('No hay stock disponible');

    const exist = carrito.find(item => item.medicamento_precio_id === precioObj.id);
    if (exist) {
      if (exist.cantidad >= precioObj.stock) return alert('Stock máximo alcanzado');
      setCarrito(carrito.map(item => 
        item.medicamento_precio_id === precioObj.id 
          ? { ...item, cantidad: item.cantidad + 1, subtotal: (item.cantidad + 1) * item.precio_unitario }
          : item
      ));
    } else {
      setCarrito([...carrito, {
        medicamento_precio_id: precioObj.id,
        nombre: med.nombre,
        unidad: precioObj.unidad_venta.nombre,
        cantidad: 1,
        precio_unitario: Number(precioObj.precio),
        subtotal: Number(precioObj.precio),
        stockMaximo: precioObj.stock
      }]);
    }
    setMedSelected(null);
    setFiltroMed('');
    setIsDropdownOpen(false);
  };

  const actualizarCantidad = (id, cantidadStr) => {
    const cant = parseInt(cantidadStr);
    if (isNaN(cant) || cant < 1) return;
    
    setCarrito(carrito.map(item => {
      if (item.medicamento_precio_id === id) {
        const qty = cant > item.stockMaximo ? item.stockMaximo : cant;
        return { ...item, cantidad: qty, subtotal: qty * item.precio_unitario };
      }
      return item;
    }));
  };

  const quitarDelCarrito = (id) => {
    setCarrito(carrito.filter(item => item.medicamento_precio_id !== id));
  };

  const buscarCliente = async () => {
    if (!dniRucBusqueda) return;
    setBusquedaRealizada(true);
    try {
      const res = await api.get(`/clientes/${dniRucBusqueda}`);
      if (res.data.ok && res.data.data) {
        setClienteSel(res.data.data);
      } else {
        // No encontrado (si la API retorna OK pero data es null/empty)
        const isRuc = dniRucBusqueda.length >= 11;
        setClienteSel({ id: null, nombre: '', apellido: '', dni: isRuc ? '' : dniRucBusqueda, ruc: isRuc ? dniRucBusqueda : '', direccion: '', telefono: '' });
      }
    } catch (error) { 
      // No encontrado (si la API retorna 404)
      const isRuc = dniRucBusqueda.length >= 11;
      setClienteSel({ id: null, nombre: '', apellido: '', dni: isRuc ? '' : dniRucBusqueda, ruc: isRuc ? dniRucBusqueda : '', direccion: '', telefono: '' });
    }
  };

  const totalCarrito = carrito.reduce((sum, item) => sum + item.subtotal, 0);
  const igvCarrito = totalCarrito * 0.18;

  const handleGenerarVenta = async () => {
    if (carrito.length === 0) return alert('El carrito está vacío');
    if (!busquedaRealizada) return alert('Debe buscar un cliente primero');
    
    // Validaciones
    if (!clienteSel.id) {
        if (!clienteSel.nombre || !clienteSel.apellido) return alert('Debe ingresar el nombre y apellido del cliente');
        if (tipoComprobante === 2 && (!clienteSel.ruc || !clienteSel.direccion)) {
            return alert('Para emitir factura, debe ingresar RUC y Dirección');
        }
    } else {
        if (tipoComprobante === 2 && (!clienteSel.ruc || !clienteSel.direccion)) {
            return alert('El cliente seleccionado no tiene RUC o Dirección registrada para emitir Factura');
        }
    }

    let finalClienteId = clienteSel.id;

    try {
      // Crear cliente si no existe
      if (!finalClienteId) {
        const clienteRes = await api.post('/clientes', clienteSel);
        if (clienteRes.data.ok) {
            finalClienteId = clienteRes.data.data.id;
        } else {
            return alert('Error al crear el nuevo cliente');
        }
      } else {
        // Actualizar datos del cliente (como RUC y Dirección) si fue buscado pero le faltaban
        try {
          await api.put(`/clientes/${finalClienteId}`, clienteSel);
        } catch (e) {
          console.error("Error al actualizar cliente existente", e);
        }
      }

      const payload = {
        tipo_comprobante_id: tipoComprobante,
        cliente_id: finalClienteId,
        items: carrito.map(c => ({
          medicamento_precio_id: c.medicamento_precio_id,
          cantidad: c.cantidad,
          precio_unitario: c.precio_unitario
        }))
      };

      const res = await api.post('/ventas', payload);
      if (res.data.ok) {
        setComprobanteGenerado(res.data.data);
        sessionStorage.setItem('comprobante', JSON.stringify(res.data.data));
        setIsModalOpen(true);
        setCarrito([]);
        setClienteSel({ id: null, nombre: '', apellido: '', dni: '', ruc: '', direccion: '', telefono: '' });
        setDniRucBusqueda('');
        setBusquedaRealizada(false);
        fetchMedicamentos(); // refresh stock
      }
    } catch (error) {
      alert(error.response?.data?.mensaje || 'Error al generar venta');
    }
  };



  return (
    <div className="flex h-full gap-6">
      
      {/* LEFT COLUMN: Products & Cart */}
      <div className="w-2/3 flex flex-col gap-6">
        <div className="bg-blanco p-4 rounded-lg shadow">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Buscar medicamentos por nombre o principio activo..." 
              className="w-full pl-10 pr-4 py-2 border rounded-md focus:ring-verdePrincipal focus:border-verdePrincipal"
              value={filtroMed}
              onChange={e => {
                setFiltroMed(e.target.value);
                setIsDropdownOpen(e.target.value.length > 0);
                if (e.target.value === '') {
                  setMedSelected(null);
                }
              }}
              onFocus={() => { if (filtroMed.length > 0) setIsDropdownOpen(true); }}
            />
            
            {/* Dropdown de resultados */}
            {isDropdownOpen && filtroMed.length > 0 && (
              <div className="absolute w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-10 max-h-60 overflow-y-auto">
                {medicamentosFiltrados.length > 0 ? (
                  medicamentosFiltrados.map(med => (
                    <div 
                      key={med.id} 
                      className="px-4 py-2 hover:bg-verdeFondo cursor-pointer border-b last:border-0"
                      onClick={() => {
                        setMedSelected(med);
                        setIsDropdownOpen(false);
                        setFiltroMed(med.nombre);
                      }}
                    >
                      <div className="font-semibold text-gray-800">{med.nombre}</div>
                      <div className="text-xs text-gray-500">{med.principio_activo || 'Sin principio activo'}</div>
                    </div>
                  ))
                ) : (
                  <div className="px-4 py-3 text-gray-500 text-sm">No se encontraron medicamentos</div>
                )}
              </div>
            )}
          </div>
          
          {/* Tarjeta del medicamento seleccionado */}
          {medSelected && (
            <div className="border border-verdePrincipal bg-verdeFondo rounded-lg p-4 animate-fade-in">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-bold text-lg text-verdePrincipal">{medSelected.nombre}</h3>
                  <p className="text-sm text-gray-600">{medSelected.principio_activo}</p>
                </div>
                <button 
                  onClick={() => { setMedSelected(null); setFiltroMed(''); }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              
              <div className="mt-2">
                <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Seleccione una presentación para agregar al carrito</p>
                <div className="flex flex-wrap gap-2">
                  {medSelected.medicamento_precio?.map(mp => (
                    <button 
                      key={mp.id}
                      onClick={() => agregarAlCarrito(medSelected, mp)}
                      disabled={mp.stock <= 0}
                      className={`flex flex-col items-center px-4 py-2 rounded-lg border transition ${
                        mp.stock > 0 
                          ? 'bg-white border-verdePrincipal hover:bg-green-50 hover:shadow-sm text-verdePrincipal' 
                          : 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      <span className="font-bold">{mp.unidad_venta.nombre}</span>
                      <span className="text-sm mt-1">S/ {mp.precio}</span>
                      <span className="text-[10px] mt-1 opacity-80">Stock: {mp.stock}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-blanco flex-1 p-4 rounded-lg shadow flex flex-col">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center"><ShoppingCart className="mr-2" size={20}/> Carrito de Compras</h2>
          <div className="flex-1 overflow-y-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-grisTexto">
                  <th className="pb-2">Producto</th>
                  <th className="pb-2">Unidad</th>
                  <th className="pb-2 w-20">Cant.</th>
                  <th className="pb-2">P.Unit</th>
                  <th className="pb-2">Subtotal</th>
                  <th className="pb-2"></th>
                </tr>
              </thead>
              <tbody>
                {carrito.map(item => (
                  <tr key={item.medicamento_precio_id} className="border-b last:border-0">
                    <td className="py-3 font-medium">{item.nombre}</td>
                    <td className="py-3 text-gray-600">{item.unidad}</td>
                    <td className="py-3">
                      <input 
                        type="number" 
                        min="1" 
                        max={item.stockMaximo}
                        className="w-16 border rounded p-1 text-center"
                        value={item.cantidad}
                        onChange={(e) => actualizarCantidad(item.medicamento_precio_id, e.target.value)}
                      />
                    </td>
                    <td className="py-3 text-gray-600">S/{item.precio_unitario.toFixed(2)}</td>
                    <td className="py-3 font-semibold">S/{item.subtotal.toFixed(2)}</td>
                    <td className="py-3 text-right">
                      <button onClick={() => quitarDelCarrito(item.medicamento_precio_id)} className="text-rojoEliminar hover:text-red-700">
                        <Trash2 size={18}/>
                      </button>
                    </td>
                  </tr>
                ))}
                {carrito.length === 0 && <tr><td colSpan="6" className="text-center py-8 text-gray-400">El carrito está vacío</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Sale Info & Generation */}
      <div className="w-1/3 flex flex-col gap-6">
        <div className="bg-blanco p-5 rounded-lg shadow">
          <h3 className="font-bold text-gray-800 mb-4 border-b pb-2">Tipo de Comprobante</h3>
          <div className="flex gap-4">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input 
                type="radio" 
                name="tipo_comp" 
                value={1} 
                checked={tipoComprobante === 1} 
                onChange={() => {
                  setTipoComprobante(1);
                  setClienteSel({ id: null, nombre: '', apellido: '', dni: '', ruc: '', direccion: '', telefono: '' });
                  setDniRucBusqueda('');
                  setBusquedaRealizada(false);
                }} 
                className="text-verdePrincipal focus:ring-verdePrincipal" 
              />
              <span>Boleta</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input 
                type="radio" 
                name="tipo_comp" 
                value={2} 
                checked={tipoComprobante === 2} 
                onChange={() => {
                  setTipoComprobante(2);
                  setClienteSel({ id: null, nombre: '', apellido: '', dni: '', ruc: '', direccion: '', telefono: '' });
                  setDniRucBusqueda('');
                  setBusquedaRealizada(false);
                }} 
                className="text-verdePrincipal focus:ring-verdePrincipal" 
              />
              <span>Factura</span>
            </label>
          </div>
        </div>

        <div className="bg-blanco p-5 rounded-lg shadow flex-1">
          <h3 className="font-bold text-gray-800 mb-4 border-b pb-2">Datos del Cliente</h3>
          <div className="flex gap-2 mb-4">
            <input 
              type="text" 
              placeholder="DNI o RUC..." 
              className="flex-1 border rounded p-2 text-sm focus:ring-verdePrincipal focus:border-verdePrincipal"
              value={dniRucBusqueda}
              onChange={(e) => setDniRucBusqueda(e.target.value)}
            />
            <button onClick={buscarCliente} className="bg-azulOscuro text-blanco px-3 rounded text-sm hover:bg-blue-800">Buscar</button>
          </div>

          <div className="space-y-3 text-sm bg-gray-50 p-3 rounded border">
            {!busquedaRealizada ? (
              <p className="text-gray-400 text-center py-4">Busque un cliente por DNI/RUC</p>
            ) : (
              <>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="block text-xs text-gray-500 mb-1">Nombre</label>
                    <input 
                      type="text" 
                      className="w-full border rounded p-1.5 focus:ring-verdePrincipal outline-none"
                      value={clienteSel.nombre}
                      onChange={e => setClienteSel({...clienteSel, nombre: e.target.value})}
                      disabled={!!clienteSel.id}
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs text-gray-500 mb-1">Apellido</label>
                    <input 
                      type="text" 
                      className="w-full border rounded p-1.5 focus:ring-verdePrincipal outline-none"
                      value={clienteSel.apellido}
                      onChange={e => setClienteSel({...clienteSel, apellido: e.target.value})}
                      disabled={!!clienteSel.id}
                    />
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="block text-xs text-gray-500 mb-1">DNI</label>
                    <input 
                      type="text" 
                      className="w-full border rounded p-1.5 focus:ring-verdePrincipal outline-none"
                      value={clienteSel.dni || ''}
                      onChange={e => setClienteSel({...clienteSel, dni: e.target.value})}
                      disabled={!!clienteSel.id}
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs text-gray-500 mb-1">Teléfono</label>
                    <input 
                      type="text" 
                      className="w-full border rounded p-1.5 focus:ring-verdePrincipal outline-none"
                      value={clienteSel.telefono || ''}
                      onChange={e => setClienteSel({...clienteSel, telefono: e.target.value})}
                      disabled={!!clienteSel.id}
                    />
                  </div>
                </div>

                {tipoComprobante === 2 && (
                  <>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">RUC <span className="text-red-500">*</span></label>
                      <input 
                        type="text" 
                        className={`w-full border rounded p-1.5 focus:ring-verdePrincipal outline-none ${!clienteSel.ruc ? 'border-red-300' : ''}`}
                        value={clienteSel.ruc || ''}
                        onChange={e => setClienteSel({...clienteSel, ruc: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Dirección <span className="text-red-500">*</span></label>
                      <input 
                        type="text" 
                        className={`w-full border rounded p-1.5 focus:ring-verdePrincipal outline-none ${!clienteSel.direccion ? 'border-red-300' : ''}`}
                        value={clienteSel.direccion || ''}
                        onChange={e => setClienteSel({...clienteSel, direccion: e.target.value})}
                      />
                    </div>
                  </>
                )}
                
                {!clienteSel.id && (
                  <p className="text-xs text-blue-600 bg-blue-50 p-2 rounded mt-2 text-center border border-blue-100">
                    Cliente nuevo: Se registrará automáticamente.
                  </p>
                )}
              </>
            )}
          </div>
        </div>

        <div className="bg-blanco p-5 rounded-lg shadow">
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal:</span>
              <span>S/ {(totalCarrito - igvCarrito).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>IGV (18%):</span>
              <span>S/ {igvCarrito.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xl font-bold text-verdePrincipal border-t pt-2 mt-2">
              <span>TOTAL:</span>
              <span>S/ {totalCarrito.toFixed(2)}</span>
            </div>
          </div>
          
          <button 
            onClick={handleGenerarVenta}
            disabled={carrito.length === 0 || !busquedaRealizada || (!clienteSel.id && (!clienteSel.nombre || !clienteSel.apellido))}
            className="w-full py-3 bg-verdePrincipal text-blanco rounded-lg font-bold text-lg hover:bg-green-700 disabled:opacity-50 transition shadow-lg flex items-center justify-center"
          >
            <FileText className="mr-2" size={24}/> GENERAR COMPROBANTE
          </button>
        </div>
      </div>

      {/* Modal Preview */}
      <ModalFormulario isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Comprobante Generado">
        {comprobanteGenerado && (
          <div className="text-center space-y-6">
            <div className="bg-green-100 text-green-800 p-4 rounded-lg flex flex-col items-center">
              <div className="bg-green-500 text-white rounded-full p-2 mb-2"><CheckIcon/></div>
              <h3 className="font-bold text-lg">¡Venta registrada exitosamente!</h3>
              <p>{comprobanteGenerado.tipo_comprobante.nombre}: {comprobanteGenerado.serie}-{String(comprobanteGenerado.numero).padStart(5,'0')}</p>
            </div>
            
            <div className="flex justify-center gap-4">
              <button 
                onClick={() => {
                  window.open('/comprobante', '_blank');
                  setIsModalOpen(false);
                }}
                className="flex items-center px-6 py-3 bg-azulOscuro text-blanco rounded shadow hover:bg-blue-800 transition"
              >
                <FileText className="mr-2" size={20}/> Ver Comprobante
              </button>
              
              <button 
                onClick={() => setIsModalOpen(false)}
                className="flex items-center px-6 py-3 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 transition"
              >
                <RotateCcw className="mr-2" size={20}/> Nueva Venta
              </button>
            </div>
          </div>
        )}
      </ModalFormulario>
    </div>
  );
};

const CheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
);

export default Ventas;
