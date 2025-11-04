import { useState } from 'react';
import Header from '../components/shared/Header';
import { Plus, FileText, CheckCircle, Clock, TrendingUp } from 'lucide-react';
import RFQForm from '../components/buyer/RFQForm';
import RFQList from '../components/buyer/RFQList';

type View = 'list' | 'create';

export default function BuyerDashboard() {
  const [view, setView] = useState<View>('list');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <Header />

      <main className="pb-20 md:pb-8">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-8">
          {/* Header Section */}
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
              {view === 'list' ? 'Your Orders' : 'Create New Order'}
            </h1>
            <p className="text-gray-600 text-base md:text-lg">
              {view === 'list'
                ? 'Manage RFQs and track supplier responses'
                : 'Fill in your order details and requirements'}
            </p>
          </div>

          {/* Quick Stats - Hidden on create view */}
          {view === 'list' && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
              <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100 hover:shadow-md transition">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-3 bg-blue-50 rounded-xl">
                    <FileText className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Total Orders</p>
                    <p className="text-xl md:text-2xl font-bold text-gray-900">0</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100 hover:shadow-md transition">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-3 bg-amber-50 rounded-xl">
                    <Clock className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Active</p>
                    <p className="text-xl md:text-2xl font-bold text-gray-900">0</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100 hover:shadow-md transition">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-3 bg-green-50 rounded-xl">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Accepted</p>
                    <p className="text-xl md:text-2xl font-bold text-gray-900">0</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100 hover:shadow-md transition">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-3 bg-orange-50 rounded-xl">
                    <TrendingUp className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Quotes</p>
                    <p className="text-xl md:text-2xl font-bold text-gray-900">0</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* View Toggle Buttons */}
          {view === 'list' && (
            <div className="flex gap-3 mb-6">
              <button
                onClick={() => setView('list')}
                className="px-4 py-2 md:py-3 font-medium text-white bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl shadow-md hover:shadow-lg transition text-sm md:text-base"
              >
                My Orders
              </button>
              <button
                onClick={() => setView('create')}
                className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 md:py-3 bg-white text-blue-600 font-medium rounded-xl border border-gray-200 hover:bg-blue-50 transition text-sm md:text-base"
              >
                <Plus className="w-5 h-5" />
                <span className="hidden sm:inline">New Order</span>
                <span className="sm:hidden">Order</span>
              </button>
            </div>
          )}

          {/* Create Button at Top when in create view */}
          {view === 'create' && (
            <button
              onClick={() => setView('list')}
              className="mb-4 text-blue-600 hover:text-blue-700 font-medium text-sm inline-flex items-center gap-1"
            >
              ← Back to Orders
            </button>
          )}

          {/* Main Content */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 md:p-6 md:p-8">
              {view === 'list' ? <RFQList /> : <RFQForm onSuccess={() => setView('list')} />}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
