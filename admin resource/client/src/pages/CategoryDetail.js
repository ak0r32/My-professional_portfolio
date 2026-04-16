import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { 
  FaFolder as Folder,
  FaFileAlt as FileText,
  FaArrowLeft as ArrowLeft,
  FaEye as Eye,
  FaHeart as Heart,
  FaCalendar as Calendar
} from 'react-icons/fa';

const CategoryDetail = () => {
  const { id } = useParams();
  const [category, setCategory] = useState(null);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategory();
  }, [id]);

  const fetchCategory = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/categories/${id}`);
      if (response.data.success) {
        setCategory(response.data.data.category);
        setResources(response.data.data.resources);
      } else {
        // If API returns error, use fallback data
        useFallbackCategory();
      }
    } catch (error) {
      console.error('Error fetching category:', error);
      // Use fallback data for demo
      useFallbackCategory();
      toast('Using demo data. Start the backend server for real data.', { icon: 'ℹ️' });
    } finally {
      setLoading(false);
    }
  };

  const useFallbackCategory = () => {
    // Fallback categories data matching the IDs from Home.js and Categories.js
    const fallbackCategories = {
      '1': {
        _id: '1',
        name: 'Network Security',
        description: 'Network protocols, firewalls, VPNs, intrusion detection systems, and network monitoring tools.',
        icon: '🔒',
        color: '#3B82F6',
        resourceCount: 12,
        isActive: true
      },
      '2': {
        _id: '2',
        name: 'Web Security',
        description: 'Web applications, APIs, OWASP Top 10 vulnerabilities, security testing methodologies.',
        icon: '🌐',
        color: '#10B981',
        resourceCount: 8,
        isActive: true
      },
      '3': {
        _id: '3',
        name: 'Cryptography',
        description: 'Encryption algorithms, hashing functions, digital signatures, and cryptographic protocols.',
        icon: '🔐',
        color: '#8B5CF6',
        resourceCount: 5,
        isActive: true
      },
      '4': {
        _id: '4',
        name: 'Ethical Hacking',
        description: 'Penetration testing, vulnerability assessment, security auditing, and red team exercises.',
        icon: '🎯',
        color: '#EF4444',
        resourceCount: 15,
        isActive: true
      },
      '5': {
        _id: '5',
        name: 'Forensics',
        description: 'Digital forensics, incident response, malware analysis, and evidence collection.',
        icon: '🔍',
        color: '#F59E0B',
        resourceCount: 7,
        isActive: true
      },
      '6': {
        _id: '6',
        name: 'Compliance',
        description: 'GDPR, HIPAA, PCI-DSS, ISO 27001, NIST frameworks, and regulatory requirements.',
        icon: '📋',
        color: '#8B5CF6',
        resourceCount: 9,
        isActive: true
      },
      '7': {
        _id: '7',
        name: 'Cloud Security',
        description: 'AWS, Azure, GCP security best practices, cloud configuration, and identity management.',
        icon: '☁️',
        color: '#0EA5E9',
        resourceCount: 11,
        isActive: true
      },
      '8': {
        _id: '8',
        name: 'Mobile Security',
        description: 'iOS, Android security testing, mobile app vulnerabilities, and device management.',
        icon: '📱',
        color: '#8B5CF6',
        resourceCount: 6,
        isActive: true
      },
      '9': {
        _id: '9',
        name: 'IoT Security',
        description: 'Internet of Things security, embedded systems, and connected device vulnerabilities.',
        icon: '📶',
        color: '#10B981',
        resourceCount: 4,
        isActive: true
      }
    };

    // Fallback resources for each category
    const fallbackResources = {
      '1': [
        { _id: '101', title: 'Network Security Fundamentals', description: 'Basic concepts of network security including firewalls, VPNs, and IDS/IPS.', type: 'pdf', views: 245, likes: 45, downloads: 120, isFeatured: true, createdAt: '2024-01-15' },
        { _id: '102', title: 'Wireshark Tutorial for Beginners', description: 'Learn how to use Wireshark for network traffic analysis and troubleshooting.', type: 'video', views: 189, likes: 32, downloads: 85, isFeatured: false, createdAt: '2024-02-10' },
        { _id: '103', title: 'Firewall Configuration Guide', description: 'Step-by-step guide to configuring enterprise firewalls for optimal security.', type: 'cheatsheet', views: 156, likes: 28, downloads: 92, isFeatured: true, createdAt: '2024-03-05' }
      ],
      '2': [
        { _id: '201', title: 'OWASP Top 10 2023', description: 'Complete guide to the OWASP Top 10 web application security risks.', type: 'pdf', views: 312, likes: 67, downloads: 210, isFeatured: true, createdAt: '2024-01-20' },
        { _id: '202', title: 'Web Application Penetration Testing', description: 'Learn how to perform security testing on web applications.', type: 'video', views: 278, likes: 54, downloads: 178, isFeatured: true, createdAt: '2024-02-15' }
      ],
      '4': [
        { _id: '401', title: 'Penetration Testing Methodology', description: 'Comprehensive guide to ethical hacking and penetration testing.', type: 'pdf', views: 421, likes: 89, downloads: 312, isFeatured: true, createdAt: '2024-01-10' },
        { _id: '402', title: 'Kali Linux Tutorial', description: 'Learn how to use Kali Linux for security testing and ethical hacking.', type: 'video', views: 389, likes: 76, downloads: 267, isFeatured: true, createdAt: '2024-02-20' }
      ]
    };

    // Get the category data
    const categoryData = fallbackCategories[id] || null;
    setCategory(categoryData);
    
    // Get resources for this category
    const resourcesData = fallbackResources[id] || [];
    setResources(resourcesData);
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'pdf': return '📄';
      case 'video': return '🎬';
      case 'link': return '🔗';
      case 'cheatsheet': return '📝';
      default: return '📄';
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'pdf': return 'bg-red-100 text-red-800';
      case 'video': return 'bg-blue-100 text-blue-800';
      case 'cheatsheet': return 'bg-green-100 text-green-800';
      case 'note': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="text-center py-12">
        <Folder className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Category not found</h3>
        <p className="text-gray-600 mb-4">The category you're looking for doesn't exist.</p>
        <Link to="/categories" className="btn-primary inline-flex items-center">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Categories
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Back button */}
      <div className="mb-6">
        <Link
          to="/categories"
          className="inline-flex items-center text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Categories
        </Link>
      </div>

      {/* Category Header */}
      <div className="bg-white rounded-lg shadow p-8 mb-8">
        <div className="flex items-center space-x-6">
          <div 
            className="w-20 h-20 rounded-xl flex items-center justify-center text-4xl"
            style={{ backgroundColor: category.color + '20', color: category.color }}
          >
            {category.icon}
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{category.name}</h1>
            {category.description && (
              <p className="text-gray-600 text-lg mb-4">{category.description}</p>
            )}
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">
                <span className="font-bold">{resources.length}</span> resources
              </span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                category.isActive 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {category.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Resources */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Resources in this category
        </h2>

        {resources.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No resources yet</h3>
            <p className="text-gray-600 mb-4">
              Be the first to upload a resource in this category!
            </p>
            <Link to="/upload" className="btn-primary">
              Upload Resource
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resources.map((resource) => (
              <Link
                key={resource._id}
                to={`/resources/${resource._id}`}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl">{getTypeIcon(resource.type)}</span>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(resource.type)}`}>
                        {resource.type}
                      </span>
                    </div>
                    {resource.isFeatured && (
                      <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">
                        Featured
                      </span>
                    )}
                  </div>
                  
                  <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                    {resource.title}
                  </h3>
                  
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {resource.description}
                  </p>
                  
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center space-x-4">
                      <span className="flex items-center">
                        <Eye className="h-4 w-4 mr-1" />
                        {resource.views}
                      </span>
                      <span className="flex items-center">
                        <Heart className="h-4 w-4 mr-1" />
                        {resource.likes}
                      </span>
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="h-3 w-3 mr-1" />
                      {new Date(resource.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryDetail;