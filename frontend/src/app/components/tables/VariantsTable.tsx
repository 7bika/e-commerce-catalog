'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { variantsAPI, productsAPI } from '@/lib/api'
import LoadingSpinner from '../ui/LoadingSpinner'

interface Variant {
  id: string
  name: string
  productId: string
  index: number
  skuCode: string
  createdBy: string
  product: {
    id: string
    name: string
    index: number
  }
  createdAt: string
  updatedAt: string
}

interface Product {
  id: string
  name: string
  index: number
}

interface VariantFormData {
  name: string
  productId: string
}

export default function VariantsTable() {
  const [variants, setVariants] = useState<Variant[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingVariant, setEditingVariant] = useState<Variant | null>(null)
  const [formData, setFormData] = useState<VariantFormData>({
    name: '',
    productId: '',
  })

  // Filter and search states
  const [searchTerm, setSearchTerm] = useState('')
  const [createdByFilter, setCreatedByFilter] = useState('')
  const [sortBy, setSortBy] = useState<'index' | 'name'>('index')
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('ASC')

  const { isAuthenticated } = useAuth()

  const fetchVariants = async () => {
    try {
      const response = await variantsAPI.getAll({
        search: searchTerm || undefined,
        createdBy: createdByFilter || undefined,
        sortBy,
        sortOrder,
      })
      setVariants(response.data)
    } catch (error) {
      console.error('Error fetching variants:', error)
    }
  }

  const fetchProducts = async () => {
    try {
      const response = await productsAPI.getAll()
      setProducts(response.data)
    } catch (error) {
      console.error('Error fetching products:', error)
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      Promise.all([fetchVariants(), fetchProducts()]).finally(() =>
        setLoading(false),
      )
    }
  }, [isAuthenticated, searchTerm, createdByFilter, sortBy, sortOrder])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      if (editingVariant) {
        await variantsAPI.update(editingVariant.id, { name: formData.name })
      } else {
        await variantsAPI.create(formData)
      }

      await fetchVariants()
      closeModal()
    } catch (error) {
      console.error('Error saving variant:', error)
    }
  }

  const handleDelete = async (variantId: string) => {
    if (!confirm('Are you sure? This will reindex remaining variants.')) {
      return
    }

    try {
      await variantsAPI.delete(variantId)
      await fetchVariants()
    } catch (error) {
      console.error('Error deleting variant:', error)
    }
  }

  const openModal = (variant?: Variant) => {
    setEditingVariant(variant || null)
    setFormData({
      name: variant?.name || '',
      productId: variant?.productId || '',
    })
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingVariant(null)
    setFormData({ name: '', productId: '' })
  }

  const uniqueCreatedBy = Array.from(new Set(variants.map((v) => v.createdBy)))

  if (loading) {
    return <LoadingSpinner text="Loading variants..." />
  }

  return (
    <div className="p-6">
      {/* Header with Search and Filters */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Variants</h2>
        <button
          onClick={() => openModal()}
          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
          disabled={products.length === 0}
        >
          + Add Variant
        </button>
      </div>

      {/* Search and Filter Controls */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
        <input
          type="text"
          placeholder="Search by name or SKU code..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
        />

        <select
          value={createdByFilter}
          onChange={(e) => setCreatedByFilter(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
        >
          <option value="" className="text-black">
            All Creators
          </option>
          {uniqueCreatedBy.map((creator) => (
            <option key={creator} value={creator} className="text-black">
              {creator}
            </option>
          ))}
        </select>

        <select
          value={`${sortBy}-${sortOrder}`}
          onChange={(e) => {
            const [newSortBy, newSortOrder] = e.target.value.split('-')
            setSortBy(newSortBy as 'index' | 'name')
            setSortOrder(newSortOrder as 'ASC' | 'DESC')
          }}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
        >
          <option value="index-ASC" className="text-black">
            Index (ASC)
          </option>
          <option value="index-DESC" className="text-black">
            Index (DESC)
          </option>
          <option value="name-ASC" className="text-black">
            Name (ASC)
          </option>
          <option value="name-DESC" className="text-black">
            Name (DESC)
          </option>
        </select>

        <button
          onClick={() => {
            setSearchTerm('')
            setCreatedByFilter('')
            setSortBy('index')
            setSortOrder('ASC')
          }}
          className="px-3 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
        >
          Clear Filters
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                Product
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                Index
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                SKU Code
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {variants.map((variant) => (
              <tr key={variant.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm text-gray-900 font-mono">
                  {variant.id.substring(0, 8)}...
                </td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                  {variant.name}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {variant.product.name}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {variant.index}
                </td>
                <td className="px-6 py-4 text-sm font-mono text-blue-600 font-semibold">
                  {variant.skuCode}
                </td>
                <td className="px-6 py-4 text-sm font-medium space-x-2">
                  <button
                    onClick={() => openModal(variant)}
                    className="text-indigo-600 hover:text-indigo-900"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(variant.id)}
                    className="text-red-600 hover:text-red-900"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {variants.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          {products.length === 0
            ? 'No products available. Create a product first.'
            : "No variants found. Click 'Add Variant' to create one."}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              {editingVariant ? 'Edit Variant' : 'Add Variant'}
            </h3>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-700"
                >
                  Variant Name
                </label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-black"
                  required
                />
              </div>
              <div className="mb-4">
                <label
                  htmlFor="productId"
                  className="block text-sm font-medium text-gray-700"
                >
                  Product
                </label>
                <select
                  id="productId"
                  value={formData.productId}
                  onChange={(e) =>
                    setFormData({ ...formData, productId: e.target.value })
                  }
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-black"
                  required
                  disabled={editingVariant !== null}
                >
                  <option value="" className="text-black">
                    Select a product
                  </option>
                  {products.map((product) => (
                    <option
                      key={product.id}
                      value={product.id}
                      className="text-black"
                    >
                      {product.name} (Index: {product.index})
                    </option>
                  ))}
                </select>
                {editingVariant && (
                  <p className="text-xs text-gray-900 mt-1">
                    Product cannot be changed when editing
                  </p>
                )}
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700"
                >
                  {editingVariant ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
