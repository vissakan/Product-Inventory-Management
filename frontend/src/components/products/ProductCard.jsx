import { Package, Edit2, Trash2 } from 'lucide-react'
import { Badge } from '../ui'
import { useAuth } from '../../context/AuthContext'

export default function ProductCard({ product, onEdit, onDelete }) {
  const { isAdmin } = useAuth()

  const stockVariant =
    product.quantity === 0 ? 'danger' : product.quantity < 10 ? 'warning' : 'success'

  const stockLabel =
    product.quantity === 0 ? 'Out of Stock' : product.quantity < 10 ? 'Low Stock' : 'In Stock'

  return (
    <div className="card overflow-hidden hover:shadow-md transition-shadow duration-200 animate-fade-in flex flex-col">
      {/* Image / Placeholder */}
      <div className="h-44 bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center relative overflow-hidden">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={(e) => { e.target.style.display = 'none' }}
          />
        ) : (
          <Package size={48} className="text-gray-300" />
        )}
        <div className="absolute top-3 left-3">
          <Badge variant={stockVariant}>{stockLabel}</Badge>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-1">
            {product.name}
          </h3>
          <Badge variant="primary">{product.category}</Badge>
        </div>

        {product.description && (
          <p className="text-xs text-gray-500 line-clamp-2 mb-3">{product.description}</p>
        )}

        <div className="mt-auto pt-3 border-t border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-lg font-bold text-gray-900">
              ₹{parseFloat(product.price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-xs text-gray-400">Qty: {product.quantity}</p>
          </div>

          {isAdmin && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => onEdit(product)}
                className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                title="Edit"
              >
                <Edit2 size={15} />
              </button>
              <button
                onClick={() => onDelete(product)}
                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete"
              >
                <Trash2 size={15} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
