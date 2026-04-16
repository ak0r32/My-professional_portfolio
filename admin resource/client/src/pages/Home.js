import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { 
  FaFileAlt as FileText,
  FaVideo as Video,
  FaLink as LinkIcon,
  FaDownload as Download,
  FaEye as Eye,
  FaHeart as Heart,
  FaShieldAlt as Shield,
  FaSearch as Search,
  FaArrowRight as ArrowRight,
  FaUpload as Upload,
  FaUserPlus as UserPlus
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const Home = () => {
  const { user } = useAuth();
  const [featuredResources, setFeaturedResources] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState({
    resources: 0,
    categories: 0,
    users: 0,
    downloads: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
    try {
      setLoading(true);
      
      // Fetch featured resources
      try {
        const resourcesRes = await axios.get('/api/resources/featured');
        if (resourcesRes.data.success) {
          setFeaturedResources(resourcesRes.data.data);
        }
      } catch (error) {
        console.error('Error fetching featured resources:', error);
        // Continue with empty featured resources
      }
      
      // Fetch categories
      try {
        const categoriesRes = await axios.get('/api/categories');
        if (categoriesRes.data.success) {
          setCategories(categoriesRes.data.data.slice(0, 6));
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
        // Set some fallback categories for demo
        setCategories([
          { _id: '1', name: 'Network Security', icon: '🔒', color: '#3B82F6', resourceCount: 12 },
          { _id: '2', name: 'Web Security', icon: '🌐', color: '#10B981', resourceCount: 8 },
          { _id: '3', name: 'Cryptography', icon: '🔐', color: '#8B5CF6', resourceCount: 5 },
          { _id: '4', name: 'Ethical Hacking', icon: '🎯', color: '#EF4444', resourceCount: 15 },
          { _id: '5', name: 'Forensics', icon: '🔍', color: '#F59E0B', resourceCount: 7 },
          { _id: '6', name: 'Compliance', icon: '📋', color: '#8B5CF6', resourceCount: 9 }
        ]);
      }
      
      // Fetch stats (you might want to create a stats endpoint)
      setStats({
        resources: 125,
        categories: 12,
        users: 45,
        downloads: 1200
      });
      
    } catch (error) {
      console.error('Error fetching home data:', error);
      toast.error('Failed to load home data');
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'pdf': return <FileText className="h-5 w-5" />;
      case 'video': return <Video className="h-5 w-5" />;
      case 'link': return <LinkIcon className="h-5 w-5" />;
      default: return <FileText className="h-5 w-5" />;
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
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-cyber-dark to-gray-900 rounded-2xl p-8 md:p-12 text-white">
        <div className="max-w-3xl">
          <div className="flex items-center space-x-3 mb-6">
            <Shield className="h-10 w-10 text-cyber-blue" />
            <h1 className="text-4xl md:text-5xl font-bold">
              Cybersecurity Resource Hub
            </h1>
          </div>
          <p className="text-xl text-gray-300 mb-8">
            Discover, share, and learn from the best cybersecurity resources. 
            Upload notes, cheatsheets, PDFs, and video tutorials with ease.
          </p>
          <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
            <Link 
              to="/resources" 
              className="btn-primary bg-cyber-blue hover:bg-blue-600 inline-flex items-center justify-center"
            >
              <Search className="mr-2 h-5 w-5" />
              Explore Resources
            </Link>
            {user?.role === 'admin' && (
              <Link 
                to="/upload" 
                className="btn-outline bg-transparent border-white text-white hover:bg-white hover:text-gray-900 inline-flex items-center justify-center"
              >
                <ArrowRight className="mr-2 h-5 w-5" />
                Share Your Knowledge
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="card text-center">
            <div className="text-3xl font-bold text-primary-600">{stats.resources}+</div>
            <div className="text-gray-600 mt-2">Resources</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-green-600">{stats.categories}</div>
            <div className="text-gray-600 mt-2">Categories</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-purple-600">{stats.users}</div>
            <div className="text-gray-600 mt-2">Active Users</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-cyber-blue">{stats.downloads}</div>
            <div className="text-gray-600 mt-2">Total Downloads</div>
          </div>
        </div>
      </section>

      {/* Featured Resources */}
      <section>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Featured Resources</h2>
          <Link to="/resources" className="text-primary-600 hover:text-primary-800 font-medium">
            View all →
          </Link>
        </div>
        
        {featuredResources.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredResources.map((resource) => (
              <Link 
                key={resource._id} 
                to={`/resources/${resource._id}`}
                className="card hover:shadow-lg transition-shadow duration-200"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <div className={`p-2 rounded-lg ${getTypeColor(resource.type)}`}>
                      {getTypeIcon(resource.type)}
                    </div>
                    <span className={`badge ${getTypeColor(resource.type)}`}>
                      {resource.type}
                    </span>
                  </div>
                  {resource.isFeatured && (
                    <span className="badge bg-yellow-100 text-yellow-800">
                      Featured
                    </span>
                  )}
                </div>
                
                <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                  {resource.title}
                </h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {resource.description}
                </p>
                
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <div className="flex items-center space-x-4">
                    <span className="flex items-center">
                      <Eye className="mr-1 h-4 w-4" />
                      {resource.views}
                    </span>
                    <span className="flex items-center">
                      <Download className="mr-1 h-4 w-4" />
                      {resource.downloads}
                    </span>
                    <span className="flex items-center">
                      <Heart className="mr-1 h-4 w-4" />
                      {resource.likes}
                    </span>
                  </div>
                  <div className="text-xs">
                    {new Date(resource.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="card text-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No featured resources yet</h3>
            <p className="text-gray-600 mb-4">Be the first to upload a resource!</p>
            {user?.role === 'admin' && (
              <Link to="/upload" className="btn-primary inline-flex items-center">
                <ArrowRight className="mr-2 h-4 w-4" />
                Upload Resource
              </Link>
            )}
          </div>
        )}
      </section>

      {/* Categories */}
      <section>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Browse Categories</h2>
          <Link to="/categories" className="text-primary-600 hover:text-primary-800 font-medium">
            View all →
          </Link>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((category) => (
            <Link 
              key={category._id} 
              to={`/categories/${category._id}`}
              className="card hover:shadow-lg transition-shadow duration-200 text-center"
            >
              <div 
                className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl mx-auto mb-3"
                style={{ backgroundColor: category.color + '20', color: category.color }}
              >
                {category.icon}
              </div>
              <h3 className="font-medium text-gray-900 mb-1">{category.name}</h3>
              <p className="text-sm text-gray-600">{category.resourceCount} resources</p>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary-50 rounded-2xl p-8 text-center">
        <Shield className="h-16 w-16 text-primary-600 mx-auto mb-6" />
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Ready to Share Your Knowledge?
        </h2>
        <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
          Join our community of cybersecurity professionals and enthusiasts. 
          Share your notes, cheatsheets, and tutorials to help others learn.
        </p>
        <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
          {user?.role === 'admin' && (
            <Link to="/upload" className="btn-primary inline-flex items-center justify-center">
              <Upload className="mr-2 h-5 w-5" />
              Upload Resource
            </Link>
          )}
          <Link to="/register" className="btn-outline inline-flex items-center justify-center">
            <UserPlus className="mr-2 h-5 w-5" />
            Join Community
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;