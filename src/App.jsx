import { useState, useEffect } from 'react';
import { Plus, Filter, Edit2, Trash2, Package, ShoppingCart, TrendingUp } from 'lucide-react';
import { supabase } from './supabaseClient';

const App = () => {
  const [activeTab, setActiveTab] = useState('pedidos');
  const [pedidoType, setPedidoType] = useState('musica');
  const [showNewPedido, setShowNewPedido] = useState(false);
  const [showNewLinea, setShowNewLinea] = useState(false);
  const [showNewVenta, setShowNewVenta] = useState(false);
  const [showNewLineaVenta, setShowNewLineaVenta] = useState(false);
  const [editingPrecioVenta, setEditingPrecioVenta] = useState(null);
  const [editingAduanas, setEditingAduanas] = useState(null);
  const [mostrarCancelados, setMostrarCancelados] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Estados
  const [sellos, setSellos] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [bandas, setBandas] = useState([]);
  const [productos, setProductos] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [lineasPedido, setLineasPedido] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [lineasVenta, setLineasVenta] = useState([]);
  
  // Filtros pedidos
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [filtroSello, setFiltroSello] = useState('todos');
  const [filtroFechaDesde, setFiltroFechaDesde] = useState('');
  const [filtroFechaHasta, setFiltroFechaHasta] = useState('');
  
  // Filtros ventas
  const [filtroEstadoVenta, setFiltroEstadoVenta] = useState('todos');
  const [filtroFechaDesdeVenta, setFiltroFechaDesdeVenta] = useState('');
  const [filtroFechaHastaVenta, setFiltroFechaHastaVenta] = useState('');
  
  // Formulario pedido
  const [currentPedido, setCurrentPedido] = useState(null);
  const [formPedido, setFormPedido] = useState({
    sello: '',
    nuevoSello: '',
    abreviatura: '',
    proveedor: '',
    nuevoProveedor: '',
    fecha: new Date().toISOString().split('T')[0],
    gastoEnvio: 0,
    gastoAduanas: 0,
    estado: 'en_curso'
  });
  
  // Formulario línea pedido
  const [formLinea, setFormLinea] = useState({
    productoExistente: '',
    nuevaBanda: '',
    bandaExistente: '',
    nombreDisco: '',
    pais: '',
    nombreArticulo: '',
    categoria: 'embalaje',
    formato: 'cd',
    cantidad: 1,
    precioUnitario: 0
  });
  
  // Formulario venta
  const [currentVenta, setCurrentVenta] = useState(null);
  const [formVenta, setFormVenta] = useState({
    fecha: new Date().toISOString().split('T')[0],
    nombre: '',
    apellidos: '',
    email: '',
    telefono: '',
    direccion: '',
    codigo_postal: '',
    localidad: '',
    provincia: '',
    pais: '',
    coste_envio: 0,
    gastos_envio_cliente: 0,
    metodo_pago: '',
    estado: 'pendiente',
    numero_seguimiento: '',
    notas: ''
  });
  
  // Formulario línea venta
  const [formLineaVenta, setFormLineaVenta] = useState({
    producto_id: '',
    cantidad: 1,
    descuento: 0
  });
  // Cargar datos
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [sellosData, proveedoresData, bandasData, productosData, pedidosData, lineasData, ventasData, lineasVentaData] = await Promise.all([
        supabase.from('sellos').select('*'),
        supabase.from('proveedores').select('*'),
        supabase.from('bandas').select('*'),
        supabase.from('productos').select('*'),
        supabase.from('pedidos').select('*'),
        supabase.from('lineas_pedido').select('*'),
        supabase.from('ventas').select('*'),
        supabase.from('lineas_venta').select('*')
      ]);

      setSellos(sellosData.data || []);
      setProveedores(proveedoresData.data || []);
      setBandas(bandasData.data || []);
      setProductos(productosData.data || []);
      setPedidos(pedidosData.data || []);
      setLineasPedido(lineasData.data || []);
      setVentas(ventasData.data || []);
      setLineasVenta(lineasVentaData.data || []);
    } catch (error) {
      console.error('Error cargando datos:', error);
      alert('Error al cargar los datos');
    }
    setLoading(false);
  };

  const generarIdPedido = (tipo, abrevSello) => {
    if (tipo === 'material') {
      const pedidosMaterial = pedidos.filter(p => p.tipo === 'material');
      const nextNum = pedidosMaterial.length + 1;
      return `MAT-${String(nextNum).padStart(4, '0')}`;
    } else {
      const pedidosSello = pedidos.filter(p => p.id.startsWith(abrevSello));
      const nextNum = pedidosSello.length + 1;
      return `${abrevSello}-${String(nextNum).padStart(4, '0')}`;
    }
  };
  const crearPedido = async () => {
    try {
      let pedidoId;
      let selloId = null;
      let proveedorId = null;
      
      if (pedidoType === 'musica') {
        let abrev;
        
        if (formPedido.sello === 'nuevo') {
          const { data, error } = await supabase
            .from('sellos')
            .insert([{
              nombre: formPedido.nuevoSello,
              abreviatura: formPedido.abreviatura.toUpperCase()
            }])
            .select()
            .single();
          
          if (error) throw error;
          
          setSellos([...sellos, data]);
          selloId = data.id;
          abrev = data.abreviatura;
        } else {
          const sello = sellos.find(s => s.id === formPedido.sello);
          selloId = sello.id;
          abrev = sello.abreviatura;
        }
        
        pedidoId = generarIdPedido('musica', abrev);
      } else {
        if (formPedido.proveedor === 'nuevo') {
          const { data, error } = await supabase
            .from('proveedores')
            .insert([{ nombre: formPedido.nuevoProveedor }])
            .select()
            .single();
          
          if (error) throw error;
          
          setProveedores([...proveedores, data]);
          proveedorId = data.id;
        } else {
          proveedorId = formPedido.proveedor;
        }
        
        pedidoId = generarIdPedido('material', null);
      }
      
      const nuevoPedido = {
        id: pedidoId,
        tipo: pedidoType,
        sello_id: selloId,
        proveedor_id: proveedorId,
        fecha: formPedido.fecha,
        gasto_envio: parseFloat(formPedido.gastoEnvio) || 0,
        gasto_aduanas: pedidoType === 'musica' ? (parseFloat(formPedido.gastoAduanas) || 0) : 0,
        subtotal: 0,
        total: 0,
        estado: formPedido.estado
      };
      
      const { error } = await supabase.from('pedidos').insert([nuevoPedido]);
      if (error) throw error;
      
      setPedidos([...pedidos, nuevoPedido]);
      setCurrentPedido(nuevoPedido.id);
      setShowNewPedido(false);
      setFormPedido({
        sello: '',
        nuevoSello: '',
        abreviatura: '',
        proveedor: '',
        nuevoProveedor: '',
        fecha: new Date().toISOString().split('T')[0],
        gastoEnvio: 0,
        gastoAduanas: 0,
        estado: 'en_curso'
      });
    } catch (error) {
      console.error('Error creando pedido:', error);
      alert('Error al crear el pedido');
    }
  };
  const agregarLinea = async () => {
    try {
      let productoId;
      
      if (formLinea.productoExistente) {
        productoId = formLinea.productoExistente;
      } else {
        const pedido = pedidos.find(p => p.id === currentPedido);
        
        if (pedido.tipo === 'musica') {
          let bandaId;
          
          if (formLinea.bandaExistente) {
            bandaId = formLinea.bandaExistente;
          } else {
            const { data, error } = await supabase
              .from('bandas')
              .insert([{ nombre: formLinea.nuevaBanda }])
              .select()
              .single();
            
            if (error) throw error;
            
            setBandas([...bandas, data]);
            bandaId = data.id;
          }
          
          const { data: productoData, error: productoError } = await supabase
            .from('productos')
            .insert([{
              tipo: 'musica',
              banda_id: bandaId,
              nombre: formLinea.nombreDisco,
              formato: formLinea.formato,
              pais: formLinea.pais,
              stock: 0,
              precio_venta: 0
            }])
            .select()
            .single();
          
          if (productoError) throw productoError;
          
          setProductos([...productos, productoData]);
          productoId = productoData.id;
        } else {
          const { data: productoData, error: productoError } = await supabase
            .from('productos')
            .insert([{
              tipo: 'material',
              nombre: formLinea.nombreArticulo,
              categoria: formLinea.categoria,
              stock: 0,
              precio_venta: 0
            }])
            .select()
            .single();
          
          if (productoError) throw productoError;
          
          setProductos([...productos, productoData]);
          productoId = productoData.id;
        }
      }
      
      const total = formLinea.cantidad * formLinea.precioUnitario;
      const nuevaLinea = {
        pedido_id: currentPedido,
        producto_id: productoId,
        cantidad: parseInt(formLinea.cantidad),
        precio_unitario: parseFloat(formLinea.precioUnitario),
        total
      };
      
      const { data, error } = await supabase
        .from('lineas_pedido')
        .insert([nuevaLinea])
        .select()
        .single();
      
      if (error) throw error;
      
      setLineasPedido([...lineasPedido, data]);
      
      // Recalcular totales del pedido
      const lineasDelPedido = [...lineasPedido, data].filter(l => l.pedido_id === currentPedido);
      const subtotal = lineasDelPedido.reduce((sum, l) => sum + l.total, 0);
      const pedido = pedidos.find(p => p.id === currentPedido);
      const totalPedido = subtotal + pedido.gasto_envio + pedido.gasto_aduanas;
      
      await supabase
        .from('pedidos')
        .update({ subtotal, total: totalPedido })
        .eq('id', currentPedido);
      
      const pedidosActualizados = pedidos.map(p => 
        p.id === currentPedido ? { ...p, subtotal, total: totalPedido } : p
      );
      setPedidos(pedidosActualizados);
      
      setShowNewLinea(false);
      setFormLinea({
        productoExistente: '',
        nuevaBanda: '',
        bandaExistente: '',
        nombreDisco: '',
        pais: '',
        nombreArticulo: '',
        categoria: 'embalaje',
        formato: 'cd',
        cantidad: 1,
        precioUnitario: 0
      });
    } catch (error) {
      console.error('Error agregando línea:', error);
      alert('Error al agregar el producto');
    }
  };
  const cambiarEstado = async (pedidoId, nuevoEstado) => {
    try {
      const pedidoActual = pedidos.find(p => p.id === pedidoId);
      
      if (nuevoEstado === 'recibido' && pedidoActual.estado !== 'recibido') {
        // Sumar al stock
        const lineasDelPedido = lineasPedido.filter(l => l.pedido_id === pedidoId);
        
        for (const linea of lineasDelPedido) {
          const producto = productos.find(p => p.id === linea.producto_id);
          await supabase
            .from('productos')
            .update({ stock: producto.stock + linea.cantidad })
            .eq('id', linea.producto_id);
        }
        
        await loadData();
      } else if (pedidoActual.estado === 'recibido' && (nuevoEstado === 'en_curso' || nuevoEstado === 'cancelado')) {
        // Restar del stock
        const lineasDelPedido = lineasPedido.filter(l => l.pedido_id === pedidoId);
        
        for (const linea of lineasDelPedido) {
          const producto = productos.find(p => p.id === linea.producto_id);
          await supabase
            .from('productos')
            .update({ stock: Math.max(0, producto.stock - linea.cantidad) })
            .eq('id', linea.producto_id);
        }
        
        await loadData();
      }
      
      await supabase
        .from('pedidos')
        .update({ estado: nuevoEstado })
        .eq('id', pedidoId);
      
      const pedidosActualizados = pedidos.map(p =>
        p.id === pedidoId ? { ...p, estado: nuevoEstado } : p
      );
      setPedidos(pedidosActualizados);
    } catch (error) {
      console.error('Error cambiando estado:', error);
      alert('Error al cambiar el estado');
    }
  };

  const actualizarAduanas = async (pedidoId, nuevoGasto) => {
    try {
      const pedido = pedidos.find(p => p.id === pedidoId);
      const nuevoGastoAduanas = parseFloat(nuevoGasto) || 0;
      const nuevoTotal = pedido.subtotal + pedido.gasto_envio + nuevoGastoAduanas;
      
      await supabase
        .from('pedidos')
        .update({ gasto_aduanas: nuevoGastoAduanas, total: nuevoTotal })
        .eq('id', pedidoId);
      
      const pedidosActualizados = pedidos.map(p => {
        if (p.id === pedidoId) {
          return { ...p, gasto_aduanas: nuevoGastoAduanas, total: nuevoTotal };
        }
        return p;
      });
      setPedidos(pedidosActualizados);
      setEditingAduanas(null);
    } catch (error) {
      console.error('Error actualizando aduanas:', error);
      alert('Error al actualizar aduanas');
    }
  };

  const actualizarPrecioVenta = async (productoId, nuevoPrecio) => {
    try {
      const precio = parseFloat(nuevoPrecio) || 0;
      
      await supabase
        .from('productos')
        .update({ precio_venta: precio })
        .eq('id', productoId);
      
      const productosActualizados = productos.map(p =>
        p.id === productoId ? { ...p, precio_venta: precio } : p
      );
      setProductos(productosActualizados);
      setEditingPrecioVenta(null);
    } catch (error) {
      console.error('Error actualizando precio:', error);
      alert('Error al actualizar el precio');
    }
  };
  const eliminarLinea = async (lineaId) => {
    try {
      const linea = lineasPedido.find(l => l.id === lineaId);
      
      await supabase.from('lineas_pedido').delete().eq('id', lineaId);
      
      const nuevasLineas = lineasPedido.filter(l => l.id !== lineaId);
      setLineasPedido(nuevasLineas);
      
      // Recalcular totales
      const lineasDelPedido = nuevasLineas.filter(l => l.pedido_id === linea.pedido_id);
      const subtotal = lineasDelPedido.reduce((sum, l) => sum + l.total, 0);
      const pedido = pedidos.find(p => p.id === linea.pedido_id);
      const totalPedido = subtotal + pedido.gasto_envio + pedido.gasto_aduanas;
      
      await supabase
        .from('pedidos')
        .update({ subtotal, total: totalPedido })
        .eq('id', linea.pedido_id);
      
      const pedidosActualizados = pedidos.map(p =>
        p.id === linea.pedido_id ? { ...p, subtotal, total: totalPedido } : p
      );
      setPedidos(pedidosActualizados);
    } catch (error) {
      console.error('Error eliminando línea:', error);
      alert('Error al eliminar el producto');
    }
  };

  const eliminarPedido = async (pedidoId) => {
    if (window.confirm('¿Seguro que quieres eliminar este pedido?')) {
      try {
        const pedido = pedidos.find(p => p.id === pedidoId);
        
        // Si el pedido estaba recibido, restar del stock
        if (pedido.estado === 'recibido') {
          const lineasDelPedido = lineasPedido.filter(l => l.pedido_id === pedidoId);
          
          for (const linea of lineasDelPedido) {
            const producto = productos.find(p => p.id === linea.producto_id);
            await supabase
              .from('productos')
              .update({ stock: Math.max(0, producto.stock - linea.cantidad) })
              .eq('id', linea.producto_id);
          }
          
          await loadData();
        }
        
        await supabase.from('pedidos').delete().eq('id', pedidoId);
        
        const nuevosPedidos = pedidos.filter(p => p.id !== pedidoId);
        const nuevasLineas = lineasPedido.filter(l => l.pedido_id !== pedidoId);
        
        setPedidos(nuevosPedidos);
        setLineasPedido(nuevasLineas);
        if (currentPedido === pedidoId) setCurrentPedido(null);
      } catch (error) {
        console.error('Error eliminando pedido:', error);
        alert('Error al eliminar el pedido');
      }
    }
  };

  const cerrarPedido = () => {
    setCurrentPedido(null);
    setShowNewLinea(false);
  };

  const crearVenta = async () => {
    try {
      const nuevaVenta = {
        fecha: formVenta.fecha,
        nombre: formVenta.nombre,
        apellidos: formVenta.apellidos,
        email: formVenta.email,
        telefono: formVenta.telefono,
        direccion: formVenta.direccion,
        codigo_postal: formVenta.codigo_postal,
        localidad: formVenta.localidad,
        provincia: formVenta.provincia || null,
        pais: formVenta.pais,
        subtotal: 0,
        coste_envio: parseFloat(formVenta.coste_envio) || 0,
        gastos_envio_cliente: parseFloat(formVenta.gastos_envio_cliente) || 0,
        total: 0,
        metodo_pago: formVenta.metodo_pago,
        estado: formVenta.estado,
        numero_seguimiento: formVenta.numero_seguimiento || null,
        notas: formVenta.notas || null
      };

      const { data, error } = await supabase
        .from('ventas')
        .insert([nuevaVenta])
        .select()
        .single();

      if (error) throw error;

      setVentas([...ventas, data]);
      setCurrentVenta(data.id);
      setShowNewVenta(false);
    } catch (error) {
      console.error('Error creando venta:', error);
      alert('Error al crear la venta');
    }
  };

  const agregarLineaVenta = async () => {
    try {
      const producto = productos.find(p => p.id === formLineaVenta.producto_id);
      if (!producto) return;

      // Validar stock
      if (producto.stock < formLineaVenta.cantidad) {
        alert(`Stock insuficiente. Disponible: ${producto.stock} unidades`);
        return;
      }

      const subtotalLinea = producto.precio_venta * formLineaVenta.cantidad;
      const descuento = parseFloat(formLineaVenta.descuento) || 0;
      const totalLinea = subtotalLinea - descuento;

      const nuevaLinea = {
        venta_id: currentVenta,
        producto_id: formLineaVenta.producto_id,
        cantidad: parseInt(formLineaVenta.cantidad),
        precio_unitario: producto.precio_venta,
        total: totalLinea
      };

      const { data, error } = await supabase
        .from('lineas_venta')
        .insert([nuevaLinea])
        .select()
        .single();

      if (error) throw error;

      // Restar stock
      await supabase
        .from('productos')
        .update({ stock: producto.stock - formLineaVenta.cantidad })
        .eq('id', formLineaVenta.producto_id);

      setLineasVenta([...lineasVenta, data]);

      // Recalcular totales
      const venta = ventas.find(v => v.id === currentVenta);
      const lineasDeVenta = [...lineasVenta, data].filter(l => l.venta_id === currentVenta);
      const subtotal = lineasDeVenta.reduce((sum, l) => sum + l.total, 0);
      const totalVenta = subtotal + venta.gastos_envio_cliente;

      await supabase
        .from('ventas')
        .update({ subtotal, total: totalVenta })
        .eq('id', currentVenta);

      const ventasActualizadas = ventas.map(v =>
        v.id === currentVenta ? { ...v, subtotal, total: totalVenta } : v
      );
      setVentas(ventasActualizadas);

      await loadData();

      setShowNewLineaVenta(false);
      setFormLineaVenta({
        producto_id: '',
        cantidad: 1,
        descuento: 0
      });
    } catch (error) {
      console.error('Error agregando línea de venta:', error);
      alert('Error al agregar el producto');
    }
  };

  const eliminarLineaVenta = async (lineaId) => {
    try {
      const linea = lineasVenta.find(l => l.id === lineaId);
      const producto = productos.find(p => p.id === linea.producto_id);

      // Devolver stock
      await supabase
        .from('productos')
        .update({ stock: producto.stock + linea.cantidad })
        .eq('id', linea.producto_id);

      await supabase.from('lineas_venta').delete().eq('id', lineaId);

      const nuevasLineas = lineasVenta.filter(l => l.id !== lineaId);
      setLineasVenta(nuevasLineas);

      // Recalcular totales
      const lineasDeVenta = nuevasLineas.filter(l => l.venta_id === linea.venta_id);
      const subtotal = lineasDeVenta.reduce((sum, l) => sum + l.total, 0);
      const venta = ventas.find(v => v.id === linea.venta_id);
      const totalVenta = subtotal + venta.gastos_envio_cliente;

      await supabase
        .from('ventas')
        .update({ subtotal, total: totalVenta })
        .eq('id', linea.venta_id);

      const ventasActualizadas = ventas.map(v =>
        v.id === linea.venta_id ? { ...v, subtotal, total: totalVenta } : v
      );
      setVentas(ventasActualizadas);

      await loadData();
    } catch (error) {
      console.error('Error eliminando línea de venta:', error);
      alert('Error al eliminar el producto');
    }
  };

  const cambiarEstadoVenta = async (ventaId, nuevoEstado) => {
    try {
      await supabase
        .from('ventas')
        .update({ estado: nuevoEstado })
        .eq('id', ventaId);

      const ventasActualizadas = ventas.map(v =>
        v.id === ventaId ? { ...v, estado: nuevoEstado } : v
      );
      setVentas(ventasActualizadas);
    } catch (error) {
      console.error('Error cambiando estado:', error);
      alert('Error al cambiar el estado');
    }
  };

  const eliminarVenta = async (ventaId) => {
    if (window.confirm('¿Seguro que quieres eliminar esta venta? Se devolverá el stock.')) {
      try {
        const lineasDeVenta = lineasVenta.filter(l => l.venta_id === ventaId);

        // Devolver stock
        for (const linea of lineasDeVenta) {
          const producto = productos.find(p => p.id === linea.producto_id);
          await supabase
            .from('productos')
            .update({ stock: producto.stock + linea.cantidad })
            .eq('id', linea.producto_id);
        }

        await supabase.from('ventas').delete().eq('id', ventaId);

        const nuevasVentas = ventas.filter(v => v.id !== ventaId);
        const nuevasLineas = lineasVenta.filter(l => l.venta_id !== ventaId);

        setVentas(nuevasVentas);
        setLineasVenta(nuevasLineas);
        if (currentVenta === ventaId) setCurrentVenta(null);

        await loadData();
      } catch (error) {
        console.error('Error eliminando venta:', error);
        alert('Error al eliminar la venta');
      }
    }
  };

  const cerrarVenta = () => {
    setCurrentVenta(null);
    setShowNewLineaVenta(false);
    setFormVenta({
      fecha: new Date().toISOString().split('T')[0],
      nombre: '',
      apellidos: '',
      email: '',
      telefono: '',
      direccion: '',
      codigo_postal: '',
      localidad: '',
      provincia: '',
      pais: '',
      coste_envio: 0,
      gastos_envio_cliente: 0,
      metodo_pago: '',
      estado: 'pendiente',
      numero_seguimiento: '',
      notas: ''
    });
  };

