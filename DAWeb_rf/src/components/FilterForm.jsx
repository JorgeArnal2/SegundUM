import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";

function FilterForm() {
  return (
    <Form>
      <Form.Group className="mb-3" controlId="formBasicSearch">
        <Form.Label>Buscar Productos</Form.Label>
        <Form.Control type="text" placeholder="IPhone new series xxl..." />
        <Form.Text className="text-muted">
          We'll never share your email with anyone else.
        </Form.Text>
      </Form.Group>

      <Form.Group className="mb-3" controlId="formBasicCategory">
        <Form.Label>Categoría</Form.Label>
        <Form.Select placeholder="Seleccionar categoría">
          <option>Seleccionar categoría</option>
          <option value="Electronica">Electrónica</option>
          <option value="Moda">Moda</option>
          <option value="Casa">Casa</option>
        </Form.Select>
      </Form.Group>

      <Form.Group className="mb-3" controlId="formBasicStatus">
        <Form.Label>Estado</Form.Label>
        <Form.Select placeholder="Seleccionar estado">
          <option>Seleccionar estado</option>
          <option value="Nuevo">Nuevo</option>
          <option value="Usado">Usado</option>
        </Form.Select>
      </Form.Group>

      <Form.Group className="mb-3" controlId="formBasicPriceRange">
        <Form.Label>Rango de Precio</Form.Label>
        <Form.Control
          type="number"
          placeholder="Ej: 100.50-500.00"
          min="0"
          step="0.01"
        />
      </Form.Group>

      <Button variant="primary" type="submit">
        Submit
      </Button>
    </Form>
  );
}

export default FilterForm;
