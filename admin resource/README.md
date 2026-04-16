# Cybersecurity Resource Platform

A full-stack web application for sharing and discovering cybersecurity resources including notes, PDFs, cheatsheets, and video tutorials.

## Features

- **Resource Management**: Upload and manage cybersecurity resources (PDFs, cheatsheets, notes, videos)
- **Video Support**: Paste video links (YouTube, Vimeo, Dailymotion) with automatic thumbnail generation
- **User Authentication**: Secure user registration and login with JWT
- **Categories**: Organize resources by cybersecurity categories
- **Search & Filter**: Advanced search and filtering capabilities
- **Responsive Design**: Mobile-friendly interface
- **File Upload**: Support for PDFs, images, and text files
- **Tags System**: Add tags to resources for better discoverability

## Tech Stack

### Backend
- **Node.js** with **Express.js**
- **MongoDB** with **Mongoose** ODM
- **JWT** for authentication
- **Multer** for file uploads
- **Express Validator** for input validation

### Frontend
- **React.js** with functional components
- **React Router** for navigation
- **Tailwind CSS** for styling
- **React Hook Form** with **Zod** validation
- **Axios** for API calls
- **React Query** for data fetching
- **React Hot Toast** for notifications

## Project Structure

```
cybersecurity-resource-platform/
├── server.js                 # Express server entry point
├── package.json              # Backend dependencies
├── .env                      # Environment variables
├── .env.example              # Environment variables template
├── models/                   # MongoDB models
│   ├── User.js
│   ├── Resource.js
│   └── Category.js
├── routes/                   # API routes
│   ├── resourceRoutes.js
│   ├── categoryRoutes.js
│   └── userRoutes.js
├── middleware/               # Express middleware
│   ├── authMiddleware.js
│   └── uploadMiddleware.js
├── uploads/                  # File upload directory
├── client/                   # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── contexts/        # React contexts
│   │   ├── pages/          # Page components
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd cybersecurity-resource-platform
```

2. Install backend dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

4. Update the `.env` file with your configuration:
```env
MONGODB_URI=mongodb://localhost:27017/cybersecurity-platform
PORT=5000
JWT_SECRET=your_super_secret_jwt_key
```

5. Start MongoDB (if using local):
```bash
# On macOS with Homebrew
brew services start mongodb-community

# On Ubuntu
sudo systemctl start mongod

# On Windows (run as administrator)
net start MongoDB
```

6. Start the backend server:
```bash
npm start
# or for development with auto-reload
npm run dev
```

### Frontend Setup

1. Navigate to the client directory:
```bash
cd client
```

2. Install frontend dependencies:
```bash
npm install
```

3. Start the React development server:
```bash
npm start
```

4. The application will be available at:
- Backend API: http://localhost:5000
- Frontend: http://localhost:3000

## API Endpoints

### Authentication
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - Login user
- `GET /api/users/profile` - Get user profile (protected)
- `PUT /api/users/profile` - Update profile (protected)

### Resources
- `GET /api/resources` - Get all resources
- `GET /api/resources/:id` - Get single resource
- `POST /api/resources` - Create resource (protected)
- `PUT /api/resources/:id` - Update resource (protected)
- `DELETE /api/resources/:id` - Delete resource (protected)
- `POST /api/resources/:id/like` - Like resource (protected)

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/:id` - Get category with resources
- `POST /api/categories` - Create category (admin only)
- `PUT /api/categories/:id` - Update category (admin only)
- `DELETE /api/categories/:id` - Delete category (admin only)

## Usage

### Uploading Resources

1. **Register/Login**: Create an account or login
2. **Navigate to Upload**: Click "Upload Resource" in the navigation
3. **Select Resource Type**: Choose from PDF, Video, Cheatsheet, Note, etc.
4. **Add Details**: Fill in title, description, category, and tags
5. **Upload File**: For PDFs/notes, upload the file. For videos, paste the URL
6. **Submit**: Click "Upload Resource" to publish

### Video Resources
- Paste YouTube, Vimeo, or Dailymotion URLs
- The platform will automatically extract video information
- Add a custom thumbnail URL if desired

### Browsing Resources
- Use the search bar to find specific resources
- Filter by type (PDF, Video, etc.) and category
- Sort by newest or most popular
- View resource details including views, likes, and downloads

## Features in Detail

### Video Integration
- Supports YouTube, Vimeo, Dailymotion
- Automatic thumbnail extraction
- Video player embedded in resource page
- No file upload required for videos

### File Upload
- Supports PDF, TXT, DOC, JPG, PNG files
- Maximum file size: 10MB
- Secure file storage with unique filenames
- File type validation

### User Features
- User profiles with uploaded resources
- Password change functionality
- Role-based permissions (user/admin)
- Resource likes and views tracking

### Admin Features
- Category management
- Resource moderation
- User management (planned)

## Deployment

### Backend Deployment (Heroku Example)

1. Create a Heroku app:
```bash
heroku create cybersecurity-resource-platform
```

2. Add MongoDB Atlas:
```bash
heroku addons:create mongodb
```

3. Deploy:
```bash
git push heroku main
```

### Frontend Deployment (Netlify Example)

1. Build the React app:
```bash
cd client
npm run build
```

2. Deploy the `build` folder to Netlify

## Environment Variables

### Backend (.env)
```env
MONGODB_URI=your_mongodb_connection_string
PORT=5000
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/gif,application/pdf,text/plain
```

### Frontend (.env in client)
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.

## Support

For support, please open an issue in the GitHub repository or contact the maintainers.

## Acknowledgments

- Icons from React Icons
- UI components built with Tailwind CSS
- Video integration using React Player
- File upload with Multer