const pedidosFiltrados = pedidos.filter(p => {
    if (!mostrarCancelados && p.estado === 'cancelado') return false;
    if (filtroEstado !== 'todos' && p.estado !== filtroEstado) return false;
    if (filtroSello !== 'todos' && p.sello_id !== filtroSello && p.proveedor_id !== filtroSello) return false;
    if (filtroFechaDesde && p.fecha < filtroFechaDesde) return false;
    if (filtroFechaHasta && p.fecha > filtroFechaHasta) return false;
    return true;
  });

  const ventasFiltradas = ventas.filter(v => {
    if (filtroEstadoVenta !== 'todos' && v.estado !== filtroEstadoVenta) return false;
    if (filtroFechaDesdeVenta && v.fecha < filtroFechaDesdeVenta) return false;
    if (filtroFechaHastaVenta && v.fecha > filtroFechaHastaVenta) return false;
    return true;
  });

  const getBanda = (bandaId) => bandas.find(b => b.id === bandaId)?.nombre || '';
  const getSello = (selloId) => sellos.find(s => s.id === selloId)?.nombre || '';
  const getProveedor = (proveedorId) => proveedores.find(p => p.id === proveedorId)?.nombre || '';
  const getProducto = (productoId) => productos.find(p => p.id === productoId);
  
  const getPaisesUsados = () => {
    const paises = productos
      .filter(p => p.tipo === 'musica' && p.pais)
      .map(p => p.pais);
    return [...new Set(paises)].sort();
  };

  const getProductosConStock = () => {
    return productos.filter(p => p.stock > 0 && p.tipo === 'musica');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-gray-100 flex items-center justify-center">
        <div className="text-xl">Cargando...</div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      <div className="container mx-auto p-4 max-w-7xl">
        <div className="flex items-center gap-4 mb-6">
          <img src="/logo.png" alt="Unholy Steel" className="w-16 h-16" />
          <h1 className="text-3xl font-bold text-red-500">Unholy Steel Distro</h1>
        </div>
        
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('pedidos')}
            className={`px-4 py-2 rounded ${activeTab === 'pedidos' ? 'bg-red-600' : 'bg-gray-700'}`}
          >
            <ShoppingCart className="inline mr-2" size={20} />
            Pedidos
          </button>
          <button
            onClick={() => setActiveTab('ventas')}
            className={`px-4 py-2 rounded ${activeTab === 'ventas' ? 'bg-red-600' : 'bg-gray-700'}`}
          >
            <TrendingUp className="inline mr-2" size={20} />
            Ventas
          </button>
          <button
            onClick={() => setActiveTab('stock')}
            className={`px-4 py-2 rounded ${activeTab === 'stock' ? 'bg-red-600' : 'bg-gray-700'}`}
          >
            <Package className="inline mr-2" size={20} />
            Stock
          </button>
        </div>

        {activeTab === 'pedidos' && (
          <div>
            <div className="bg-gray-800 p-4 rounded mb-4">
              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setPedidoType('musica')}
                  className={`px-4 py-2 rounded ${pedidoType === 'musica' ? 'bg-red-600' : 'bg-gray-700'}`}
                >
                  Música
                </button>
                <button
                  onClick={() => setPedidoType('material')}
                  className={`px-4 py-2 rounded ${pedidoType === 'material' ? 'bg-red-600' : 'bg-gray-700'}`}
                >
                  Material
                </button>
              </div>
              
              <button
                onClick={() => setShowNewPedido(true)}
                className="bg-red-600 px-4 py-2 rounded hover:bg-red-700"
              >
                <Plus className="inline mr-2" size={20} />
                Nuevo Pedido
              </button>
            </div>

            {showNewPedido && (
              <div className="bg-gray-800 p-4 rounded mb-4">
                <h3 className="text-xl mb-4">Nuevo Pedido - {pedidoType === 'musica' ? 'Música' : 'Material'}</h3>
                
                <div className="grid gap-4">
                  {pedidoType === 'musica' ? (
                    <>
                      <div>
                        <label className="block mb-2">Sello</label>
                        <select
                          value={formPedido.sello}
                          onChange={(e) => setFormPedido({...formPedido, sello: e.target.value})}
                          className="w-full bg-gray-700 p-2 rounded"
                        >
                          <option value="">Seleccionar...</option>
                          {sellos.map(s => (
                            <option key={s.id} value={s.id}>{s.nombre}</option>
                          ))}
                          <option value="nuevo">+ Nuevo sello</option>
                        </select>
                      </div>
                      
                      {formPedido.sello === 'nuevo' && (
                        <>
                          <div>
                            <label className="block mb-2">Nombre del sello</label>
                            <input
                              type="text"
                              value={formPedido.nuevoSello}
                              onChange={(e) => setFormPedido({...formPedido, nuevoSello: e.target.value})}
                              className="w-full bg-gray-700 p-2 rounded"
                            />
                          </div>
                          <div>
                            <label className="block mb-2">Abreviatura (2-4 letras)</label>
                            <input
                              type="text"
                              maxLength={4}
                              value={formPedido.abreviatura}
                              onChange={(e) => setFormPedido({...formPedido, abreviatura: e.target.value})}
                              className="w-full bg-gray-700 p-2 rounded uppercase"
                            />
                          </div>
                        </>
                      )}
                    </>
                  ) : (
                    <>
                      <div>
                        <label className="block mb-2">Proveedor</label>
                        <select
                          value={formPedido.proveedor}
                          onChange={(e) => setFormPedido({...formPedido, proveedor: e.target.value})}
                          className="w-full bg-gray-700 p-2 rounded"
                        >
                          <option value="">Seleccionar...</option>
                          {proveedores.map(p => (
                            <option key={p.id} value={p.id}>{p.nombre}</option>
                          ))}
                          <option value="nuevo">+ Nuevo proveedor</option>
                        </select>
                      </div>
                      
                      {formPedido.proveedor === 'nuevo' && (
                        <div>
                          <label className="block mb-2">Nombre del proveedor</label>
                          <input
                            type="text"
                            value={formPedido.nuevoProveedor}
                            onChange={(e) => setFormPedido({...formPedido, nuevoProveedor: e.target.value})}
                            className="w-full bg-gray-700 p-2 rounded"
                          />
                        </div>
                      )}
                    </>
                  )}
                  
                  <div>
                    <label className="block mb-2">Fecha</label>
                    <input
                      type="date"
                      value={formPedido.fecha}
                      onChange={(e) => setFormPedido({...formPedido, fecha: e.target.value})}
                      className="w-full bg-gray-700 p-2 rounded"
                    />
                  </div>
                  
                  <div>
                    <label className="block mb-2">Gasto Envío (€)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formPedido.gastoEnvio}
                      onChange={(e) => setFormPedido({...formPedido, gastoEnvio: e.target.value})}
                      className="w-full bg-gray-700 p-2 rounded"
                    />
                  </div>
                  
                  {pedidoType === 'musica' && (
                    <div>
                      <label className="block mb-2">Aduanas y gastos adicionales (€)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formPedido.gastoAduanas}
                        onChange={(e) => setFormPedido({...formPedido, gastoAduanas: e.target.value})}
                        className="w-full bg-gray-700 p-2 rounded"
                      />
                    </div>
                  )}
                  
                  <div className="flex gap-2">
                    <button
                      onClick={crearPedido}
                      disabled={
                        pedidoType === 'musica' 
                          ? (!formPedido.sello || (formPedido.sello === 'nuevo' && (!formPedido.nuevoSello || !formPedido.abreviatura)))
                          : (!formPedido.proveedor || (formPedido.proveedor === 'nuevo' && !formPedido.nuevoProveedor))
                      }
                      className="bg-green-600 px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
                    >
                      Guardar
                    </button>
                    <button
                      onClick={() => setShowNewPedido(false)}
                      className="bg-gray-600 px-4 py-2 rounded hover:bg-gray-700"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              </div>
            )}
            <div className="bg-gray-800 p-4 rounded mb-4">
              <h3 className="text-lg mb-3 flex items-center">
                <Filter className="mr-2" size={20} />
                Filtros
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                <select
                  value={filtroEstado}
                  onChange={(e) => setFiltroEstado(e.target.value)}
                  className="bg-gray-700 p-2 rounded"
                >
                  <option value="todos">Todos los estados</option>
                  <option value="en_curso">En curso</option>
                  <option value="recibido">Recibido</option>
                  <option value="cancelado">Cancelado</option>
                </select>
                
                <select
                  value={filtroSello}
                  onChange={(e) => setFiltroSello(e.target.value)}
                  className="bg-gray-700 p-2 rounded"
                >
                  <option value="todos">Todos los sellos/proveedores</option>
                  {sellos.map(s => (
                    <option key={s.id} value={s.id}>{s.nombre}</option>
                  ))}
                  {proveedores.map(p => (
                    <option key={p.id} value={p.id}>{p.nombre}</option>
                  ))}
                </select>
                
                <input
                  type="date"
                  value={filtroFechaDesde}
                  onChange={(e) => setFiltroFechaDesde(e.target.value)}
                  placeholder="Desde"
                  className="bg-gray-700 p-2 rounded"
                />
                
                <input
                  type="date"
                  value={filtroFechaHasta}
                  onChange={(e) => setFiltroFechaHasta(e.target.value)}
                  placeholder="Hasta"
                  className="bg-gray-700 p-2 rounded"
                />
              </div>
              <label className="flex items-center text-sm text-gray-400">
                <input
                  type="checkbox"
                  checked={mostrarCancelados}
                  onChange={(e) => setMostrarCancelados(e.target.checked)}
                  className="mr-2"
                />
                Mostrar pedidos cancelados
              </label>
            </div>

            <div className="space-y-4">
              {pedidosFiltrados.map(pedido => {
                const lineas = lineasPedido.filter(l => l.pedido_id === pedido.id);
                const isExpanded = currentPedido === pedido.id;
                
                return (
                  <div key={pedido.id} className="bg-gray-800 p-4 rounded">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="text-xl font-bold text-red-400">{pedido.id}</h3>
                        <p className="text-gray-400">
                          {pedido.tipo === 'musica' ? getSello(pedido.sello_id) : getProveedor(pedido.proveedor_id)} - {pedido.fecha}
                        </p>
                        <p className="text-sm text-gray-500">{pedido.tipo === 'musica' ? 'Música' : 'Material'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold">{pedido.total.toFixed(2)}€</p>
                        <select
                          value={pedido.estado}
                          onChange={(e) => cambiarEstado(pedido.id, e.target.value)}
                          className={`mt-2 p-1 rounded text-sm ${
                            pedido.estado === 'recibido' ? 'bg-green-700' :
                            pedido.estado === 'cancelado' ? 'bg-red-700' : 'bg-yellow-700'
                          }`}
                        >
                          <option value="en_curso">En curso</option>
                          <option value="recibido">Recibido</option>
                          <option value="cancelado">Cancelado</option>
                        </select>
                      </div>
                    </div>
                    
                    <div className="text-sm text-gray-400 mb-3">
                      <p>Subtotal productos: {pedido.subtotal.toFixed(2)}€</p>
                      <p>Envío: {pedido.gasto_envio.toFixed(2)}€</p>
                      {pedido.tipo === 'musica' && (
                        <div className="flex items-center gap-2">
                          <span>Aduanas y gastos adicionales:</span>
                          {currentPedido !== pedido.id ? (
                            editingAduanas === pedido.id ? (
                              <>
                                <input
                                  type="number"
                                  step="0.01"
                                  defaultValue={pedido.gasto_aduanas}
                                  onBlur={(e) => actualizarAduanas(pedido.id, e.target.value)}
                                  onKeyPress={(e) => {
                                    if (e.key === 'Enter') {
                                      actualizarAduanas(pedido.id, e.target.value);
                                    }
                                  }}
                                  autoFocus
                                  className="w-20 bg-gray-700 p-1 rounded text-sm"
                                />
                                <span>€</span>
                              </>
                            ) : (
                              <>
                                <span>{pedido.gasto_aduanas.toFixed(2)}€</span>
                                <button
                                  onClick={() => setEditingAduanas(pedido.id)}
                                  className="text-blue-400 hover:text-blue-300"
                                >
                                  <Edit2 size={14} />
                                </button>
                              </>
                            )
                          ) : (
                            <span>{pedido.gasto_aduanas.toFixed(2)}€</span>
                          )}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={() => setCurrentPedido(isExpanded ? null : pedido.id)}
                        className="text-red-400 hover:text-red-300"
                      >
                        {isExpanded ? '▼' : '▶'} Ver detalles ({lineas.length} productos)
                      </button>
                      <button
                        onClick={() => eliminarPedido(pedido.id)}
                        className="text-red-400 hover:text-red-300 ml-auto"
                      >
                        <Trash2 size={18} className="inline mr-1" />
                        Eliminar
                      </button>
                    </div>
                    {isExpanded && (
                      <div className="mt-3 border-t border-gray-700 pt-3">
                        {lineas.map(linea => {
                          const producto = getProducto(linea.producto_id);
                          return (
                            <div key={linea.id} className="flex justify-between items-center bg-gray-700 p-2 rounded mb-2">
                              <div>
                                {producto.tipo === 'musica' ? (
                                  <>
                                    <p className="font-semibold">
                                      {getBanda(producto.banda_id)} - {producto.nombre}
                                    </p>
                                    <p className="text-sm text-gray-400">
                                      {producto.formato.toUpperCase()} | {producto.pais} | Cantidad: {linea.cantidad} | {linea.precio_unitario.toFixed(2)}€/ud
                                    </p>
                                  </>
                                ) : (
                                  <>
                                    <p className="font-semibold">{producto.nombre}</p>
                                    <p className="text-sm text-gray-400">
                                      {producto.categoria.toUpperCase()} | Cantidad: {linea.cantidad} | {linea.precio_unitario.toFixed(2)}€/ud
                                    </p>
                                  </>
                                )}
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="font-bold">{linea.total.toFixed(2)}€</span>
                                {pedido.estado === 'en_curso' && (
                                  <button
                                    onClick={() => eliminarLinea(linea.id)}
                                    className="text-red-400 hover:text-red-300"
                                  >
                                    <Trash2 size={18} />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                        
                        {pedido.estado === 'en_curso' && (
                          <>
                            {!showNewLinea ? (
                              <button
                                onClick={() => setShowNewLinea(true)}
                                className="bg-red-600 px-3 py-2 rounded hover:bg-red-700 mt-2"
                              >
                                <Plus className="inline mr-2" size={16} />
                                Añadir producto
                              </button>
                            ) : (
                              <div className="bg-gray-900 p-3 rounded mt-2">
                                <h4 className="mb-3">Nuevo producto</h4>
                                
                                <div className="grid gap-3">
                                  <div>
                                    <label className="block mb-1 text-sm">Producto existente</label>
                                    <select
                                      value={formLinea.productoExistente}
                                      onChange={(e) => setFormLinea({...formLinea, productoExistente: e.target.value})}
                                      className="w-full bg-gray-700 p-2 rounded"
                                    >
                                      <option value="">+ Nuevo producto</option>
                                      {productos.filter(p => p.tipo === pedido.tipo).map(p => (
                                        <option key={p.id} value={p.id}>
                                          {p.tipo === 'musica' 
                                            ? `${getBanda(p.banda_id)} - ${p.nombre} (${p.formato}) - ${p.pais}`
                                            : `${p.nombre} (${p.categoria})`
                                          }
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                  
                                  {!formLinea.productoExistente && (
                                    <>
                                      {pedido.tipo === 'musica' ? (
                                        <>
                                          <div>
                                            <label className="block mb-1 text-sm">Banda</label>
                                            <select
                                              value={formLinea.bandaExistente}
                                              onChange={(e) => setFormLinea({...formLinea, bandaExistente: e.target.value})}
                                              className="w-full bg-gray-700 p-2 rounded"
                                            >
                                              <option value="">+ Nueva banda</option>
                                              {bandas.map(b => (
                                                <option key={b.id} value={b.id}>{b.nombre}</option>
                                              ))}
                                            </select>
                                          </div>
                                          
                                          {!formLinea.bandaExistente && (
                                            <input
                                              type="text"
                                              placeholder="Nombre de la banda"
                                              value={formLinea.nuevaBanda}
                                              onChange={(e) => setFormLinea({...formLinea, nuevaBanda: e.target.value})}
                                              className="w-full bg-gray-700 p-2 rounded"
                                            />
                                          )}
                                          
                                          <input
                                            type="text"
                                            placeholder="Nombre del disco"
                                            value={formLinea.nombreDisco}
                                            onChange={(e) => setFormLinea({...formLinea, nombreDisco: e.target.value})}
                                            className="w-full bg-gray-700 p-2 rounded"
                                          />
                                          
                                          <div>
                                            <label className="block mb-1 text-sm">País</label>
                                            <input
                                              type="text"
                                              list="paises-list"
                                              placeholder="País de origen"
                                              value={formLinea.pais}
                                              onChange={(e) => setFormLinea({...formLinea, pais: e.target.value})}
                                              className="w-full bg-gray-700 p-2 rounded"
                                            />
                                            <datalist id="paises-list">
                                              {getPaisesUsados().map(p => (
                                                <option key={p} value={p} />
                                              ))}
                                            </datalist>
                                          </div>
                                          
                                          <select
                                            value={formLinea.formato}
                                            onChange={(e) => setFormLinea({...formLinea, formato: e.target.value})}
                                            className="w-full bg-gray-700 p-2 rounded"
                                          >
                                            <option value="cd">CD</option>
                                            <option value="vinilo">Vinilo</option>
                                            <option value="casete">Casete</option>
                                          </select>
                                        </>
                                      ) : (
                                        <>
                                          <input
                                            type="text"
                                            placeholder="Nombre del artículo"
                                            value={formLinea.nombreArticulo}
                                            onChange={(e) => setFormLinea({...formLinea, nombreArticulo: e.target.value})}
                                            className="w-full bg-gray-700 p-2 rounded"
                                          />
                                          
                                          <select
                                            value={formLinea.categoria}
                                            onChange={(e) => setFormLinea({...formLinea, categoria: e.target.value})}
                                            className="w-full bg-gray-700 p-2 rounded"
                                          >
                                            <option value="embalaje">Embalaje</option>
                                            <option value="proteccion">Protección</option>
                                            <option value="almacenaje">Almacenaje</option>
                                            <option value="otros">Otros</option>
                                          </select>
                                        </>
                                      )}
                                    </>
                                  )}
                                  
                                  <div className="grid grid-cols-2 gap-3">
                                    <div>
                                      <label className="block mb-1 text-sm">Cantidad</label>
                                      <input
                                        type="number"
                                        min="1"
                                        value={formLinea.cantidad}
                                        onChange={(e) => setFormLinea({...formLinea, cantidad: e.target.value})}
                                        className="w-full bg-gray-700 p-2 rounded"
                                      />
                                    </div>
                                    <div>
                                      <label className="block mb-1 text-sm">Precio unitario (€)</label>
                                      <input
                                        type="number"
                                        step="0.01"
                                        value={formLinea.precioUnitario}
                                        onChange={(e) => setFormLinea({...formLinea, precioUnitario: e.target.value})}
                                        className="w-full bg-gray-700 p-2 rounded"
                                      />
                                    </div>
                                  </div>
                                  
                                  <div className="flex gap-2">
                                    <button
                                      onClick={agregarLinea}
                                      disabled={
                                        !formLinea.productoExistente && pedido.tipo === 'musica'
                                          ? ((!formLinea.bandaExistente && !formLinea.nuevaBanda) || !formLinea.nombreDisco)
                                          : (!formLinea.productoExistente && !formLinea.nombreArticulo)
                                      }
                                      className="bg-green-600 px-3 py-2 rounded hover:bg-green-700 disabled:opacity-50"
                                    >
                                      Añadir
                                    </button>
                                    <button
                                      onClick={() => setShowNewLinea(false)}
                                      className="bg-gray-600 px-3 py-2 rounded hover:bg-gray-700"
                                    >
                                      Cancelar
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </>
                        )}
                        
                        <button
                          onClick={cerrarPedido}
                          className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-700 mt-3"
                        >
                          Guardar y Cerrar
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
              
              {pedidosFiltrados.length === 0 && (
                <div className="text-center text-gray-500 py-8">
                  No hay pedidos que mostrar con los filtros seleccionados.
                </div>
              )}
            </div>
          </div>
        )}

{activeTab === 'ventas' && (
          <div>
            <div className="bg-gray-800 p-4 rounded mb-4">
              <button
                onClick={() => setShowNewVenta(true)}
                className="bg-red-600 px-4 py-2 rounded hover:bg-red-700"
              >
                <Plus className="inline mr-2" size={20} />
                Nueva Venta
              </button>
            </div>

            {showNewVenta && !currentVenta && (
              <div className="bg-gray-800 p-4 rounded mb-4">
                <h3 className="text-xl mb-4">Nueva Venta - Datos del Cliente</h3>
                
                <div className="grid gap-4">
                  <div>
                    <label className="block mb-2">Fecha</label>
                    <input
                      type="date"
                      value={formVenta.fecha}
                      onChange={(e) => setFormVenta({...formVenta, fecha: e.target.value})}
                      className="w-full bg-gray-700 p-2 rounded"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block mb-2">Nombre *</label>
                      <input
                        type="text"
                        value={formVenta.nombre}
                        onChange={(e) => setFormVenta({...formVenta, nombre: e.target.value})}
                        className="w-full bg-gray-700 p-2 rounded"
                      />
                    </div>
                    <div>
                      <label className="block mb-2">Apellidos *</label>
                      <input
                        type="text"
                        value={formVenta.apellidos}
                        onChange={(e) => setFormVenta({...formVenta, apellidos: e.target.value})}
                        className="w-full bg-gray-700 p-2 rounded"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block mb-2">Email *</label>
                      <input
                        type="email"
                        value={formVenta.email}
                        onChange={(e) => setFormVenta({...formVenta, email: e.target.value})}
                        className="w-full bg-gray-700 p-2 rounded"
                      />
                    </div>
                    <div>
                      <label className="block mb-2">Teléfono *</label>
                      <input
                        type="tel"
                        value={formVenta.telefono}
                        onChange={(e) => setFormVenta({...formVenta, telefono: e.target.value})}
                        className="w-full bg-gray-700 p-2 rounded"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block mb-2">Dirección *</label>
                    <input
                      type="text"
                      value={formVenta.direccion}
                      onChange={(e) => setFormVenta({...formVenta, direccion: e.target.value})}
                      className="w-full bg-gray-700 p-2 rounded"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block mb-2">Código Postal *</label>
                      <input
                        type="text"
                        value={formVenta.codigo_postal}
                        onChange={(e) => setFormVenta({...formVenta, codigo_postal: e.target.value})}
                        className="w-full bg-gray-700 p-2 rounded"
                      />
                    </div>
                    <div>
                      <label className="block mb-2">Localidad *</label>
                      <input
                        type="text"
                        value={formVenta.localidad}
                        onChange={(e) => setFormVenta({...formVenta, localidad: e.target.value})}
                        className="w-full bg-gray-700 p-2 rounded"
                      />
                    </div>
                    <div>
                      <label className="block mb-2">Provincia</label>
                      <input
                        type="text"
                        value={formVenta.provincia}
                        onChange={(e) => setFormVenta({...formVenta, provincia: e.target.value})}
                        className="w-full bg-gray-700 p-2 rounded"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block mb-2">País *</label>
                    <input
                      type="text"
                      value={formVenta.pais}
                      onChange={(e) => setFormVenta({...formVenta, pais: e.target.value})}
                      className="w-full bg-gray-700 p-2 rounded"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block mb-2">Coste Envío (€)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formVenta.coste_envio}
                        onChange={(e) => setFormVenta({...formVenta, coste_envio: e.target.value})}
                        className="w-full bg-gray-700 p-2 rounded"
                      />
                    </div>
                    <div>
                      <label className="block mb-2">Gastos Envío Cliente (€)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formVenta.gastos_envio_cliente}
                        onChange={(e) => setFormVenta({...formVenta, gastos_envio_cliente: e.target.value})}
                        className="w-full bg-gray-700 p-2 rounded"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block mb-2">Método de Pago</label>
                      <input
                        type="text"
                        value={formVenta.metodo_pago}
                        onChange={(e) => setFormVenta({...formVenta, metodo_pago: e.target.value})}
                        placeholder="Transferencia, PayPal, Bizum..."
                        className="w-full bg-gray-700 p-2 rounded"
                      />
                    </div>
                    <div>
                      <label className="block mb-2">Estado</label>
                      <select
                        value={formVenta.estado}
                        onChange={(e) => setFormVenta({...formVenta, estado: e.target.value})}
                        className="w-full bg-gray-700 p-2 rounded"
                      >
                        <option value="pendiente">Pendiente</option>
                        <option value="pagado">Pagado</option>
                        <option value="enviado">Enviado</option>
                        <option value="entregado">Entregado</option>
                        <option value="cancelado">Cancelado</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block mb-2">Número de Seguimiento</label>
                    <input
                      type="text"
                      value={formVenta.numero_seguimiento}
                      onChange={(e) => setFormVenta({...formVenta, numero_seguimiento: e.target.value})}
                      className="w-full bg-gray-700 p-2 rounded"
                    />
                  </div>

                  <div>
                    <label className="block mb-2">Notas</label>
                    <textarea
                      value={formVenta.notas}
                      onChange={(e) => setFormVenta({...formVenta, notas: e.target.value})}
                      rows="3"
                      className="w-full bg-gray-700 p-2 rounded"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={crearVenta}
                      disabled={!formVenta.nombre || !formVenta.apellidos || !formVenta.email || !formVenta.telefono || !formVenta.direccion || !formVenta.codigo_postal || !formVenta.localidad || !formVenta.pais}
                      className="bg-green-600 px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
                    >
                      Guardar Cliente y Continuar
                    </button>
                    <button
                      onClick={() => setShowNewVenta(false)}
                      className="bg-gray-600 px-4 py-2 rounded hover:bg-gray-700"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-gray-800 p-4 rounded mb-4">
              <h3 className="text-lg mb-3 flex items-center">
                <Filter className="mr-2" size={20} />
                Filtros
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <select
                  value={filtroEstadoVenta}
                  onChange={(e) => setFiltroEstadoVenta(e.target.value)}
                  className="bg-gray-700 p-2 rounded"
                >
                  <option value="todos">Todos los estados</option>
                  <option value="pendiente">Pendiente</option>
                  <option value="pagado">Pagado</option>
                  <option value="enviado">Enviado</option>
                  <option value="entregado">Entregado</option>
                  <option value="cancelado">Cancelado</option>
                </select>
                
                <input
                  type="date"
                  value={filtroFechaDesdeVenta}
                  onChange={(e) => setFiltroFechaDesdeVenta(e.target.value)}
                  placeholder="Desde"
                  className="bg-gray-700 p-2 rounded"
                />
                
                <input
                  type="date"
                  value={filtroFechaHastaVenta}
                  onChange={(e) => setFiltroFechaHastaVenta(e.target.value)}
                  placeholder="Hasta"
                  className="bg-gray-700 p-2 rounded"
                />
              </div>
            </div>

            <div className="space-y-4">
              {ventasFiltradas.map(venta => {
                const lineas = lineasVenta.filter(l => l.venta_id === venta.id);
                const isExpanded = currentVenta === venta.id;
                
                return (
                  <div key={venta.id} className="bg-gray-800 p-4 rounded">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="text-xl font-bold text-red-400">Venta #{venta.id.substring(0, 8)}</h3>
                        <p className="text-gray-400">{venta.nombre} {venta.apellidos} - {venta.fecha}</p>
                        <p className="text-sm text-gray-500">{venta.localidad}, {venta.pais}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold">{venta.total.toFixed(2)}€</p>
                        <select
                          value={venta.estado}
                          onChange={(e) => cambiarEstadoVenta(venta.id, e.target.value)}
                          className={`mt-2 p-1 rounded text-sm ${
                            venta.estado === 'entregado' ? 'bg-green-700' :
                            venta.estado === 'cancelado' ? 'bg-red-700' :
                            venta.estado === 'enviado' ? 'bg-blue-700' :
                            venta.estado === 'pagado' ? 'bg-yellow-700' : 'bg-gray-700'
                          }`}
                        >
                          <option value="pendiente">Pendiente</option>
                          <option value="pagado">Pagado</option>
                          <option value="enviado">Enviado</option>
                          <option value="entregado">Entregado</option>
                          <option value="cancelado">Cancelado</option>
                        </select>
                      </div>
                    </div>
                    
                    <div className="text-sm text-gray-400 mb-3">
                      <p>Subtotal productos: {venta.subtotal.toFixed(2)}€</p>
                      <p>Gastos envío cliente: {venta.gastos_envio_cliente.toFixed(2)}€</p>
                      {venta.notas && <p className="text-gray-500 italic mt-2">{venta.notas}</p>}
                    </div>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={() => setCurrentVenta(isExpanded ? null : venta.id)}
                        className="text-red-400 hover:text-red-300"
                      >
                        {isExpanded ? '▼' : '▶'} Ver detalles ({lineas.length} productos)
                      </button>
                      <button
                        onClick={() => eliminarVenta(venta.id)}
                        className="text-red-400 hover:text-red-300 ml-auto"
                      >
                        <Trash2 size={18} className="inline mr-1" />
                        Eliminar
                      </button>
                    </div>
                    
                    {isExpanded && (
                      <div className="mt-3 border-t border-gray-700 pt-3">
                        <div className="bg-gray-900 p-3 rounded mb-3">
                          <h4 className="font-bold mb-2">Datos del Cliente</h4>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <p><span className="text-gray-500">Email:</span> {venta.email}</p>
                            <p><span className="text-gray-500">Teléfono:</span> {venta.telefono}</p>
                            <p className="col-span-2"><span className="text-gray-500">Dirección:</span> {venta.direccion}</p>
                            <p><span className="text-gray-500">CP:</span> {venta.codigo_postal}</p>
                            <p><span className="text-gray-500">Localidad:</span> {venta.localidad}</p>
                            {venta.provincia && <p><span className="text-gray-500">Provincia:</span> {venta.provincia}</p>}
                            <p><span className="text-gray-500">País:</span> {venta.pais}</p>
                            {venta.metodo_pago && <p><span className="text-gray-500">Método pago:</span> {venta.metodo_pago}</p>}
                            {venta.numero_seguimiento && <p className="col-span-2"><span className="text-gray-500">Nº seguimiento:</span> {venta.numero_seguimiento}</p>}
                            <p><span className="text-gray-500">Coste envío:</span> {venta.coste_envio.toFixed(2)}€</p>
                          </div>
                        </div>

                        {lineas.map(linea => {
                          const producto = getProducto(linea.producto_id);
                          const subtotalLinea = linea.precio_unitario * linea.cantidad;
                          const descuento = subtotalLinea - linea.total;
                          
                          return (
                            <div key={linea.id} className="flex justify-between items-center bg-gray-700 p-2 rounded mb-2">
                              <div>
                                <p className="font-semibold">
                                  {getBanda(producto.banda_id)} - {producto.nombre}
                                </p>
                                <p className="text-sm text-gray-400">
                                  {producto.formato.toUpperCase()} | Cantidad: {linea.cantidad} | {linea.precio_unitario.toFixed(2)}€/ud
                                  {descuento > 0 && <span className="text-yellow-400"> | Dto: -{descuento.toFixed(2)}€</span>}
                                </p>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="font-bold">{linea.total.toFixed(2)}€</span>
                                <button
                                  onClick={() => eliminarLineaVenta(linea.id)}
                                  className="text-red-400 hover:text-red-300"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                        
                        {!showNewLineaVenta ? (
                          <button
                            onClick={() => setShowNewLineaVenta(true)}
                            className="bg-red-600 px-3 py-2 rounded hover:bg-red-700 mt-2"
                          >
                            <Plus className="inline mr-2" size={16} />
                            Añadir producto
                          </button>
                        ) : (
                          <div className="bg-gray-900 p-3 rounded mt-2">
                            <h4 className="mb-3">Nuevo producto</h4>
                            
                            <div className="grid gap-3">
                              <div>
                                <label className="block mb-1 text-sm">Producto</label>
                                <select
                                  value={formLineaVenta.producto_id}
                                  onChange={(e) => setFormLineaVenta({...formLineaVenta, producto_id: e.target.value})}
                                  className="w-full bg-gray-700 p-2 rounded"
                                >
                                  <option value="">Seleccionar producto...</option>
                                  {getProductosConStock().map(p => (
                                    <option key={p.id} value={p.id}>
                                      {getBanda(p.banda_id)} - {p.nombre} ({p.formato}) - Stock: {p.stock} - {p.precio_venta.toFixed(2)}€
                                    </option>
                                  ))}
                                </select>
                              </div>
                              
                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <label className="block mb-1 text-sm">Cantidad</label>
                                  <input
                                    type="number"
                                    min="1"
                                    value={formLineaVenta.cantidad}
                                    onChange={(e) => setFormLineaVenta({...formLineaVenta, cantidad: e.target.value})}
                                    className="w-full bg-gray-700 p-2 rounded"
                                  />
                                </div>
                                <div>
                                  <label className="block mb-1 text-sm">Descuento (€)</label>
                                  <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={formLineaVenta.descuento}
                                    onChange={(e) => setFormLineaVenta({...formLineaVenta, descuento: e.target.value})}
                                    className="w-full bg-gray-700 p-2 rounded"
                                  />
                                </div>
                              </div>
                              
                              <div className="flex gap-2">
                                <button
                                  onClick={agregarLineaVenta}
                                  disabled={!formLineaVenta.producto_id}
                                  className="bg-green-600 px-3 py-2 rounded hover:bg-green-700 disabled:opacity-50"
                                >
                                  Añadir
                                </button>
                                <button
                                  onClick={() => setShowNewLineaVenta(false)}
                                  className="bg-gray-600 px-3 py-2 rounded hover:bg-gray-700"
                                >
                                  Cancelar
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        <button
                          onClick={cerrarVenta}
                          className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-700 mt-3"
                        >
                          Cerrar Venta
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
              
              {ventasFiltradas.length === 0 && (
                <div className="text-center text-gray-500 py-8">
                  No hay ventas que mostrar con los filtros seleccionados.
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'stock' && (
          <div>
            <div className="bg-gray-800 p-4 rounded mb-4">
              <h2 className="text-2xl mb-4">Stock de Productos</h2>
              <p className="text-gray-400 mb-2">Total productos: {productos.length}</p>
              <p className="text-gray-400">Música: {productos.filter(p => p.tipo === 'musica').length} | Material: {productos.filter(p => p.tipo === 'material').length}</p>
            </div>
            
            {/* CDs */}
            {productos.filter(p => p.tipo === 'musica' && p.formato === 'cd').length > 0 && (
              <div className="mb-6">
                <h3 className="text-xl font-bold text-red-500 mb-3">CDs</h3>
                <div className="grid gap-3">
                  {productos
                    .filter(p => p.tipo === 'musica' && p.formato === 'cd')
                    .sort((a, b) => getBanda(a.banda_id).localeCompare(getBanda(b.banda_id)))
                    .map(producto => {
                      const isEditing = editingPrecioVenta === producto.id;
                      return (
                        <div key={producto.id} className="bg-gray-800 p-4 rounded flex justify-between items-center">
                          <div>
                            <h3 className="font-bold text-lg">{getBanda(producto.banda_id)} - {producto.nombre}</h3>
                            <p className="text-gray-400">{producto.formato.toUpperCase()} | {producto.pais}</p>
                            <p className={`text-sm ${producto.stock > 0 ? 'text-green-400' : 'text-red-400'}`}>
                              Stock: {producto.stock} unidades
                            </p>
                          </div>
                          <div className="text-right">
                            {isEditing ? (
                              <div className="flex items-center gap-2">
                                <input
                                  type="number"
                                  step="0.01"
                                  defaultValue={producto.precio_venta}
                                  onBlur={(e) => actualizarPrecioVenta(producto.id, e.target.value)}
                                  onKeyPress={(e) => {
                                    if (e.key === 'Enter') {
                                      actualizarPrecioVenta(producto.id, e.target.value);
                                    }
                                  }}
                                  autoFocus
                                  className="w-24 bg-gray-700 p-2 rounded"
                                />
                                <span>€</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="text-xl font-bold">{producto.precio_venta.toFixed(2)}€</span>
                                <button
                                  onClick={() => setEditingPrecioVenta(producto.id)}
                                  className="text-blue-400 hover:text-blue-300"
                                >
                                  <Edit2 size={18} />
                                </button>
                              </div>
                            )}
                            <p className="text-xs text-gray-500 mt-1">Precio de venta</p>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
            
            {/* Vinilos */}
            {productos.filter(p => p.tipo === 'musica' && p.formato === 'vinilo').length > 0 && (
              <div className="mb-6">
                <h3 className="text-xl font-bold text-red-500 mb-3">Vinilos</h3>
                <div className="grid gap-3">
                  {productos
                    .filter(p => p.tipo === 'musica' && p.formato === 'vinilo')
                    .sort((a, b) => getBanda(a.banda_id).localeCompare(getBanda(b.banda_id)))
                    .map(producto => {
                      const isEditing = editingPrecioVenta === producto.id;
                      return (
                        <div key={producto.id} className="bg-gray-800 p-4 rounded flex justify-between items-center">
                          <div>
                            <h3 className="font-bold text-lg">{getBanda(producto.banda_id)} - {producto.nombre}</h3>
                            <p className="text-gray-400">{producto.formato.toUpperCase()} | {producto.pais}</p>
                            <p className={`text-sm ${producto.stock > 0 ? 'text-green-400' : 'text-red-400'}`}>
                              Stock: {producto.stock} unidades
                            </p>
                          </div>
                          <div className="text-right">
                            {isEditing ? (
                              <div className="flex items-center gap-2">
                                <input
                                  type="number"
                                  step="0.01"
                                  defaultValue={producto.precio_venta}
                                  onBlur={(e) => actualizarPrecioVenta(producto.id, e.target.value)}
                                  onKeyPress={(e) => {
                                    if (e.key === 'Enter') {
                                      actualizarPrecioVenta(producto.id, e.target.value);
                                    }
                                  }}
                                  autoFocus
                                  className="w-24 bg-gray-700 p-2 rounded"
                                />
                                <span>€</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="text-xl font-bold">{producto.precio_venta.toFixed(2)}€</span>
                                <button
                                  onClick={() => setEditingPrecioVenta(producto.id)}
                                  className="text-blue-400 hover:text-blue-300"
                                >
                                  <Edit2 size={18} />
                                </button>
                              </div>
                            )}
                            <p className="text-xs text-gray-500 mt-1">Precio de venta</p>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
            
            {/* Casetes */}
            {productos.filter(p => p.tipo === 'musica' && p.formato === 'casete').length > 0 && (
              <div className="mb-6">
                <h3 className="text-xl font-bold text-red-500 mb-3">Casetes</h3>
                <div className="grid gap-3">
                  {productos
                    .filter(p => p.tipo === 'musica' && p.formato === 'casete')
                    .sort((a, b) => getBanda(a.banda_id).localeCompare(getBanda(b.banda_id)))
                    .map(producto => {
                      const isEditing = editingPrecioVenta === producto.id;
                      return (
                        <div key={producto.id} className="bg-gray-800 p-4 rounded flex justify-between items-center">
                          <div>
                            <h3 className="font-bold text-lg">{getBanda(producto.banda_id)} - {producto.nombre}</h3>
                            <p className="text-gray-400">{producto.formato.toUpperCase()} | {producto.pais}</p>
                            <p className={`text-sm ${producto.stock > 0 ? 'text-green-400' : 'text-red-400'}`}>
                              Stock: {producto.stock} unidades
                            </p>
                          </div>
                          <div className="text-right">
                            {isEditing ? (
                              <div className="flex items-center gap-2">
                                <input
                                  type="number"
                                  step="0.01"
                                  defaultValue={producto.precio_venta}
                                  onBlur={(e) => actualizarPrecioVenta(producto.id, e.target.value)}
                                  onKeyPress={(e) => {
                                    if (e.key === 'Enter') {
                                      actualizarPrecioVenta(producto.id, e.target.value);
                                    }
                                  }}
                                  autoFocus
                                  className="w-24 bg-gray-700 p-2 rounded"
                                />
                                <span>€</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="text-xl font-bold">{producto.precio_venta.toFixed(2)}€</span>
                                <button
                                  onClick={() => setEditingPrecioVenta(producto.id)}
                                  className="text-blue-400 hover:text-blue-300"
                                >
                                  <Edit2 size={18} />
                                </button>
                              </div>
                            )}
                            <p className="text-xs text-gray-500 mt-1">Precio de venta</p>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
            
            {/* Material */}
            {productos.filter(p => p.tipo === 'material').length > 0 && (
              <div className="mb-6">
                <h3 className="text-xl font-bold text-red-500 mb-3">Material</h3>
                <div className="grid gap-3">
                  {productos
                    .filter(p => p.tipo === 'material')
                    .sort((a, b) => a.nombre.localeCompare(b.nombre))
                    .map(producto => {
                      return (
                        <div key={producto.id} className="bg-gray-800 p-4 rounded">
                          <div>
                            <h3 className="font-bold text-lg">{producto.nombre}</h3>
                            <p className="text-gray-400">{producto.categoria.toUpperCase()}</p>
                            <p className={`text-sm ${producto.stock > 0 ? 'text-green-400' : 'text-red-400'}`}>
                              Stock: {producto.stock} unidades
                            </p>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
            
            {productos.length === 0 && (
              <div className="text-center text-gray-500 py-8">
                No hay productos en stock. Crea un pedido y márcalo como recibido para añadir stock.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default App;