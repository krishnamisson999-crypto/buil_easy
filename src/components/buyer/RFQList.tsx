import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { FileText, Calendar, MapPin, DollarSign, ChevronRight } from 'lucide-react';
import type { RFQ } from '../../types';
import RFQDetails from './RFQDetails';

export default function RFQList() {
  const { user } = useAuth();
  const [rfqs, setRfqs] = useState<RFQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRFQ, setSelectedRFQ] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'draft' | 'published' | 'closed'>('all');

  useEffect(() => {
    if (user) {
      fetchRFQs();
    }
  }, [user, filter]);

  const fetchRFQs = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('rfqs')
        .select('*')
        .eq('buyer_id', user!.id)
        .order('created_at', { ascending: false });

      if (filter !== 'all') {
        query = query.eq('status', filter);
      }

      const { data, error } = await query;

      if (error) throw error;
      setRfqs(data || []);
    } catch (error) {
      console.error('Error fetching RFQs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft':
        return 'bg-slate-100 text-slate-700';
      case 'published':
        return 'bg-emerald-100 text-emerald-700';
      case 'closed':
        return 'bg-rose-100 text-rose-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'draft':
        return '📝';
      case 'published':
        return '✨';
      case 'closed':
        return '✓';
      default:
        return '○';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  if (selectedRFQ) {
    return <RFQDetails rfqId={selectedRFQ} onBack={() => setSelectedRFQ(null)} />;
  }

  return (
    <div className="space-y-4">
      {/* Filter Buttons */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {['all', 'draft', 'published', 'closed'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status as typeof filter)}
            className={`px-4 py-2 min-w-fit rounded-xl font-medium transition ${
              filter === status
                ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md'
                : 'bg-white text-gray-700 border border-gray-200 hover:border-gray-300'
            }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="inline-block animate-spin rounded-full h-10 w-10 border-3 border-blue-200 border-t-blue-600 mb-4"></div>
          <p className="text-gray-600 font-medium">Loading your orders...</p>
        </div>
      ) : rfqs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center mb-4">
            <FileText className="w-10 h-10 text-blue-300" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No orders yet</h3>
          <p className="text-gray-600 text-center text-sm">Create your first RFQ to start sourcing</p>
        </div>
      ) : (
        <div className="space-y-3">
          {rfqs.map((rfq) => (
            <button
              key={rfq.id}
              onClick={() => setSelectedRFQ(rfq.id)}
              className="w-full text-left bg-white border border-gray-100 rounded-2xl p-4 md:p-5 hover:shadow-md hover:border-gray-200 transition active:scale-95 md:active:scale-100"
            >
              {/* Header with Title and Status */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="text-base md:text-lg font-semibold text-gray-900 line-clamp-1">
                    {rfq.title}
                  </h3>
                  <p className="text-gray-600 text-sm line-clamp-1 mt-1">{rfq.description}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 whitespace-nowrap ${getStatusColor(
                      rfq.status
                    )}`}
                  >
                    <span>{getStatusIcon(rfq.status)}</span>
                    <span className="capitalize">{rfq.status}</span>
                  </span>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </div>
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs md:text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <span>{formatDate(rfq.created_at)}</span>
                </div>

                {rfq.delivery_location && (
                  <div className="flex items-center gap-2 text-gray-600 line-clamp-1">
                    <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="truncate">{rfq.delivery_location}</span>
                  </div>
                )}

                {rfq.budget_range && typeof rfq.budget_range === 'object' && 'min' in rfq.budget_range && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <DollarSign className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span>
                      ${rfq.budget_range.min || 0} - ${rfq.budget_range.max || 0}
                    </span>
                  </div>
                )}

                {rfq.category && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="capitalize line-clamp-1">{rfq.category}</span>
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
