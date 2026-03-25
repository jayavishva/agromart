import React, { useEffect, useMemo, useState } from "react";
import { Container, Row, Col, Card, Spinner, Table, Button, Form, Badge, InputGroup } from "react-bootstrap";
import { toast } from "react-toastify";
import { api } from "../api/client";
import { placeholder, resolveImageSrc } from "../utils/images";

export function ManageProducts() {
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState([]);
  const [rejectReasonById, setRejectReasonById] = useState({});
  const [q, setQ] = useState("");

  const load = () => {
    setLoading(true);
    api
      .get("/api/admin/products/pending")
      .then((res) => setPending(res.data.products || []))
      .catch((e) => toast.error(e?.response?.data?.message || "Failed to load products"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return pending;
    return pending.filter((p) => String(p.name || "").toLowerCase().includes(term) || String(p.location || "").toLowerCase().includes(term));
  }, [pending, q]);

  const approve = async (id) => {
    try {
      await api.post(`/api/admin/approve-product/${id}`);
      toast.success("Approved");
      load();
    } catch (e) {
      toast.error(e?.response?.data?.message || "Approve failed");
    }
  };

  const reject = async (id) => {
    try {
      await api.post(`/api/admin/reject-product/${id}`, { reason: rejectReasonById[id] || "" });
      toast.success("Rejected");
      load();
    } catch (e) {
      toast.error(e?.response?.data?.message || "Reject failed");
    }
  };

  return (
    <Container fluid className="px-3 py-4">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h3 className="mb-0">Manage Products</h3>
        <div className="text-muted small">{pending.length} pending</div>
      </div>

      <Row className="g-3">
        <Col lg={12}>
          <Card className="amz-card">
            <Card.Body>
              <InputGroup className="mb-3" style={{ maxWidth: 520 }}>
                <InputGroup.Text>Search</InputGroup.Text>
                <Form.Control value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or location…" />
              </InputGroup>

              {loading ? (
                <div className="py-5 text-center">
                  <Spinner animation="border" />
                </div>
              ) : (
                <Table responsive hover className="align-middle">
                  <thead>
                    <tr>
                      <th>Image</th>
                      <th>Name</th>
                      <th>Status</th>
                      <th>Price</th>
                      <th>Location</th>
                      <th style={{ width: 260 }}>Reject reason</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((p) => (
                      <tr key={p._id}>
                        <td style={{ width: 84 }}>
                          <img
                            src={resolveImageSrc(p.imageUrl)}
                            alt={p.name}
                            style={{ width: 64, height: 48, objectFit: "cover", borderRadius: 8 }}
                            onError={(e) => {
                              e.currentTarget.src = placeholder;
                            }}
                          />
                        </td>
                        <td className="fw-semibold">{p.name}</td>
                        <td>
                          <Badge bg="warning" text="dark">
                            {p.status || "pending"}
                          </Badge>
                        </td>
                        <td>₹{Number(p.price || 0).toFixed(0)}</td>
                        <td className="text-muted">{p.location || "—"}</td>
                        <td>
                          <Form.Control
                            value={rejectReasonById[p._id] || ""}
                            onChange={(e) => setRejectReasonById((prev) => ({ ...prev, [p._id]: e.target.value }))}
                            placeholder="Optional"
                            size="sm"
                          />
                        </td>
                        <td className="text-end">
                          <Button size="sm" variant="success" className="me-2" onClick={() => approve(p._id)}>
                            Approve
                          </Button>
                          <Button size="sm" variant="outline-danger" onClick={() => reject(p._id)}>
                            Reject
                          </Button>
                        </td>
                      </tr>
                    ))}
                    {!filtered.length ? (
                      <tr>
                        <td colSpan={7} className="text-muted">
                          No pending products.
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

