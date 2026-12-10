import { Card, Badge } from "react-bootstrap";
import { ESTADOS_PRODUCTO } from "../utils/estados";
import { Link } from "react-router-dom";

const ProductCard = ({ producto }) => {
  const estadoInfo = ESTADOS_PRODUCTO[producto.estado] || {
    texto: producto.estado,
    bg: "secondary",
  };

  const precioFormateado = producto.precio.toLocaleString("es-ES", {
    style: "currency",
    currency: "EUR",
  });

  const fechaFormateada = new Date(
    producto.fechaPublicacion,
  ).toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <Card className="h-100 shadow-sm product-card">
      <Card.Body className="d-flex flex-column">
        <Link
          to={`/productos/${producto.id}`}
          className="text-decoration-none text-dark flex-grow-1 d-flex flex-column"
        >
          <div className="d-flex justify-content-between align-items-start mb-2">
            <Card.Title className="mb-0">{producto.titulo}</Card.Title>
            <Badge bg={estadoInfo.bg} className="ms-2">
              {estadoInfo.texto}
            </Badge>
          </div>

          <Card.Text className="text-muted small flex-grow-1">
            {producto.descripcion}
          </Card.Text>

          <h4 className="fw-bold mb-3">{precioFormateado}</h4>

          <div className="mb-3">
            {producto.vendido && (
              <Badge bg="danger" className="me-1">
                Vendido
              </Badge>
            )}
            {producto.envioDisponible && (
              <Badge bg="success" className="me-1">
                Envío disponible
              </Badge>
            )}
          </div>

          <div className="text-muted" style={{ fontSize: "0.85rem" }}>
            <p className="mb-1">
              {producto.categoria?.nombre} · {producto.vendedor?.nombre}{" "}
              {producto.vendedor?.apellidos}
            </p>
            <p className="mb-0">{fechaFormateada}</p>
          </div>
        </Link>
      </Card.Body>
    </Card>
  );
};

export default ProductCard;
