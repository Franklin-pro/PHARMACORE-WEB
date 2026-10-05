import React, { useState, useEffect } from 'react'
import { Bell, Check, Trash2, CheckCheck, Filter, Truck, Receipt } from 'lucide-react'
import { ownerService } from '../../../services/owner.service'
import { DashboardLayout } from '../../../components/layout/DashboardLayout'
import { notificationService } from '../../../services/notification.service'
import { useAuth } from '../../../hooks/useAuth'

const SERVICE_ROLES = ['ACCOUNTANT', 'PHARMACIST', 'CASHIER', 'STORE_KEEPER']

function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const { role } = useAuth()

  const getService = () => (role === 'OWNER' ? ownerService : notificationService)

  useEffect(() => {
    fetchNotifications()
    const intervalId = setInterval(fetchNotifications, 30000)
    return () => clearInterval(intervalId)
  }, [])

  const fetchNotifications = async () => {
    try {
      setLoading(true)
      const data = await ownerService.getNotifications()
      setNotifications(data.results || data || [])
    } catch (error) {
      console.error('Failed to fetch notifications:', error)
      setNotifications([])
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (id) => {
    try {
      await getService().markNotificationAsRead(id)
      setNotifications(prev =>
        prev.map(n => (n.id === id ? { ...n, is_read: true } : n))
      )
    } catch (error) {
      console.error('Failed to mark notification as read:', error)
    }
  }

  const deleteNotification = async (id) => {
    try {
      await getService().deleteNotification(id)
      setNotifications(prev => prev.filter(n => n.id !== id))
    } catch (error) {
      console.error('Failed to delete notification:', error)
    }
  }

  const markAllAsRead = async () => {
    try {
      const unread = notifications.filter(n => !n.is_read)
      await Promise.all(unread.map(n => getService().markNotificationAsRead(n.id)))
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error)
    }
  }

  const getTimeAgo = (date) => {
    const diffInMinutes = Math.floor((new Date() - new Date(date)) / 60000)
    if (diffInMinutes < 1) return 'Just now'
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`
    return `${Math.floor(diffInMinutes / 1440)}d ago`
  }

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'DELIVERY_READY':
        return <Truck className="w-[18px] h-[18px]" />
      case 'LOW_STOCK':
        return <Bell className="w-[18px] h-[18px]" />
      case 'REPORT_READY':
        return <Receipt className="w-[18px] h-[18px]" />
      default:
        return <Bell className="w-[18px] h-[18px]" />
    }
  }

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread') return !n.is_read
    if (filter === 'read') return n.is_read
    return true
  })

  const unreadCount = notifications.filter(n => !n.is_read).length

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-2xl font-medium text-gray-900 dark:text-white">Notifications</h1>
          {unreadCount > 0 && (
            <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-medium px-3 py-1 rounded-md">
              {unreadCount} unread
            </span>
          )}
        </div>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-5">
          Stay updated with your latest activity
        </p>

        {/* Toolbar */}
        <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
          <div className="flex gap-2">
            {['all', 'unread', 'read'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`text-sm px-3.5 py-1.5 rounded-md border transition-colors ${
                  filter === f
                    ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                    : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="flex items-center gap-1.5 text-sm px-3.5 py-1.5 rounded-md border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <CheckCheck className="w-4 h-4" />
              Mark all as read
            </button>
          )}
        </div>

        {/* List */}
        <div className="flex flex-col gap-2">
          {loading ? (
            [...Array(3)].map((_, i) => (
              <div
                key={i}
                className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-lg p-4 animate-pulse h-[88px]"
              />
            ))
          ) : filteredNotifications.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-lg p-12 text-center">
              <Bell className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <h3 className="text-base font-medium text-gray-900 dark:text-white mb-1">No notifications</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                {filter === 'unread'
                  ? "You're all caught up!"
                  : filter === 'read'
                  ? 'No read notifications yet'
                  : "You don't have any notifications yet"}
              </p>
            </div>
          ) : (
            filteredNotifications.map(notification => (
              <div
                key={notification.id}
                className={`bg-white dark:bg-gray-800 border rounded-lg p-4 flex gap-3 transition-opacity ${
                  notification.is_read
                    ? 'border-gray-100 dark:border-gray-700 opacity-75'
                    : 'border-blue-200 dark:border-blue-800'
                }`}
              >
                <div
                  className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center ${
                    notification.is_read
                      ? 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                      : 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                  }`}
                >
                  {getNotificationIcon(notification.type)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex justify-between gap-3 mb-0.5">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {notification.title}
                    </p>
                    <span className="text-xs text-gray-400 dark:text-gray-500 whitespace-nowrap">
                      {getTimeAgo(notification.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-300 leading-relaxed mb-2.5">
                    {notification.message}
                  </p>
                  <div className="flex gap-2">
                    {!notification.is_read && (
                      <button
                        onClick={() => markAsRead(notification.id)}
                        className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Mark as read
                      </button>
                    )}
                    <button
                      onClick={() => deleteNotification(notification.id)}
                      className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md border border-gray-200 dark:border-gray-700 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}

export default Notifications