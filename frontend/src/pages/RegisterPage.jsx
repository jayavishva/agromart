import React, { useState } from "react";
import { Container, Card, Form, Button, Row, Col } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { api } from "../api/client";
import { useAuth } from "../state/auth";

export function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("customer");
  const [upiId, setUpiId] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { name, email, password, role, upiId: role === "farmer" ? upiId : "" };
      const res = await api.post("/api/auth/register", payload);
      login(res.data);
      toast.success("Account created");
      navigate("/");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-5" style={{ maxWidth: 760 }}>
      <Card className="amz-card">
        <Card.Body className="p-4">
          <h3 className="mb-3">Create account</h3>
          <Form onSubmit={submit}>
            <Row className="g-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Name</Form.Label>
                  <Form.Control value={name} onChange={(e) => setName(e.target.value)} required />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Email</Form.Label>
                  <Form.Control value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Password</Form.Label>
                  <Form.Control
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    type="password"
                    minLength={6}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Role</Form.Label>
                  <Form.Select value={role} onChange={(e) => setRole(e.target.value)}>
                    <option value="customer">Customer</option>
                    <option value="farmer">Farmer</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              {role === "farmer" ? (
                <Col md={12}>
                  <Form.Group>
                    <Form.Label>Farmer UPI ID</Form.Label>
                    <Form.Control
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="e.g. farmer@upi"
                      required
                    />
                  </Form.Group>
                </Col>
              ) : null}
              <Col md={12}>
                <div className="d-grid">
                  <Button type="submit" variant="warning" disabled={loading}>
                    {loading ? "Creating…" : "Register"}
                  </Button>
                </div>
              </Col>
            </Row>
          </Form>
          <div className="text-muted small mt-3">
            Already have an account? <Link to="/login">Login</Link>.
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
}

