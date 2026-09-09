import React, { useState } from 'react'
import { format } from 'date-fns'
import { Calendar, Clock, User, Video, MapPin, CreditCard, AlertCircle } from 'lucide-react'
import PaymentMethodModal from './PaymentMethodModal'

const BookingCard = ({ booking, onCancel, onJoinSession, onPaymentComplete }) => {
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const getStatusColor = (status) => {
    switch (status) {
      case 'CONFIRMED':
        return 'bg-green-100 text-green-800'
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800'
      case 'CANCELLED':
        return 'bg-red-100 text-red-800'
      case 'COMPLETED':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const isUpcoming = () => {
    const startTime = new Date(booking.time_slot_details.start_datetime)
    const now = new Date()
    return startTime > now
  }

  const canJoinNow = () => {
    const startTime = new Date(booking.time_slot_details.start_datetime)
    const endTime = new Date(booking.time_slot_details.end_datetime)
    const now = new Date()
    const joinWindowStart = new Date(startTime.getTime() - 10 * 60000) // 10 minutes before
    return now >= joinWindowStart && now <= endTime
  }

  return (
    <div className="card">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-bold text-gray-900">{booking.course_title}</h3>
          <p className="text-sm text-gray-600">Teacher: {booking.teacher_name}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(booking.status)}`}>
          {booking.status}
        </span>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center text-gray-600">
          <Calendar size={18} className="mr-2" />
          <span>{format(new Date(booking.time_slot_details.start_datetime), 'PPP')}</span>
        </div>
        <div className="flex items-center text-gray-600">
          <Clock size={18} className="mr-2" />
          <span>
            {format(new Date(booking.time_slot_details.start_datetime), 'p')} -{' '}
            {format(new Date(booking.time_slot_details.end_datetime), 'p')}
          </span>
        </div>
        {booking.time_slot_details.meeting_type === 'ZOOM' ? (
          <div className="flex items-center text-gray-600">
            <Video size={18} className="mr-2" />
            <span>Zoom Meeting</span>
          </div>
        ) : (
          <div className="flex items-center text-gray-600">
            <MapPin size={18} className="mr-2" />
            <span>In-App Meeting</span>
          </div>
        )}
      </div>

      {booking.is_primary && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-2 mb-4">
          <p className="text-xs text-blue-800 font-medium">Primary Booking</p>
        </div>
      )}

      {booking.status === 'PENDING' && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
          <div className="flex items-start">
            <AlertCircle size={20} className="text-yellow-600 mr-2 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-yellow-800">Payment Required</p>
              <p className="text-xs text-yellow-700">Complete payment to confirm your booking</p>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-2">
        {booking.status === 'PENDING' && (
          <button
            onClick={() => setShowPaymentModal(true)}
            className="btn-primary flex-1 flex items-center justify-center"
          >
            <CreditCard size={18} className="mr-2" />
            Complete Payment
          </button>
        )}
        
        {canJoinNow() && booking.status === 'CONFIRMED' && (
          <button
            onClick={() => onJoinSession(booking)}
            className="btn-primary flex-1"
          >
            Join Session
          </button>
        )}
        {isUpcoming() && booking.status === 'CONFIRMED' && (
          <button
            onClick={() => onCancel(booking.id)}
            className="btn-secondary"
          >
            Cancel
          </button>
        )}
      </div>

      {showPaymentModal && (
        <PaymentMethodModal
          booking={booking}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={() => {
            setShowPaymentModal(false)
            if (onPaymentComplete) {
              onPaymentComplete()
            }
          }}
        />
      )}
    </div>
  )
}

export default BookingCard
