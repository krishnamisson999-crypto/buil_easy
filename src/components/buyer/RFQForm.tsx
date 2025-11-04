import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Plus, X, CheckCircle } from 'lucide-react';

interface RFQItem {
  product_name: string;
  quantity: number;
  unit: string;
  specifications: string;
}

interface RFQFormProps {
  onSuccess: () => void;
}

export default function RFQForm({ onSuccess }: RFQFormProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    delivery_location: '',
    preferred_delivery_date: '',
    budget_min: '',
    budget_max: '',
  });

  const [items, setItems] = useState<RFQItem[]>([
    { product_name: '', quantity: 1, unit: 'kg', specifications: '' },
  ]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleItemChange = (index: number, field: keyof RFQItem, value: string | number) => {
    const updatedItems = [...items];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    setItems(updatedItems);
  };

  const addItem = () => {
    setItems([...items, { product_name: '', quantity: 1, unit: 'kg', specifications: '' }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e: React.FormEvent, status: 'draft' | 'published') => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!user) throw new Error('User not authenticated');

      const { data: rfqData, error: rfqError } = await supabase
        .from('rfqs')
        .insert({
          buyer_id: user.id,
          title: formData.title,
          description: formData.description,
          category: formData.category,
          delivery_location: formData.delivery_location,
          preferred_delivery_date: formData.preferred_delivery_date || null,
          budget_range: {
            min: formData.budget_min ? parseFloat(formData.budget_min) : undefined,
            max: formData.budget_max ? parseFloat(formData.budget_max) : undefined,
            currency: 'USD',
          },
          status,
        })
        .select()
        .single();

      if (rfqError) throw rfqError;

      const rfqItems = items.map((item) => ({
        rfq_id: rfqData.id,
        product_name: item.product_name,
        quantity: item.quantity,
        unit: item.unit,
        specifications: item.specifications ? JSON.parse(JSON.stringify({ notes: item.specifications })) : {},
      }));

      const { error: itemsError } = await supabase.from('rfq_items').insert(rfqItems);

      if (itemsError) throw itemsError;

      onSuccess();
    } catch (err) {
      console.error('Error creating RFQ:', err);
      setError(err instanceof Error ? err.message : 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium">
          {error}
        </div>
      )}

      {/* Basic Information Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
            1
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Order Details</h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Order Title
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
              placeholder="e.g., Bulk organic coffee beans"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
              >
                <option value="">Select</option>
                <option value="food">Food & Beverages</option>
                <option value="electronics">Electronics</option>
                <option value="textiles">Textiles</option>
                <option value="chemicals">Chemicals</option>
                <option value="machinery">Machinery</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Delivery Date
              </label>
              <input
                type="date"
                name="preferred_delivery_date"
                value={formData.preferred_delivery_date}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
              placeholder="Describe your requirements..."
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Delivery Location
            </label>
            <input
              type="text"
              name="delivery_location"
              value={formData.delivery_location}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
              placeholder="City, State, Country"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Min Budget
              </label>
              <input
                type="number"
                name="budget_min"
                value={formData.budget_min}
                onChange={handleChange}
                min="0"
                step="0.01"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Max Budget
              </label>
              <input
                type="number"
                name="budget_max"
                value={formData.budget_max}
                onChange={handleChange}
                min="0"
                step="0.01"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
                placeholder="0.00"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Items Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
              2
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Products</h3>
          </div>
          <button
            type="button"
            onClick={addItem}
            className="inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50 rounded-lg transition"
          >
            <Plus className="w-4 h-4" />
            Add Item
          </button>
        </div>

        {items.map((item, index) => (
          <div key={index} className="bg-gradient-to-br from-gray-50 to-gray-50 rounded-2xl p-4 border border-gray-100 space-y-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-gray-600">Item {index + 1}</span>
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  className="p-1 hover:bg-red-50 rounded-lg text-red-500 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            <div>
              <input
                type="text"
                value={item.product_name}
                onChange={(e) => handleItemChange(index, 'product_name', e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                placeholder="Product name"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <input
                  type="number"
                  value={item.quantity}
                  onChange={(e) => handleItemChange(index, 'quantity', parseFloat(e.target.value) || 0)}
                  required
                  min="0.01"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  placeholder="Qty"
                />
              </div>

              <div className="col-span-2">
                <select
                  value={item.unit}
                  onChange={(e) => handleItemChange(index, 'unit', e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                >
                  <option value="kg">kg</option>
                  <option value="g">g</option>
                  <option value="lb">lb</option>
                  <option value="oz">oz</option>
                  <option value="pcs">pcs</option>
                  <option value="box">box</option>
                  <option value="carton">carton</option>
                  <option value="pallet">pallet</option>
                </select>
              </div>
            </div>

            <div>
              <textarea
                value={item.specifications}
                onChange={(e) => handleItemChange(index, 'specifications', e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                placeholder="Specs & requirements"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4 sticky bottom-0 md:relative md:bottom-auto bg-white md:bg-transparent pb-4 md:pb-0 -mx-4 md:mx-0 px-4 md:px-0 border-t md:border-t-0">
        <button
          type="button"
          onClick={(e) => handleSubmit(e, 'draft')}
          disabled={loading}
          className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed text-base active:scale-95"
        >
          Save Draft
        </button>
        <button
          type="button"
          onClick={(e) => handleSubmit(e, 'published')}
          disabled={loading}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:shadow-lg text-white font-semibold rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed text-base active:scale-95"
        >
          <CheckCircle className="w-5 h-5" />
          {loading ? 'Publishing...' : 'Publish Order'}
        </button>
      </div>
    </div>
  );
}
