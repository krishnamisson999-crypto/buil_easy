import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { ArrowLeft, Package, CheckCircle, XCircle } from 'lucide-react';
import type { RFQ, RFQItem, Quote, User } from '../../types';

interface RFQDetailsProps {
  rfqId: string;
  onBack: () => void;
}

interface QuoteWithSupplier extends Quote {
  supplier: User;
}

export default function RFQDetails({ rfqId, onBack }: RFQDetailsProps) {
  const [rfq, setRfq] = useState<RFQ | null>(null);
  const [items, setItems] = useState<RFQItem[]>([]);
  const [quotes, setQuotes] = useState<QuoteWithSupplier[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRFQDetails();
  }, [rfqId]);

  const fetchRFQDetails = async () => {
    try {
      setLoading(true);

      const { data: rfqData, error: rfqError } = await supabase
        .from('rfqs')
        .select('*')
        .eq('id', rfqId)
        .single();

      if (rfqError) throw rfqError;
      setRfq(rfqData);

      const { data: itemsData, error: itemsError } = await supabase
        .from('rfq_items')
        .select('*')
        .eq('rfq_id', rfqId);

      if (itemsError) throw itemsError;
      setItems(itemsData || []);

      const { data: quotesData, error: quotesError } = await supabase
        .from('quotes')
        .select(`
          *,
          supplier:supplier_id (
            id,
            email,
            full_name,
            phone,
            role,
            company_id,
            created_at,
            updated_at
          )
        `)
        .eq('rfq_id', rfqId);

      if (quotesError) throw quotesError;
      setQuotes((quotesData || []) as QuoteWithSupplier[]);
    } catch (error) {
      console.error('Error fetching RFQ details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleQuoteAction = async (quoteId: string, action: 'accepted' | 'rejected') => {
    try {
      const { error } = await supabase
        .from('quotes')
        .update({ status: action })
        .eq('id', quoteId);

      if (error) throw error;

      await fetchRFQDetails();
    } catch (error) {
      console.error('Error updating quote:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="text-gray-600 mt-4">Loading details...</p>
      </div>
    );
  }

  if (!rfq) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">RFQ not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to list
      </button>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{rfq.title}</h2>
            <div className="flex gap-3 text-sm text-gray-600">
              <span>Category: {rfq.category}</span>
              <span>•</span>
              <span>Created: {formatDate(rfq.created_at)}</span>
            </div>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              rfq.status === 'published'
                ? 'bg-green-100 text-green-700'
                : rfq.status === 'draft'
                ? 'bg-gray-100 text-gray-700'
                : 'bg-red-100 text-red-700'
            }`}
          >
            {rfq.status}
          </span>
        </div>

        <p className="text-gray-700 mb-4">{rfq.description}</p>

        <div className="grid grid-cols-2 gap-4 text-sm">
          {rfq.delivery_location && (
            <div>
              <span className="font-medium text-gray-700">Delivery Location:</span>
              <p className="text-gray-600">{rfq.delivery_location}</p>
            </div>
          )}
          {rfq.preferred_delivery_date && (
            <div>
              <span className="font-medium text-gray-700">Preferred Delivery:</span>
              <p className="text-gray-600">{formatDate(rfq.preferred_delivery_date)}</p>
            </div>
          )}
          {rfq.budget_range && (typeof rfq.budget_range === 'object' && 'min' in rfq.budget_range) && (
            <div>
              <span className="font-medium text-gray-700">Budget Range:</span>
              <p className="text-gray-600">
                ${rfq.budget_range.min || 0} - ${rfq.budget_range.max || 0}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Items</h3>
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <Package className="w-8 h-8 text-blue-600" />
              <div className="flex-1">
                <h4 className="font-medium text-gray-900">{item.product_name}</h4>
                <p className="text-sm text-gray-600">
                  Quantity: {item.quantity} {item.unit}
                </p>
                {item.specifications && typeof item.specifications === 'object' && 'notes' in item.specifications && (
                  <p className="text-sm text-gray-600 mt-1">{item.specifications.notes as string}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Quotes Received ({quotes.length})
        </h3>

        {quotes.length === 0 ? (
          <p className="text-gray-600 text-center py-8">No quotes received yet</p>
        ) : (
          <div className="space-y-4">
            {quotes.map((quote) => (
              <div key={quote.id} className="border border-gray-200 rounded-lg p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-gray-900">{quote.supplier.full_name}</h4>
                    <p className="text-sm text-gray-600">{quote.supplier.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-blue-600">${quote.total_amount}</p>
                    <span
                      className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-medium ${
                        quote.status === 'accepted'
                          ? 'bg-green-100 text-green-700'
                          : quote.status === 'rejected'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {quote.status}
                    </span>
                  </div>
                </div>

                {quote.delivery_timeline && (
                  <p className="text-sm text-gray-600 mb-2">
                    <span className="font-medium">Delivery:</span> {quote.delivery_timeline}
                  </p>
                )}

                {quote.notes && (
                  <p className="text-sm text-gray-600 mb-4">{quote.notes}</p>
                )}

                {quote.status === 'pending' && (
                  <div className="flex gap-3 pt-3 border-t">
                    <button
                      onClick={() => handleQuoteAction(quote.id, 'accepted')}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Accept
                    </button>
                    <button
                      onClick={() => handleQuoteAction(quote.id, 'rejected')}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
