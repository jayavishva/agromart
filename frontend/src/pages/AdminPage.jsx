import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Spinner, Table, Button, Form, Badge } from "react-bootstrap";
import { api } from "../api/client";
import { toast } from "react-toastify";
import { placeholder, resolveImageSrc } from "../utils/images";

export function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [pending, setPending] = useState([]);
  const [rejectReasonById, setRejectReasonById] = useState({});

  const loadAll = () => {
    setLoading(true);
    Promise.all([
      api.get("/api/admin/users"),
      api.get("/api/admin/products"),
      api.get("/api/admin/orders"),
      api.get("/api/admin/products/pending")
    ])
      .then(([u, p, o, pen]) => {
        setUsers(u.data.users || []);
        setProducts(p.data.products || []);
        setOrders(o.data.orders || []);
        setPending(pen.data.products || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const approve = async (id) => {
    try {
      await api.post(`/api/admin/products/${id}/approve`);
      toast.success("Approved");
      loadAll();
    } catch (e) {
      toast.error(e?.response?.data?.message || "Approve failed");
    }
  };

  const reject = async (id) => {
    try {
      await api.post(`/api/admin/products/${id}/reject`, { reason: rejectReasonById[id] || "" });
      toast.success("Rejected");
      loadAll();
    } catch (e) {
      toast.error(e?.response?.data?.message || "Reject failed");
    }
  };

  return (
    <Container fluid className="px-3 py-4">
      <h3 className="mb-3">Admin Panel</h3>
      {loading ? (
        <div className="py-5 text-center">
          <Spinner animation="border" />
        </div>
      ) : (
        <Row className="g-3">
          <Col lg={12}>
            <Card className="amz-card">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">Pending product approvals</h5>
                  <div className="text-muted small">{pending.length} pending</div>
                </div>
                <div className="mt-3">
                  <Table responsive hover className="align-middle">
                    <thead>
                      <tr>
                        <th>Image</th>
                        <th>Name</th>
                        <th>Status</th>
                        <th>Price</th>
                        <th>Location</th>
                        <th style={{ width: 260 }}>Reject reason</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {pending.map((p) => (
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
                      {!pending.length ? (
                        <tr>
                          <td colSpan={7} className="text-muted">
                            No pending products.
                          </td>
                        </tr>
                      ) : null}
                    </tbody>
                  </Table>
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={4}>
            <Card className="amz-card">
              <Card.Body>
                <h5>Users</h5>
                <Table size="sm" responsive>
                  <thead>
                    <tr>
                      <th>Email</th>
                      <th>Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id}>
                        <td>{u.email}</td>
                        <td>{u.role}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={4}>
            <Card className="amz-card">
              <Card.Body>
                <h5>Products</h5>
                <Table size="sm" responsive>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Status</th>
                      <th>₹</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.slice(0, 20).map((p) => (
                      <tr key={p._id}>
                        <td>{p.name}</td>
                        <td className="text-muted small">{p.status || "pending"}</td>
                        <td>{Number(p.price || 0).toFixed(0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                <div className="text-muted small">Showing first 20 products.</div>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={4}>
            <Card className="amz-card">
              <Card.Body>
                <h5>Orders</h5>
                <Table size="sm" responsive>
                  <thead>
                    <tr>
                      <th>Status</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 20).map((o) => (
                      <tr key={o._id}>
                        <td>{o.status}</td>
                        <td>₹{Number(o.totalAmount || 0).toFixed(0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                <div className="text-muted small">Showing first 20 orders.</div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </Container>
  );
}

