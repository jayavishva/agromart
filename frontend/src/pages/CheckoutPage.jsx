import React, { useEffect, useMemo, useState } from "react";
import { Container, Row, Col, Card, Button, Alert, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import { toast } from "react-toastify";

import { api } from "../api/client";
import { useCart } from "../state/cart";
import { ImageUploader } from "../components/ImageUploader";

export function CheckoutPage() {
  const { items, total, clear, singleSeller } = useCart();
  const navigate = useNavigate();

  const [creating, setCreating] = useState(false);
  const [order, setOrder] = useState(null);
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const orderItemsPayload = useMemo(
    () => items.map((i) => ({ productId: i.productId, qty: i.qty })),
    [items]
  );

  useEffect(() => {
    if (!items.length) return;
    if (!singleSeller) return;
    setCreating(true);
    api
      .post("/api/orders", { items: orderItemsPayload })
      .then((res) => setOrder(res.data.order))
      .catch((e) => toast.error(e?.response?.data?.message || "Failed to create order"))
      .finally(() => setCreating(false));
  }, [items.length, singleSeller, orderItemsPayload]);

  const submitPaid = async () => {
    if (!order?._id) return;
    if (!screenshotUrl) return toast.error("Upload payment screenshot first");
    setSubmitting(true);
    try {
      const res = await api.post(`/api/orders/${order._id}/payment`, { screenshotUrl });
      setOrder(res.data.order);
      toast.success("Payment submitted. Seller will verify.");
      clear();
      navigate("/dashboard/customer");
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to submit payment");
    } finally {
      setSubmitting(false);
    }
  };

  if (!items.length && !order) {
    return (
      <Container className="py-5">
        <Alert variant="info">Your cart is empty.</Alert>
      </Container>
    );
  }

  if (!singleSeller) {
    return (
      <Container className="py-5">
        <Alert variant="warning">Checkout supports one farmer per order. Please adjust your cart.</Alert>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <Row className="g-3">
        <Col lg={7}>
          <Card className="amz-card">
            <Card.Body>
              <h4 className="mb-2">Order summary</h4>
              {items.map((i) => (
                <div key={i.productId} className="d-flex justify-content-between py-2 border-bottom">
                  <div>
                    <div className="fw-semibold">{i.name}</div>
                    <div className="text-muted small">
                      Qty {i.qty} · ₹{Number(i.price).toFixed(0)}
                    </div>
                  </div>
                  <div className="fw-bold">₹{Number(i.price * i.qty).toFixed(0)}</div>
                </div>
              ))}
              <div className="d-flex justify-content-between pt-3">
                <div className="text-muted">Total</div>
                <div className="fs-5 fw-bold">₹{Number(total).toFixed(0)}</div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={5}>
          <Card className="amz-card">
            <Card.Body>
              <h4 className="mb-2">Pay via UPI (QR)</h4>
              {creating ? (
                <div className="py-4 text-center">
                  <Spinner animation="border" />
                  <div className="text-muted mt-2">Creating your order…</div>
                </div>
              ) : order ? (
                <>
                  <div className="text-muted small mb-2">Farmer UPI ID</div>
                  <div className="fw-semibold mb-3">{order.payment?.upiId || "—"}</div>

                  <div className="d-flex justify-content-center mb-3">
                    <div className="bg-white p-3 rounded">
                      <QRCodeCanvas value={order.payment?.qrPayload || order.payment?.upiId || "upi://pay"} size={220} />
                    </div>
                  </div>

                  <Alert variant="secondary" className="small">
                    Scan the QR in any UPI app and pay. Then click <b>I Paid</b> and upload a screenshot.
                  </Alert>

                  <ImageUploader label="Upload payment screenshot" onUploaded={(url) => setScreenshotUrl(url)} />

                  <div className="d-grid mt-3">
                    <Button variant="warning" onClick={submitPaid} disabled={submitting}>
                      {submitting ? "Submitting…" : "I Paid"}
                    </Button>
                  </div>
                </>
              ) : (
                <Alert variant="danger">Could not create order.</Alert>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

