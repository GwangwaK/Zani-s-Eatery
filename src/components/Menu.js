import React, { useEffect, useMemo, useState, useCallback } from "react";
import { Container, Row, Col } from "react-bootstrap";
import { Fade, Zoom } from "react-awesome-reveal";
import "../styles/Menu.css"; // Create this CSS file for custom styles
import { useCart } from "../context/CartContext";

// Use a public asset as a safe placeholder image
const PlaceholderImage = "/logo.jpg";

// Centralized API base URL for backend integration (ingress-friendly)
const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
const baseOverride = (typeof window !== 'undefined' && window.__ENV && window.__ENV.API_BASE_URL) || process.env.REACT_APP_API_URL;
const isDev = process.env.NODE_ENV !== 'production';
const API_BASE = baseOverride
  ? (baseOverride.startsWith('http')
      ? baseOverride
      : (isDev ? `http://${hostname}:8000${baseOverride}` : `${origin.replace(/\/$/, '')}${baseOverride}`))
  : (isDev ? `http://${hostname}:8000/api` : `${origin}/api`);

// No mock data: products come from backend admin (Django).

// Original card with rating stars and optional popular badge

const RatingIcons = ({ rating }) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  return (
    <div className="rating-icons">
      {[...Array(fullStars)].map((_, i) => (
        <i key={`full-${i}`} className="fas fa-star text-warning"></i>
      ))}
      {hasHalfStar && <i className="fas fa-star-half-alt text-warning"></i>}
      {[...Array(emptyStars)].map((_, i) => (
        <i key={`empty-${i}`} className="far fa-star text-warning"></i>
      ))}
      <span className="ml-2">{rating.toFixed(1)}</span>
    </div>
  );
};

