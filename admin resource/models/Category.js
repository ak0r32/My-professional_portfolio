const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    maxlength: 50
  },
  description: {
    type: String,
    trim: true,
    maxlength: 200
  },
  icon: {
    type: String,
    default: '📁'
  },
  color: {
    type: String,
    default: '#3B82F6'
  },
  parentCategory: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    default: null
  },
  resourceCount: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Update resource count when resources are added/removed
categorySchema.statics.updateResourceCount = async function(categoryId) {
  const Resource = mongoose.model('Resource');
  const count = await Resource.countDocuments({ category: categoryId });
  await this.findByIdAndUpdate(categoryId, { resourceCount: count });
};

module.exports = mongoose.model('Category', categorySchema);