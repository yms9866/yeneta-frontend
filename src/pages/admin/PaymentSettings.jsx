import React, { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { adminAPI } from '../../api/admin'
import toast from 'react-hot-toast'

const PaymentSettings = () => {
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({})

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      const data = await adminAPI.getPaymentSettings()
      setSettings(data)
      setFormData(data)
    } catch (error) {
      toast.error('Failed to load settings')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await adminAPI.updatePaymentSettings(formData)
      toast.success('Settings updated')
      setEditing(false)
      loadSettings()
    } catch (error) {
      toast.error('Failed to update settings')
    }
  }

  if (loading || !settings) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold">Payment Settings</h1>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Admin Fee Percentage
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={formData.admin_fee_percentage}
                onChange={(e) => setFormData({ ...formData, admin_fee_percentage: e.target.value })}
                disabled={!editing}
                className="input-field disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
              <input
                type="text"
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                disabled={!editing}
                className="input-field disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Refund Policy (Days)
              </label>
              <input
                type="number"
                min="0"
                value={formData.refund_policy_days}
                onChange={(e) => setFormData({ ...formData, refund_policy_days: e.target.value })}
                disabled={!editing}
                className="input-field disabled:bg-gray-100"
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.allow_cash_payment}
                  onChange={(e) => setFormData({ ...formData, allow_cash_payment: e.target.checked })}
                  disabled={!editing}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">Allow Cash Payment</span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.allow_bank_transfer}
                  onChange={(e) => setFormData({ ...formData, allow_bank_transfer: e.target.checked })}
                  disabled={!editing}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">Allow Bank Transfer</span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.auto_payment_on_booking}
                  onChange={(e) => setFormData({ ...formData, auto_payment_on_booking: e.target.checked })}
                  disabled={!editing}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">Auto Payment on Booking</span>
              </label>
            </div>

            <div className="flex gap-3 pt-4">
              {!editing ? (
                <button type="button" onClick={() => setEditing(true)} className="btn-primary">
                  Edit Settings
                </button>
              ) : (
                <>
                  <button type="submit" className="btn-primary">Save Changes</button>
                  <button
                    type="button"
                    onClick={() => { setEditing(false); setFormData(settings); }}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </>
              )}
            </div>
          </form>
        </div>
      </div>
    </Layout>
  )
}

export default PaymentSettings
