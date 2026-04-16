import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { 
  FaUpload as Upload,
  FaFileAlt as FileText,
  FaVideo as Video,
  FaLink as LinkIcon,
  FaTimes as X,
  FaImage as Image,
  FaTag as Tag
} from 'react-icons/fa';

const resourceSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200, 'Title too long'),
  description: z.string().min(10, 'Description must be at least 10 characters').max(1000, 'Description too long'),
  type: z.enum(['pdf', 'cheatsheet', 'note', 'video', 'link', 'tool', 'other']),
  category: z.string().min(1, 'Category is required'),
  videoUrl: z.string().optional(),
  tags: z.string().optional(),
  thumbnail: z.string().optional(),
});

const UploadResource = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [resourceType, setResourceType] = useState('pdf');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resourceSchema),
    defaultValues: {
      type: 'pdf',
    },
  });

  const watchType = watch('type');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/api/categories');
      if (response.data.success) {
        setCategories(response.data.data);
      } else {
        // Set fallback categories if API returns error
        setCategories([
          { _id: '1', name: 'Network Security' },
          { _id: '2', name: 'Web Security' },
          { _id: '3', name: 'Cryptography' },
          { _id: '4', name: 'Ethical Hacking' },
          { _id: '5', name: 'Forensics' },
          { _id: '6', name: 'Compliance' },
          { _id: '7', name: 'Cloud Security' },
          { _id: '8', name: 'Mobile Security' },
          { _id: '9', name: 'IoT Security' }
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
        { _id: '6', name: 'Compliance' },
        { _id: '7', name: 'Cloud Security' },
        { _id: '8', name: 'Mobile Security' },
        { _id: '9', name: 'IoT Security' }
      ]);
      toast('Using demo categories. Start the backend server for real data.', { icon: 'ℹ️' });
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size must be less than 10MB');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const onSubmit = async (data) => {
    try {
      setUploading(true);

      // Check if we're in demo mode (server not running)
      // Try real upload first
      try {
        const formData = new FormData();
        
        // Add form data
        formData.append('title', data.title);
        formData.append('description', data.description);
        formData.append('type', data.type);
        formData.append('category', data.category);
        
        if (data.videoUrl) {
          formData.append('videoUrl', data.videoUrl);
        }
        
        if (tags.length > 0) {
          formData.append('tags', JSON.stringify(tags));
        }
        
        if (data.thumbnail) {
          formData.append('thumbnail', data.thumbnail);
        }
        
        // Add file if selected
        if (selectedFile && data.type !== 'video' && data.type !== 'link') {
          formData.append('file', selectedFile);
        }

        const response = await axios.post('/api/resources', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        if (response.data.success) {
          toast.success('Resource uploaded successfully!');
          navigate(`/resources/${response.data.data._id}`);
          return;
        }
      } catch (error) {
        console.log('Real upload failed, using demo mode:', error);
        // Continue to demo mode
      }

      // Demo mode upload (when server is not running)
      let fileData = '';
      
      // For PDFs, cheatsheets, notes, tools, and other types - convert file to base64 for storage
      if ((data.type === 'pdf' || data.type === 'cheatsheet' || data.type === 'note' || data.type === 'tool' || data.type === 'other') && selectedFile) {
        try {
          fileData = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(selectedFile);
          });
        } catch (error) {
          console.error('Error reading file:', error);
          toast.error('Failed to read file');
          setUploading(false);
          return;
        }
      }

      const demoResource = {
        _id: `demo-${Date.now()}`,
        title: data.title,
        description: data.description,
        type: data.type,
        category: data.category,
        videoUrl: data.type === 'video' ? data.videoUrl : '',
        fileUrl: (data.type === 'pdf' || data.type === 'cheatsheet' || data.type === 'note' || data.type === 'tool' || data.type === 'other') ? fileData : '',
        thumbnail: data.thumbnail || '',
        tags: tags,
        author: {
          _id: 'demo-admin-123',
          username: 'admin',
          profilePicture: ''
        },
        views: 0,
        downloads: 0,
        likes: 0,
        isFeatured: false,
        isPublished: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Store in localStorage for demo purposes
      const demoResources = JSON.parse(localStorage.getItem('demoResources') || '[]');
      demoResources.push(demoResource);
      localStorage.setItem('demoResources', JSON.stringify(demoResources));

      toast.success('Demo resource uploaded successfully!');
      toast('Note: This is demo data. Start the backend server for real uploads.', { icon: 'ℹ️' });
      
      // Navigate to a demo resource page or back to resources
      navigate('/resources');
      
    } catch (error) {
      console.error('Error uploading resource:', error);
      const message = error.response?.data?.error || 'Failed to upload resource';
      toast.error(message);
    } finally {
      setUploading(false);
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

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Upload Resource</h1>
        <p className="text-gray-600 mt-2">
          Share your cybersecurity knowledge with the community
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Resource Type Selection */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Resource Type</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {['pdf', 'video', 'cheatsheet', 'note', 'link', 'tool', 'other'].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => {
                  setValue('type', type);
                  setResourceType(type);
                }}
                className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-all ${
                  watchType === type
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className={`p-3 rounded-full mb-2 ${getTypeColor(type)}`}>
                  {getTypeIcon(type)}
                </div>
                <span className="text-sm font-medium capitalize">{type}</span>
              </button>
            ))}
          </div>
          {errors.type && (
            <p className="text-red-600 text-sm mt-2">{errors.type.message}</p>
          )}
        </div>

        {/* Basic Information */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title *
              </label>
              <input
                type="text"
                {...register('title')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Enter resource title"
              />
              {errors.title && (
                <p className="text-red-600 text-sm mt-1">{errors.title.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description *
              </label>
              <textarea
                {...register('description')}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Describe your resource..."
              />
              {errors.description && (
                <p className="text-red-600 text-sm mt-1">{errors.description.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category *
              </label>
              <select
                {...register('category')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="text-red-600 text-sm mt-1">{errors.category.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* File Upload or Video URL */}
        {watchType === 'video' ? (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Video Information</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Video URL *
              </label>
              <input
                type="url"
                {...register('videoUrl')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="https://youtube.com/watch?v=..."
              />
              <p className="text-sm text-gray-500 mt-1">
                Supports YouTube, Vimeo, and Dailymotion links
              </p>
              {errors.videoUrl && (
                <p className="text-red-600 text-sm mt-1">{errors.videoUrl.message}</p>
              )}
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Thumbnail URL (Optional)
              </label>
              <input
                type="url"
                {...register('thumbnail')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="https://example.com/thumbnail.jpg"
              />
            </div>
          </div>
        ) : watchType !== 'link' ? (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">File Upload</h2>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              {selectedFile ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-center space-x-2">
                    <FileText className="h-8 w-8 text-primary-600" />
                    <div className="text-left">
                      <p className="font-medium text-gray-900">{selectedFile.name}</p>
                      <p className="text-sm text-gray-500">
                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedFile(null)}
                    className="text-red-600 hover:text-red-800 text-sm font-medium"
                  >
                    Remove File
                  </button>
                </div>
              ) : (
                <div>
                  <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-2">
                    Drag and drop your file here, or click to browse
                  </p>
                  <input
                    type="file"
                    id="file-upload"
                    onChange={handleFileChange}
                    className="hidden"
                    accept=".pdf,.txt,.doc,.docx,.jpg,.jpeg,.png,.zip,.exe,.rar,.7z"
                  />
                  <label
                    htmlFor="file-upload"
                    className="btn-primary inline-flex items-center cursor-pointer"
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    Choose File
                  </label>
                  <p className="text-sm text-gray-500 mt-2">
                    Max file size: 10MB. Supported: PDF, TXT, DOC, JPG, PNG, ZIP, EXE, RAR, 7Z
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : null}

        {/* Tags */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Tags</h2>
          <div className="space-y-4">
            <div className="flex space-x-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Add tags (press Enter)"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="btn-primary"
              >
                <Tag className="h-4 w-4" />
              </button>
            </div>
            
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary-100 text-primary-800"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="ml-2 text-primary-600 hover:text-primary-800"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/resources')}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            disabled={uploading}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={uploading}
            className="btn-primary px-6 py-2 inline-flex items-center"
          >
            {uploading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Uploading...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Upload Resource
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UploadResource;