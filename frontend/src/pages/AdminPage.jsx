import { useState, useEffect, useCallback } from 'react'
import { productsApi } from '../api/products'
import { Package, TrendingUp, AlertTriangle, Archive, Plus, Edit2, Trash2 } from 'lucide-react'
import { Badge, Modal, ConfirmDialog, Spinner } from '../components/ui'
import ProductForm from '../components/products/ProductForm'
import toast from 'react-hot-toast'

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  )
}

export default function AdminPage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editProduct, setEditProduct] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [formLoading, setFormLoading] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const fetchAll = useCallback(async () => {
    setLoading(true)
    try {
      const res = await productsApi.getAll({ page: 0, size: 100, sortBy: 'createdAt', sortDir: 'desc' })
      setProducts(res.data.data.content)
    } catch {
      toast.error('Failed to load products')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  const totalValue = products.reduce((sum, p) => sum + parseFloat(p.price) * p.quantity, 0)
  const outOfStock = products.filter(p => p.quantity === 0).length
  const lowStock = products.filter(p => p.quantity > 0 && p.quantity < 10).length

  const handleCreate = async (data) => {
    setFormLoading(true)
    try {
      await productsApi.create(data)
      toast.success('Product created')
      setShowForm(false)
      fetchAll()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create product')
    } finally {
      setFormLoading(false)
    }
  }

  const handleEdit = async (data) => {
    setFormLoading(true)
    try {
      await productsApi.update(editProduct.id, data)
      toast.success('Product updated')
      setEditProduct(null)
      fetchAll()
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
      fetchAll()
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
          <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage your product inventory</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus size={16} /> Add Product
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Package} label="Total Products" value={products.length} color="bg-primary-600" />
        <StatCard
          icon={TrendingUp}
          label="Inventory Value"
          value={`₹${totalValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
          color="bg-green-500"
        />
        <StatCard icon={AlertTriangle} label="Low Stock" value={lowStock} color="bg-yellow-500" />
        <StatCard icon={Archive} label="Out of Stock" value={outOfStock} color="bg-red-500" />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">All Products</h2>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3 text-left">Product</th>
                  <th className="px-6 py-3 text-left">Category</th>
                  <th className="px-6 py-3 text-right">Price</th>
                  <th className="px-6 py-3 text-right">Qty</th>
                  <th className="px-6 py-3 text-left">Status</th>
                  <th className="px-6 py-3 text-left">Created By</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map((p) => {
                  const stockVariant = p.quantity === 0 ? 'danger' : p.quantity < 10 ? 'warning' : 'success'
                  const stockLabel = p.quantity === 0 ? 'Out of Stock' : p.quantity < 10 ? 'Low Stock' : 'In Stock'
                  return (
                    <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900 line-clamp-1 max-w-[180px]">{p.name}</div>
                        {p.description && (
                          <div className="text-xs text-gray-400 line-clamp-1 max-w-[180px]">{p.description}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-600">{p.category}</td>
                      <td className="px-6 py-4 text-right font-medium text-gray-900">
                        ₹{parseFloat(p.price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-6 py-4 text-right text-gray-600">{p.quantity}</td>
                      <td className="px-6 py-4"><Badge variant={stockVariant}>{stockLabel}</Badge></td>
                      <td className="px-6 py-4 text-gray-500">{p.createdBy}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setEditProduct(p)}
                            className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(p)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {products.length === 0 && (
              <div className="text-center py-12 text-gray-400 text-sm">No products yet.</div>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Add New Product">
        <ProductForm onSubmit={handleCreate} isLoading={formLoading} />
      </Modal>
      <Modal isOpen={!!editProduct} onClose={() => setEditProduct(null)} title="Edit Product">
        <ProductForm onSubmit={handleEdit} initialData={editProduct} isLoading={formLoading} />
      </Modal>
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        loading={deleteLoading}
      />
    </div>
  )
}
