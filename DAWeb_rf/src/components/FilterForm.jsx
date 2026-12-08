import { Container, Row, Col, Form, Button } from "react-bootstrap";

function FilterForm() {
  return (
    <Container fluid className="px-4 my-3">
      <Form className="p-3 bg-light border rounded shadow-sm">
        <Row className="g-2 align-items-end">
          {/* Buscador */}
          <Col xs={12} md={6} lg={3}>
            <Form.Group controlId="formBasicSearch">
              <Form.Label className="small fw-semibold mb-1">Buscar</Form.Label>
              <Form.Control
                type="text"
                placeholder="Ej: iPhone, bicicleta..."
              />
            </Form.Group>
          </Col>

          {/* Categoría */}
          <Col xs={12} sm={6} lg={2}>
            <Form.Group controlId="formBasicCategory">
              <Form.Label className="small fw-semibold mb-1">
                Categoría
              </Form.Label>
              <Form.Select defaultValue="">
                <option value="">Todas</option>
                <option value="cat-informatica">Informática</option>
                <option value="cat-moviles">Móviles</option>
                <option value="cat-ciclismo">Ciclismo</option>
                <option value="cat-hogar">Hogar</option>
                <option value="cat-001">Miscelánea</option>
              </Form.Select>
            </Form.Group>
          </Col>

          {/* Estado (alineado con los enums de tu backend) */}
          <Col xs={12} sm={6} lg={2}>
            <Form.Group controlId="formBasicStatus">
              <Form.Label className="small fw-semibold mb-1">Estado</Form.Label>
              <Form.Select defaultValue="">
                <option value="">Todos</option>
                <option value="NUEVO">Nuevo</option>
                <option value="COMO_NUEVO">Como nuevo</option>
                <option value="BUEN_ESTADO">Buen estado</option>
                <option value="ACEPTABLE">Aceptable</option>
                <option value="PARA_PIEZAS_O_REPARAR">
                  Para piezas o reparar
                </option>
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
              />
            </Form.Group>
          </Col>

          {/* Botones de acción */}
          <Col xs={12} sm={6} lg={3} className="d-flex gap-2">
            <Button variant="primary" type="submit" className="flex-grow-1">
              Filtrar
            </Button>
            <Button variant="outline-secondary" type="reset">
              Limpiar
            </Button>
          </Col>
        </Row>
      </Form>
    </Container>
  );
}

export default FilterForm;
