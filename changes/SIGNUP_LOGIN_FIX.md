# Signup & Login Fix - Testing Guide

## Password Validation Requirements (Regex-Based)

The password must meet ALL of these criteria:
1. ✅ **Minimum 8 characters long**
2. ✅ **At least 1 letter** (uppercase or lowercase: a-z, A-Z)
3. ✅ **At least 1 number** (0-9)
4. ✅ **At least 1 special character** (!@#$%^&*()_+-=[]{}';:"\\|,.<>/?


## Valid Password Examples
```
Password123!       ✅ (9 chars, letter, number, special)
MyPass@456         ✅ (9 chars, letters, number, special)
Test#9876          ✅ (8 chars, letters, number, special)
Secure!Pass1       ✅ (12 chars, letters, number, special)
```

## Invalid Password Examples
```
Password123        ❌ (no special character)
Pass@123           ❌ (only 8 chars but valid - actually VALID)
12345678           ❌ (no letter, no special char)
abcdefgh           ❌ (no number, no special char)
Pass!@#$           ❌ (no number)
12345678!          ❌ (no letter)
```

---

## Frontend Validation (Angular)

### Signup Page Validation
- **Name:** Required, minimum 3 characters
- **Email:** Required, must be valid email format (has @)
- **Password:** All regex requirements above
- **Confirm Password:** Must match password field

### Login Page Validation
- **Email:** Required, must be valid email format
- **Password:** Required (any format accepted)

### Real-Time Validation
- All fields show error messages as you type
- Submit button disabled if any field invalid
- Server errors displayed separately

---

## Backend Validation (Node.js + Express)

All validations are enforced server-side using `express-validator`:
- Name: Required, min 3 characters
- Email: Valid email format, unique in database
- Password: All regex requirements enforced

---

## Database Tables

### Users Table (public."user")
```
CREATE TABLE public."user" (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL (bcrypt hashed),
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Products Table (public."Product")
```
CREATE TABLE public."Product" (
  id SERIAL PRIMARY KEY,
  "srNo" INTEGER UNIQUE,
  "itemName" VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  "inStock" BOOLEAN DEFAULT true,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "deletedAt" TIMESTAMP,
  "deletedBy" INTEGER REFERENCES public."user"(id)
);
```

---

## Testing Workflow

### Step 1: Verify Backend Running
```bash
cd backend
npm start
```
Expected output:
```
Server running on port 5000
✅ Database connection established successfully.
✅ Database tables synced successfully.
```

### Step 2: Verify Frontend Running
```bash
cd frontend
ng s
```
Expected output:
```
Application bundle generation complete.
➜  Local:   http://localhost:4000/
```

### Step 3: Test Signup Process

1. **Navigate to:** http://localhost:4000/signup

2. **Try invalid password first:**
   - Name: `John Doe`
   - Email: `john@example.com`
   - Password: `password` (no number, no special char)
   - ✅ Should show error: "Password must contain at least 1 number"

3. **Try valid password:**
   - Name: `John Doe`
   - Email: `john@example.com`
   - Password: `Password123!` ✅
   - Confirm: `Password123!` ✅
   - Click "Signup"
   - ✅ Should redirect to login page
   - ✅ User saved in database

4. **Check database:**
   ```sql
   SELECT id, name, email FROM public."user" WHERE email = 'john@example.com';
   ```
   - Should show the new user
   - Password should be hashed (not plain text)

### Step 4: Test Login Process

1. **Navigate to:** http://localhost:4000/login

2. **Try with invalid credentials:**
   - Email: `john@example.com`
   - Password: `WrongPassword123!`
   - ✅ Should show error: "Invalid email or password"

3. **Try with valid credentials:**
   - Email: `john@example.com`
   - Password: `Password123!` ✅
   - Click "Login"
   - ✅ Should redirect to product listing
   - ✅ Welcome message should show: "Welcome back, John Doe!"

### Step 5: Test Session Persistence

1. **After login**, refresh the page (F5)
   - ✅ Should still be logged in
   - ✅ Welcome message still visible

2. **Logout** (click logout button)
   - ✅ Should redirect to login
   - ✅ Session cleared

3. **Try accessing /listing directly without login**
   - ✅ Should redirect to /login (auth guard working)

---

## Regex Patterns Used

### Password Regex (All must pass):
```javascript
// Minimum 8 characters
/^.{8,}$/

// At least one letter
/[a-zA-Z]/

// At least one number
/\d/

// At least one special character
/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/
```

### Email Regex:
```javascript
/^[^\s@]+@[^\s@]+\.[^\s@]+$/
```

---

## Common Issues & Solutions

### Issue: "Cannot reach server" error on signup
**Solution:** 
- Ensure backend is running: `npm start` in backend directory
- Check port 5000 is not blocked
- Verify database connection in backend logs

### Issue: "Email already exists" error
**Solution:**
- Use a different email address
- Or clear the users table: `DELETE FROM public."user";`

### Issue: Password validation not working
**Solution:**
- Clear browser cache (Ctrl+Shift+Delete)
- Check password meets all requirements:
  - 8+ characters
  - 1 letter
  - 1 number
  - 1 special character

### Issue: Signup redirects but no data in database
**Solution:**
- Check backend logs for errors
- Verify database connection is working
- Ensure User model is synced with database

### Issue: Login says "Invalid email or password"
**Solution:**
- Verify password is exactly correct (case-sensitive)
- Check email matches what was signed up with
- Ensure user exists in database:
  ```sql
  SELECT * FROM public."user" WHERE email = 'your-email@example.com';
  ```

---

## Password Examples for Testing

### Copy-Paste Ready Passwords:
```
Test@1234         ✅ Valid (8 chars, letter, number, special)
Secure#Pass1      ✅ Valid (12 chars, letters, number, special)
MyP@ssw0rd        ✅ Valid (10 chars, letters, number, special)
Admin!Pass2       ✅ Valid (11 chars, letters, number, special)
```

---

## Database Query Cheat Sheet

### View all users:
```sql
SELECT id, name, email FROM public."user";
```

### View all products:
```sql
SELECT "srNo", "itemName", description, "inStock" FROM public."Product" WHERE "deletedAt" IS NULL;
```

### Delete all test data:
```sql
DELETE FROM public."user";
DELETE FROM public."Product";
```

### View user with hashed password:
```sql
SELECT id, email, password FROM public."user" LIMIT 1;
```

---

## Frontend Files Updated
- `signup-page.ts` - Enhanced regex validation
- `signup-page.html` - Updated password hint text
- `login-page.ts` - Better email regex

## Backend Files Updated
- `authController.js` - Added letter requirement to password validation

---

## Next Steps After Testing
1. ✅ Verify signup/login work correctly
2. ✅ Test password validation with various inputs
3. ✅ Confirm data saves in database
4. ✅ Test session persistence
5. ✅ Test product CRUD (listing page)
6. ✅ Verify soft delete functionality
