import { useState } from "react";
import { Container, Form, Button, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const auth = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const loggedUser = await auth.login(email, password);
      const esAdmin = (loggedUser.roles ?? []).some((r) => {
        const rol = r.toUpperCase();
        return rol === "ADMINISTRADOR" || rol === "ADMIN";
      });

      navigate(esAdmin ? "/admin" : "/", { replace: true });
    } catch (err) {
      setError(err.message || "No se pudo iniciar sesión");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="my-4" style={{ maxWidth: "600px" }}>
      <Form
        onSubmit={handleSubmit}
        className="p-5 bg-light border rounded shadow-sm"
      >
        <h2 className="mb-4">Iniciar sesión</h2>

        {error && <Alert variant="danger">{error}</Alert>}

        <Form.Group className="mb-3" controlId="formBasicEmail">
          <Form.Label>Correo electrónico del usuario</Form.Label>
          <Form.Control
            type="email"
            placeholder="Introduce tu correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Form.Group>

        <Form.Group className="mb-3" controlId="formBasicPassword">
          <Form.Label>Clave secreta del usuario</Form.Label>
          <Form.Control
            type="password"
            placeholder="Tu clave secreta"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Form.Group>

        <Button
          variant="primary"
          type="submit"
          className="me-2"
          disabled={submitting}
        >
          {submitting ? "Entrando..." : "Login"}
        </Button>
        <Button variant="secondary" type="button" className="me-2">
          Registrarse
        </Button>
      </Form>
    </Container>
  );
};

export default LoginPage;
