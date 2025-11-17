# Smart Waste Management System

A comprehensive MERN stack web application for managing waste collection in urban areas. The system allows residents and businesses to register accounts, schedule waste collections, pay bills online, and provides authorities with analytics and reporting capabilities.

## 🚀 Features

### For Residents/Business Users
- **User Registration & Authentication**: Secure account creation with email verification
- **QR Tag Management**: Automatic generation and download of unique QR tags for waste bins
- **Waste Collection Scheduling**: Schedule regular or special waste collection requests
- **Online Payment System**: Pay bills securely using Stripe integration
- **Payment History**: View and download payment receipts
- **Dashboard**: Overview of collection requests, bills, and account status

### For Administrators/Authorities
- **Admin Dashboard**: Comprehensive analytics and system overview
- **Collection Management**: View, filter, and manage all collection requests
- **Bill Management**: Monitor all bills and payment statuses
- **Analytics & Reports**: Detailed analytics with charts and export capabilities
- **User Management**: View all registered users and their activities

## 🛠️ Technology Stack

### Backend
- **Node.js** with **Express.js** framework
- **MongoDB** with **Mongoose** ODM
- **JWT** for authentication
- **Stripe** for payment processing
- **QRCode** generation for bin tags
- **PDFKit** for PDF generation
- **Multer** for file uploads
- **Nodemailer** for email services

### Frontend
- **React 18** with **Vite** build tool
- **React Router** for navigation
- **TailwindCSS** for styling
- **React Hook Form** for form handling
- **Axios** for API calls
- **Recharts** for data visualization
- **React Hot Toast** for notifications
- **Lucide React** for icons

## 📁 Project Structure

```
Smart-Waste-Management/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── collectionController.js
│   │   ├── billingController.js
│   │   └── analyticsController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── BinTag.js
│   │   ├── CollectionRequest.js
│   │   ├── Bill.js
│   │   └── Payment.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── collections.js
│   │   ├── bills.js
│   │   └── analytics.js
│   ├── utils/
│   │   ├── generateToken.js
│   │   └── generateQRCode.js
│   ├── uploads/
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── AdminRoute.jsx
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── ScheduleCollection.jsx
│   │   │   ├── MyCollections.jsx
│   │   │   ├── MyBills.jsx
│   │   │   ├── PaymentHistory.jsx
│   │   │   ├── QRTag.jsx
│   │   │   └── admin/
│   │   │       ├── AdminDashboard.jsx
│   │   │       ├── AdminCollections.jsx
│   │   │       ├── AdminBills.jsx
│   │   │       └── AdminAnalytics.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── index.html
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Smart-Waste-Management
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   ```

3. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Environment Configuration**
   
   Create a `.env` file in the backend directory:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/smart-waste-db
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_EXPIRE=7d
   STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
   STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
   CLOUDINARY_CLOUD_NAME=your_cloudinary_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_secret
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   ```

5. **Database Setup**
   
   Ensure MongoDB is running and update the `MONGODB_URI` in your `.env` file.

6. **Running the Application**

   **Backend (Terminal 1):**
   ```bash
   cd backend
   npm run dev
   ```

   **Frontend (Terminal 2):**
   ```bash
   cd frontend
   npm run dev
   ```

7. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/updatedetails` - Update user details
- `PUT /api/auth/updatepassword` - Update password

### Collections
- `POST /api/collections` - Create collection request
- `GET /api/collections/my-requests` - Get user's collections
- `GET /api/collections/:id` - Get specific collection
- `PUT /api/collections/:id` - Update collection
- `PUT /api/collections/:id/cancel` - Cancel collection
- `GET /api/collections` - Get all collections (Admin)
- `PUT /api/collections/:id/assign` - Assign driver (Admin)

### Billing
- `GET /api/bills/my-bills` - Get user's bills
- `GET /api/bills/:id` - Get specific bill
- `POST /api/bills/:id/payment-intent` - Create payment intent
- `POST /api/bills/:id/confirm-payment` - Confirm payment
- `GET /api/bills/payment-history` - Get payment history
- `GET /api/bills/:id/receipt` - Generate receipt
- `GET /api/bills` - Get all bills (Admin)

### Analytics
- `GET /api/analytics/dashboard` - Dashboard analytics (Admin)
- `GET /api/analytics/efficiency` - Efficiency report (Admin)
- `GET /api/analytics/financial` - Financial report (Admin)
- `GET /api/analytics/export` - Export data (Admin)

## 🎨 User Interface

The application features a modern, responsive design with:
- Clean and intuitive user interface
- Mobile-friendly responsive design
- Dark/light theme support
- Interactive charts and analytics
- Real-time notifications
- Smooth animations and transitions

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting
- CORS protection
- Input validation and sanitization
- Protected routes and admin access control

## 📊 Key Features Explained

### QR Tag System
- Each user gets a unique QR tag upon registration
- QR codes contain user ID, address, and tag code
- Tags are downloadable as PDFs for easy printing
- Tags link waste bins to user accounts

### Collection Scheduling
- Users can schedule waste collections with specific details
- System validates availability and assigns fees
- Real-time status updates
- Driver assignment and tracking

### Payment System
- Integrated with Stripe for secure payments
- Support for multiple payment methods
- Automatic receipt generation
- Payment history tracking

### Analytics Dashboard
- Comprehensive data visualization
- Collection efficiency metrics
- Financial reporting
- Export capabilities for further analysis

## 🚀 Deployment

### Backend Deployment (Render/Heroku)
1. Connect your GitHub repository
2. Set environment variables
3. Deploy with automatic builds

### Frontend Deployment (Vercel/Netlify)
1. Connect your GitHub repository
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Deploy with automatic builds

### Database
- Use MongoDB Atlas for production database
- Configure connection strings
- Set up proper security groups

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support, email support@smartwaste.com or create an issue in the repository.

## 🔮 Future Enhancements

- Mobile app development
- GPS tracking for collection vehicles
- IoT integration for smart bins
- Advanced reporting features
- Multi-language support
- SMS notifications
- Integration with municipal systems
