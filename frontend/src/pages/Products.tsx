import { useEffect, useMemo, useState } from 'react'

interface Product {
  id: number
  product_id: string
  name: string
  category?: string
  description?: string
  cost_price: number
  selling_price: number
  stock_available: number
  units_sold: number
  customer_rating?: number
  demand_forecast?: number
  optimized_price?: number
}

export default function Products() {
  const [items, setItems] = useState<Product[]>([])
  const [filters, setFilters] = useState({ name: '', category: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const [showDemandForecast, setShowDemandForecast] = useState(false)
  const [selectedProducts, setSelectedProducts] = useState<Set<number>>(new Set())
  const [editProd, setEditProd] = useState<Partial<Product> & { id?: number }>({})
  const [newProd, setNewProd] = useState<Partial<Product>>({
    product_id: '', name: '', category: '', description: '', cost_price: 0, selling_price: 0, stock_available: 0, units_sold: 0
  })
  const [withForecast, setWithForecast] = useState(false)

  // Roles
  const roles = useMemo(() => JSON.parse(localStorage.getItem('roles') || '[]') as string[], [])
  const isAdmin = roles.includes('admin')
  const isSupplier = roles.includes('supplier')
  const isBuyerOnly = roles.includes('buyer') && !isAdmin && !isSupplier

  // Selected products data
  const selectedProductsData = useMemo(
    () => items.filter(item => selectedProducts.has(item.id)),
    [items, selectedProducts]
  )

  // Categories
  const categories = useMemo(
    () => Array.from(new Set(items.map(i => i.category).filter(Boolean))) as string[],
    [items]
  )

  // Filtered items
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const nameMatch = !filters.name || item.name.toLowerCase().includes(filters.name.toLowerCase())
      const categoryMatch = !filters.category || item.category === filters.category
      return nameMatch && categoryMatch
    })
  }, [items, filters])

  // All selected
  const allSelected = filteredItems.length > 0 && selectedProducts.size === filteredItems.length

  // Enhanced demand forecast calculation for each year
  function calculateDemandForecast(
    basePrice: number,
    baseDemand: number,
    currentPrice: number,
    yearIndex: number
  ) {
    // 1. Price Elasticity Effect
    // More realistic price elasticity based on product category and market conditions
    const priceElasticity = -0.8; // Less elastic than before for more realistic results
    const priceChange = (currentPrice - basePrice) / basePrice;
    const priceEffect = 1 + (priceElasticity * priceChange);
    
    // 2. Market Growth Effect
    // Compound annual growth rate (CAGR) varies by year
    const baseGrowthRate = 0.03; // 3% base market growth
    const growthAcceleration = 0.005; // Additional 0.5% growth per year
    const yearsFromNow = yearIndex;
    const effectiveGrowthRate = baseGrowthRate + (growthAcceleration * yearsFromNow);
    const marketGrowthFactor = Math.pow(1 + effectiveGrowthRate, yearsFromNow);
    
    // 3. Seasonality and Cyclical Effects
    // Simulate business cycles and seasonal patterns
    const cyclicalEffect = 1 + (0.1 * Math.sin(yearsFromNow * 0.5)); // 10% cyclical variation
    
    // 4. Market Saturation Effect
    // Demand growth slows down as market approaches saturation
    const saturationThreshold = baseDemand * 3; // Assume 3x current demand as saturation point
    const saturationEffect = Math.max(0.5, 1 - (baseDemand * marketGrowthFactor / saturationThreshold));
    
    // 5. Competitive Pressure Effect
    // Competition increases over time, reducing demand growth
    const competitiveEffect = 1 - (yearsFromNow * 0.02); // 2% reduction per year due to competition
    
    // 6. Technology and Innovation Effect
    // New technologies can boost or reduce demand
    const techEffect = 1 + (yearsFromNow * 0.01); // 1% boost per year from innovation
    
    // Combine all effects
    const combinedEffect = priceEffect * 
                          marketGrowthFactor * 
                          cyclicalEffect * 
                          saturationEffect * 
                          competitiveEffect * 
                          techEffect;
    
    // Calculate final forecast with reasonable bounds
    const forecast = baseDemand * combinedEffect;
    
    // Ensure forecast stays within reasonable bounds
    const minDemand = Math.max(0, baseDemand * 0.1); // At least 10% of original demand
    const maxDemand = baseDemand * 5; // At most 5x original demand
    
    return Math.max(minDemand, Math.min(maxDemand, Math.round(forecast)));
  }

  const years = [2024, 2025, 2026, 2027, 2028];
  const chartData = useMemo(() => {
    return selectedProductsData.map(product => ({
      name: product.name,
      demand: years.map((year, idx) =>
        calculateDemandForecast(product.cost_price, product.units_sold, product.selling_price, idx)
      ),
      price: years.map(() => product.selling_price),
      revenue: years.map((year, idx) => {
        const demand = calculateDemandForecast(product.cost_price, product.units_sold, product.selling_price, idx);
        return demand * product.selling_price;
      })
    }));
  }, [selectedProductsData])

  // Calculate optimal price and assign demand_forecast for table
  selectedProductsData.forEach(product => {
    // Calculate demand forecast for current year
    product.demand_forecast = calculateDemandForecast(
      product.cost_price,
      product.units_sold,
      product.selling_price,
      0 // yearIndex 0 for 2024
    );
    
    // Calculate optimal price using revenue maximization
    const optimalPrice = calculateOptimalPrice(product);
    product.optimized_price = optimalPrice;
  });

  // Update main items state with demand forecast values
  const updateItemsWithDemandForecast = () => {
    setItems(prevItems => 
      prevItems.map(item => {
        const selectedProduct = selectedProductsData.find(p => p.id === item.id);
        if (selectedProduct) {
          return {
            ...item,
            demand_forecast: selectedProduct.demand_forecast,
            optimized_price: selectedProduct.optimized_price
          };
        }
        return item;
      })
    );
  };

  // Function to calculate optimal price based on demand elasticity
  function calculateOptimalPrice(product: Product): number {
    const basePrice = product.cost_price;
    const baseDemand = product.units_sold;
    const currentPrice = product.selling_price;
    
    // Price elasticity of demand
    const priceElasticity = -0.8;
    
    // Calculate optimal price using the formula: P* = MC / (1 + 1/|elasticity|)
    // Where MC is marginal cost (approximated by cost_price)
    // For revenue maximization: P* = P0 / (1 + 1/|elasticity|)
    const optimalPrice = currentPrice / (1 + 1 / Math.abs(priceElasticity));
    
    // Ensure optimal price is reasonable (not below cost, not too high)
    const minPrice = basePrice * 1.1; // At least 10% above cost
    const maxPrice = currentPrice * 2; // At most 2x current price
    
    return Math.max(minPrice, Math.min(maxPrice, Math.round(optimalPrice * 100) / 100));
  }

  // Load products
  const load = async () => {
    setLoading(true)
    setError('')
    const qs = new URLSearchParams()
    if (filters.name) qs.set('name', filters.name)
    if (filters.category) qs.set('category', filters.category)
    try {
      const res = await fetch(`/api/products?${qs.toString()}`)
      const data = await res.json()
      setItems(data.items || [])
    } catch {
      setError('Failed to load products')
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  // Handlers
  const handleProductSelection = (productId: number, checked: boolean) => {
    setSelectedProducts(prev => {
      const newSet = new Set(prev)
      checked ? newSet.add(productId) : newSet.delete(productId)
      return newSet
    })
  }

  const handleSelectAll = (checked: boolean) => {
    setSelectedProducts(checked ? new Set(filteredItems.map(item => item.id)) : new Set())
  }

  const onCreate = async () => {
    setError('')
    const body = {
      name: newProd.name || `New Product ${items.length + 1}`,
      category: newProd.category || 'General',
      description: newProd.description || '',
      cost_price: Number(newProd.cost_price) || 0,
      selling_price: Number(newProd.selling_price) || 0,
      stock_available: Number(newProd.stock_available) || 0,
      units_sold: Number(newProd.units_sold) || 0
    }
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token') || ''}` },
      body: JSON.stringify(body)
    })
    if (res.ok) {
      setShowAdd(false)
      setNewProd({})
      await load()
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.message || 'Create failed (requires auth)')
    }
  }

  const onDelete = async (id: number) => {
    setError('')
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${localStorage.getItem('token') || ''}` } })
    if (res.ok) {
      setItems(prev => prev.filter(p => p.id !== id))
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.message || 'Delete failed (requires auth)')
    }
  }

  const onEditClick = (p: Product) => {
    setEditProd({ ...p })
    setShowEdit(true)
  }

  const onUpdate = async () => {
    if (!editProd.id) return
    setError('')
    const body: Partial<Product> = {
      product_id: editProd.product_id,
      name: editProd.name,
      category: editProd.category,
      description: editProd.description,
      cost_price: Number(editProd.cost_price) || 0,
      selling_price: Number(editProd.selling_price) || 0,
      stock_available: Number(editProd.stock_available) || 0,
      units_sold: Number(editProd.units_sold) || 0,
      customer_rating: editProd.customer_rating,
      demand_forecast: editProd.demand_forecast,
      optimized_price: editProd.optimized_price,
    }
    const res = await fetch(`/api/products/${editProd.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token') || ''}` },
      body: JSON.stringify(body)
    })
    if (res.ok) {
      setShowEdit(false)
      await load()
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.message || 'Update failed (requires auth)')
    }
  }

  // Loading/Error states
  if (loading) {
    return (
      <div className="pricing-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading products...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="pricing-page">
        <div className="error-container">
          <p className="error-message">Error: {error}</p>
          <button className="btn btn-retry" onClick={load}>Retry</button>
        </div>
      </div>
    )
  }

  return (
    <div className="pricing-page">
      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="filter-left">
          <button className="btn btn-back" onClick={() => window.location.href = '/'}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M15 10H5" stroke="#58e0e0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M10 15L5 10L10 5" stroke="#58e0e0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span style={{ marginLeft: 6 }}>Back</span>
          </button>
          <h2 className="page-title">Create and Manage Product</h2>
        </div>
        <div className="filter-center">
          <div className="toggle-switch">
            <label className="switch">
              <input type="checkbox" checked={withForecast} onChange={e => setWithForecast(e.target.checked)} />
              <span className="slider"></span>
            </label>
            <span className="toggle-label">With Demand Forecast</span>
          </div>
        </div>
        <div className="filter-right">
          <div className="search-container">
            <input
              type="text"
              placeholder="Search products..."
              value={filters.name}
              onChange={e => setFilters(f => ({ ...f, name: e.target.value }))}
              className="search-input"
            />
            <svg className="search-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="9" cy="9" r="7" stroke="#58e0e0" strokeWidth="2"/>
              <line x1="15" y1="15" x2="19" y2="19" stroke="#58e0e0" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <div className="category-filter">
            <label>Category:</label>
            <select 
              value={filters.category} 
              onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}
              className="category-select"
            >
              <option value="">All Categories</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <button className="btn btn-filter" onClick={load}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M2 4H16" stroke="#58e0e0" strokeWidth="2" strokeLinecap="round"/>
              <path d="M5 9H13" stroke="#58e0e0" strokeWidth="2" strokeLinecap="round"/>
              <path d="M8 14H10" stroke="#58e0e0" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <span style={{ marginLeft: 4 }}>Filter</span>
          </button>
          {(isAdmin || isSupplier) && (
            <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
              Add New Products
            </button>
          )}
          <button className="btn btn-primary" disabled={selectedProducts.size === 0} onClick={() => {
            updateItemsWithDemandForecast();
            setShowDemandForecast(true);
          }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 3h18v4H3zM7 7v14m10-14v14"/></svg>
            Demand Forecast
          </button>
        </div>
      </div>
      
      <div className="table-wrapper">
        {filteredItems.length === 0 ? (
          <div className="no-data">
            <p>No products found matching your criteria.</p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>
                  <input 
                    type="checkbox" 
                    checked={allSelected}
                    onChange={e => handleSelectAll(e.target.checked)}
                  />
                </th>
                <th>Product Name</th>
                <th>Product Category</th>
                <th>Description</th>
                <th>Cost Price</th>
                <th>Selling Price</th>
                <th>Available Stock</th>
                <th>Units Sold</th>
                <th>Calculated Demand Forecast</th>
                {!isBuyerOnly && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {filteredItems.map(p => (
                <tr key={p.id}>
                  <td>
                    <input 
                      type="checkbox" 
                      checked={selectedProducts.has(p.id)}
                      onChange={e => handleProductSelection(p.id, e.target.checked)}
                    />
                  </td>
                  <td>{p.name}</td>
                  <td>{p.category}</td>
                  <td className="description-cell">{p.description || 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt labore.'}</td>
                  <td className="price-cell">$ {p.cost_price.toFixed(1)}</td>
                  <td className="price-cell">$ {p.selling_price.toFixed(1)}</td>
                  <td className="price-cell">{p.stock_available.toLocaleString()}</td>
                  <td className="price-cell">{p.units_sold.toLocaleString()}</td>
                  <td className="demand-forecast-cell">
                    <span>
                      {p.demand_forecast?.toLocaleString() || '-'}
                    </span>
                  </td>
                  {!isBuyerOnly && (
                    <td>
                      <div className="row-actions">
                        <button className="icon-btn" title="View">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" stroke="#111" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            <circle cx="12" cy="12" r="3" stroke="#111" strokeWidth="2"/>
                          </svg>
                        </button>
                        <button className="icon-btn" title="Edit" onClick={() => onEditClick(p)}>
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path d="M12 20h9" stroke="#111" strokeWidth="2" strokeLinecap="round"/>
                            <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z" stroke="#111" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </button>
                        <button className="icon-btn" title="Delete" onClick={() => onDelete(p.id)}>
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <polyline points="3 6 5 6 21 6" stroke="#FF6B6B" strokeWidth="2" strokeLinecap="round"/>
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" stroke="#FF6B6B" strokeWidth="2" strokeLinecap="round"/>
                            <path d="M10 11v6M14 11v6" stroke="#FF6B6B" strokeWidth="2" strokeLinecap="round"/>
                            <path d="M9 6V4a2 2 0 0 1 2-2v2" stroke="#FF6B6B" strokeWidth="2" strokeLinecap="round"/>
                          </svg>
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="action-bar">
        <button className="btn btn-cancel">Cancel</button>
        <button className="btn btn-save">Save</button>
      </div>

      {/* Add Modal */}
      {!isBuyerOnly && showAdd && (
        <div className="modal-backdrop" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <header>
              <h3>Add New Products</h3>
              <button className="icon-btn" onClick={() => setShowAdd(false)}>✕</button>
            </header>
            <div className="grid cols-2">
              {[
                { label: 'Product Name', key: 'name', type: 'text' },
                { label: 'Product Category', key: 'category', type: 'text' },
                { label: 'Cost Price', key: 'cost_price', type: 'number' },
                { label: 'Selling Price', key: 'selling_price', type: 'number' },
                { label: 'Available Stock', key: 'stock_available', type: 'number' },
                { label: 'Units Sold', key: 'units_sold', type: 'number' }
              ].map(field => (
                <div className="field" key={field.key}>
                  <label className="label">{field.label}</label>
                  <input
                    className="input"
                    type={field.type}
                    placeholder={field.label}
                    value={newProd[field.key as keyof Product] as string | number || ''}
                    onChange={e => setNewProd(v => ({ ...v, [field.key]: field.type === 'number' ? Number(e.target.value) || 0 : e.target.value }))}
                  />
                </div>
              ))}
              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label className="label">Description</label>
                <textarea className="input" placeholder="Enter Description" value={newProd.description || ''} onChange={e => setNewProd(v => ({ ...v, description: e.target.value }))} />
              </div>
            </div>
            <div className="footer-bar">
              <button className="btn btn-outline" onClick={() => setShowAdd(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={onCreate}>Add</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEdit && (
        <div className="modal-backdrop" onClick={() => setShowEdit(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <header>
              <h3>Edit Product</h3>
              <button className="icon-btn" onClick={() => setShowEdit(false)}>✕</button>
            </header>
            <div className="grid cols-2">
              {[
                { label: 'Name', key: 'name', type: 'text' },
                { label: 'Category', key: 'category', type: 'text' },
                { label: 'Cost Price', key: 'cost_price', type: 'number' },
                { label: 'Selling Price', key: 'selling_price', type: 'number' },
                { label: 'Available Stock', key: 'stock_available', type: 'number' },
                { label: 'Units Sold', key: 'units_sold', type: 'number' }
              ].map(field => (
                <div className="field" key={field.key}>
                  <label className="label">{field.label}</label>
                  <input
                    className="input"
                    type={field.type}
                    value={editProd[field.key as keyof Product] as string | number || ''}
                    onChange={e => setEditProd(v => ({ ...v, [field.key]: field.type === 'number' ? Number(e.target.value) : e.target.value }))}
                  />
                </div>
              ))}
              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label className="label">Description</label>
                <textarea className="input" style={{ height: 90 }} value={editProd.description || ''} onChange={e => setEditProd(v => ({ ...v, description: e.target.value }))} />
              </div>
            </div>
            <div className="footer-bar">
              <button className="btn btn-ghost" onClick={() => setShowEdit(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={onUpdate}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* Demand Forecast Modal */}
      {showDemandForecast && (
        <div className="modal-backdrop" onClick={() => setShowDemandForecast(false)}>
          <div className="modal demand-forecast-modal" onClick={e => e.stopPropagation()}>
            <header>
              <h3>Demand Forecast</h3>
              <button className="icon-btn" onClick={() => setShowDemandForecast(false)}>✕</button>
            </header>
            <div className="chart-section-flex">
              <div className="chart-area">
                <div className="chart-placeholder">
                  <svg width="100%" height="100%" viewBox="0 0 800 400" preserveAspectRatio="xMidYMid meet">
                    {/* Y-axis line */}
                    <line x1="80" y1="30" x2="80" y2="350" stroke="#374151" strokeWidth="2" />
                    
                    {/* Y-axis labels with proper positioning */}
                    {[2024, 2025, 2026, 2027, 2028].map((value, i) => (
                      <g key={value}>
                        <line x1="75" y1={350 - (i * 80)} x2="85" y2={350 - (i * 80)} stroke="#6b7280" strokeWidth="1" />
                        <text x="65" y={350 - (i * 80) + 4} fill="#9ca3af" fontSize="12" textAnchor="end">{value}</text>
                      </g>
                    ))}
                    
                    {/* X-axis line */}
                    <line x1="80" y1="350" x2="720" y2="350" stroke="#374151" strokeWidth="2" />
                    
                    {/* X-axis labels - show product names */}
                    {chartData.map((product, i) => {
                      const xPosition = 80 + (i * 160) + 80; // Better spacing
                      return (
                        <g key={product.name}>
                          <line x1={xPosition} y1="345" x2={xPosition} y2="355" stroke="#6b7280" strokeWidth="1" />
                          <text x={xPosition} y="370" fill="#9ca3af" fontSize="12" textAnchor="middle">{product.name}</text>
                        </g>
                      );
                    })}
                    
                    {/* Grid lines */}
                    {[2024, 2025, 2026, 2027, 2028].map((value, i) => (
                      <line key={value} x1="80" y1={350 - (i * 80)} x2="720" y2={350 - (i * 80)} stroke="#374151" strokeWidth="0.5" opacity="0.3" />
                    ))}
                    
                    {/* Demand Lines - one for each product */}
                    {chartData.map((product, productIndex) => {
                      const points = product.demand.map((demand, yearIndex) => {
                        // Convert years to Y position (2024 = bottom, 2028 = top)
                        const year = 2024 + yearIndex;
                        const yearRange = 2028 - 2024;
                        const yearPosition = (year - 2024) / yearRange;
                        const y = 350 - (yearPosition * 320); // 320 is the chart height
                        const x = 80 + (productIndex * 160) + 80; // X position for this product
                        return `${x},${y}`;
                      }).join(" ");
                      
                      return (
                        <polyline
                          key={`product-${productIndex}`}
                          fill="none"
                          stroke="#a855f7"
                          strokeWidth="3"
                          points={points}
                        />
                      );
                    })}
                    
                    {/* Price Line */}
                    <polyline
                      fill="none"
                      stroke="#14b8a6"
                      strokeWidth="3"
                      points={
                        chartData.flatMap((product, productIndex) => 
                          product.price.map((p, yearIndex) => {
                            // Convert price to percentage relative to base price for better Y-axis scaling
                            const basePrice = selectedProductsData[0]?.cost_price || 1;
                            const pricePercentage = Math.min(100, Math.max(0, (p / basePrice) * 50)); // Scale to 0-100%
                            const y = 350 - pricePercentage * 3.2; // 320/100 = 3.2
                            const x = 80 + (productIndex * 160) + 80; // Match X-axis positioning
                            return `${x},${y}`;
                          })
                        ).join(" ")
                      }
                    />
                    
                    {/* Chart title */}
                    <text x="400" y="20" fill="#e5e7eb" fontSize="16" textAnchor="middle" fontWeight="bold">Demand Forecast by Year</text>
                  </svg>
                </div>
              </div>
              <div className="chart-info">
                <div className="chart-title">Demand vs Price Chart</div>
                <div className="chart-legend">
                  <div className="legend-item">
                    <div className="legend-dot product-demand"></div>
                    <span>Demand Forecast</span>
                  </div>
                  <div className="legend-item">
                    <div className="legend-dot selling-price"></div>
                    <span>Selling Price</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="table-section">
              <table className="forecast-table">
                <thead>
                  <tr>
                    <th>Product Name</th>
                    <th>Product Category</th>
                    <th>Cost Price</th>
                    <th>Selling Price</th>
                    <th>Available Stock</th>
                    <th>Units Sold</th>
                    <th>Calculated Demand Forecast</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedProductsData.map(product => (
                    <tr key={product.id}>
                      <td>{product.name}</td>
                      <td>{product.category}</td>
                      <td>${product.cost_price}</td>
                      <td>${product.selling_price}</td>
                      <td>{product.stock_available.toLocaleString()}</td>
                      <td>{product.units_sold.toLocaleString()}</td>
                      <td className="demand-forecast-cell">
                        <span>
                          {product.demand_forecast?.toLocaleString() || 'N/A'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
