"use client";

import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  Briefcase,
  User,
  Bell,
  Menu,
  LogOut,
  Home,
  Settings,
  Check,
  CheckCheck,
  AlertCircle,
  Info,
  X,
  FileText,
  Star
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { getApiBase } from "@/lib/apiBase";

function initialsFrom(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "GU";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Studentsnavbar() {
  const navigate = useNavigate();
  const API_BASE_URL = getApiBase();
  const [open, setOpen] = React.useState(false);
  const [displayName, setDisplayName] = React.useState("Guest");
  const [isLoggedIn, setIsLoggedIn] = React.useState(false);
  const [notifications, setNotifications] = React.useState([]);
  const [unreadCount, setUnreadCount] = React.useState(0);
  const [notificationsOpen, setNotificationsOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [profileImage, setProfileImage] = React.useState("");

  // Fetch notifications
  const fetchNotifications = React.useCallback(async () => {
    if (!isLoggedIn) return;
    
    setLoading(true);
    try {
      const userData = JSON.parse(localStorage.getItem("user_data") || "{}");
      const response = await fetch(
        `${API_BASE_URL}/notifications?user_type=student&user_id=${userData.id || ''}`,
        {
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('user_token')}`,
          },
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        setNotifications(data.data || []);
        setUnreadCount(data.unread_count || 0);
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn]);

  // Mark notification as read
  const markAsRead = async (notificationId) => {
    try {
      await fetch(`${API_BASE_URL}/notifications/${notificationId}/read`, {
        method: 'PATCH',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('user_token')}`,
        },
      });
      // Refresh notifications
      fetchNotifications();
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      const userData = JSON.parse(localStorage.getItem("user_data") || "{}");
      await fetch(`${API_BASE_URL}/notifications/mark-all-read`, {
        method: 'PATCH',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('user_token')}`,
        },
        body: JSON.stringify({
          user_type: 'student',
          user_id: userData.id || '',
        }),
      });
      // Refresh notifications
      fetchNotifications();
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  };

  // Get notification icon based on type/priority
  const getNotificationIcon = (notification) => {
    switch (notification.priority) {
      case 'urgent':
      case 'high':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'medium':
        return <Bell className="h-4 w-4 text-blue-500" />;
      case 'low':
        return <Info className="h-4 w-4 text-gray-500" />;
      default:
        return <Bell className="h-4 w-4 text-gray-500" />;
    }
  };

  // Fetch student profile including profile picture
  const fetchStudentProfile = React.useCallback(async () => {
    try {
      const ud = JSON.parse(localStorage.getItem("user_data") || "{}");
      const studentId = ud?.studentId || ud?.student_id;
      
      if (!studentId) {
        // Fallback to localStorage
        const dn = localStorage.getItem("display_name");
        const full =
          (dn && dn.trim()) ||
          (ud?.firstName ? `${ud.firstName} ${ud.lastName || ""}`.trim() : "");
        setDisplayName(full || "Guest");
        setIsLoggedIn(!!localStorage.getItem("user_token"));
        
        // Try to get profile image from localStorage
        const storedAvatar = localStorage.getItem(`profile_avatar_${studentId}`) || "";
        setProfileImage(storedAvatar);
        return;
      }

      // Fetch fresh data from API
      const response = await fetch(`${API_BASE_URL}/students/profile?student_id=${studentId}`);
      const data = await response.json();
      
      if (data.ok && data.student) {
        const student = data.student;
        const fullName = `${student.first_name} ${student.last_name}`.trim();
        setDisplayName(fullName);
        localStorage.setItem("display_name", fullName);
        
        // Get profile image from localStorage (using student ID as key)
        const storedAvatar = localStorage.getItem(`profile_avatar_${studentId}`) || "";
        setProfileImage(storedAvatar);
      } else {
        // Fallback to localStorage
        const dn = localStorage.getItem("display_name");
        const full =
          (dn && dn.trim()) ||
          (ud?.firstName ? `${ud.firstName} ${ud.lastName || ""}`.trim() : "");
        setDisplayName(full || "Guest");
        
        // Try to get profile image from localStorage
        const storedAvatar = localStorage.getItem(`profile_avatar_${studentId}`) || "";
        setProfileImage(storedAvatar);
      }
      
      setIsLoggedIn(!!localStorage.getItem("user_token"));
    } catch (error) {
      console.error("Error fetching student profile:", error);
      // Fallback to localStorage
      try {
        const ud = JSON.parse(localStorage.getItem("user_data") || "{}");
        const studentId = ud?.studentId || ud?.student_id || "";
        const dn = localStorage.getItem("display_name");
        const full =
          (dn && dn.trim()) ||
          (ud?.firstName ? `${ud.firstName} ${ud.lastName || ""}`.trim() : "");
        setDisplayName(full || "Guest");
        setIsLoggedIn(!!localStorage.getItem("user_token"));
        
        // Try to get profile image from localStorage
        const storedAvatar = studentId ? localStorage.getItem(`profile_avatar_${studentId}`) || "" : "";
        setProfileImage(storedAvatar);
      } catch {
        setDisplayName("Guest");
        setIsLoggedIn(false);
        setProfileImage("");
      }
    }
  }, []);

  React.useEffect(() => {
    fetchStudentProfile();
    
    // Listen for profile updates from other components
    const handleStorageChange = (e) => {
      if (e.key && e.key.startsWith('profile_avatar_')) {
        fetchStudentProfile();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    // Also listen for custom events triggered when profile is updated
    const handleProfileUpdate = () => {
      fetchStudentProfile();
    };
    
    window.addEventListener('profileUpdated', handleProfileUpdate);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('profileUpdated', handleProfileUpdate);
    };
  }, [fetchStudentProfile]);

  // Fetch notifications when component mounts or login status changes
  React.useEffect(() => {
    if (isLoggedIn) {
      fetchNotifications();
      // Set up polling for new notifications every 30 seconds
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [isLoggedIn, fetchNotifications]);

  const handleLogout = () => {
    localStorage.removeItem("user_token");
    localStorage.removeItem("user_type");
    localStorage.removeItem("user_data");
    localStorage.removeItem("display_name");
    navigate("/home", { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="container mx-auto px-4 h-14 flex items-center justify-between">
        {/* Left: Brand */}
        <div className="flex items-center gap-2">
          <Link to="/home2" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="font-semibold">NU Pathways</span>
          </Link>
          <Badge variant="outline" className="ml-2 hidden sm:inline-flex">
            Student
          </Badge>
        </div>

        {/* Center: Desktop Nav */}
        <nav className="hidden md:flex items-center gap-2">
          <Button asChild variant="ghost" className="gap-2">
            <Link to="/home2">
              <Home className="h-4 w-4" />
              Home
            </Link>
          </Button>
          <Button asChild variant="ghost" className="gap-2">
            <Link to="/internship">
              <Briefcase className="h-4 w-4" />
              Internships
            </Link>
          </Button>
          <Button asChild variant="ghost" className="gap-2">
            <Link to="/studentapplications">
              <FileText className="h-4 w-4" />
              My Applications
            </Link>
          </Button>
          <Button asChild variant="ghost" className="gap-2">
            <Link to="/postinternshipassessment">
              <Star className="h-4 w-4" />
              Assessment
            </Link>
          </Button>
          <Button asChild variant="ghost" className="gap-2">
            <Link to="/studentsprofile">
              <User className="h-4 w-4" />
              Profile
            </Link>
          </Button>
        </nav>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {isLoggedIn && (
            <DropdownMenu open={notificationsOpen} onOpenChange={setNotificationsOpen}>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="hidden sm:inline-flex relative">
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <Badge 
                      variant="destructive" 
                      className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                    >
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 max-h-96 overflow-y-auto">
                <DropdownMenuLabel className="flex items-center justify-between">
                  <span>Notifications</span>
                  {unreadCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={markAllAsRead}
                      className="h-6 px-2 text-xs"
                    >
                      <CheckCheck className="h-3 w-3 mr-1" />
                      Mark all read
                    </Button>
                  )}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                
                {loading ? (
                  <div className="flex items-center justify-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Bell className="h-8 w-8 text-gray-400 mb-2" />
                    <p className="text-sm text-gray-500">No notifications yet</p>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <div key={notification.id}>
                      <DropdownMenuItem
                        className={`flex items-start gap-3 p-3 cursor-pointer ${
                          !notification.is_read ? 'bg-blue-50' : ''
                        }`}
                        onClick={() => !notification.is_read && markAsRead(notification.id)}
                      >
                        <div className="flex-shrink-0 mt-0.5">
                          {getNotificationIcon(notification)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className={`text-sm font-medium truncate ${
                              !notification.is_read ? 'text-gray-900' : 'text-gray-600'
                            }`}>
                              {notification.title}
                            </p>
                            {!notification.is_read && (
                              <div className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0 ml-2"></div>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 truncate mt-1">
                            {notification.message}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(notification.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </div>
                  ))
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* User Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 rounded-full focus:outline-none">
                <Avatar className="h-8 w-8">
                  <AvatarImage alt={displayName} src={profileImage || undefined} />
                  <AvatarFallback className="bg-blue-600 text-white text-xs">
                    {initialsFrom(displayName)}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden sm:inline-block text-sm font-medium max-w-[140px] truncate">
                  {displayName}
                </span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-white w-56">
              <DropdownMenuLabel className="truncate">{displayName}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/studentsprofile" className="w-full flex items-center gap-2">
                  <User className="h-4 w-4" />
                  View Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/profilesetup" className="w-full flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  Edit Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {isLoggedIn ? (
                <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem asChild>
                  <Link to="/login" className="w-full">
                    Login
                  </Link>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle navigation"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Mobile Nav */}
      {open && (
        <div className="md:hidden border-t bg-white">
          <div className="container mx-auto px-4 py-2 flex flex-col gap-1">
            <Link
              to="/home2"
              className="px-2 py-2 rounded hover:bg-muted flex items-center gap-2"
              onClick={() => setOpen(false)}
            >
              <Home className="h-4 w-4" />
              Home
            </Link>
            <Link
              to="/internship"
              className="px-2 py-2 rounded hover:bg-muted flex items-center gap-2"
              onClick={() => setOpen(false)}
            >
              <Briefcase className="h-4 w-4" />
              Internships
            </Link>
            <Link
              to="/studentapplications"
              className="px-2 py-2 rounded hover:bg-muted flex items-center gap-2"
              onClick={() => setOpen(false)}
            >
              <FileText className="h-4 w-4" />
              My Applications
            </Link>
            <Link
              to="/postinternshipassessment"
              className="px-2 py-2 rounded hover:bg-muted flex items-center gap-2"
              onClick={() => setOpen(false)}
            >
              <Star className="h-4 w-4" />
              Assessment
            </Link>
            <Link
              to="/studentsprofile"
              className="px-2 py-2 rounded hover:bg-muted flex items-center gap-2"
              onClick={() => setOpen(false)}
            >
              <User className="h-4 w-4" />
              Profile
            </Link>

            <div className="h-px bg-border my-1" />

            {isLoggedIn ? (
              <button
                onClick={() => {
                  setOpen(false);
                  handleLogout();
                }}
                className="text-left px-2 py-2 rounded hover:bg-muted flex items-center gap-2 text-red-600"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            ) : (
              <Link
                to="/login"
                className="px-2 py-2 rounded hover:bg-muted flex items-center gap-2"
                onClick={() => setOpen(false)}
              >
                Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
