import React, { useEffect, useMemo, useState } from "react";
import { Container, Row, Col, Card, Button, Form, Badge, Spinner, Table, Modal } from "react-bootstrap";
import { toast } from "react-toastify";

import { api } from "../api/client";
import { ImageUploader } from "../components/ImageUploader";
import { useAuth } from "../state/auth";

function statusVariant(status) {
  if (status === "paid") return "success";
  if (status === "payment_submitted") return "warning";
  if (status === "delivered") return "primary";
  return "secondary";
}

export function SellerDashboard() {
  const { user } = useAuth();
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: "",
    price: "",
    description: "",
    category: "Vegetables",
    quantity: "",
    location: "",
    imageUrl: ""
  });

  const resetForm = () =>
    setForm({
      name: "",
      price: "",
      description: "",
      category: "Vegetables",
      quantity: "",
      location: "",
      imageUrl: ""
    });

  const openNew = () => {
    setEditing(null);
    resetForm();
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name || "",
      price: p.price ?? "",
      description: p.description || "",
      category: p.category || "General",
      quantity: p.quantity ?? "",
      location: p.location || "",
      imageUrl: p.imageUrl || ""
    });
    setShowModal(true);
  };

  const loadProducts = () => {
    setLoadingProducts(true);
    api
      .get("/api/products", { params: { mine: "1" } })
      .then((res) => setProducts(res.data.products || []))
      .finally(() => setLoadingProducts(false));
  };

  const loadOrders = () => {
    setLoadingOrders(true);
    api
      .get("/api/farmer/orders")
      .then((res) => setOrders(res.data.orders || []))
      .catch(() => api.get("/api/orders/seller").then((res) => setOrders(res.data.orders || [])))
      .finally(() => setLoadingOrders(false));
  };

  useEffect(() => {
    loadProducts();
    loadOrders();
  }, []);

  const myProducts = useMemo(() => {
    const myId = user?._id;
    if (!myId) return products;
    return products.filter((p) => String(p.sellerId) === String(myId));
  }, [products, user?._id]);

  const saveProduct = async () => {
    const payload = {
      ...form,
      price: Number(form.price),
      quantity: Number(form.quantity)
    };
    if (!payload.name || !Number.isFinite(payload.price) || !Number.isFinite(payload.quantity)) {
      return toast.error("Name, price, and quantity are required");
    }

    try {
      if (editing?._id) {
        await api.put(`/api/products/${editing._id}`, payload);
        toast.success("Product updated");
      } else {
        await api.post("/api/products", payload);
        toast.success("Product created");
      }
      setShowModal(false);
      loadProducts();
    } catch (e) {
      toast.error(e?.response?.data?.message || "Save failed");
    }
  };

  const deleteProduct = async (p) => {
    if (!confirm(`Delete ${p.name}?`)) return;
    try {
      await api.delete(`/api/products/${p._id}`);
      toast.success("Deleted");
      loadProducts();
    } catch (e) {
      toast.error(e?.response?.data?.message || "Delete failed");
    }
  };

  const markPaid = async (orderId) => {
    try {
      const res = await api.post(`/api/orders/${orderId}/mark-paid`);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? res.data.order : o)));
      toast.success("Marked as paid");
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed");
    }
  };

  const markDelivered = async (orderId) => {
    try {
      const res = await api.post(`/api/orders/${orderId}/mark-delivered`);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? res.data.order : o)));
      toast.success("Marked as delivered");
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed");
    }
  };

  return (
    <Container fluid className="px-3 py-4">
      <Row className="g-3">
        <Col lg={7}>
          <Card className="amz-card">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h3 className="mb-0">My Products</h3>
                <Button variant="warning" onClick={openNew}>
                  <i className="bi bi-plus-lg me-1" />
                  Add product
                </Button>
              </div>

              {loadingProducts ? (
                <div className="py-5 text-center">
                  <Spinner animation="border" />
                </div>
              ) : (
                <Table responsive hover className="align-middle">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Qty</th>
                      <th>Location</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {myProducts.map((p) => (
                      <tr key={p._id}>
                        <td className="fw-semibold">{p.name}</td>
                        <td>{p.category}</td>
                        <td>₹{Number(p.price || 0).toFixed(0)}</td>
                        <td>{p.quantity ?? 0}</td>
                        <td>{p.location}</td>
                        <td className="text-end">
                          <Button size="sm" variant="outline-dark" className="me-2" onClick={() => openEdit(p)}>
                            Edit
                          </Button>
                          <Button size="sm" variant="outline-danger" onClick={() => deleteProduct(p)}>
                            Delete
                          </Button>
                        </td>
                      </tr>
                    ))}
                    {!myProducts.length ? (
                      <tr>
                        <td colSpan={6} className="text-muted">
                          No products yet.
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col lg={5}>
          <Card className="amz-card">
            <Card.Body>
              <h3 className="mb-3">Orders Received</h3>
              {loadingOrders ? (
                <div className="py-5 text-center">
                  <Spinner animation="border" />
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {orders.map((o) => (
                    <Card key={o._id} className="border-0 bg-light">
                      <Card.Body>
                        <div className="d-flex justify-content-between">
                          <div>
                            <div className="fw-semibold">Order #{String(o._id).slice(-6).toUpperCase()}</div>
                            <div className="text-muted small">{new Date(o.createdAt).toLocaleString()}</div>
                          </div>
                          <div className="text-end">
                            <Badge bg={statusVariant(o.status)}>{o.status}</Badge>
                            <div className="fw-bold mt-1">₹{Number(o.totalAmount || 0).toFixed(0)}</div>
                          </div>
                        </div>

                        <div className="mt-2 small">
                          {o.items?.map((it) => (
                            <div key={it.productId}>
                              {it.nameSnapshot} × {it.qty}
                            </div>
                          ))}
                        </div>

                        {o.payment?.screenshotUrl ? (
                          <div className="mt-2">
                            <a href={o.payment.screenshotUrl} target="_blank" rel="noreferrer">
                              View payment screenshot
                            </a>
                          </div>
                        ) : (
                          <div className="text-muted small mt-2">No payment screenshot yet.</div>
                        )}

                        <div className="d-flex gap-2 mt-3">
                          <Button
                            size="sm"
                            variant="warning"
                            onClick={() => markPaid(o._id)}
                            disabled={o.status === "paid" || o.status === "delivered" || !o.payment?.screenshotUrl}
                          >
                            Mark Paid
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-dark"
                            onClick={() => markDelivered(o._id)}
                            disabled={o.status !== "paid"}
                          >
                            Mark Delivered
                          </Button>
                        </div>
                      </Card.Body>
                    </Card>
                  ))}
                  {!orders.length ? <div className="text-muted">No orders yet.</div> : null}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Modal show={showModal} onHide={() => setShowModal(false)} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{editing ? "Edit product" : "Add product"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row className="g-3">
            <Col md={7}>
              <Form.Group className="mb-2">
                <Form.Label>Name</Form.Label>
                <Form.Control value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </Form.Group>
              <Row className="g-2">
                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label>Price (₹)</Form.Label>
                    <Form.Control
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      type="number"
                      min={0}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-2">
                    <Form.Label>Quantity</Form.Label>
                    <Form.Control
                      value={form.quantity}
                      onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                      type="number"
                      min={0}
                    />
                  </Form.Group>
                </Col>
              </Row>
              <Form.Group className="mb-2">
                <Form.Label>Category</Form.Label>
                <Form.Control value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label>Location</Form.Label>
                <Form.Control value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label>Image URL</Form.Label>
                <Form.Control
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="(auto-filled after upload)"
                />
              </Form.Group>
            </Col>
            <Col md={5}>
              <ImageUploader label="Upload product image" onUploaded={(url) => setForm({ ...form, imageUrl: url })} />
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button variant="warning" onClick={saveProduct}>
            Save
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}

