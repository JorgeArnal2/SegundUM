import { useState, useRef, useEffect } from "react";
import { Container, Form, Button, Alert, Row, Col } from "react-bootstrap";
import { useNavigate, Link } from "react-router-dom";
import "./RegisterPage.css";

const ESTADO_INICIAL = {
  nombre: "",
  apellidos: "",
  fechaNacimiento: "",
  telefono: "",
  email: "",
  password: "",
  confirmPassword: "",
};

const RegisterPage = () => {
  const [formData, setFormData] = useState(ESTADO_INICIAL);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const confirmPasswordRef = useRef(null);
  const navigate = useNavigate();

  const fechaMaxima = new Date().toISOString().split("T")[0];

  useEffect(() => {
    const inputConfirm = confirmPasswordRef.current;
    if (!inputConfirm) return;

    if (
      formData.confirmPassword &&
      formData.password !== formData.confirmPassword
    ) {
      inputConfirm.setCustomValidity("Las claves no coinciden.");
    } else {
      inputConfirm.setCustomValidity("");
    }
  }, [formData.password, formData.confirmPassword]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleReset = () => {
    setFormData(ESTADO_INICIAL);
    setError("");
    if (confirmPasswordRef.current) {
      confirmPasswordRef.current.setCustomValidity("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!event.currentTarget.checkValidity()) {
      event.currentTarget.reportValidity();
      return;
    }

    setSubmitting(true);

    const payload = {
      nombre: formData.nombre.trim(),
      apellidos: formData.apellidos.trim(),
      email: formData.email.trim(),
      clave: formData.password,
      fechaNacimiento: formData.fechaNacimiento,
      telefono: formData.telefono.trim(),
    };

    try {
      const response = await fetch("/api/usuarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const text = await response.text();
        if (text && text.toLowerCase().includes("ya existe")) {
          throw new Error(
            "Ya existe una cuenta registrada con ese correo electrónico.",
          );
        }
        throw new Error(
          "No se pudo completar el registro. Revisa los datos e inténtalo de nuevo.",
        );
      }

      navigate("/login", {
        replace: true,
        state: {
          successMessage:
            "Cuenta creada correctamente. Ya puedes iniciar sesión.",
          email: formData.email.trim(),
        },
      });
    } catch (err) {
      setError(err.message || "Error al conectar con el servidor.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="my-4" style={{ maxWidth: "600px" }}>
      <Form
        onSubmit={handleSubmit}
        onReset={handleReset}
        className="register-form p-4 p-md-5 bg-light border rounded shadow-sm"
      >
        <h2 className="mb-1">Crear cuenta</h2>
        <p className="text-muted small mb-4">
          Todos los campos marcados con * son obligatorios.
        </p>

        {error && <Alert variant="danger">{error}</Alert>}

        <fieldset className="border rounded p-3 mb-4 bg-white">
          <legend className="float-none w-auto px-2 fs-6 fw-semibold text-secondary">
            Datos personales
          </legend>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="registerNombre">
                <Form.Label>Nombre *</Form.Label>
                <Form.Control
                  type="text"
                  name="nombre"
                  placeholder="Nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  autoComplete="given-name"
                  autoFocus
                  required
                  minLength={2}
                  maxLength={50}
                  pattern="[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+([ '\-][A-Za-zÁÉÍÓÚáéíóúÑñÜü]+)*"
                  title="Introduce solo letras (entre 2 y 50 caracteres, sin espacios al principio ni al final)."
                />
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group className="mb-3" controlId="registerApellidos">
                <Form.Label>Apellidos *</Form.Label>
                <Form.Control
                  type="text"
                  name="apellidos"
                  placeholder="Apellidos"
                  value={formData.apellidos}
                  onChange={handleChange}
                  autoComplete="family-name"
                  required
                  minLength={2}
                  maxLength={80}
                  pattern="[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+([ '\-][A-Za-zÁÉÍÓÚáéíóúÑñÜü]+)*"
                  title="Introduce tus apellidos usando solo letras y espacios (entre 2 y 80 caracteres)."
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3 mb-md-0" controlId="registerFecha">
                <Form.Label>Fecha de nacimiento *</Form.Label>
                <Form.Control
                  type="date"
                  name="fechaNacimiento"
                  value={formData.fechaNacimiento}
                  onChange={handleChange}
                  autoComplete="bday"
                  required
                  min="1900-01-01"
                  max={fechaMaxima}
                />
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group className="mb-0" controlId="registerTelefono">
                <Form.Label>Teléfono *</Form.Label>
                <Form.Control
                  type="tel"
                  name="telefono"
                  placeholder="600111222"
                  value={formData.telefono}
                  onChange={handleChange}
                  autoComplete="tel-national"
                  inputMode="numeric"
                  required
                  minLength={9}
                  maxLength={9}
                  pattern="[0-9]{9}"
                  title="Introduce un número de teléfono válido de 9 dígitos sin espacios."
                />
                <Form.Text muted>9 dígitos, sin espacios ni prefijo.</Form.Text>
              </Form.Group>
            </Col>
          </Row>
        </fieldset>

        <fieldset className="border rounded p-3 mb-4 bg-white">
          <legend className="float-none w-auto px-2 fs-6 fw-semibold text-secondary">
            Datos de acceso
          </legend>

          <Form.Group className="mb-3" controlId="registerEmail">
            <Form.Label>Correo electrónico *</Form.Label>
            <Form.Control
              type="email"
              name="email"
              placeholder="ejemplo@correo.com"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
              maxLength={100}
              pattern="[^\s@]+@[^\s@]+\.[^\s@]+"
              title="Introduce un correo electrónico válido (ejemplo@dominio.com)."
            />
          </Form.Group>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3 mb-md-0" controlId="registerPassword">
                <Form.Label>Clave *</Form.Label>
                <Form.Control
                  type="password"
                  name="password"
                  placeholder="Mínimo 6 caracteres"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  maxLength={64}
                  pattern="(?=.*[A-Za-z])(?=.*\d).{6,64}"
                  title="Debe tener al menos 6 caracteres e incluir al menos una letra y un número."
                />
                <Form.Text muted>
                  Mínimo 6 caracteres con al menos una letra y un número.
                </Form.Text>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group className="mb-0" controlId="registerConfirmPassword">
                <Form.Label>Repetir clave *</Form.Label>
                <Form.Control
                  ref={confirmPasswordRef}
                  type="password"
                  name="confirmPassword"
                  placeholder="Repite tu clave"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  maxLength={64}
                />
              </Form.Group>
            </Col>
          </Row>
        </fieldset>

        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div className="d-flex gap-2">
            <Button variant="primary" type="submit" disabled={submitting}>
              {submitting ? "Creando cuenta..." : "Registrarse"}
            </Button>
            <Button
              variant="outline-secondary"
              type="reset"
              disabled={submitting}
            >
              Limpiar
            </Button>
          </div>
          <Link to="/login" className="text-decoration-none">
            ¿Ya tienes cuenta? Inicia sesión
          </Link>
        </div>
      </Form>
    </Container>
  );
};

export default RegisterPage;
