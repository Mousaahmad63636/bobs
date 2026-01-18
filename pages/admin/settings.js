import { useState, useEffect } from 'react';
import Head from 'next/head';
import AdminLayout from '../../components/AdminLayout';

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    phoneNumber: '',
    currencySymbol: '',
    deliveryFee: 0,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await fetch('/api/settings');
      if (response.ok) {
        const data = await response.json();
        setSettings({
          phoneNumber: data.phoneNumber || '',
          currencySymbol: data.currencySymbol || '',
          deliveryFee: data.deliveryFee ?? 0,
        });
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      setMessage({ type: 'error', text: 'Failed to load settings' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Settings saved successfully!' });
      } else {
        const error = await response.json();
        setMessage({ type: 'error', text: error.error || 'Failed to save settings' });
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      setMessage({ type: 'error', text: 'Failed to save settings' });
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field, value) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  if (loading) {
    return (
      <AdminLayout title="Settings">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-menu-accent-500"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Settings">
      <Head>
        <title>Settings - Admin</title>
      </Head>

      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-menu-gray-100 p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-menu-gray-900">General Settings</h2>
            <p className="text-sm text-menu-gray-500 mt-1">
              Configure your menu's phone number and currency settings
            </p>
          </div>

          {message.text && (
            <div
              className={`mb-6 p-4 rounded-lg ${
                message.type === 'success'
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}
            >
              {message.text}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-6">
            {/* Phone Number */}
            <div>
              <label htmlFor="phoneNumber" className="block text-sm font-medium text-menu-gray-700 mb-2">
                WhatsApp Phone Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="w-5 h-5 text-red-500" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                </div>
                <input
                  type="text"
                  id="phoneNumber"
                  value={settings.phoneNumber}
                  onChange={(e) => handleChange('phoneNumber', e.target.value)}
                  placeholder="e.g., 96100000000"
                  className="w-full pl-10 pr-4 py-3 border border-menu-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-menu-accent-500 focus:border-transparent"
                />
              </div>
              <p className="mt-2 text-xs text-menu-gray-500">
                Enter the phone number with country code (no + sign). Example: 96100000000
              </p>
            </div>

            {/* Currency Symbol */}
            <div>
              <label htmlFor="currencySymbol" className="block text-sm font-medium text-menu-gray-700 mb-2">
                Currency Symbol
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="w-5 h-5 text-menu-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  id="currencySymbol"
                  value={settings.currencySymbol}
                  onChange={(e) => handleChange('currencySymbol', e.target.value)}
                  placeholder="e.g., LBP, USD, $, €"
                  className="w-full pl-10 pr-4 py-3 border border-menu-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-menu-accent-500 focus:border-transparent"
                />
              </div>
              <p className="mt-2 text-xs text-menu-gray-500">
                Enter the currency symbol or code to display with prices. Examples: LBP, USD, $, €, ₺
              </p>
            </div>

            {/* Delivery Fee */}
            <div>
              <label htmlFor="deliveryFee" className="block text-sm font-medium text-menu-gray-700 mb-2">
                Delivery Fee
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="w-5 h-5 text-menu-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                  </svg>
                </div>
                <input
                  type="number"
                  id="deliveryFee"
                  value={settings.deliveryFee}
                  onChange={(e) => handleChange('deliveryFee', parseFloat(e.target.value) || 0)}
                  placeholder="e.g., 50000"
                  min="0"
                  className="w-full pl-10 pr-4 py-3 border border-menu-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-menu-accent-500 focus:border-transparent"
                />
              </div>
              <p className="mt-2 text-xs text-menu-gray-500">
                Enter the delivery fee amount. Set to 0 for free delivery.
              </p>
            </div>

            {/* Preview */}
            <div className="bg-menu-gray-50 rounded-lg p-4">
              <h3 className="text-sm font-medium text-menu-gray-700 mb-3">Preview</h3>
              <div className="flex flex-wrap items-center gap-4">
                <div className="bg-white rounded-lg p-3 border border-menu-gray-200">
                  <p className="text-sm text-menu-gray-500 mb-1">Price Display:</p>
                  <p className="text-lg font-semibold text-red-600">
                    150,000 {settings.currencySymbol || 'LBP'}
                  </p>
                </div>
                <div className="bg-white rounded-lg p-3 border border-menu-gray-200">
                  <p className="text-sm text-menu-gray-500 mb-1">Delivery Fee:</p>
                  <p className="text-lg font-semibold text-red-600">
                    {settings.deliveryFee > 0 ? `${Math.round(settings.deliveryFee).toLocaleString()} ${settings.currencySymbol || 'LBP'}` : 'Free'}
                  </p>
                </div>
                <div className="bg-white rounded-lg p-3 border border-menu-gray-200">
                  <p className="text-sm text-menu-gray-500 mb-1">WhatsApp:</p>
                  <p className="text-sm text-menu-gray-700">
                    +{settings.phoneNumber || '96100000000'}
                  </p>
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end pt-4">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center px-6 py-3 bg-menu-accent-500 text-white font-medium rounded-lg hover:bg-menu-accent-600 focus:outline-none focus:ring-2 focus:ring-menu-accent-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Save Settings
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
