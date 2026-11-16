import Button from "react-bootstrap/Button";
import Card from "react-bootstrap/Card";

function ProductCard() {
  return (
    <Card style={{ width: "18rem" }}>
      <Card.Body>
        <Card.Title>Card Title</Card.Title>
        <Card.Text>
          Some quick example text to build on the card title and make up the
          bulk of the card's content.
        </Card.Text>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <strong className="fw-bold">149,45 €</strong>
          <Button variant="primary">Go somewhere</Button>
        </div>
        {/* Pie de la tarjeta con categoría, vendedor y fecha */}
        <div className="text-muted" style={{ fontSize: "0.85rem" }}>
          <p className="mb-1">Móviles · Demo Segundum</p>
          <p className="mb-0">12 ago 2026</p>
        </div>
      </Card.Body>
    </Card>
  );
}

export default ProductCard;
