'use client'

import { useAuth } from '@/hooks/useAuth'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ProductsTable from '../components/tables/ProductsTable'
import VariantsTable from '../components/tables/VariantsTable'
import LoadingSpinner from '../components/ui/LoadingSpinner'

export default function ManagementPage() {
  const { isAuthenticated, isLoading, logout } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/')
    }
  }, [isAuthenticated, isLoading, router])

  if (isLoading) {
    return <LoadingSpinner size="lg" text="loading ... " />
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-2xl font-bold text-gray-900">
              E-commerce Catalog Management
            </h1>
            <button
              onClick={logout}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Products Section */}
        <div className="bg-white shadow rounded-lg">
          <ProductsTable />
        </div>

        {/* Variants Section */}
        <div className="bg-white shadow rounded-lg">
          <VariantsTable />
        </div>
      </main>
    </div>
  )
}
