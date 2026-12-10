import { Container, Row, Col, Form, Button } from "react-bootstrap";
import { ESTADOS_PRODUCTO } from "../utils/estados";
import { useState, useEffect } from "react";

function FilterForm({ onFilter }) {
  const [descripcion, setDescripcion] = useState("");
  const [categoria, setCategoria] = useState("");
  const [estado, setEstado] = useState("");
  const [precioMax, setPrecioMax] = useState("");
  const [categorias, setCategorias] = useState([]);

  useEffect(() => {
    const cargarCategorias = async () => {
      try {
        const response = await fetch("/api/categorias");
        if (!response.ok) {
          throw new Error(`Error del servidor: ${response.status}`);
        }
        const data = await response.json();
        const lista = Array.isArray(data)
          ? data
          : Object.values(data._embedded || {})[0] || [];
        setCategorias(data);
      } catch (err) {
        console.error(err);
      }
    };

    cargarCategorias();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault(); // Evita que el navegador recargue la página
    onFilter({ descripcion, categoria, estado, precioMax });
  };

  const handleReset = () => {
    setDescripcion("");
    setCategoria("");
    setEstado("");
    setPrecioMax("");
    onFilter({}); // Avisamos al padre de que ya no hay filtros activos
  };

  return (
    <Container fluid className="px-4 my-3">
      <Form
        onSubmit={handleSubmit}
        className="p-3 bg-light border rounded shadow-sm"
      >
        <Row className="g-2 align-items-end">
          {/* Buscador */}
          <Col xs={12} md={6} lg={3}>
            <Form.Group controlId="formBasicSearch">
              <Form.Label className="small fw-semibold mb-1">
                Buscar descripción
              </Form.Label>
              <Form.Control
                type="text"
                placeholder="Ej: iPhone, bicicleta..."
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
              />
            </Form.Group>
          </Col>

          {/* Categoría */}
          <Col xs={12} sm={6} lg={2}>
            <Form.Group controlId="formBasicCategory">
              <Form.Label className="small fw-semibold mb-1">
                Categoría
              </Form.Label>
              <Form.Select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
              >
                <option value="">Todas</option>
                {categorias.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nombre}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>

          {/* Estado (alineado con los enums de tu backend) */}
          <Col xs={12} sm={6} lg={2}>
            <Form.Group controlId="formBasicStatus">
              <Form.Label className="small fw-semibold mb-1">Estado</Form.Label>
              <Form.Select
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
              >
                <option value="">Todos</option>
                {Object.entries(ESTADOS_PRODUCTO).map(([clave, info]) => (
                  <option key={clave} value={clave}>
                    {info.texto}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>

          {/* Precio máximo */}
          <Col xs={12} sm={6} lg={2}>
            <Form.Group controlId="formBasicPriceMax">
              <Form.Label className="small fw-semibold mb-1">
                Precio máx. (€)
              </Form.Label>
              <Form.Control
                type="number"
                placeholder="Ej: 150"
                min="0"
                step="0.01"
                value={precioMax}
                onChange={(e) => setPrecioMax(e.target.value)}
              />
            </Form.Group>
          </Col>

          {/* Botones de acción */}
          <Col xs={12} sm={6} lg={3} className="d-flex gap-2">
            <Button variant="primary" type="submit" className="flex-grow-1">
              Filtrar
            </Button>
            <Button
              variant="outline-secondary"
              type="reset"
              onClick={handleReset}
            >
              Limpiar
            </Button>
          </Col>
        </Row>
      </Form>
    </Container>
  );
}

export default FilterForm;
