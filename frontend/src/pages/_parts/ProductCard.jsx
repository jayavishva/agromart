import React from "react";
import { Card, Button, Badge } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useCart } from "../../state/cart";
import { toast } from "react-toastify";
import { placeholder, resolveImageSrc } from "../../utils/images";

export function ProductCard({ product }) {
  const { addItem } = useCart();
  const img = resolveImageSrc(product.imageUrl);

  return (
    <Card className="amz-card h-100">
      <div style={{ background: "#fff" }}>
        <img
          src={img}
          alt={product.name}
          style={{ width: "100%", height: 190, objectFit: "cover", borderTopLeftRadius: 12, borderTopRightRadius: 12 }}
          onError={(e) => {
            e.currentTarget.src = placeholder;
          }}
        />
      </div>
      <Card.Body className="d-flex flex-column">
        <div className="d-flex align-items-center justify-content-between mb-1">
          <Badge bg="secondary">{product.category || "General"}</Badge>
          {product.location ? <span className="text-muted small">{product.location}</span> : null}
        </div>
        <Card.Title className="fs-6 mb-1 text-truncate-2">{product.name}</Card.Title>
        <div className="text-muted small text-truncate-2 mb-2">{product.description || "Fresh product"}</div>
        <div className="mt-auto">
          <div className="d-flex align-items-center justify-content-between mb-2">
            <div className="fw-bold">₹{Number(product.price || 0).toFixed(0)}</div>
            <div className="text-muted small">Stock: {product.quantity ?? 0}</div>
          </div>
          <div className="d-grid gap-2">
            <Button
              variant="warning"
              onClick={() => {
                addItem(product, 1);
                toast.success("Added to cart");
              }}
              disabled={(product.quantity ?? 0) <= 0}
            >
              Add to Cart
            </Button>
            <Button as={Link} to={`/products/${product._id}`} variant="outline-dark">
              View Details
            </Button>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}

