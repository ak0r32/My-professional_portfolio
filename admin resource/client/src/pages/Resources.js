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
  FaSearch as Search,
  FaFilter as Filter,
  FaSort as Sort,
  FaUpload as Upload,
  FaPlus as Plus,
  FaTrash as Trash
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const Resources = () => {
  const { user, isAdmin } = useAuth();
  const [resources, setResources] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    fetchResources();
    fetchCategories();
  }, []);

  const fetchResources = async () => {
    try {
      setLoading(true);
      // Try to fetch from API first
      try {
        const response = await axios.get('/api/resources');
        if (response.data.success) {
          setResources(response.data.data);
          return;
        }
      } catch (error) {
        console.log('API fetch failed, using demo data:', error);
      }
      
      // Use demo data if API fails
      const demoResources = [
        {
          _id: '1',
          title: 'Network Security Fundamentals',
          description: 'Basic concepts of network security including firewalls, VPNs, and IDS/IPS.',
          type: 'pdf',
          category: '1',
          fileUrl: 'https://example.com/network-security.pdf',
          views: 245,
          likes: 45,
          downloads: 120,
          isFeatured: true,
          createdAt: '2024-01-15T10:30:00Z'
        },
        {
          _id: '2',
          title: 'OWASP Top 10 2023',
          description: 'Complete guide to the OWASP Top 10 web application security risks.',
          type: 'pdf',
          category: '2',
          fileUrl: 'https://example.com/owasp-top-10.pdf',
          views: 312,
          likes: 67,
          downloads: 210,
          isFeatured: true,
          createdAt: '2024-01-20T14:45:00Z'
        },
        {
          _id: '3',
          title: 'Penetration Testing Methodology',
          description: 'Comprehensive guide to ethical hacking and penetration testing.',
          type: 'pdf',
          category: '4',
          fileUrl: 'https://example.com/penetration-testing.pdf',
          views: 421,
          likes: 89,
          downloads: 312,
          isFeatured: true,
          createdAt: '2024-01-10T09:15:00Z'
        },
        {
          _id: '4',
          title: 'Wireshark Tutorial for Beginners',
          description: 'Learn how to use Wireshark for network traffic analysis and troubleshooting.',
          type: 'video',
          category: '1',
          videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          views: 189,
          likes: 32,
          downloads: 85,
          isFeatured: false,
          createdAt: '2024-02-10T11:20:00Z'
        },
        {
          _id: '5',
          title: 'Web Application Penetration Testing',
          description: 'Learn how to perform security testing on web applications.',
          type: 'video',
          category: '2',
          videoUrl: 'https://www.youtube.com/watch?v=example123',
          views: 278,
          likes: 54,
          downloads: 178,
          isFeatured: true,
          createdAt: '2024-02-15T16:30:00Z'
        }
      ];
      
      // Also check localStorage for uploaded demo resources
      const localStorageResources = JSON.parse(localStorage.getItem('demoResources') || '[]');
      const allResources = [...demoResources, ...localStorageResources];
      setResources(allResources);
      
    } catch (error) {
      console.error('Error fetching resources:', error);
      toast.error('Failed to load resources');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/api/categories');
      if (response.data.success) {
        setCategories(response.data.data);
      } else {
        // Set fallback categories
        setCategories([
          { _id: '1', name: 'Network Security' },
          { _id: '2', name: 'Web Security' },
          { _id: '3', name: 'Cryptography' },
          { _id: '4', name: 'Ethical Hacking' },
          { _id: '5', name: 'Forensics' },
          { _id: '6', name: 'Compliance' }
        ]);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      // Set fallback categories for demo
      setCategories([
        { _id: '1', name: 'Network Security' },
        { _id: '2', name: 'Web Security' },
        { _id: '3', name: 'Cryptography' },
        { _id: '4', name: 'Ethical Hacking' },
        { _id: '5', name: 'Forensics' },
        { _id: '6', name: 'Compliance' }
      ]);
      toast('Using demo categories. Start the backend server for real data.', { icon: 'ℹ️' });
    }
  };

  const handleResourceClick = (resource) => {
    try {
      // Handle different resource types
      if (resource.type === 'video' && resource.videoUrl) {
        // Open video URL in new tab
        window.open(resource.videoUrl, '_blank');
      } else if ((resource.type === 'pdf' || resource.type === 'cheatsheet' || resource.type === 'note' || resource.type === 'tool' || resource.type === 'other')) {
        // For PDFs, cheatsheets, notes, tools, and other - check for fileUrl (base64 or URL)
        const fileUrl = resource.fileUrl;
        if (fileUrl) {
          try {
            // Determine file extension based on type and content
            let fileExtension = 'pdf';
            
            if (resource.type === 'pdf') {
              fileExtension = 'pdf';
            } else if (resource.type === 'cheatsheet') {
              fileExtension = 'pdf';
            } else if (resource.type === 'note') {
              // For notes, detect from base64 MIME type
              if (fileUrl.includes('data:application/pdf')) {
                fileExtension = 'pdf';
              } else if (fileUrl.includes('data:text/plain')) {
                fileExtension = 'txt';
              } else if (fileUrl.includes('data:text/html')) {
                fileExtension = 'html';
              } else if (fileUrl.includes('data:application/msword') || fileUrl.includes('data:application/vnd.openxmlformats-officedocument.wordprocessingml')) {
                fileExtension = 'docx';
              } else if (fileUrl.includes('data:application/')) {
                // Extract extension from MIME type if possible
                const mimeMatch = fileUrl.match(/data:application\/([^;]+)/);
                if (mimeMatch) {
                  const mimeType = mimeMatch[1];
                  if (mimeType.includes('pdf')) fileExtension = 'pdf';
                  else if (mimeType.includes('word')) fileExtension = 'docx';
                  else if (mimeType.includes('sheet')) fileExtension = 'xlsx';
                  else fileExtension = 'pdf';
                } else {
                  fileExtension = 'pdf';
                }
              } else if (fileUrl.includes('data:image/')) {
                const imageMatch = fileUrl.match(/data:image\/([^;]+)/);
                fileExtension = imageMatch ? imageMatch[1] : 'jpg';
              } else {
                fileExtension = 'txt';
              }
            } else if (resource.type === 'tool') {
              // Tools could be zip, exe, or other formats
              if (fileUrl.includes('data:application/zip')) {
                fileExtension = 'zip';
              } else if (fileUrl.includes('data:application/x-zip')) {
                fileExtension = 'zip';
              } else if (fileUrl.includes('data:application/octet-stream')) {
                fileExtension = 'bin';
              } else {
                fileExtension = 'zip';
              }
            } else if (resource.type === 'other') {
              // For other types, try to detect from MIME type
              if (fileUrl.includes('data:')) {
                const mimeMatch = fileUrl.match(/data:([^;]+)/);
                if (mimeMatch) {
                  const mimeType = mimeMatch[1];
                  if (mimeType.includes('pdf')) fileExtension = 'pdf';
                  else if (mimeType.includes('text')) fileExtension = 'txt';
                  else if (mimeType.includes('image')) {
                    const imgMatch = fileUrl.match(/data:image\/([^;]+)/);
                    fileExtension = imgMatch ? imgMatch[1] : 'jpg';
                  } else if (mimeType.includes('zip')) fileExtension = 'zip';
                  else fileExtension = 'bin';
                }
              } else {
                fileExtension = 'bin';
              }
            }

            // Create a link element and trigger download
            const link = document.createElement('a');
            link.href = fileUrl;
            link.download = `${resource.title}.${fileExtension}`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            toast.success('Download started!');
          } catch (error) {
            // If download fails, try opening in new tab
            console.log('Download failed, opening in new tab:', error);
            window.open(fileUrl, '_blank');
            toast('Opening file in new tab...', { icon: 'ℹ️' });
          }
        } else {
          toast.error('No file available for this resource');
        }
      } else if (resource.type === 'link' && resource.videoUrl) {
        // Open link URL
        window.open(resource.videoUrl, '_blank');
      } else {
        // For other types or if no URL, show message
        toast.error('No download link available for this resource');
      }
    } catch (error) {
      console.error('Error handling resource click:', error);
      toast.error('Unable to access resource. Please check the URL.');
    }
  };

  const handleDeleteResource = async (resourceId, resourceTitle) => {
    if (!isAdmin) {
      toast.error('Only administrators can delete resources');
      return;
    }

    // Confirm deletion
    if (!window.confirm(`Are you sure you want to delete "${resourceTitle}"? This action cannot be undone.`)) {
      return;
    }

    try {
      // Try to delete via API first
      try {
        const response = await axios.delete(`/api/resources/${resourceId}`);
        if (response.data.success) {
          toast.success('Resource deleted successfully!');
          // Remove from state
          setResources(resources.filter(r => r._id !== resourceId));
          return;
        }
      } catch (error) {
        console.log('API delete failed, using demo mode:', error);
      }

      // Demo mode delete (from localStorage)
      const demoResources = JSON.parse(localStorage.getItem('demoResources') || '[]');
      const updatedDemoResources = demoResources.filter(r => r._id !== resourceId);
      localStorage.setItem('demoResources', JSON.stringify(updatedDemoResources));

      // Also remove from hardcoded demo resources in state
      setResources(resources.filter(r => r._id !== resourceId));
      
      toast.success('Demo resource deleted successfully!');
      toast('Note: This was demo data. Start the backend server for real deletions.', { icon: 'ℹ️' });
      
    } catch (error) {
      console.error('Error deleting resource:', error);
      toast.error('Failed to delete resource');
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

  const filteredResources = resources.filter(resource => {
    const matchesSearch = searchTerm === '' || 
      resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || 
      resource.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const sortedResources = [...filteredResources].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.createdAt) - new Date(a.createdAt);
      case 'oldest':
        return new Date(a.createdAt) - new Date(b.createdAt);
      case 'popular':
        return b.views - a.views;
      case 'downloads':
        return b.downloads - a.downloads;
      default:
        return 0;
    }
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Resources</h1>
          <p className="text-gray-600 mt-2">
            Browse and discover cybersecurity resources
          </p>
        </div>
        
        {isAdmin && (
          <Link to="/upload" className="btn-primary inline-flex items-center">
            <Upload className="mr-2 h-5 w-5" />
            Upload Resource
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="card p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search resources..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-full input-field"
            />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="pl-10 w-full input-field"
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="relative">
            <Sort className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="pl-10 w-full input-field"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="popular">Most Popular</option>
              <option value="downloads">Most Downloads</option>
            </select>
          </div>
        </div>
      </div>

      {/* Resources Grid */}
      {sortedResources.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedResources.map((resource) => (
            <div 
              key={resource._id} 
              className="card hover:shadow-lg transition-shadow duration-200 relative"
            >
              {/* Delete button for admins */}
              {isAdmin && (
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    handleDeleteResource(resource._id, resource.title);
                  }}
                  className="absolute top-4 right-4 p-2 bg-red-100 hover:bg-red-200 text-red-600 rounded-lg transition-colors duration-200 z-10"
                  title="Delete resource"
                >
                  <Trash className="h-4 w-4" />
                </button>
              )}

              <div 
                className="block cursor-pointer"
                onClick={() => handleResourceClick(resource)}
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
                      {resource.views || 0}
                    </span>
                    <span className="flex items-center">
                      <Download className="mr-1 h-4 w-4" />
                      {resource.downloads || 0}
                    </span>
                    <span className="flex items-center">
                      <Heart className="mr-1 h-4 w-4" />
                      {resource.likes || 0}
                    </span>
                  </div>
                  <div className="text-xs">
                    {new Date(resource.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card text-center py-12">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No resources found</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm || selectedCategory !== 'all' 
              ? 'Try changing your search or filter criteria'
              : 'Be the first to upload a resource!'}
          </p>
          {isAdmin && (
            <Link to="/upload" className="btn-primary inline-flex items-center">
              <Plus className="mr-2 h-4 w-4" />
              Upload Resource
            </Link>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card text-center">
          <div className="text-2xl font-bold text-primary-600">{resources.length}</div>
          <div className="text-gray-600 mt-1">Total Resources</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-green-600">
            {resources.filter(r => r.type === 'video').length}
          </div>
          <div className="text-gray-600 mt-1">Videos</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-red-600">
            {resources.filter(r => r.type === 'pdf').length}
          </div>
          <div className="text-gray-600 mt-1">PDFs</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-purple-600">
            {resources.reduce((sum, r) => sum + (r.downloads || 0), 0)}
          </div>
          <div className="text-gray-600 mt-1">Total Downloads</div>
        </div>
      </div>
    </div>
  );
};

export default Resources;