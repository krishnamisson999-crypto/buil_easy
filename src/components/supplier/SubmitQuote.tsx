import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { ArrowLeft, Package, Send } from 'lucide-react';
import type { RFQ, RFQItem } from '../../types';

interface SubmitQuoteProps {
  rfqId: string;
  onBack: () => void;
  onSuccess: () => void;
}

interface QuoteItemInput {
  rfq_item_id: string;
  unit_price: number;
  quantity: number;
  notes: string;
}

export default function SubmitQuote({ rfqId, onBack, onSuccess }: SubmitQuoteProps) {
  const { user } = useAuth();
  const [rfq, setRfq] = useState<RFQ | null>(null);
  const [items, setItems] = useState<RFQItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [quoteData, setQuoteData] = useState({
    delivery_timeline: '',
    notes: '',
  });

  const [quoteItems, setQuoteItems] = useState<QuoteItemInput[]>([]);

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

      setQuoteItems(
        (itemsData || []).map((item) => ({
          rfq_item_id: item.id,
          unit_price: 0,
          quantity: item.quantity,
          notes: '',
        }))
      );
    } catch (error) {
      console.error('Error fetching RFQ details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleQuoteItemChange = (index: number, field: keyof QuoteItemInput, value: string | number) => {
    const updated = [...quoteItems];
    updated[index] = { ...updated[index], [field]: value };
    setQuoteItems(updated);
  };

  const calculateTotal = () => {
    return quoteItems.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (!user) throw new Error('User not authenticated');

      const totalAmount = calculateTotal();

      if (totalAmount <= 0) {
        throw new Error('Please enter valid prices for all items');
      }

      const { data: quoteRecord, error: quoteError } = await supabase
        .from('quotes')
        .insert({
          rfq_id: rfqId,
          supplier_id: user.id,
          total_amount: totalAmount,
          delivery_timeline: quoteData.delivery_timeline,
          notes: quoteData.notes,
          status: 'pending',
        })
        .select()
        .single();

      if (quoteError) throw quoteError;

      const itemsToInsert = quoteItems.map((item) => ({
        quote_id: quoteRecord.id,
        rfq_item_id: item.rfq_item_id,
        unit_price: item.unit_price,
        quantity: item.quantity,
        total_price: item.unit_price * item.quantity,
        notes: item.notes,
      }));

      const { error: itemsError } = await supabase.from('quote_items').insert(itemsToInsert);

      if (itemsError) throw itemsError;

      onSuccess();
    } catch (err) {
      console.error('Error submitting quote:', err);
      setError(err instanceof Error ? err.message : 'Failed to submit quote');
    } finally {
      setSubmitting(false);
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
        <p className="text-gray-600 mt-4">Loading RFQ details...</p>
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
        Back to RFQs
      </button>

      <div className="bg-gray-50 rounded-lg border border-gray-200 p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{rfq.title}</h2>
        <div className="flex gap-3 text-sm text-gray-600 mb-4">
          <span>Category: {rfq.category}</span>
          <span>•</span>
          <span>Posted: {formatDate(rfq.created_at)}</span>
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

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Items & Pricing</h3>
          <div className="space-y-4">
            {items.map((item, index) => (
              <div key={item.id} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-start gap-3 mb-3">
                  <Package className="w-6 h-6 text-blue-600 mt-1" />
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{item.product_name}</h4>
                    <p className="text-sm text-gray-600">
                      Requested: {item.quantity} {item.unit}
                    </p>
                    {item.specifications && typeof item.specifications === 'object' && 'notes' in item.specifications && (
                      <p className="text-sm text-gray-600 mt-1">{item.specifications.notes as string}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Unit Price ($)
                    </label>
                    <input
                      type="number"
                      value={quoteItems[index]?.unit_price || 0}
                      onChange={(e) =>
                        handleQuoteItemChange(index, 'unit_price', parseFloat(e.target.value) || 0)
                      }
                      required
                      min="0"
                      step="0.01"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Quantity
                    </label>
                    <input
                      type="number"
                      value={quoteItems[index]?.quantity || 0}
                      onChange={(e) =>
                        handleQuoteItemChange(index, 'quantity', parseFloat(e.target.value) || 0)
                      }
                      required
                      min="0.01"
                      step="0.01"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Total
                    </label>
                    <div className="px-3 py-2 bg-gray-100 rounded-lg font-medium text-gray-900">
                      ${((quoteItems[index]?.unit_price || 0) * (quoteItems[index]?.quantity || 0)).toFixed(2)}
                    </div>
                  </div>

                  <div className="md:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Notes (optional)
                    </label>
                    <input
                      type="text"
                      value={quoteItems[index]?.notes || ''}
                      onChange={(e) => handleQuoteItemChange(index, 'notes', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Any specific notes for this item"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold text-gray-900">Total Quote Amount:</span>
              <span className="text-2xl font-bold text-blue-600">${calculateTotal().toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Additional Details</h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Delivery Timeline
              </label>
              <input
                type="text"
                value={quoteData.delivery_timeline}
                onChange={(e) => setQuoteData({ ...quoteData, delivery_timeline: e.target.value })}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., 7-10 business days"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Notes
              </label>
              <textarea
                value={quoteData.notes}
                onChange={(e) => setQuoteData({ ...quoteData, notes: e.target.value })}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Payment terms, warranty information, or any other relevant details"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send className="w-5 h-5" />
          {submitting ? 'Submitting Quote...' : 'Submit Quote'}
        </button>
      </form>
    </div>
  );
}
