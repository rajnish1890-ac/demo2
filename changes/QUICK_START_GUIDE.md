# Quick Reference & Testing Guide

## Application Overview

A complete full-stack authentication and product management system with:
- User signup/login with JWT authentication
- Product CRUD operations (Create, Read, Update, Delete)
- Soft delete with restore capability
- Session persistence
- Form validation
- Error handling

---

## Starting the Application

### 1. Start Backend Server
```powershell
cd C:\Users\Acer\Desktop\office\cop3\backend
npm start
```
Expected output:
```
Server running on port 5000
✅ Database connection established successfully.
✅ Database tables synced successfully.
```

### 2. Start Frontend Server
```powershell
cd C:\Users\Acer\Desktop\office\cop3\frontend
ng s
```
Expected output:
```
Application bundle generation complete.
➜  Local:   http://localhost:4000/
```

### 3. Access Application
Open browser and navigate to: `http://localhost:4000`

---

## User Signup Validation Rules

### Name
- ✅ Required
- ✅ Minimum 3 characters

### Email
- ✅ Required
- ✅ Valid email format (contains @)
- ✅ Must be unique in database

### Password
- ✅ Required
- ✅ Minimum 8 characters
- ✅ Must contain at least 1 number (0-9)
- ✅ Must contain at least 1 special character (!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?
)

### Example Valid Password
`Password123!` ✅
- 11 characters (>= 8) ✅
- Contains number: 123 ✅
- Contains special char: ! ✅

---

## Product Management Validation Rules

### Item Name
- ✅ Required
- ✅ Minimum 2 characters

### Description
- ✅ Required

### In Stock
- ✅ Required (Yes/No dropdown)

---

## Quick Test Scenarios

### Scenario 1: Complete User Journey

#### Step 1: Signup
1. Navigate to `http://localhost:4000/signup`
2. Fill in form:
   - Name: `John Doe`
   - Email: `john@example.com`
   - Password: `Test@1234`
   - Confirm Password: `Test@1234`
3. Click "Sign Up"
4. ✅ Should redirect to login page

#### Step 2: Login
1. You're on login page
2. Enter credentials:
   - Email: `john@example.com`
   - Password: `Test@1234`
3. Click "Log In"
4. ✅ Should see product listing page with welcome message

#### Step 3: Add Product
1. In "Add New Product" form, enter:
   - Product Name: `Laptop`
   - Description: `High-performance gaming laptop`
   - In Stock: `Yes`
2. Click "Add"
3. ✅ Should appear in table with Sr No

#### Step 4: Edit Product
1. Click "Edit" button on the laptop row
2. Change:
   - Product Name: `Gaming Laptop Pro`
   - Description: `High-performance gaming laptop 2024 edition`
3. Click "Update"
4. ✅ Table should update with new values

#### Step 5: Delete Product
1. Click "Delete" button on the laptop row
2. Click "OK" on confirmation dialog
3. ✅ Product should disappear from table
4. ✅ Product actually removed from backend (soft deleted)

#### Step 6: Logout
1. Click logout button (usually in navbar)
2. ✅ Should redirect to login page
3. ✅ Try accessing `/listing` directly
4. ✅ Should redirect to login (auth guard working)

### Scenario 2: Session Persistence

#### Step 1: Login
1. Login with credentials (see Scenario 1)
2. ✅ Should be on product listing

#### Step 2: Refresh Page
1. Press `F5` to refresh the page
2. ✅ Should still be logged in
3. ✅ Products should reload
4. ✅ User name should still display

#### Step 3: Close & Reopen Tab
1. Go to different URL: `http://google.com`
2. Come back to `http://localhost:4000`
3. ✅ Should still be logged in (due to cookie persistence)

### Scenario 3: Validation Testing

#### Invalid Signup Attempt
1. Navigate to signup
2. Enter:
   - Name: `Jo` (only 2 chars, needs 3)
   - Email: `invalidemail` (no @)
   - Password: `short` (less than 8 chars)
3. Click "Sign Up"
4. ✅ Should show error messages:
   - "Name must be at least 3 characters"
   - "Please enter a valid email address"
   - "Password must be at least 8 characters long"
5. ✅ Submit button should be disabled

#### Weak Password
1. On signup, try password: `Password1` (no special char)
2. ✅ Should show: "Password must contain at least 1 special character"

#### Duplicate Email
1. Try signing up with email already registered
2. ✅ Should show: "Email already exists"

#### Invalid Login
1. Go to login
2. Enter wrong password
3. ✅ Should show: "Invalid email or password"

### Scenario 4: Search Products

1. Add multiple products:
   - Laptop
   - Mouse
   - Keyboard
   - Monitor
2. In search box, type: `Mouse`
3. ✅ Only "Mouse" product should show
4. Clear search box
5. ✅ All products should reappear

---

## API Endpoints Reference

### Auth Endpoints (No JWT Required)
```
POST   /api/auth/signup          → Create new user
POST   /api/auth/login           → Login & get JWT
POST   /api/auth/logout          → Clear session
GET    /api/auth/welcome         → Test auth (needs JWT)
```

### Product Endpoints (All Require JWT)
```
GET    /api/products             → List all products
GET    /api/products?search=name → Search products
POST   /api/products             → Create product
PUT    /api/products/:id         → Update product
DELETE /api/products/:id         → Soft delete product
GET    /api/products/deleted     → List deleted products
POST   /api/products/:id/restore → Restore deleted product
```

---

## Testing with API Client (Postman/Thunder Client)

### 1. Test Signup
```
POST http://localhost:5000/api/auth/signup
Content-Type: application/json

{
  "name": "Test User",
  "email": "test@example.com",
  "password": "Test@1234"
}
```
Expected: 201 Created

### 2. Test Login
```
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "Test@1234"
}
```
Expected: 200 OK with JWT token
Cookie: `token=eyJhbGc...` (httpOnly)

### 3. Test Protected Route
```
GET http://localhost:5000/api/auth/welcome
Cookie: token=<JWT_TOKEN_FROM_LOGIN>
```
Expected: 200 OK with user info

### 4. Test Add Product
```
POST http://localhost:5000/api/products
Content-Type: application/json
Cookie: token=<JWT_TOKEN>

{
  "itemName": "Laptop",
  "description": "Gaming laptop",
  "inStock": true
}
```
Expected: 201 Created with product details

### 5. Test List Products
```
GET http://localhost:5000/api/products
Cookie: token=<JWT_TOKEN>
```
Expected: 200 OK with products array

---

## Troubleshooting

### Frontend Shows "Cannot reach server"
**Issue:** Backend not running
**Solution:** 
1. Ensure backend is started: `npm start` in backend directory
2. Verify port 5000 is not blocked
3. Check `AuthService` apiUrl is `http://localhost:5000`

### Products Not Loading
**Issue:** 
- JWT expired (1 hour limit)
- Database connection issue
- Authentication failed

**Solution:**
1. Log out and log back in to refresh JWT
2. Check backend terminal for database errors
3. Verify PostgreSQL is running

### CORS Error
**Issue:** Frontend and backend not communicating
**Solution:**
1. Backend must have CORS configured for localhost:4000
2. Check `app.js` has `cors()` setup
3. Ensure credentials: true is set in HTTP calls

### Password Validation Not Working
**Issue:** Old browser cache or validation logic
**Solution:**
1. Clear browser cache (Ctrl+Shift+Delete)
2. Verify validation is in component TypeScript
3. Check browser console for errors (F12)

### Database Error
**Issue:** PostgreSQL not running or wrong credentials
**Solution:**
1. Start PostgreSQL service
2. Verify `.env` file has correct DB_USER, DB_PASSWORD
3. Ensure database "auth" exists
4. Check port 5432 is not blocked

---

## Key Features Summary

### Security
- ✅ Password hashing with bcrypt (10 rounds)
- ✅ JWT authentication (1 hour expiration)
- ✅ httpOnly cookies (XSS protection)
- ✅ Input validation on frontend & backend
- ✅ CORS protection
- ✅ Route guards

### User Experience
- ✅ Inline form validation with error messages
- ✅ Auto-refresh product list after CRUD
- ✅ Loading states and spinners
- ✅ Confirmation dialogs for delete
- ✅ Session persistence on page refresh
- ✅ Responsive design with Bootstrap

### Data Management
- ✅ Soft deletes (data preserved)
- ✅ Auto-generated Sr No
- ✅ Timestamps (createdAt, updatedAt)
- ✅ Search functionality
- ✅ Delete tracking (who deleted what)

---

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Products Table
```sql
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  "srNo" INTEGER UNIQUE,
  "itemName" VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  "inStock" BOOLEAN DEFAULT true,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "deletedAt" TIMESTAMP,
  "deletedBy" INTEGER REFERENCES users(id)
);
```

---

## Environment Variables

### Backend (.env)
```
PORT=5000
DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=R@jnishs1990
DB_NAME=auth
DB_PORT=5432
JWT_SECRET=supersecretkey
JWT_EXPIRES_IN=1d
```

### Frontend (environment.ts)
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5000/api'
};
```

---

## Performance Notes

- Frontend uses Angular Signals for optimal change detection
- HTTP Interceptor reuses connections with credentials
- Database indexes on email (uniqueness) and srNo (sorting)
- Soft deletes prevent data loss and enable restore
- JWT reduces server-side session storage needs

---

## Next Steps for Enhancement

1. Add password reset functionality
2. Add user profile update
3. Add role-based access control (Admin/User)
4. Add product categories
5. Add product ratings/reviews
6. Add pagination for large product lists
7. Add file uploads for product images
8. Add activity audit log
9. Add email notifications
10. Move to HTTPS with secure cookies
