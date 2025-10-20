# Yeneta Frontend

React frontend for the Ethiopian Orthodox Church teaching platform.

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

The frontend is configured to proxy API requests to `http://localhost:8000` via Vite.

### 3. Run Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

## Building for Production

```bash
npm run build
```

The production build will be created in the `dist` directory.

## Project Structure

```
frontend/
├── src/
│   ├── api/              # API client functions
│   ├── components/       # Reusable components
│   ├── pages/           # Page components
│   │   ├── auth/        # Authentication pages
│   │   ├── student/     # Student dashboard pages
│   │   ├── teacher/     # Teacher dashboard pages
│   │   ├── admin/       # Admin dashboard pages
│   │   └── shared/      # Shared pages
│   ├── store/           # State management (Zustand)
│   ├── App.jsx          # Main app component
│   ├── main.jsx         # Entry point
│   └── index.css        # Global styles
├── public/              # Static assets
└── package.json
```

## Key Features

- **Authentication**: JWT-based with automatic token refresh
- **Role-based Routing**: Different dashboards for students, teachers, and admin
- **Real-time Updates**: Notifications and booking status updates
- **Responsive Design**: Mobile-friendly with TailwindCSS
- **State Management**: Zustand for global state

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Components

### Layout Components
- `Layout` - Main layout with sidebar navigation
- `CourseCard` - Display course information
- `BookingCard` - Display booking details

### Pages
- Student: Dashboard, Browse Courses, Course Detail, My Bookings, Profile
- Teacher: Dashboard, My Courses, Time Slots, Bookings, Profile
- Admin: Dashboard, Pending Teachers, All Teachers, All Students, Bookings, Payment Settings

## API Integration

All API calls are centralized in the `src/api/` directory:
- `auth.js` - Authentication endpoints
- `courses.js` - Course management
- `bookings.js` - Booking operations
- `admin.js` - Admin operations
- `notifications.js` - Notification management
