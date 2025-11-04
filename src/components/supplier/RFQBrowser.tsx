import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { FileText, Calendar, MapPin, Eye } from 'lucide-react';
import type { RFQ } from '../../types';
import SubmitQuote from './SubmitQuote';

export default function RFQBrowser() {
  const [rfqs, setRfqs] = useState<RFQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRFQ, setSelectedRFQ] = useState<string | null>(null);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    fetchRFQs();
  }, [filter]);

  const fetchRFQs = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('rfqs')
        .select('*')
        .eq('status', 'published')
        .order('created_at', { ascending: false });

      if (filter) {
        query = query.eq('category', filter);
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (selectedRFQ) {
    return <SubmitQuote rfqId={selectedRFQ} onBack={() => setSelectedRFQ(null)} onSuccess={() => setSelectedRFQ(null)} />;
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setFilter('')}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            filter === ''
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          All Categories
        </button>
        <button
          onClick={() => setFilter('food')}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            filter === 'food'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Food & Beverages
        </button>
        <button
          onClick={() => setFilter('electronics')}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            filter === 'electronics'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Electronics
        </button>
        <button
          onClick={() => setFilter('textiles')}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            filter === 'textiles'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Textiles
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="text-gray-600 mt-4">Loading RFQs...</p>
        </div>
      ) : rfqs.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No RFQs available</h3>
          <p className="text-gray-600">Check back later for new opportunities</p>
        </div>
      ) : (
        <div className="space-y-3">
          {rfqs.map((rfq) => (
            <div
              key={rfq.id}
              className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{rfq.title}</h3>
                  <p className="text-gray-600 text-sm line-clamp-2">{rfq.description}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>{formatDate(rfq.created_at)}</span>
                </div>

                {rfq.delivery_location && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin className="w-4 h-4" />
                    <span className="truncate">{rfq.delivery_location}</span>
                  </div>
                )}

                {rfq.preferred_delivery_date && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span>Due: {formatDate(rfq.preferred_delivery_date)}</span>
                  </div>
                )}

                <div className="flex items-center gap-2 text-gray-600">
                  <FileText className="w-4 h-4" />
                  <span className="capitalize">{rfq.category}</span>
                </div>
              </div>

              <button
                onClick={() => setSelectedRFQ(rfq.id)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition"
              >
                <Eye className="w-4 h-4" />
                View & Submit Quote
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
