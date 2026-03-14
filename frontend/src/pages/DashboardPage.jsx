import { useState, useEffect, useCallback } from 'react'
import { productsApi } from '../api/products'
import ProductCard from '../components/products/ProductCard'
import ProductForm from '../components/products/ProductForm'
import { Modal, ConfirmDialog, EmptyState, Spinner } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { Search, Plus, Package, ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react'
import toast from 'react-hot-toast'

const CATEGORIES = ['All', 'Electronics', 'Clothing', 'Food & Beverage', 'Furniture', 'Books', 'Sports', 'Tools', 'Other']

export default function DashboardPage() {
  const { isAdmin } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [keyword, setKeyword] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [category, setCategory] = useState('')

  // Modal state
  const [showForm, setShowForm] = useState(false)
  const [editProduct, setEditProduct] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [formLoading, setFormLoading] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, size: 8, sortBy: 'createdAt', sortDir: 'desc' }
      if (keyword) params.keyword = keyword
      if (category) params.category = category
      const res = await productsApi.getAll(params)
      const data = res.data.data
      setProducts(data.content)
      setTotalPages(data.totalPages)
      setTotalElements(data.totalElements)
    } catch {
      toast.error('Failed to load products')
    } finally {
      setLoading(false)
    }
  }, [page, keyword, category])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  const handleSearch = (e) => {
    e.preventDefault()
    setKeyword(searchInput)
    setPage(0)
  }

  const handleCategoryChange = (cat) => {
    setCategory(cat === 'All' ? '' : cat)
    setPage(0)
  }

  const handleCreateSubmit = async (data) => {
    setFormLoading(true)
    try {
      await productsApi.create(data)
      toast.success('Product created successfully')
      setShowForm(false)
      fetchProducts()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create product')
    } finally {
      setFormLoading(false)
    }
  }

  const handleEditSubmit = async (data) => {
    setFormLoading(true)
    try {
      await productsApi.update(editProduct.id, data)
      toast.success('Product updated successfully')
      setEditProduct(null)
      fetchProducts()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update product')
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async () => {
    setDeleteLoading(true)
    try {
      await productsApi.delete(deleteTarget.id)
      toast.success('Product deleted')
      setDeleteTarget(null)
      fetchProducts()
    } catch {
      toast.error('Failed to delete product')
    } finally {
      setDeleteLoading(false)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Product Inventory</h1>
          <p className="text-sm text-gray-500 mt-0.5">{totalElements} products total</p>
        </div>
        {isAdmin && (
          <button onClick={() => setShowForm(true)} className="btn-primary">
            <Plus size={16} /> Add Product
          </button>
        )}
      </div>

      {/* Search + Filter */}
      <div className="card p-4 space-y-3">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="input pl-9"
              placeholder="Search products by name, category, or description..."
            />
          </div>
          <button type="submit" className="btn-primary">Search</button>
          {(keyword || category) && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => { setKeyword(''); setSearchInput(''); setCategory(''); setPage(0) }}
            >
              Clear
            </button>
          )}
        </form>

        {/* Category filter */}
        <div className="flex items-center gap-2 flex-wrap">
          <SlidersHorizontal size={14} className="text-gray-400" />
          {CATEGORIES.map((cat) => {
            const active = cat === 'All' ? !category : category === cat
            return (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  active
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>
      </div>

      {/* Product grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Spinner size="lg" />
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No products found"
          description={keyword || category ? 'Try adjusting your search or filter.' : 'No products have been added yet.'}
          action={
            isAdmin && (
              <button onClick={() => setShowForm(true)} className="btn-primary">
                <Plus size={16} /> Add First Product
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onEdit={setEditProduct}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            className="btn-secondary px-3 py-2"
            onClick={() => setPage(p => p - 1)}
            disabled={page === 0}
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm text-gray-600">
            Page {page + 1} of {totalPages}
          </span>
          <button
            className="btn-secondary px-3 py-2"
            onClick={() => setPage(p => p + 1)}
            disabled={page >= totalPages - 1}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* Create Modal */}
      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Add New Product">
        <ProductForm onSubmit={handleCreateSubmit} isLoading={formLoading} />
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={!!editProduct} onClose={() => setEditProduct(null)} title="Edit Product">
        <ProductForm onSubmit={handleEditSubmit} initialData={editProduct} isLoading={formLoading} />
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        loading={deleteLoading}
      />
    </div>
  )
}
