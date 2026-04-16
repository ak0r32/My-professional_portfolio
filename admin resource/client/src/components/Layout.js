import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  FaHome as Home,
  FaFileAlt as FileText,
  FaUpload as Upload,
  FaFolder as Folder,
  FaUser as User,
  FaSignOutAlt as LogOut,
  FaSignInAlt as LogIn,
  FaUserPlus as UserPlus,
  FaShieldAlt as Shield
} from 'react-icons/fa';

const Layout = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="flex items-center space-x-2">
                <Shield className="h-8 w-8 text-cyber-blue" />
                <span className="text-xl font-bold text-gray-900">
                  CyberSec Resources
                </span>
              </Link>
              
              <div className="hidden md:ml-10 md:flex md:space-x-8">
                <Link 
                  to="/" 
                  className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-900 hover:text-cyber-blue"
                >
                  <Home className="mr-2 h-4 w-4" />
                  Home
                </Link>
                <Link 
                  to="/resources" 
                  className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-500 hover:text-gray-900"
                >
                  <FileText className="mr-2 h-4 w-4" />
                  Resources
                </Link>
                <Link 
                  to="/categories" 
                  className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-500 hover:text-gray-900"
                >
                  <Folder className="mr-2 h-4 w-4" />
                  Categories
                </Link>
                {isAuthenticated && user?.role === 'admin' && (
                  <Link 
                    to="/upload" 
                    className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-500 hover:text-gray-900"
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    Upload
                  </Link>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {isAuthenticated ? (
                <>
                  <Link 
                    to="/profile" 
                    className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
                  >
                    <User className="mr-2 h-4 w-4" />
                    {user?.username}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="inline-flex items-center px-3 py-2 text-sm font-medium text-red-600 hover:text-red-800"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link 
                    to="/login" 
                    className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
                  >
                    <LogIn className="mr-2 h-4 w-4" />
                    Login
                  </Link>
                  <Link 
                    to="/register" 
                    className="btn-primary inline-flex items-center"
                  >
                    <UserPlus className="mr-2 h-4 w-4" />
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
              <div className="flex items-center space-x-2">
                <Shield className="h-6 w-6 text-cyber-blue" />
                <span className="text-lg font-semibold text-gray-900">
                  Cybersecurity Resource Platform
                </span>
              </div>
              <p className="mt-2 text-sm text-gray-600">
                Share and discover cybersecurity knowledge
              </p>
            </div>
            
            <div className="flex space-x-6">
              <Link to="/" className="text-sm text-gray-600 hover:text-gray-900">
                Home
              </Link>
              <Link to="/resources" className="text-sm text-gray-600 hover:text-gray-900">
                Resources
              </Link>
              <Link to="/categories" className="text-sm text-gray-600 hover:text-gray-900">
                Categories
              </Link>
              {isAuthenticated && user?.role === 'admin' && (
                <Link to="/upload" className="text-sm text-gray-600 hover:text-gray-900">
                  Upload
                </Link>
              )}
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t border-gray-200 text-center">
            <p className="text-sm text-gray-500">
              © {new Date().getFullYear()} Cybersecurity Resource Platform. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;