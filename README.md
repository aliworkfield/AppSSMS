# FastAPI React Windows Authentication App with Coupons

This is a full-stack web application with a FastAPI backend and React/TypeScript frontend, featuring Windows authentication, user management, and a coupon system.

## Features

- FastAPI backend with RESTful API
- React/TypeScript frontend
- Windows authentication support
- User registration and login
- JWT token-based authentication
- Coupon management system
- Role-based access control (regular users vs coupon managers)
- SQLite database for data storage

## Project Structure

```
FastApiReact/
├── backend/
│   ├── main.py          # FastAPI application
│   ├── models.py        # Data models
│   ├── database.py      # Database utilities
│   ├── requirements.txt # Python dependencies
│   └── venv/            # Python virtual environment
├── frontend/
│   ├── src/             # React source code
│   ├── index.html       # HTML template
│   └── package.json     # Node.js dependencies
└── run.bat              # One-click run script
```

## Prerequisites

- Python 3.8 or higher
- Node.js 14 or higher
- npm 6 or higher
- Windows OS (for Windows authentication)

## One-Click Setup and Run

### Windows

Simply double-click the `run.bat` file to:
1. Set up the Python virtual environment
2. Install all dependencies
3. Initialize the database
4. Start both the backend and frontend servers

The application will be available at:
- Frontend: http://localhost:3000 (or next available port)
- Backend API: http://localhost:8000

### Manual Setup

If you prefer to set up manually:

#### Backend Setup

1. Navigate to the backend directory:
   ```
   cd backend
   ```

2. Create a virtual environment:
   ```
   python -m venv venv
   ```

3. Activate the virtual environment:
   ```
   venv\Scripts\activate
   ```

4. Install dependencies:
   ```
   pip install -r requirements.txt
   ```

5. Run the FastAPI server:
   ```
   python main.py
   ```

#### Frontend Setup

1. Navigate to the frontend directory:
   ```
   cd frontend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Run the development server:
   ```
   npm run dev
   ```

## API Endpoints

### Authentication
- `POST /api/token` - Login and obtain access token
- `GET /api/auth/windows` - Windows authentication endpoint

### User Management
- `POST /api/users/` - Register a new user
- `GET /api/users/me` - Get current user information

### Coupons
- `GET /api/coupons/me` - Get coupons assigned to current user
- `GET /api/coupons` - Get all coupons (coupon managers only)
- `POST /api/coupons` - Create a new coupon (coupon managers only)
- `POST /api/coupons/{coupon_id}/assign/{user_id}` - Assign coupon to user (coupon managers only)

## User Roles

1. **Regular Users**
   - Can view their profile
   - Can see coupons assigned to them
   - Cannot access coupon management features

2. **Coupon Managers**
   - Have all regular user privileges
   - Can create new coupons
   - Can view all coupons
   - Can assign coupons to users

## Testing Credentials

The application comes with pre-populated test data:

1. **Regular User**
   - Username: `testuser`
   - Password: `password123`

2. **Coupon Manager**
   - Username: `couponmanager`
   - Password: `password123`

## Windows Authentication

The Windows authentication is implemented as a placeholder in this demo. In a production environment, you would integrate with Windows authentication libraries such as:

- `winkerberos` for Kerberos authentication
- `pywin32` for Windows-specific functionality
- Microsoft's Active Directory integration

## Database

The application uses SQLite for simplicity. The database file (`app.db`) will be created automatically when you run the application for the first time.

## Development

To develop this application further:

1. Backend: Extend the FastAPI routes in `main.py`
2. Frontend: Add new components in the `src` directory
3. Database: Modify the schema in `database.py`

## Troubleshooting

1. **Port already in use**: The application will automatically find available ports if the default ones are taken.

2. **Database issues**: Delete the `app.db` file in the backend directory to start fresh.

3. **Dependency issues**: Make sure you're using the virtual environment for Python dependencies.

## License

This project is provided as a foundation for building a company website with Windows authentication and coupon management.