const MenuCard = ({
  id,
  image,
  title,
  paragraph,
  price,
  rating,
  popular,
  qty,
  onQtyChange,
  onAdd,
  variants,
  extras,
  selectedVariantId,
  onVariantChange,
  selectedExtras,
  onExtrasChange,
  computedPrice,
}) => {
  return (
    <Col lg={3} md={6} sm={12} className="mb-4">
      <Zoom triggerOnce>
        <div className="menu-card">
          {popular && <div className="popular-badge">Chef's Choice</div>}
          <div className="menu-card-img-container">
            <img
              src={image || PlaceholderImage}
              alt={title}
              className="menu-card-img"
              onError={(e) => { e.currentTarget.src = PlaceholderImage; e.currentTarget.onerror = null; }}
            />
          </div>
          <div className="menu-card-body">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h5 className="menu-card-title">{title}</h5>
              <span className="menu-card-price">R{(computedPrice ?? price).toFixed(2)}</span>
            </div>
            <RatingIcons rating={rating} />
            <p className="menu-card-text">{paragraph}</p>
            {!!variants?.length && (
              <div className="mb-2">
                <label htmlFor={`variant-${id}`} className="form-label mb-1">Size/Variant</label>
                <select
                  id={`variant-${id}`}
                  className="form-select"
                  value={selectedVariantId || ''}
                  onChange={(e) => onVariantChange(id, e.target.value ? Number(e.target.value) : null)}
                >
                  <option value="">Default</option>
                  {variants.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} {v.price_delta !== 0 ? `( ${v.price_delta > 0 ? '+' : ''}R${Math.abs(v.price_delta).toFixed(2)} )` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {!!extras?.length && (
              <div className="mb-2">
                <div className="form-label mb-1">Extras</div>
                {extras.map((ex) => {
                  const checked = !!selectedExtras?.includes(ex.id);
                  const labelDelta = ex.price_delta !== 0 ? ` ( ${ex.price_delta > 0 ? '+' : ''}R${Math.abs(ex.price_delta).toFixed(2)} )` : '';
                  return (
                    <div key={ex.id} className="form-check">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        id={`extra-${id}-${ex.id}`}
                        checked={checked}
                        onChange={(e) => onExtrasChange(id, ex.id, e.target.checked)}
                      />
                      <label className="form-check-label" htmlFor={`extra-${id}-${ex.id}`}>
                        {ex.name}{labelDelta}
                      </label>
                    </div>
                  );
                })}
              </div>
            )}
            <div className="menu-card-footer d-flex justify-content-between align-items-center">
              <div className="qty-group" aria-label={`Select quantity for ${title}`}>
                <button className="menu-card-btn qty-btn" onClick={() => onQtyChange(id, Math.max(1, (qty || 1) - 1))} aria-label="Decrease quantity">-</button>
                <span className="menu-card-text">Qty: {qty || 1}</span>
                <button className="menu-card-btn qty-btn" onClick={() => onQtyChange(id, (qty || 1) + 1)} aria-label="Increase quantity">+</button>
              </div>
              <button
                className="menu-card-btn"
                onClick={() => onAdd({ id, title, price: computedPrice ?? price, image, qty: qty || 1 })}
              >
                Add to Order <i className="fas fa-plus ml-2"></i>
              </button>
            </div>
          </div>
        </div>
      </Zoom>
    </Col>
  );
};

function Menu() {
  const { addItem } = useCart();
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retrying, setRetrying] = useState(false);
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState("popular"); // popular | price_asc | price_desc | name
  const [quantities, setQuantities] = useState({});
  const [selectedVariants, setSelectedVariants] = useState({}); // { [productId]: variantId|null }
  const [selectedExtras, setSelectedExtras] = useState({}); // { [productId]: number[] }

  const fetchProducts = async (controller) => {
    try {
      const res = await fetch(`${API_BASE}/products/`, {
        signal: controller?.signal,
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const mapped = data.map((p) => ({
        id: Number(p.id),
        // Prefer uploaded image from admin (absolute if relative), fallback to legacy image_url, then placeholder
        image: absolutizeImage(p.image) || p.image_url || PlaceholderImage,
        title: p.name,
        paragraph: p.description || "",
        rating: Number(p.average_rating || 0),
        price: Number(p.price),
        popular: Number(p.average_rating || 0) >= 4.5,
        category: p.category || null,
        variants: Array.isArray(p.variants) ? p.variants : [],
        extras: Array.isArray(p.extras) ? p.extras : [],
      }));
      setItems(mapped);
      // Initialize quantities to 1 for each item
      const qInit = {};
      mapped.forEach((m) => { qInit[m.id] = 1; });
      setQuantities(qInit);
      // Initialize variant/extras selections
      const vInit = {}; const eInit = {};
      mapped.forEach((m) => { vInit[m.id] = null; eInit[m.id] = []; });
      setSelectedVariants(vInit);
      setSelectedExtras(eInit);
      setError("");
    } catch (err) {
      setError("Unable to load menu. Please try again later.");
      setItems([]);
    }
  };

  const fetchCategories = async (controller) => {
    try {
      const res = await fetch(`${API_BASE}/categories/`, {
        signal: controller?.signal,
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const active = data.filter((c) => c.is_active);
      setCategories(active);
    } catch (err) {
      // Non-fatal if categories fail; tabs will fall back to All
      setCategories([]);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([fetchProducts(controller), fetchCategories(controller)])
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  const retryLoad = () => {
    setRetrying(true);
    setLoading(true);
    setError("");
    const controller = new AbortController();
    fetchProducts(controller).finally(() => {
      setLoading(false);
      setRetrying(false);
    });
  };

  const handleAdd = (item) => {
    const pid = item.id;
    const qtySel = quantities[pid] || item.qty || 1;
    const variantId = selectedVariants[pid] || null;
    const exIds = selectedExtras[pid] || [];
    const variantLabel = variantId ? (item.variants || []).find((v) => v.id === variantId)?.name || null : null;
    const extrasLabels = (item.extras || [])
      .filter((ex) => exIds.includes(ex.id))
      .map((ex) => ex.name);
    const compositeId = `${pid}:${variantId ?? 'base'}:${exIds.length ? exIds.sort().join('-') : 'none'}`;
    addItem({ id: compositeId, title: item.title, price: computePrice(item), image: item.image, qty: qtySel, productId: pid, variantId, extrasIds: exIds, variantLabel, extrasLabels });
  };

  const onQtyChange = (id, qty) => {
    setQuantities((prev) => ({ ...prev, [id]: qty }));
  };

  const onVariantChange = (id, variantId) => {
    setSelectedVariants((prev) => ({ ...prev, [id]: variantId }));
  };

  const onExtrasChange = (id, extraId, checked) => {
    setSelectedExtras((prev) => {
      const current = prev[id] || [];
      const next = checked ? [...current, extraId] : current.filter((e) => e !== extraId);
      return { ...prev, [id]: next };
    });
  };

  const computePrice = useCallback((item) => {
    const base = Number(item.price) || 0;
    const variantId = selectedVariants[item.id] || null;
    const vDelta = variantId ? Number((item.variants || []).find((v) => v.id === variantId)?.price_delta || 0) : 0;
    const exIds = selectedExtras[item.id] || [];
    const eDelta = (item.extras || [])
      .filter((ex) => exIds.includes(ex.id))
      .reduce((sum, ex) => sum + Number(ex.price_delta || 0), 0);
    return base + vDelta + eDelta;
  }, [selectedVariants, selectedExtras]);

  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    // Category filter
    const byCategory = selectedCategory === 'all'
      ? items
      : items.filter((i) => i.category && (i.category.slug === selectedCategory || i.category.id === selectedCategory));

    const filtered = q
      ? items.filter((i) =>
          i.title.toLowerCase().includes(q) ||
          (i.paragraph || "").toLowerCase().includes(q)
        )
      : byCategory;

    const sorted = [...filtered].sort((a, b) => {
      switch (sortKey) {
        case "price_asc":
          return computePrice(a) - computePrice(b);
        case "price_desc":
          return computePrice(b) - computePrice(a);
        case "name":
          return a.title.localeCompare(b.title);
        case "popular":
        default:
          // Sort by rating desc, then by id
          if (b.rating !== a.rating) return b.rating - a.rating;
          return String(a.id).localeCompare(String(b.id));
      }
    });
    return sorted;
  }, [items, query, sortKey, selectedCategory, computePrice]);

  return (
    <section className="menu-section">
      <Container>
        <Fade direction="down" triggerOnce>
          <Row>
            <Col lg={{ span: 8, offset: 2 }} className="text-center mb-5">
              <h2 className="section-title">OUR DELICIOUS MENU</h2>
              <div className="title-divider"></div>
              <p className="section-subtitle">
                We serve the finest meals in town. Enjoy our carefully crafted
                menu prepared with love and the freshest ingredients.
              </p>
            </Col>
          </Row>
        </Fade>

        {/* Debonairs-like filter & sort bar */}
        {!loading && !error && (
          <Row className="justify-content-center mb-4">
            <Col lg={{ span: 10 }}>
              <div className="menu-card p-3 d-flex flex-wrap align-items-center gap-2">
                <input
                  type="text"
                  className="form-control me-2"
                  style={{ maxWidth: "360px" }}
                  placeholder="Search menu…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search menu items"
                />
                <div className="d-flex align-items-center gap-2 ms-2 flex-wrap" role="tablist" aria-label="Categories">
                  {[{ id: 'all', name: 'All', slug: 'all' }, ...categories].map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      role="tab"
                      className={`btn btn-sm ${selectedCategory === c.slug ? 'order_now' : 'btn-outline-secondary'}`}
                      onClick={() => setSelectedCategory(c.slug)}
                      aria-selected={selectedCategory === c.slug}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
                <div className="ms-auto d-flex align-items-center gap-2">
                  <label htmlFor="sortKey" className="me-2 mb-0">Sort:</label>
                  <select
                    id="sortKey"
                    className="form-select"
                    style={{ width: "200px" }}
                    value={sortKey}
                    onChange={(e) => setSortKey(e.target.value)}
                    aria-label="Sort menu items"
                  >
                    <option value="popular">Most Popular</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="name">Name A–Z</option>
                  </select>
                </div>
              </div>
            </Col>
          </Row>
        )}

        {loading ? (
          <>
            <Row className="justify-content-center mb-3">
              <Col lg={{ span: 8 }} className="text-center">
                <div className="loading-spinner" aria-label="Loading products" />
                <p className="loading-text mt-2">Loading menu…</p>
              </Col>
            </Row>
            <Row className="justify-content-center justify-content-lg-start">
              {[...Array(8)].map((_, i) => (
                <Col key={i} lg={3} md={6} sm={12} className="mb-4">
                  <div className="menu-card skeleton-card">
                    <div className="skeleton-img" />
                    <div className="menu-card-body">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <div className="skeleton-line w-50" />
                        <div className="skeleton-line w-25" />
                      </div>
                      <div className="skeleton-line w-75 mb-2" />
                      <div className="skeleton-line w-100 mb-2" />
                      <div className="skeleton-line w-40" />
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          </>
        ) : error ? (
          <Row className="justify-content-center">
            <Col lg={{ span: 8 }} className="text-center">
              <div className="menu-card p-3">
                <p className="text-danger mb-3">{error}</p>
                <button className="btn order_now" onClick={retryLoad} disabled={retrying}>
                  {retrying ? "Retrying…" : "Try Again"}
                </button>
              </div>
            </Col>
          </Row>
        ) : items.length === 0 ? (
          <Row className="justify-content-center">
            <Col lg={{ span: 8 }} className="text-center">
              <p>No items yet. Add products in the admin to display here.</p>
            </Col>
          </Row>
        ) : (
          <Row className="justify-content-center justify-content-lg-start">
            {filteredAndSorted.map((item) => (
              <MenuCard
                key={item.id}
                id={item.id}
                image={item.image}
                title={item.title}
                paragraph={item.paragraph}
                price={item.price}
                rating={item.rating}
                popular={item.popular}
                qty={quantities[item.id] || 1}
                onQtyChange={onQtyChange}
                onAdd={handleAdd}
                variants={item.variants}
                extras={item.extras}
                selectedVariantId={selectedVariants[item.id] || null}
                onVariantChange={onVariantChange}
                selectedExtras={selectedExtras[item.id] || []}
                onExtrasChange={onExtrasChange}
                computedPrice={computePrice(item)}
              />
            ))}
          </Row>
        )}
      </Container>
    </section>
  );
}

export default Menu;
// Derive API origin for absolutizing relative media URLs (e.g., /media/products/...)
const API_ORIGIN = (() => {
  try {
    return API_BASE.startsWith('http') ? new URL(API_BASE).origin : origin;
  } catch {
    return origin;
  }
})();

const absolutizeImage = (img) => {
  if (!img) return undefined;
  // If already absolute (http/https), return as-is
  if (/^https?:\/\//i.test(img)) {
    try {
      const u = new URL(img);
      // Avoid external Unsplash host which may be blocked; use local placeholder
      if (u.hostname === 'images.unsplash.com') return PlaceholderImage;
    } catch {}
    return img;
  }
  // Ensure it starts with a single slash
  const path = img.startsWith('/') ? img : `/${img}`;
  return `${API_ORIGIN}${path}`;
};
