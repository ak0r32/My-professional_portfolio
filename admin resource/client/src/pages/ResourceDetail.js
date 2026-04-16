import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import ReactPlayer from 'react-player';
import { 
  FaFileAlt as FileText,
  FaVideo as Video,
  FaLink as LinkIcon,
  FaDownload as Download,
  FaEye as Eye,
  FaHeart as Heart,
  FaCalendar as Calendar,
  FaUser as User,
  FaFolder as Folder,
  FaTag as Tag,
  FaArrowLeft as ArrowLeft,
  FaEdit as Edit,
  FaTrash as Trash
} from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';

const ResourceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [relatedResources, setRelatedResources] = useState([]);

  useEffect(() => {
    fetchResource();
  }, [id]);

  const fetchResource = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/resources/${id}`);
      if (response.data.success) {
        setResource(response.data.data);
        fetchRelatedResources(response.data.data.category._id);
      }
    } catch (error) {
      console.error('Error fetching resource:', error);
      toast.error('Failed to load resource');
    } finally {
      setLoading(false);
    }
  };

  const fetchRelatedResources = async (categoryId) => {
    try {
      const response = await axios.get(`/api/resources?category=${categoryId}&limit=4`);
      if (response.data.success) {
        setRelatedResources(response.data.data.filter(r => r._id !== id));
      }
    } catch (error) {
      console.error('Error fetching related resources:', error);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to like resources');
      return;
    }

    try {
      const response = await axios.post(`/api/resources/${id}/like`);
      if (response.data.success) {
        setResource(prev => ({
          ...prev,
          likes: response.data.data.likes
        }));
        setLiked(true);
        toast.success('Resource liked!');
      }
    } catch (error) {
      console.error('Error liking resource:', error);
      toast.error('Failed to like resource');
    }
  };

  const handleDownload = () => {
    if (resource.fileUrl) {
      window.open(resource.fileUrl, '_blank');
      // Increment download count
      axios.put(`/api/resources/${id}`, { downloads: resource.downloads + 1 })
        .then(() => {
          setResource(prev => ({ ...prev, downloads: prev.downloads + 1 }));
        })
        .catch(console.error);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this resource?')) {
      return;
    }

    try {
      const response = await axios.delete(`/api/resources/${id}`);
      if (response.data.success) {
        toast.success('Resource deleted successfully');
        navigate('/resources');
      }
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

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!resource) {
    return (
      <div className="text-center py-12">
        <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Resource not found</h3>
        <p className="text-gray-600 mb-4">The resource you're looking for doesn't exist.</p>
        <Link to="/resources" className="btn-primary inline-flex items-center">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Resources
        </Link>
      </div>
    );
  }

  const isOwner = user && resource.author._id === user.id;
  const isAdmin = user && user.role === 'admin';

  return (
    <div className="max-w-6xl mx-auto">
      {/* Back button */}
      <div className="mb-6">
        <Link
          to="/resources"
          className="inline-flex items-center text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Resources
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Resource Header */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between mb-6">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-4">
                  <div className={`p-2 rounded-lg ${getTypeColor(resource.type)}`}>
                    {getTypeIcon(resource.type)}
                  </div>
                  <span className={`badge ${getTypeColor(resource.type)}`}>
                    {resource.type}
                  </span>
                  {resource.isFeatured && (
                    <span className="badge bg-yellow-100 text-yellow-800">
                      Featured
                    </span>
                  )}
                </div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
                  {resource.title}
                </h1>
                <p className="text-gray-600 text-lg">
                  {resource.description}
                </p>
              </div>
              
              {(isOwner || isAdmin) && (
                <div className="flex space-x-2 mt-4 md:mt-0">
                  {isOwner && (
                    <Link
                      to={`/resources/${id}/edit`}
                      className="btn-outline inline-flex items-center"
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Link>
                  )}
                  {(isOwner || isAdmin) && (
                    <button
                      onClick={handleDelete}
                      className="btn-outline border-red-300 text-red-600 hover:bg-red-50 inline-flex items-center"
                    >
                      <Trash className="mr-2 h-4 w-4" />
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-4 mb-6">
              <div className="flex items-center text-gray-600">
                <Eye className="h-4 w-4 mr-2" />
                <span>{resource.views} views</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Heart className="h-4 w-4 mr-2" />
                <span>{resource.likes} likes</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Download className="h-4 w-4 mr-2" />
                <span>{resource.downloads} downloads</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Calendar className="h-4 w-4 mr-2" />
                <span>{new Date(resource.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Tags */}
            {resource.tags && resource.tags.length > 0 && (
              <div className="mb-6">
                <div className="flex items-center mb-2">
                  <Tag className="h-4 w-4 text-gray-400 mr-2" />
                  <span className="text-sm font-medium text-gray-700">Tags</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {resource.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Category */}
            <div className="mb-6">
              <div className="flex items-center mb-2">
                <Folder className="h-4 w-4 text-gray-400 mr-2" />
                <span className="text-sm font-medium text-gray-700">Category</span>
              </div>
              <Link
                to={`/categories/${resource.category._id}`}
                className="inline-flex items-center px-3 py-1 rounded-lg"
                style={{ 
                  backgroundColor: resource.category.color + '20',
                  color: resource.category.color
                }}
              >
                <span className="mr-2">{resource.category.icon}</span>
                {resource.category.name}
              </Link>
            </div>

            {/* Author */}
            <div>
              <div className="flex items-center mb-2">
                <User className="h-4 w-4 text-gray-400 mr-2" />
                <span className="text-sm font-medium text-gray-700">Author</span>
              </div>
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center mr-3">
                  <User className="h-5 w-5 text-gray-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{resource.author.username}</p>
                  <p className="text-sm text-gray-600">
                    Uploaded on {new Date(resource.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Content</h2>
            
            {resource.type === 'video' && resource.videoUrl ? (
              <div className="mb-6">
                <div className="aspect-video bg-black rounded-lg overflow-hidden">
                  <ReactPlayer
                    url={resource.videoUrl}
                    width="100%"
                    height="100%"
                    controls
                    light={resource.thumbnail || true}
                  />
                </div>
                <div className="mt-4">
                  <a
                    href={resource.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 hover:text-primary-800 inline-flex items-center"
                  >
                    <LinkIcon className="mr-2 h-4 w-4" />
                    Open in new tab
                  </a>
                </div>
              </div>
            ) : resource.fileUrl ? (
              <div className="text-center py-8">
                <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {resource.type === 'pdf' ? 'PDF Document' : 'File'}
                </h3>
                <p className="text-gray-600 mb-6">
                  This resource is available for download
                </p>
                <button
                  onClick={handleDownload}
                  className="btn-primary inline-flex items-center"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download File
                </button>
              </div>
            ) : (
              <div className="text-center py-8">
                <LinkIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">External Link</h3>
                <a
                  href={resource.videoUrl || resource.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary inline-flex items-center"
                >
                  <LinkIcon className="mr-2 h-4 w-4" />
                  Visit Link
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Actions */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Actions</h2>
            <div className="space-y-3">
              <button
                onClick={handleLike}
                disabled={liked || !isAuthenticated}
                className={`w-full flex items-center justify-center px-4 py-2 rounded-lg ${
                  liked
                    ? 'bg-red-100 text-red-700'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Heart className="mr-2 h-4 w-4" />
                {liked ? 'Liked' : 'Like Resource'}
              </button>
              
              {resource.fileUrl && (
                <button
                  onClick={handleDownload}
                  className="w-full flex items-center justify-center px-4 py-2 bg-primary-100 text-primary-700 rounded-lg hover:bg-primary-200"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download
                </button>
              )}
            </div>
          </div>

          {/* Related Resources */}
          {relatedResources.length > 0 && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Related Resources
              </h2>
              <div className="space-y-4">
                {relatedResources.map((related) => (
                  <Link
                    key={related._id}
                    to={`/resources/${related._id}`}
                    className="block border-b border-gray-100 pb-4 last:border-0 last:pb-0 hover:bg-gray-50 -mx-3 px-3 py-2 rounded"
                  >
                    <div className="flex items-start space-x-3">
                      <div className={`p-2 rounded ${getTypeColor(related.type)}`}>
                        {getTypeIcon(related.type)}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900 line-clamp-2">
                          {related.title}
                        </h3>
                        <div className="flex items-center text-sm text-gray-500 mt-1">
                          <Eye className="h-3 w-3 mr-1" />
                          <span>{related.views} views</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResourceDetail;