# Student Management System

A comprehensive web application for managing student attendance, teacher profiles, and classroom activities.

## Features

- **User Authentication**: Secure login system for teachers and administrators
- **Dashboard**: Overview of classes, attendance statistics, and quick access to features
- **Attendance Management**: Track and record student attendance with multiple status options
- **Profile Management**: View and update teacher profile information
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack

- **Frontend**: React, React Router, CSS
- **Backend**: Node.js, Express
- **Database**: MongoDB (models for students, teachers, classes, subjects, and attendance)

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone the repository
   ```
   git clone <repository-url>
   cd student-management-system
   ```

2. Install frontend dependencies
   ```
   npm install
   ```

3. Install backend dependencies
   ```
   cd backend
   npm install
   cd ..
   ```

### Running the Application

1. Start the backend server
   ```
   cd backend
   node service.js
   ```

2. In a new terminal, start the frontend development server
   ```
   npm run dev
   ```

3. Open your browser and navigate to `http://localhost:5173`

## Application Structure

### Frontend Components

- **Login**: User authentication with login/signup functionality
- **Dashboard**: Main navigation hub with overview statistics
- **Attendance**: Record and manage student attendance by class and date
- **Profile**: View and update teacher profile information

### Backend Models

- **Student**: Student information and enrollment details
- **Teacher**: Teacher profiles and authentication data
- **Class**: Class information and associated students
- **Subject**: Subject details and associated teachers
- **Attendance**: Attendance records with date, class, and status information

## Usage Guide

### Login Page

- Use existing credentials to log in or create a new account
- System will redirect to the dashboard upon successful authentication

### Dashboard

- View quick statistics and navigation options
- Access attendance, profile, and other features through the sidebar

### Attendance Management

- Select date and subject to record attendance
- Use "Mark All Present" or "Mark All Absent" for quick actions
- Individual status options: Present, Absent, Late, Excused
- Save attendance records with the submit button

### Profile Management

- View personal and professional information
- Update profile details and profile picture
- Changes are saved automatically

## Styling

The application uses a consistent styling approach with:

- CSS variables for colors, shadows, and transitions
- Responsive design for all screen sizes
- Interactive elements with hover effects
- Custom-styled form elements and buttons

## License

[MIT License](LICENSE)
