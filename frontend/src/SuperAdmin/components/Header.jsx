"use client"

import React, { useState, useRef, useEffect, forwardRef } from "react"
import ReactDOM from "react-dom"
import { ChevronDown, User, LogOut, Bell, Clock, FileText, Megaphone, CheckCircle } from "lucide-react"
import Profile from "../../assets/chinatsu.png" 
import Logo from "../../assets/NU_shield.svg.png"

// Dropdown components
function DropdownMenu({ children }) {
  return <div className="relative inline-block text-left">{children}</div>
}

const DropdownMenuTrigger = forwardRef(({ children, onClick }, ref) => (
  <button
    onClick={(e) => {
      e.stopPropagation()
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
      data-dropdown-content
    >
      <div className="py-1">{children}</div>
    </div>,
    document.body,
  )
}

// DropdownMenuItem supports "asChild" to render child element (like Link or a)
const DropdownMenuItem = forwardRef(({ children, onClick, className = "", asChild = false }, ref) => {
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      ref,
      onClick,
      className:
        `flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 focus:outline-none ${className} ${children.props.className || ""}`.trim(),
    })
  }

  return (
    <button
      onClick={onClick}
      ref={ref}
      className={`flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 focus:outline-none ${className}`}
      type="button"
    >
      {children}
    </button>
  )
})
DropdownMenuItem.displayName = "DropdownMenuItem"

function DropdownMenuLabel({ children }) {
  return <div className="px-4 py-2 text-xs text-gray-400 uppercase tracking-wider select-none">{children}</div>
}

function DropdownMenuSeparator() {
  return <div className="border-t border-gray-100 my-1" />
}

