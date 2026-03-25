import React, { useEffect, useMemo, useState } from "react";
import { Container, Row, Col, Card, Form, Button, Spinner } from "react-bootstrap";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/client";
import { ProductCard } from "./_parts/ProductCard";

const CATEGORIES = ["", "Vegetables", "Fruits", "Grains", "Dairy", "Spices", "Seeds"];

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");

  const queryObject = useMemo(() => {
    const obj = {};
    if (q) obj.q = q;
    if (category) obj.category = category;
    if (location) obj.location = location;
    if (minPrice) obj.minPrice = minPrice;
    if (maxPrice) obj.maxPrice = maxPrice;
    return obj;
  }, [q, category, location, minPrice, maxPrice]);

  const apply = (e) => {
    e.preventDefault();
    const next = new URLSearchParams();
    if (q) next.set("q", q);
    if (category) next.set("category", category);
    if (location) next.set("location", location);
    if (minPrice) next.set("minPrice", minPrice);
    if (maxPrice) next.set("maxPrice", maxPrice);
    if (sort) next.set("sort", sort);
    setSearchParams(next);
  };

  const clear = () => {
    setQ("");
    setCategory("");
    setLocation("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setSearchParams(new URLSearchParams());
  };

  useEffect(() => {
    setLoading(true);
    const params = Object.fromEntries(searchParams.entries());
    api
      .get("/api/products", { params })
      .then((res) => {
        let list = res.data.products || [];
        const s = searchParams.get("sort") || "newest";
        if (s === "price_asc") list = [...list].sort((a, b) => (a.price || 0) - (b.price || 0));
        if (s === "price_desc") list = [...list].sort((a, b) => (b.price || 0) - (a.price || 0));
        setProducts(list);
      })
      .finally(() => setLoading(false));
  }, [searchParams]);

  return (
    <Container fluid className="px-3 py-4">
      <Row className="g-3">
        <Col lg={3}>
          <Card className="amz-card">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between mb-2">
                <h5 className="mb-0">Filters</h5>
                <Button variant="link" size="sm" onClick={clear}>
                  Clear
                </Button>
              </div>
              <Form onSubmit={apply}>
                <Form.Group className="mb-2">
                  <Form.Label className="small text-muted">Search</Form.Label>
                  <Form.Control value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. tomato" />
                </Form.Group>

                <Form.Group className="mb-2">
                  <Form.Label className="small text-muted">Category</Form.Label>
                  <Form.Select value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="">All</option>
                    {CATEGORIES.filter(Boolean).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-2">
                  <Form.Label className="small text-muted">Location</Form.Label>
                  <Form.Control
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Pune"
                  />
                </Form.Group>

                <Row className="g-2">
                  <Col xs={6}>
                    <Form.Group className="mb-2">
                      <Form.Label className="small text-muted">Min ₹</Form.Label>
                      <Form.Control value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
                    </Form.Group>
                  </Col>
                  <Col xs={6}>
                    <Form.Group className="mb-2">
                      <Form.Label className="small text-muted">Max ₹</Form.Label>
                      <Form.Control value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label className="small text-muted">Sort</Form.Label>
                  <Form.Select value={sort} onChange={(e) => setSort(e.target.value)}>
                    <option value="newest">Newest</option>
                    <option value="price_asc">Price: low to high</option>
                    <option value="price_desc">Price: high to low</option>
                  </Form.Select>
                </Form.Group>

                <div className="d-grid">
                  <Button type="submit" variant="warning">
                    Apply
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={9}>
          <div className="d-flex align-items-center justify-content-between mb-2">
            <h4 className="mb-0">Products</h4>
            <div className="text-muted small">{products.length} items</div>
          </div>
          {loading ? (
            <div className="py-5 text-center">
              <Spinner animation="border" />
            </div>
          ) : (
            <Row className="g-3">
              {products.map((p) => (
                <Col key={p._id} xs={12} sm={6} md={4} xl={3}>
                  <ProductCard product={p} />
                </Col>
              ))}
              {!products.length ? <div className="text-muted">No products found for these filters.</div> : null}
            </Row>
          )}
        </Col>
      </Row>
    </Container>
  );
}

