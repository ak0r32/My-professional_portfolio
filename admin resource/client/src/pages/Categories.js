import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { 
  FaFolder as Folder,
  FaFileAlt as FileText,
  FaSearch as Search
} from 'react-icons/fa';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/categories');
      if (response.data.success) {
        setCategories(response.data.data);
      } else {
        // Set fallback categories if API returns error
        setCategories([
          { _id: '1', name: 'Network Security', description: 'Network protocols, firewalls, VPNs', icon: '🔒', color: '#3B82F6', resourceCount: 12, isActive: true },
          { _id: '2', name: 'Web Security', description: 'Web applications, APIs, OWASP Top 10', icon: '🌐', color: '#10B981', resourceCount: 8, isActive: true },
          { _id: '3', name: 'Cryptography', description: 'Encryption, hashing, digital signatures', icon: '🔐', color: '#8B5CF6', resourceCount: 5, isActive: true },
          { _id: '4', name: 'Ethical Hacking', description: 'Penetration testing, vulnerability assessment', icon: '🎯', color: '#EF4444', resourceCount: 15, isActive: true },
          { _id: '5', name: 'Forensics', description: 'Digital forensics, incident response', icon: '🔍', color: '#F59E0B', resourceCount: 7, isActive: true },
          { _id: '6', name: 'Compliance', description: 'GDPR, HIPAA, PCI-DSS, ISO 27001', icon: '📋', color: '#8B5CF6', resourceCount: 9, isActive: true },
          { _id: '7', name: 'Cloud Security', description: 'AWS, Azure, GCP security best practices', icon: '☁️', color: '#0EA5E9', resourceCount: 11, isActive: true },
          { _id: '8', name: 'Mobile Security', description: 'iOS, Android security testing', icon: '📱', color: '#8B5CF6', resourceCount: 6, isActive: true },
          { _id: '9', name: 'IoT Security', description: 'Internet of Things security', icon: '📶', color: '#10B981', resourceCount: 4, isActive: true }
        ]);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      // Set fallback categories for demo
      setCategories([
        { _id: '1', name: 'Network Security', description: 'Network protocols, firewalls, VPNs', icon: '🔒', color: '#3B82F6', resourceCount: 12, isActive: true },
        { _id: '2', name: 'Web Security', description: 'Web applications, APIs, OWASP Top 10', icon: '🌐', color: '#10B981', resourceCount: 8, isActive: true },
        { _id: '3', name: 'Cryptography', description: 'Encryption, hashing, digital signatures', icon: '🔐', color: '#8B5CF6', resourceCount: 5, isActive: true },
        { _id: '4', name: 'Ethical Hacking', description: 'Penetration testing, vulnerability assessment', icon: '🎯', color: '#EF4444', resourceCount: 15, isActive: true },
        { _id: '5', name: 'Forensics', description: 'Digital forensics, incident response', icon: '🔍', color: '#F59E0B', resourceCount: 7, isActive: true },
        { _id: '6', name: 'Compliance', description: 'GDPR, HIPAA, PCI-DSS, ISO 27001', icon: '📋', color: '#8B5CF6', resourceCount: 9, isActive: true }
      ]);
      toast('Using demo categories. Start the backend server for real data.', { icon: 'ℹ️' });
    } finally {
      setLoading(false);
    }
  };

  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    category.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Categories</h1>
        <p className="text-gray-600 mt-2">
          Browse cybersecurity resources by category
        </p>
      </div>

      {/* Search */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <input
            type="text"
            placeholder="Search categories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Categories Grid */}
      {filteredCategories.length === 0 ? (
        <div className="text-center py-12">
          <Folder className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No categories found</h3>
          <p className="text-gray-600">
            {searchTerm ? 'No categories match your search' : 'No categories available yet'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCategories.map((category) => (
            <Link
              key={category._id}
              to={`/categories/${category._id}`}
              className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-center space-x-4 mb-4">
                  <div 
                    className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
                    style={{ backgroundColor: category.color + '20', color: category.color }}
                  >
                    {category.icon}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{category.name}</h3>
                    <p className="text-sm text-gray-600">{category.resourceCount} resources</p>
                  </div>
                </div>
                
                {category.description && (
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {category.description}
                  </p>
                )}
                
                <div className="flex items-center justify-between">
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    category.isActive 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {category.isActive ? 'Active' : 'Inactive'}
                  </span>
                  <span className="text-sm text-gray-500">
                    View resources →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Categories;