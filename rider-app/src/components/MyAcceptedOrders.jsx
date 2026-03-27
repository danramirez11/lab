export default function MyAcceptedOrders({ orders, riderId }) {
  const accepted = orders.filter((order) => order.rider_id === riderId);

  return (
    <div className="card">
      <h2>Mis Pedidos Aceptados</h2>
      {accepted.length === 0 ? <p>No tienes pedidos aceptados.</p> : null}
      {accepted.map((order) => (
        <div key={order.id} className="item-card">
          <p>Pedido #{order.id}</p>
          <p>Tienda: {order.store_name}</p>
          <p>Estado: {order.status}</p>
          <p>Dirección: {order.address}</p>
        </div>
      ))}
    </div>
  );
}
