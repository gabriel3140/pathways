import React, { useState, useRef, useEffect, forwardRef } from "react"
import ReactDOM from "react-dom"
import { Link, useNavigate } from "react-router-dom"
import { ChevronDown, User, LogOut, Bell, Clock, FileText, CheckCircle, AlertCircle } from "lucide-react"
import axios from 'axios'
import Logo from '../../assets/NU_shield.svg.png'
import Profile from '../../assets/chinatsu.png'
import { getApiBase } from "@/lib/apiBase"

// ============= AXIOS CONFIGURATION =============
const API_BASE_HOST = getApiBase().replace(/\/$/, '').replace(/\/api$/, '')
const API_CONFIG = {
  BASE_URL: API_BASE_HOST,
  TIMEOUT: 15000,
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  }
};

// Create axios instance for partner authentication
const partnerAPI = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  headers: API_CONFIG.HEADERS,
  timeout: API_CONFIG.TIMEOUT,
});

// Request interceptor
partnerAPI.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('partner_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ============= PARTNER AUTH SERVICE =============
const partnerAuthService = {
  // Logout function
  logout: async () => {
    try {
      await partnerAPI.post('/api/partner/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear local storage regardless of API call success
      localStorage.removeItem('partner_token');
      localStorage.removeItem('partner_data');
      localStorage.removeItem('user_type');
      delete partnerAPI.defaults.headers.common['Authorization'];
    }
  },

  // Get stored partner data
  getStoredPartner: () => {
    try {
      const partnerData = localStorage.getItem('partner_data');
      return partnerData ? JSON.parse(partnerData) : null;
    } catch (error) {
      console.error('Error parsing partner data:', error);
      return null;
    }
  }
};

// Dropdown components (unchanged except DropdownMenuItem)
function DropdownMenu({ children }) {
  return <div className="relative inline-block text-left">{children}</div>
}

const DropdownMenuTrigger = forwardRef(({ children, onClick }, ref) => (
  <button
    onClick={e => {
      e.stopPropagation() // prevent immediate close on toggle
      onClick && onClick(e)
    }}
    ref={ref}
    className="inline-flex items-center justify-center rounded-md px-2 py-1 bg-transparent text-sm font-medium text-gray-700 hover:bg-yellow-500/20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-300"
    aria-haspopup="true"
    aria-expanded="false"
    type="button"
  >
    {children}
  </button>
))
DropdownMenuTrigger.displayName = "DropdownMenuTrigger"

function DropdownMenuContent({ children, open, anchorRef }) {
  if (!open) return null

  const rect = anchorRef?.current?.getBoundingClientRect()

  return ReactDOM.createPortal(
    <div
      style={{
        position: "absolute",
        top: rect ? rect.bottom + window.scrollY : 0,
        left: rect ? rect.right - 224 + window.scrollX : 0,
        zIndex: 9999,
      }}
      className="origin-top-right rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 w-56"
    >
      <div className="py-1">{children}</div>
    </div>,
    document.body
  )
}

// DropdownMenuItem supports "asChild" to render child element (like Link or a)
const DropdownMenuItem = forwardRef(({ children, onClick, className = "", asChild = false, disabled = false }, ref) => {
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      ref,
      onClick,
      className: `flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 focus:outline-none ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className} ${children.props.className || ""}`.trim(),
    })
  }

  return (
    <button
      onClick={onClick}
      ref={ref}
      disabled={disabled}
      className={`flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 focus:outline-none ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      type="button"
    >
      {children}
    </button>
  )
})
DropdownMenuItem.displayName = "DropdownMenuItem"

function DropdownMenuLabel({ children }) {
  return (
    <div className="px-4 py-2 text-xs text-gray-400 uppercase tracking-wider select-none">{children}</div>
  )
}

function DropdownMenuSeparator() {
  return <div className="border-t border-gray-100 my-1" />
}

export default function Header() {
  const [open, setOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [partnerData, setPartnerData] = useState(null)
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [loadingNotifications, setLoadingNotifications] = useState(false)
  const buttonRef = useRef(null)
  const notificationRef = useRef(null)
  const navigate = useNavigate()

  // Load partner data on component mount
  useEffect(() => {
    const partner = partnerAuthService.getStoredPartner();
    setPartnerData(partner);
    fetchNotifications();
  }, []);

  // Fetch notifications
  const fetchNotifications = async () => {
    setLoadingNotifications(true);
    try {
      const response = await partnerAPI.get('/api/notifications?user_type=partner');
      if (response.data.success) {
        setNotifications(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setLoadingNotifications(false);
    }
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent':
      case 'high':
        return "text-red-600 bg-red-50 border-red-200"
      case 'medium':
        return "text-orange-600 bg-orange-50 border-orange-200"
      case 'success':
        return "text-green-600 bg-green-50 border-green-200"
      case 'low':
        return "text-blue-600 bg-blue-50 border-blue-200"
      default:
        return "text-gray-600 bg-gray-50 border-gray-200"
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'moa_approved':
        return <CheckCircle className="h-4 w-4" />
      case 'moa_rejected':
      case 'moa_needs_revision':
        return <AlertCircle className="h-4 w-4" />
      case 'application_status':
        return <FileText className="h-4 w-4" />
      default:
        return <Bell className="h-4 w-4" />
    }
  };

  const formatTimestamp = (timestamp) => {
    const now = new Date();
    const diff = now.getTime() - new Date(timestamp).getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 60) {
      return `${minutes}m ago`;
    } else if (hours < 24) {
      return `${hours}h ago`;
    } else {
      return `${days}d ago`;
    }
  };

  const markAsRead = async (id) => {
    try {
      await partnerAPI.patch(`/api/notifications/${id}/read`);
      setNotifications(prev =>
        prev.map(notification =>
          notification.id === id ? { ...notification, is_read: true } : notification
        )
      );
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await partnerAPI.patch('/api/notifications/mark-all-read', {
        user_type: 'partner'
      });
      setNotifications(prev => prev.map(notification => ({ ...notification, is_read: true })));
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  };

  // Close dropdown when clicking outside anywhere
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        buttonRef.current &&
        !buttonRef.current.contains(event.target) &&
        !event.target.closest("[data-dropdown-content]")
      ) {
        setOpen(false)
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setNotificationOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Handle navigation and close dropdown synchronously
  const handleNavigate = (path) => {
    setOpen(false)
    navigate(path)
  }

  // Handle logout
  const handleLogout = async () => {
    setIsLoggingOut(true);
    setOpen(false);

    try {
      await partnerAuthService.logout();
      
      // Show success message briefly
      console.log('Partner logged out successfully');
      
      // Navigate to home page
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
      // Even if logout API fails, still redirect to home
      navigate('/');
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="bg-yellow-400 h-12 flex items-center justify-between px-4 relative z-10">
      <div className="flex items-center">
        <div className="w-8 h-8 rounded-full bg-blue-800 flex items-center justify-center">
          <img src={Logo} alt="NU LIPA" width={32} height={32} className="rounded-full" />
        </div>
        <span className="font-bold text-sm ml-2">NU LIPA</span>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative" ref={notificationRef}>
          <button
            onClick={(e) => {
              e.stopPropagation()
              setNotificationOpen(!notificationOpen)
            }}
            className="inline-flex items-center justify-center rounded-md p-2 bg-transparent text-gray-700 hover:bg-yellow-500/20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-300 relative"
            title="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full min-w-5 h-5 flex items-center justify-center font-bold px-1 border-2 border-yellow-400 shadow-sm">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {notificationOpen && (
            <div
              className="absolute right-0 top-full mt-2 w-96 z-[9999] bg-white rounded-md shadow-xl border"
              onClick={(e) => {
                e.stopPropagation()
              }}
            >
              <div className="p-0">
                <div className="p-4 border-b flex items-center justify-between bg-white">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">Notifications</h3>
                    {unreadCount > 0 && (
                      <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-xs text-gray-600 hover:text-gray-800 px-2 py-1 hover:bg-gray-100 rounded"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-96 overflow-y-auto bg-white">
                  {loadingNotifications ? (
                    <div className="p-6 text-center text-gray-500">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-2"></div>
                      <p>Loading notifications...</p>
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="p-6 text-center text-gray-500">
                      <p>No notifications</p>
                    </div>
                  ) : (
                    notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`p-4 border-b last:border-b-0 hover:bg-gray-50 transition-colors cursor-pointer ${
                          !notification.is_read ? "bg-blue-50/50" : ""
                        }`}
                        onClick={() => !notification.is_read && markAsRead(notification.id)}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`p-1.5 rounded-lg ${getPriorityColor(notification.priority)}`}>
                            {getTypeIcon(notification.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4
                                    className={`text-sm font-medium ${!notification.is_read ? "text-gray-900" : "text-gray-600"}`}
                                  >
                                    {notification.title}
                                  </h4>
                                  {!notification.is_read && <div className="w-2 h-2 bg-blue-500 rounded-full"></div>}
                                </div>
                                <p className="text-xs text-gray-600 mb-2 line-clamp-2">{notification.message}</p>
                                <div className="flex items-center justify-between">
                                  <span className="text-xs text-gray-500">
                                    {formatTimestamp(notification.created_at)}
                                  </span>
                                  {!notification.is_read && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        markAsRead(notification.id)
                                      }}
                                      className="text-xs text-blue-600 hover:text-blue-800 px-2 py-1 hover:bg-blue-50 rounded"
                                    >
                                      Mark read
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {notifications.length > 0 && (
                  <div className="p-3 border-t bg-gray-50">
                    <button
                      onClick={() => setNotificationOpen(false)}
                      className="w-full text-xs text-gray-600 hover:text-gray-800 py-2 hover:bg-gray-100 rounded"
                    >
                      Close Notifications
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger onClick={() => setOpen((prev) => !prev)} ref={buttonRef}>
            <div className="flex items-center gap-2">
              <span className="text-sm">
                {partnerData?.email || 'partner@email.com'}
              </span>
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
                <img src={Profile} alt="Profile" width={32} height={32} className="rounded-full" />
              </div>
              <ChevronDown className="h-4 w-4" />
            </div>
          </DropdownMenuTrigger>

        <DropdownMenuContent open={open} anchorRef={buttonRef}>
          <div data-dropdown-content>
            <DropdownMenuLabel>
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">
                  {partnerData?.contact_person || 'Partner Name'}
                </p>
                <p className="text-xs leading-none text-gray-500">
                  {partnerData?.email || 'partner@email.com'}
                </p>
                <p className="text-xs leading-none text-blue-600">
                  {partnerData?.company_name || 'Company Name'}
                </p>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              className="cursor-pointer"
              onClick={() => handleNavigate("/industry_profile")}
            >
              <User className="mr-2 h-4 w-4" />
              Profile
            </DropdownMenuItem>

            <DropdownMenuItem
              className="cursor-pointer"
              onClick={() => handleNavigate("/industry_notifications")}
            >
              <Bell className="mr-2 h-4 w-4" />
              Notifications
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              className="cursor-pointer text-red-600"
              onClick={() => handleNavigate("/home")}
            >
              {isLoggingOut ? (
                <>
                  <div className="mr-2 h-4 w-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                  Signing out...
                </>
              ) : (
                <>
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign out
                </>
              )}
            </DropdownMenuItem>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
      </div>
    </header>
  )
}