import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Form,
  Button,
  Alert,
  Row,
  Col,
  Card,
} from "react-bootstrap";
import { ESTADOS_PRODUCTO } from "../utils/estados";
import { useAuth } from "../context/AuthContext";

const ProductFormPage = () => {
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

  const [categorias, setCategorias] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);

  // Cargar las categorías desde el backend (igual que en FilterForm)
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setError(null);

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

    try {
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
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Container className="my-4" style={{ maxWidth: "700px" }}>
      <Card className="shadow-sm">
        <Card.Body className="p-4">
          <h3 className="mb-4">Publicar producto</h3>

          {error && <Alert variant="danger">{error}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="prodTitulo">
              <Form.Label>Título *</Form.Label>
              <Form.Control
                type="text"
                placeholder="Ej: Monitor Dell 24 pulgadas"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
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
                    min="0"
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
              />
            </Form.Group>

            <div className="d-flex gap-2">
              <Button variant="primary" type="submit" disabled={enviando}>
                {enviando ? "Publicando..." : "Publicar producto"}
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
        </Card.Body>
      </Card>
    </Container>
  );
};

export default ProductFormPage;
