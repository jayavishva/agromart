import React, { useState } from "react";
import { Container, Card, Form, Button } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { api } from "../api/client";
import { useAuth } from "../state/auth";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/api/auth/login", { email, password });
      login(res.data);
      toast.success("Logged in");
      navigate("/");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-5" style={{ maxWidth: 520 }}>
      <Card className="amz-card">
        <Card.Body className="p-4">
          <h3 className="mb-3">Login</h3>
          <Form onSubmit={submit}>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
            </Form.Group>
            <div className="d-grid">
              <Button type="submit" variant="warning" disabled={loading}>
                {loading ? "Signing in…" : "Login"}
              </Button>
            </div>
          </Form>
          <div className="text-muted small mt-3">
            New here? <Link to="/register">Create an account</Link>.
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
}

