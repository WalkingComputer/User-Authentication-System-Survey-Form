# User Authentication System & Survey Form

## 📋 Project Overview

A full-stack web application featuring:
- **User Authentication** — Signup, Login, Forgot Password (OTP-based reset)
- **Survey Form** — 12-question lab satisfaction survey with database storage
- **Dashboard** — User dashboard with survey response viewer

---

## 🛠️ Tools & Technologies Used

| Component      | Technology                |
|----------------|---------------------------|
| Frontend       | HTML5, CSS3, JavaScript   |
| Backend        | Node.js + Express.js      |
| Database       | MySQL                     |
| Password Hash  | bcrypt                    |
| Sessions       | express-session           |
| OTP Simulation | Console log (simulated)   |

---

## ⚙️ Setup Instructions

### Prerequisites
- **Node.js** (v14 or higher) — [Download](https://nodejs.org)
- **MySQL** (v5.7 or higher) — [Download](https://dev.mysql.com/downloads/)

### Step 1: Setup Database
1. Open MySQL command line or a tool like phpMyAdmin / MySQL Workbench
2. Run the SQL file to create the database and tables:
   ```sql
   source database.sql;
   ```
   Or copy and paste the contents of `database.sql` into your MySQL client.

### Step 2: Configure Environment
1. Open the `.env` file in the project root
2. Update MySQL credentials if needed:
   ```
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=lab_assignment_db
   DB_PORT=3306
   ```

### Step 3: Install Dependencies
```bash
npm install
```

### Step 4: Start the Server
```bash
npm start
```
The server will start at: **http://localhost:3000**

---

## 🧪 Sample Test Credentials

You can create a new account via the Signup page, or use these steps:

1. Go to **http://localhost:3000** (Login page)
2. Click **"Create one"** to go to Signup
3. Create an account with:
   - Username: `testuser`
   - Email: `test@example.com`
   - Password: `Test@1234`
4. Login with the email and password

### Testing Forgot Password:
1. Click **"Forgot password?"** on the login page
2. Enter your registered email
3. Check the **server console/terminal** for the 6-digit OTP
4. Enter the OTP on the reset page and set a new password

---

## 📁 Project Structure

```
├── server.js              # Express server entry point
├── package.json           # Dependencies & scripts
├── .env                   # Database & server config
├── database.sql           # MySQL schema
├── README.md              # This file
├── config/
│   └── db.js              # MySQL connection pool
├── routes/
│   ├── auth.js            # Authentication API routes
│   └── survey.js          # Survey form API routes
└── public/
    ├── css/
    │   └── style.css      # Global styles (dark theme)
    ├── js/
    │   ├── auth.js        # Auth page scripts
    │   └── survey.js      # Survey page scripts
    ├── index.html         # Login page
    ├── signup.html         # Signup page
    ├── forgot-password.html # Forgot password page
    ├── reset-password.html  # Reset password page
    ├── dashboard.html       # User dashboard
    └── survey.html          # Survey form (12 questions)
```

---

## 📝 Features

### Authentication System
- ✅ User registration with encrypted passwords (bcrypt)
- ✅ Login with session-based authentication
- ✅ Forgot password with OTP verification
- ✅ Password strength validation (8+ chars, uppercase, number)
- ✅ Email format validation
- ✅ Empty field validation

### Survey Form (12 Questions)
1. Full Name (text)
2. Age (number)
3. Gender (radio buttons)
4. Email Address (email)
5. Programming Languages Known (checkboxes)
6. Preferred Programming Language (dropdown)
7. Satisfaction with Lab Sessions (radio scale)
8. Lab Infrastructure Rating (interactive star rating 1-5)
9. Favorite IDE (dropdown)
10. Preferred Lab Time (dropdown)
11. Date of Submission (auto-filled date picker)
12. Additional Feedback (textarea)

### UI/UX Features
- Modern dark glassmorphism design
- Animated gradient background
- Interactive star rating system
- Toast notifications for feedback
- Password visibility toggle
- Responsive design for all devices
