# Component Documentation

This document provides detailed information about the components used in the Student Management System application.

## Component Structure

The application is built with the following main components:

```
src/
├── Components/
│   ├── login.jsx
│   ├── dashboard.jsx
│   ├── attendance.jsx
│   └── profile.jsx
└── stylings/
    ├── login.css
    ├── dashboard.css
    ├── attendance.css
    └── profile.css
```

## Component Details

### Login Component

**File:** `src/Components/login.jsx`

**Purpose:** Handles user authentication with login and signup functionality.

**Key Features:**
- Toggle between login and signup modes
- Form validation for email and password
- Error handling and display
- Navigation to dashboard upon successful authentication

**State Management:**
- `isSignUp`: Boolean to toggle between login and signup forms
- `email`, `password`, `confirmPassword`: Form input values
- `error`: Error message display

**Key Functions:**
- `handleSubmit()`: Processes form submission for both login and signup
- `validateForm()`: Validates user inputs before submission

### Dashboard Component

**File:** `src/Components/dashboard.jsx`

**Purpose:** Serves as the main navigation hub and displays overview statistics.

**Key Features:**
- Summary statistics for classes, students, and attendance
- Navigation sidebar with links to other components
- Quick access to recent activities

**State Management:**
- `teacherData`: Information about the logged-in teacher
- `classData`: Summary of classes taught by the teacher
- `attendanceStats`: Attendance statistics for visualization

**Key Functions:**
- `fetchDashboardData()`: Retrieves dashboard statistics
- `handleNavigation()`: Manages navigation to other components

### Attendance Component

**File:** `src/Components/attendance.jsx`

**Purpose:** Manages student attendance records by class and date.

**Key Features:**
- Date and subject selection
- Student attendance status tracking (Present, Absent, Late, Excused)
- Bulk actions for marking all students present or absent
- Submission and saving of attendance records

**State Management:**
- `date`: Selected date for attendance
- `selectedSubject`: Currently selected subject
- `attendanceData`: Array of student attendance records
- `message`: Success or error messages

**Key Functions:**
- `handleDateChange()`: Updates the selected date
- `handleSubjectChange()`: Updates the selected subject
- `handleStatusChange()`: Updates individual student attendance status
- `markAllPresent()`: Sets all students' status to "Present"
- `markAllAbsent()`: Sets all students' status to "Absent"
- `handleSubmit()`: Saves attendance records

### Profile Component

**File:** `src/Components/profile.jsx`

**Purpose:** Displays and allows updates to teacher profile information.

**Key Features:**
- Personal information display and editing
- Professional information management
- Profile picture upload and preview
- Navigation back to dashboard

**State Management:**
- `teacherData`: Teacher profile information
- `isEditing`: Boolean to toggle edit mode
- `profileImage`: Profile picture data

**Key Functions:**
- `handleInputChange()`: Updates form field values
- `handleImageUpload()`: Processes profile image uploads
- `saveChanges()`: Saves profile information updates
- `formatDate()`: Formats date values for display

## Component Interactions

- **Login → Dashboard**: After successful authentication, users are redirected to the Dashboard
- **Dashboard → Attendance/Profile**: Navigation links in the Dashboard sidebar lead to respective components
- **Attendance/Profile → Dashboard**: "Back to Dashboard" buttons return users to the main Dashboard

## Styling

Each component has its dedicated CSS file in the `stylings` directory:

- `login.css`: Styles for the authentication forms
- `dashboard.css`: Layout and styling for the main dashboard
- `attendance.css`: Styles for attendance forms and tables
- `profile.css`: Styling for profile information display and forms

The application uses consistent styling variables defined in each CSS file for colors, shadows, transitions, and other visual elements.