import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Container,
  Form,
  Button,
  Alert,
  Row,
  Col,
  Card,
  Spinner,
} from "react-bootstrap";
import { ESTADOS_PRODUCTO } from "../utils/estados";
import { useAuth } from "../context/AuthContext";

const ProductFormPage = () => {
  const { id } = useParams();
  const esEdicion = Boolean(id);
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const authToken = token || user?.token;

  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState("");
  const [idCategoria, setIdCategoria] = useState("");
  const [estado, setEstado] = useState("BUEN_ESTADO");
  const [envioDisponible, setEnvioDisponible] = useState(false);
  const [recogida, setRecogida] = useState("");
  const [recogidaInicial, setRecogidaInicial] = useState("");

  const [categorias, setCategorias] = useState([]);
  const [loadingProducto, setLoadingProducto] = useState(esEdicion);
  const [bloqueado, setBloqueado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);

  // 1. Cargar categorías
  useEffect(() => {
    const cargarCategorias = async () => {
      try {
        const response = await fetch("/api/categorias");
        if (!response.ok) throw new Error("Error cargando categorías");
        const data = await response.json();
        const lista = Array.isArray(data)
          ? data
          : Object.values(data._embedded || {})[0] || [];
        setCategorias(lista);
      } catch (err) {
        console.error("No se pudieron cargar las categorías:", err);
      }
    };

    cargarCategorias();
  }, []);

  // 2. Si es edición, cargar los datos del producto; si pasa a /publicar, limpiar el formulario
  useEffect(() => {
    if (!esEdicion) {
      setTitulo("");
      setDescripcion("");
      setPrecio("");
      setIdCategoria("");
      setEstado("BUEN_ESTADO");
      setEnvioDisponible(false);
      setRecogida("");
      setRecogidaInicial("");
      setBloqueado(false);
      setError(null);
      setLoadingProducto(false);
      return;
    }

    const cargarProducto = async () => {
      setLoadingProducto(true);
      setError(null);
      setBloqueado(false);

      try {
        const response = await fetch(`/api/productos/${id}`);
        if (!response.ok) {
          throw new Error(`No se pudo cargar el producto (${response.status})`);
        }
        const data = await response.json();

        if (data.vendedor?.id && user?.id && data.vendedor.id !== user.id) {
          setError("No tienes permiso para editar este producto.");
          setBloqueado(true);
          return;
        }

        if (data.vendido) {
          setError("No se puede editar un producto que ya está vendido.");
          setBloqueado(true);
          return;
        }

        const descRecogida =
          typeof data.recogida === "string"
            ? data.recogida
            : data.recogida?.descripcion || "";

        setTitulo(data.titulo || "");
        setDescripcion(data.descripcion || "");
        setPrecio(data.precio != null ? String(data.precio) : "");
        setIdCategoria(data.categoria?.id || "");
        setEstado(data.estado || "BUEN_ESTADO");
        setEnvioDisponible(Boolean(data.envioDisponible));
        setRecogida(descRecogida);
        setRecogidaInicial(descRecogida);
      } catch (err) {
        setError(err.message || "Error al cargar el producto.");
        setBloqueado(true);
      } finally {
        setLoadingProducto(false);
      }
    };

    cargarProducto();
  }, [id, esEdicion, user?.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setError(null);

    try {
      if (esEdicion) {
        // PUT 1: modificar descripción y precio
        const resProducto = await fetch(`/api/productos/${id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            descripcion: descripcion.trim(),
            precio: parseFloat(precio),
          }),
        });

        if (!resProducto.ok) {
          const errorText = await resProducto.text();
          throw new Error(
            errorText || `Error ${resProducto.status} al guardar los cambios`,
          );
        }

        // PUT 2: actualizar lugar de recogida solo si tiene valor y ha cambiado
        if (recogida.trim() && recogida.trim() !== recogidaInicial.trim()) {
          const resRecogida = await fetch(`/api/productos/${id}/recogida`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${authToken}`,
            },
            body: JSON.stringify({
              descripcion: recogida.trim(),
              longitud: 0.0,
              latitud: 0.0,
            }),
          });

          if (!resRecogida.ok) {
            const errorText = await resRecogida.text();
            throw new Error(
              errorText ||
                `Error ${resRecogida.status} al actualizar el lugar de recogida`,
            );
          }
        }

        navigate(`/productos/${id}`);
      } else {
        const body = {
          titulo: titulo.trim(),
          descripcion: descripcion.trim(),
          precio: parseFloat(precio),
          estado,
          idCategoria,
          envioDisponible,
          idVendedor: user.id,
        };

        if (recogida.trim()) {
          body.recogida = {
            descripcion: recogida.trim(),
            longitud: 0.0,
            latitud: 0.0,
          };
        }

        const response = await fetch("/api/productos", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(body),
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(
            errorText || `Error ${response.status} al publicar el producto`,
          );
        }

        navigate("/");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  };

  if (loadingProducto) {
    return (
      <Container className="text-center my-5">
        <Spinner animation="border" role="status" />
        <p className="mt-2">Cargando producto...</p>
      </Container>
    );
  }

  return (
    <Container className="my-4" style={{ maxWidth: "700px" }}>
      <Card className="shadow-sm">
        <Card.Body className="p-4">
          <h3 className="mb-3">
            {esEdicion ? "Editar producto" : "Publicar producto"}
          </h3>

          {esEdicion && !bloqueado && (
            <p className="text-muted small mb-4">
              Solo se pueden modificar la descripción, el precio y el lugar de
              recogida.
            </p>
          )}

          {error && <Alert variant="danger">{error}</Alert>}

          {bloqueado ? (
            <Button variant="outline-secondary" onClick={() => navigate(-1)}>
              Volver
            </Button>
          ) : (
            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3" controlId="prodTitulo">
                <Form.Label>Título *</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Ej: Monitor Dell 24 pulgadas"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  disabled={esEdicion}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="prodDescripcion">
                <Form.Label>Descripción *</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  placeholder="Describe el estado, accesorios incluidos, uso..."
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  required
                />
              </Form.Group>

              <Row className="mb-3">
                <Col xs={12} sm={6}>
                  <Form.Group controlId="prodPrecio">
                    <Form.Label>Precio (€) *</Form.Label>
                    <Form.Control
                      type="number"
                      placeholder="0.00"
                      min="0.01"
                      step="0.01"
                      value={precio}
                      onChange={(e) => setPrecio(e.target.value)}
                      required
                    />
                  </Form.Group>
                </Col>

                <Col xs={12} sm={6} className="mt-3 mt-sm-0">
                  <Form.Group controlId="prodEstado">
                    <Form.Label>Estado *</Form.Label>
                    <Form.Select
                      value={estado}
                      onChange={(e) => setEstado(e.target.value)}
                      disabled={esEdicion}
                      required
                    >
                      {Object.entries(ESTADOS_PRODUCTO).map(([clave, info]) => (
                        <option key={clave} value={clave}>
                          {info.texto}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col xs={12} sm={6}>
                  <Form.Group controlId="prodCategoria">
                    <Form.Label>Categoría *</Form.Label>
                    <Form.Select
                      value={idCategoria}
                      onChange={(e) => setIdCategoria(e.target.value)}
                      disabled={esEdicion}
                      required
                    >
                      <option value="">Selecciona una categoría...</option>
                      {categorias.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.nombre}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>

                <Col xs={12} sm={6} className="mt-3 mt-sm-0">
                  <Form.Group controlId="prodRecogida">
                    <Form.Label>Lugar de recogida (opcional)</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="Ej: Campus de Espinardo, Murcia..."
                      value={recogida}
                      onChange={(e) => setRecogida(e.target.value)}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-4" controlId="prodEnvio">
                <Form.Check
                  type="checkbox"
                  label="Envío disponible"
                  checked={envioDisponible}
                  onChange={(e) => setEnvioDisponible(e.target.checked)}
                  disabled={esEdicion}
                />
              </Form.Group>

              <div className="d-flex gap-2">
                <Button variant="primary" type="submit" disabled={enviando}>
                  {enviando
                    ? esEdicion
                      ? "Guardando..."
                      : "Publicando..."
                    : esEdicion
                      ? "Guardar cambios"
                      : "Publicar producto"}
                </Button>
                <Button
                  variant="outline-secondary"
                  type="button"
                  onClick={() => navigate(-1)}
                >
                  Cancelar
                </Button>
              </div>
            </Form>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default ProductFormPage;