export default function Header() {
  const [open, setOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [loadingNotifications, setLoadingNotifications] = useState(false)
  const [userData, setUserData] = useState({ name: 'User', email: '' })
  const [displayName, setDisplayName] = useState('User')
  const [profileImage, setProfileImage] = useState(null)

  const buttonRef = useRef(null)
  const notificationRef = useRef(null)

  const unreadCount = notifications.filter((n) => !n.is_read).length

  import { getApiBase } from "@/lib/apiBase"
  const API_BASE_URL = getApiBase()

  // Fetch user profile
  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem("user_token")
      if (!token) return

      const response = await fetch(`${API_BASE_URL}/users/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        if (data.ok && data.user) {
          setUserData({
            name: data.user.name || '',
            email: data.user.email || ''
          })
          setDisplayName(data.user.name || 'User')
          if (data.user.profile_image) {
            const imageUrl = `${API_BASE_URL.replace('/api', '')}/storage/${data.user.profile_image}`
            setProfileImage(imageUrl)
          }
          localStorage.setItem("user_data", JSON.stringify(data.user))
          localStorage.setItem("display_name", data.user.name || 'User')
        }
      }
    } catch (error) {
      console.error("Error fetching profile:", error)
    }
  }

  // Load user data from localStorage and fetch from API
  useEffect(() => {
    try {
      const storedUserData = JSON.parse(localStorage.getItem("user_data") || "{}");
      const storedDisplayName = localStorage.getItem("display_name") || storedUserData.name || 'User';
      setUserData(storedUserData);
      setDisplayName(storedDisplayName);
      if (storedUserData.profile_image) {
        const imageUrl = `${API_BASE_URL.replace('/api', '')}/storage/${storedUserData.profile_image}`
        setProfileImage(imageUrl)
      }
    } catch (error) {
      console.error('Failed to load user data:', error);
    }
    
    // Fetch fresh data from API
    fetchUserProfile()
    
    // Listen for profile update events
    const handleProfileUpdate = () => {
      fetchUserProfile()
    }
    
    window.addEventListener('profileUpdated', handleProfileUpdate)
    return () => window.removeEventListener('profileUpdated', handleProfileUpdate)
  }, []);

  // Fetch notifications
  const fetchNotifications = async () => {
    setLoadingNotifications(true);
    try {
      const storedUserData = JSON.parse(localStorage.getItem("user_data") || "{}");
      const response = await fetch(`${API_BASE_URL.replace(/\\/$/, '').replace(/\/api$/, '')}/api/notifications?user_type=AILPO&user_id=${storedUserData.id || ''}`, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('user_token')}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        setNotifications(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setLoadingNotifications(false);
    }
  };

  // Load notifications on mount and set up polling
  useEffect(() => {
    fetchNotifications();
    // Poll for new notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "urgent":
        return "text-red-600 bg-red-50 border-red-200"
      case "medium":
        return "text-orange-600 bg-orange-50 border-orange-200"
      case "success":
        return "text-green-600 bg-green-50 border-green-200"
      case "low":
        return "text-blue-600 bg-blue-50 border-blue-200"
      default:
        return "text-gray-600 bg-gray-50 border-gray-200"
    }
  }

  const getTypeIcon = (type) => {
    switch (type) {
      case "contract-expiration":
        return <Clock className="h-4 w-4" />
      case "document-review":
        return <FileText className="h-4 w-4" />
      case "application-status":
        return <CheckCircle className="h-4 w-4" />
      case "announcement":
        return <Megaphone className="h-4 w-4" />
      default:
        return <Bell className="h-4 w-4" />
    }
  }

  const formatTimestamp = (timestamp) => {
    const now = new Date()
    const diff = now.getTime() - new Date(timestamp).getTime()
    const minutes = Math.floor(diff / (1000 * 60))
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (minutes < 60) {
      return `${minutes}m ago`
    } else if (hours < 24) {
      return `${hours}h ago`
    } else {
      return `${days}d ago`
    }
  }

  const markAsRead = async (id) => {
    try {
      await fetch(`${API_BASE_URL.replace(/\\/$/, '').replace(/\/api$/, '')}/api/notifications/${id}/read`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });
      setNotifications((prev) =>
        prev.map((notification) => (notification.id === id ? { ...notification, is_read: true } : notification)),
      )
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  }

  const markAllAsRead = async () => {
    try {
      const storedUserData = JSON.parse(localStorage.getItem("user_data") || "{}");
      await fetch(`${API_BASE_URL.replace(/\\/$/, '').replace(/\/api$/, '')}/api/notifications/mark-all-read`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('user_token')}`,
        },
        body: JSON.stringify({
          user_type: 'AILPO',
          user_id: storedUserData.id
        }),
      });
      setNotifications((prev) => prev.map((notification) => ({ ...notification, is_read: true })))
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  }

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

  const handleNavigate = (path) => {
    setOpen(false)
    window.location.href = path
  }

  const handleLogout = async () => {
    setIsLoggingOut(true)
    setOpen(false)

    // Clear all session data
    localStorage.removeItem("user_token")
    localStorage.removeItem("user_type")
    localStorage.removeItem("user_data")
    localStorage.removeItem("display_name")

    // Redirect to login
    window.location.href = "/login"
    setIsLoggingOut(false)
  }

  return (
    <header className="bg-yellow-400 h-12 flex items-center justify-between px-4 relative z-10">
      <div className="flex items-center">
        <div className="w-8 h-8 rounded-full bg-blue-800 flex items-center justify-center">
          <img
            src={Logo}
            alt="NU LIPA"
            width={32}
            height={32}
            className="rounded-full"
          />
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
              <span className="text-sm">{userData.email ? (userData.email.length > 20 ? userData.email.substring(0, 17) + '...' : userData.email) : 'User'}</span>
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center overflow-hidden">
                {profileImage ? (
                  <img
                    src={profileImage}
                    alt="Profile"
                    width={32}
                    height={32}
                    className="rounded-full object-cover"
                    onError={() => setProfileImage(null)}
                  />
                ) : (
                  <img
                    src={Profile}
                    alt="Profile"
                    width={32}
                    height={32}
                    className="rounded-full"
                  />
                )}
              </div>
              <ChevronDown className="h-4 w-4" />
            </div>
          </DropdownMenuTrigger>

          <DropdownMenuContent open={open} anchorRef={buttonRef}>
            <div data-dropdown-content>
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{displayName}</p>
                  <p className="text-xs leading-none text-gray-500">{userData.email || 'No email'}</p>
                </div>
              </DropdownMenuLabel>

              <DropdownMenuSeparator />

              <DropdownMenuItem className="cursor-pointer" onClick={() => handleNavigate("/superadminprofile")}>
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className={`cursor-pointer text-red-600 ${isLoggingOut ? "opacity-50" : ""}`}
                onClick={handleLogout}
              >
                <LogOut className="mr-2 h-4 w-4" />
                {isLoggingOut ? "Signing out..." : "Sign out"}
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
