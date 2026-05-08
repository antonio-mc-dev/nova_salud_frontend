import { useEffect, useState } from 'react';
import { Printer, User, FileText } from 'lucide-react';

const Comprobante = () => {
  const [comprobante, setComprobante] = useState(null);

  useEffect(() => {
    // Read from session storage
    const data = sessionStorage.getItem('comprobante');
    if (data) {
      try {
        setComprobante(JSON.parse(data));
      } catch (e) {
        console.error("Error parsing comprobante data");
      }
    }
  }, []);

  const handlePrint = () => {
    window.print();
  };

  if (!comprobante) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-100">
        <div className="text-center p-8 bg-white rounded-lg shadow">
          <p className="text-xl text-gray-600 mb-4">No hay datos de comprobante para mostrar.</p>
          <button 
            onClick={() => window.close()}
            className="px-6 py-2 bg-verdePrincipal text-white rounded hover:bg-green-700"
          >
            Cerrar Pestaña
          </button>
        </div>
      </div>
    );
  }

  const isFactura = comprobante.tipo_comprobante_id === 2;
  const tipoNombre = isFactura ? 'FACTURA' : 'BOLETA DE VENTA';
  
  // Format numbers
  const subtotal = (Number(comprobante.total) - Number(comprobante.igv)).toFixed(2);
  const igv = Number(comprobante.igv).toFixed(2);
  const total = Number(comprobante.total).toFixed(2);

  return (
    <div className="min-h-screen bg-gray-100 py-8 print:py-0 print:bg-white">
      {/* Floating Print Button */}
      <button 
        onClick={handlePrint}
        className="fixed top-6 right-6 bg-blue-600 text-white px-4 py-3 rounded-full shadow-lg hover:bg-blue-700 transition flex items-center gap-2 print:hidden z-50"
      >
        <Printer size={20} />
        <span className="font-bold">Imprimir</span>
      </button>

      {/* Main Container */}
      <div className="max-w-[800px] mx-auto bg-white shadow-xl overflow-hidden print:shadow-none print:w-full print:max-w-none print:m-0">
        
        {/* Header */}
        <div className="bg-verdePrincipal text-white p-6 flex items-center justify-between print:bg-verdePrincipal print:text-white print:exact-colors" style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
          <div className="flex items-center gap-4">
            {/* Logo */}
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-inner">
              <div className="text-verdePrincipal font-black text-4xl leading-none">+</div>
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-wider">BOTICA NOVA SALUD</h1>
              <p className="text-green-100 font-medium">Su salud es nuestra prioridad</p>
            </div>
          </div>
        </div>

        {/* Info Header (Tipo & Serie) */}
        <div className="px-8 py-6 flex justify-between items-start border-b border-gray-100">
          <div className="text-gray-600">
            <p><span className="font-semibold">Fecha:</span> {new Date(comprobante.fecha).toLocaleString('es-PE')}</p>
            <p><span className="font-semibold">Atendido por:</span> {comprobante.empleado.nombre} {comprobante.empleado.apellido}</p>
          </div>
          
          <div className="text-center border-2 border-verdePrincipal rounded-lg p-3 bg-green-50 print:border-verdePrincipal print:bg-green-50" style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
            <div className="font-bold text-verdePrincipal text-lg tracking-wide uppercase">{tipoNombre}</div>
            <div className="text-2xl font-black text-gray-800 mt-1">
              {comprobante.serie}-{String(comprobante.numero).padStart(5, '0')}
            </div>
          </div>
        </div>

        {/* Client Info */}
        <div className="px-8 py-6">
          <div className="bg-[#f5f5f5] rounded-xl p-5 border border-gray-200 print:bg-[#f5f5f5]" style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
            <h3 className="font-bold text-gray-700 mb-3 border-b border-gray-300 pb-2">Datos del Cliente</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <User size={18} className="text-gray-500" />
                <span className="font-semibold text-gray-600">Nombre:</span> 
                <span className="text-gray-800">{comprobante.cliente.nombre} {comprobante.cliente.apellido}</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText size={18} className="text-gray-500" />
                <span className="font-semibold text-gray-600">DNI:</span> 
                <span className="text-gray-800">{comprobante.cliente.dni || '-'}</span>
              </div>
              
              {isFactura && (
                <>
                  <div className="flex items-center gap-2">
                    <FileText size={18} className="text-gray-500" />
                    <span className="font-semibold text-gray-600">RUC:</span> 
                    <span className="text-gray-800">{comprobante.cliente.ruc || '-'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User size={18} className="text-gray-500" />
                    <span className="font-semibold text-gray-600">Dirección:</span> 
                    <span className="text-gray-800">{comprobante.cliente.direccion || '-'}</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="px-8 pb-4">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-verdePrincipal text-white print:bg-verdePrincipal print:text-white" style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
                <th className="py-3 px-4 font-semibold rounded-tl-lg">Producto</th>
                <th className="py-3 px-4 font-semibold">Unidad</th>
                <th className="py-3 px-4 font-semibold text-center">Cant.</th>
                <th className="py-3 px-4 font-semibold text-right">P. Unit.</th>
                <th className="py-3 px-4 font-semibold text-right rounded-tr-lg">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {comprobante.detalle_venta.map((d, index) => (
                <tr key={index} className="border-b border-gray-100 even:bg-[#e8f5e9] print:even:bg-[#e8f5e9]" style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
                  <td className="py-3 px-4 text-gray-800">{d.medicamento_precio.medicamento.nombre}</td>
                  <td className="py-3 px-4 text-gray-600">{d.medicamento_precio.unidad_venta.nombre}</td>
                  <td className="py-3 px-4 text-center font-medium text-gray-800">{d.cantidad}</td>
                  <td className="py-3 px-4 text-right text-gray-600">S/ {Number(d.precio_unitario).toFixed(2)}</td>
                  <td className="py-3 px-4 text-right font-semibold text-gray-800">S/ {Number(d.subtotal).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="px-8 py-6 flex justify-end">
          <div className="w-64 space-y-3">
            <div className="flex justify-between text-gray-600 px-4">
              <span>Subtotal:</span>
              <span className="font-medium">S/ {subtotal}</span>
            </div>
            <div className="flex justify-between text-gray-600 px-4">
              <span>IGV (18%):</span>
              <span className="font-medium">S/ {igv}</span>
            </div>
            <div className="flex justify-between items-center bg-verdePrincipal text-white p-4 rounded-lg shadow-md mt-2 print:bg-verdePrincipal print:text-white" style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
              <span className="font-bold text-lg">TOTAL:</span>
              <span className="font-black text-2xl">S/ {total}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-800 text-center py-6 mt-4 print:bg-gray-800 print:text-white" style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
          <p className="text-white font-bold tracking-wide text-lg">¡Gracias por su preferencia!</p>
          <p className="text-gray-400 text-sm mt-1">Nova Salud - Su salud es nuestra prioridad</p>
        </div>

      </div>
    </div>
  );
};

export default Comprobante;
