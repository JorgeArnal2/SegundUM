import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Badge, Button, Spinner, Alert, Container } from "react-bootstrap";
import { ESTADOS_PRODUCTO } from "../utils/estados";
import { useAuth } from "../context/AuthContext";
import "./ProductDetailPage.css";

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token, isAuthenticated, isAdmin } = useAuth();

  const [producto, setProducto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [comprando, setComprando] = useState(false);
  const [mensajeCompra, setMensajeCompra] = useState(null);

  const authToken = token || user?.token;
  const estaAutenticado = isAuthenticated ?? Boolean(user);
  const esAdmin = isAdmin ?? user?.rol === "ADMINISTRADOR";

  const visualizacionRef = useRef(null);

  useEffect(() => {
    const cargarProducto = async () => {
      setLoading(true);
      setError(null);
      try {
        if (visualizacionRef.current?.id !== id) {
          visualizacionRef.current = {
            id,
            promise: fetch(`/api/productos/${id}/visualizaciones`, {
              method: "POST",
              headers: authToken
                ? { Authorization: `Bearer ${authToken}` }
                : {},
            }).catch(() => {}),
          };
        }
        await visualizacionRef.current.promise;

        const response = await fetch(`/api/productos/${id}`);
        if (!response.ok) {
          throw new Error(`Error ${response.status}`);
        }
        const data = await response.json();
        setProducto(data);
      } catch (err) {
        setError("No se pudo cargar el detalle del producto.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    cargarProducto();
  }, [id]);

  const handleComprar = async () => {
    setComprando(true);
    setMensajeCompra(null);
    try {
      const response = await fetch("/api/compraventas", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          idProducto: producto.id,
          idComprador: user.id,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "No se pudo solicitar la compra.");
      }

      setMensajeCompra({
        tipo: "success",
        texto: "Compra solicitada correctamente.",
      });
      setProducto((prev) => ({ ...prev, vendido: true }));
    } catch (err) {
      setMensajeCompra({ tipo: "danger", texto: err.message });
    } finally {
      setComprando(false);
    }
  };

  if (loading) {
    return (
      <Container className="text-center my-5">
        <Spinner animation="border" role="status" />
        <p className="mt-2">Cargando producto...</p>
      </Container>
    );
  }

  if (error || !producto) {
    return (
      <Container className="my-4">
        <Alert variant="danger">{error || "Producto no encontrado."}</Alert>
        <Button variant="secondary" onClick={() => navigate(-1)}>
          Volver
        </Button>
      </Container>
    );
  }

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
    month: "long",
    year: "numeric",
  });

  const esVendedor = user?.id === producto.vendedor?.id;
  const puedeComprar =
    estaAutenticado && !producto.vendido && !esVendedor && !esAdmin;

  return (
    <div className="detail-grid">
      <div className="detail-header">
        <div>
          <Button
            variant="outline-secondary"
            size="sm"
            onClick={() => navigate(-1)}
          >
            ← Volver
          </Button>
        </div>
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <h2 className="mb-0">{producto.titulo}</h2>
          <Badge bg={estadoInfo.bg}>{estadoInfo.texto}</Badge>
          {producto.vendido && <Badge bg="danger">Vendido</Badge>}
        </div>
      </div>

      <section className="detail-info">
        {mensajeCompra && (
          <Alert variant={mensajeCompra.tipo}>{mensajeCompra.texto}</Alert>
        )}

        <h5>Descripción</h5>
        <p className="text-muted">{producto.descripcion}</p>

        <hr />

        <h5>Detalles del producto</h5>
        <ul className="list-unstyled mb-0">
          <li>
            <strong>Categoría:</strong> {producto.categoria?.nombre}
          </li>
          <li>
            <strong>Fecha de publicación:</strong> {fechaFormateada}
          </li>
          <li>
            <strong>Visualizaciones:</strong> {producto.visualizaciones ?? 0}
          </li>
          <li>
            <strong>Envío:</strong>{" "}
            {producto.envioDisponible ? "Disponible" : "Solo entrega en mano"}
          </li>
          {producto.recogida?.descripcion && (
            <li>
              <strong>Lugar de recogida:</strong>{" "}
              {producto.recogida.descripcion}
            </li>
          )}
          <li>
            <strong>Vendedor:</strong> {producto.vendedor?.nombre}{" "}
            {producto.vendedor?.apellidos}
          </li>
        </ul>
      </section>

      <aside className="detail-compra">
        <p className="detail-precio">{precioFormateado}</p>

        <div className="detail-compra-extra text-muted small">
          <p className="mb-1">
            Vendido por <strong>{producto.vendedor?.nombre}</strong>
          </p>
          <p className="mb-0">
            {producto.envioDisponible
              ? "Envío disponible"
              : "Recogida en persona"}
          </p>
        </div>

        {puedeComprar ? (
          <Button
            variant="primary"
            size="lg"
            disabled={comprando}
            onClick={handleComprar}
          >
            {comprando ? "Procesando..." : "Solicitar compra"}
          </Button>
        ) : esVendedor && !producto.vendido ? (
          <Button
            as={Link}
            to={`/editar/${producto.id}`}
            variant="outline-primary"
            size="lg"
          >
            Editar producto
          </Button>
        ) : !estaAutenticado && !producto.vendido ? (
          <Button as={Link} to="/login" variant="outline-primary">
            Inicia sesión para comprar
          </Button>
        ) : (
          <span className="text-muted small">
            {producto.vendido
              ? "Este producto ya está vendido."
              : "Los administradores no pueden comprar."}
          </span>
        )}
      </aside>
    </div>
  );
};

export default ProductDetailPage;
