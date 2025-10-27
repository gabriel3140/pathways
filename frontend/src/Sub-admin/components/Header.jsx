import React, { useState, useRef, useEffect, forwardRef } from "react"
import ReactDOM from "react-dom"
import { useNavigate } from "react-router-dom"
import { ChevronDown, User, LogOut, Bell } from "lucide-react"
import Logo from '../../assets/NU_shield.svg.png'
import Profile from '../../assets/chinatsu.png'
import { getApiBase } from "@/lib/apiBase"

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
      data-dropdown-content
    >
      <div className="py-1">{children}</div>
    </div>,
    document.body
  )
}

// DropdownMenuItem supports "asChild" to render child element (like Link or a)
const DropdownMenuItem = forwardRef(({ children, onClick, className = "", asChild = false }, ref) => {
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      ref,
      onClick,
      className: `flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 focus:outline-none ${className} ${children.props.className || ""}`.trim(),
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
  return (
    <div className="px-4 py-2 text-xs text-gray-400 uppercase tracking-wider select-none">{children}</div>
  )
}

function DropdownMenuSeparator() {
  return <div className="border-t border-gray-100 my-1" />
}

const API_BASE_URL = getApiBase()

export default function Header() {
  const [open, setOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [userData, setUserData] = useState({ name: '', email: '' })
  const [profileImage, setProfileImage] = useState(null)
  const buttonRef = useRef(null)
  const navigate = useNavigate()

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

  // Load profile on mount and listen for updates
  useEffect(() => {
    fetchUserProfile()
    
    // Listen for profile update events
    const handleProfileUpdate = () => {
      fetchUserProfile()
    }
    
    window.addEventListener('profileUpdated', handleProfileUpdate)
    return () => window.removeEventListener('profileUpdated', handleProfileUpdate)
  }, [])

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
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Handle navigation and close dropdown synchronously
  const handleNavigate = (path) => {
    setOpen(false)
    navigate(path)
  }

  // Laravel 10 logout function with redirect to home page
  const handleLogout = async () => {
    setIsLoggingOut(true)
    setOpen(false)

    try {
      // Get CSRF token from meta tag
      const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
      
      if (!csrfToken) {
        console.error('CSRF token not found')
        // Direct redirect to home page as fallback
        window.location.href = '/'
        return
      }

      // Make logout request to Laravel with redirect parameter
      await fetch('/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken,
          'Accept': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'same-origin',
        body: JSON.stringify({
          redirect_to: '/' // Send redirect preference to home page
        })
      })

      // Clear storage and redirect to home page regardless of response
      localStorage.clear()
      sessionStorage.clear()
      window.location.href = '/' // redirect to home page after logout
      
    } catch (error) {
      console.error('Logout error:', error)
      // Clear storage and redirect to home page even if request fails
      localStorage.clear()
      sessionStorage.clear()
      window.location.href = '/' // fallback redirect
    } finally {
      setIsLoggingOut(false)
    }
  }


  return (
    <header className="bg-yellow-400 h-12 flex items-center justify-between px-4 relative z-10">
      <div className="flex items-center">
        <div className="w-8 h-8 rounded-full bg-blue-800 flex items-center justify-center">
          <img src={Logo} alt="NU LIPA" width={32} height={32} className="rounded-full" />
        </div>
        <span className="font-bold text-sm ml-2">NU LIPA</span>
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
                <img src={Profile} alt="Profile" width={32} height={32} className="rounded-full" />
              )}
            </div>
            <ChevronDown className="h-4 w-4" />
          </div>
        </DropdownMenuTrigger>

        <DropdownMenuContent open={open} anchorRef={buttonRef}>
          <div data-dropdown-content>
            <DropdownMenuLabel>
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{userData.name || 'User'}</p>
                <p className="text-xs leading-none text-gray-500">{userData.email || 'No email'}</p>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              className="cursor-pointer"
              onClick={() => handleNavigate("/c_profile")}
            >
              <User className="mr-2 h-4 w-4" />
              Profile
            </DropdownMenuItem>

            <DropdownMenuItem
              className="cursor-pointer"
              onClick={() => handleNavigate("/ad_notification")}
            >
              <Bell className="mr-2 h-4 w-4" />
              Notifications
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              className={`cursor-pointer text-red-600 ${isLoggingOut ? 'opacity-50' : ''}`}
              onClick={handleLogout}
            >
              <LogOut className="mr-2 h-4 w-4" />
              {isLoggingOut ? 'Signing out...' : 'Sign out'}
            </DropdownMenuItem>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
