import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Spinner } from '../ui'

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().max(1000, 'Description cannot exceed 1000 characters').optional().or(z.literal('')),
  price: z.coerce.number({ invalid_type_error: 'Price must be a number' }).positive('Price must be greater than 0'),
  quantity: z.coerce.number({ invalid_type_error: 'Quantity must be a number' }).int('Quantity must be a whole number').min(0, 'Quantity cannot be negative'),
  category: z.string().min(1, 'Category is required'),
  imageUrl: z.string().refine(val => val === '' || /^https?:\/\/.+/.test(val), {
    message: 'Must be a valid URL starting with http:// or https://'
  }).optional().or(z.literal('')),
})

const CATEGORIES = ['Electronics', 'Clothing', 'Food & Beverage', 'Furniture', 'Books', 'Sports', 'Tools', 'Other']

export default function ProductForm({ onSubmit, initialData, isLoading }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: initialData || {},
  })

  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name || '',
        description: initialData.description || '',
        price: initialData.price || '',
        quantity: initialData.quantity ?? '',
        category: initialData.category || '',
        imageUrl: initialData.imageUrl || '',
      })
    } else {
      reset({})
    }
  }, [initialData, reset])

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="label">Product Name *</label>
          <input {...register('name')} className="input" placeholder="e.g. Wireless Mouse" />
          {errors.name && <p className="error-text">{errors.name.message}</p>}
        </div>

        <div>
          <label className="label">Price (₹) *</label>
          <input {...register('price')} type="number" step="0.01" className="input" placeholder="0.00" />
          {errors.price && <p className="error-text">{errors.price.message}</p>}
        </div>

        <div>
          <label className="label">Quantity *</label>
          <input {...register('quantity')} type="number" className="input" placeholder="0" />
          {errors.quantity && <p className="error-text">{errors.quantity.message}</p>}
        </div>

        <div className="col-span-2">
          <label className="label">Category *</label>
          <select {...register('category')} className="input">
            <option value="">Select a category</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          {errors.category && <p className="error-text">{errors.category.message}</p>}
        </div>

        <div className="col-span-2">
          <label className="label">Description</label>
          <textarea
            {...register('description')}
            className="input resize-none"
            rows={3}
            placeholder="Optional product description..."
          />
          {errors.description && <p className="error-text">{errors.description.message}</p>}
        </div>

        <div className="col-span-2">
          <label className="label">Image URL</label>
          <input {...register('imageUrl')} className="input" placeholder="https://example.com/image.jpg" />
          {errors.imageUrl && <p className="error-text">{errors.imageUrl.message}</p>}
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button type="submit" disabled={isLoading} className="btn-primary px-6">
          {isLoading ? <Spinner size="sm" /> : initialData ? 'Update Product' : 'Create Product'}
        </button>
      </div>
    </form>
  )
}
