# 🎓 EventSync Pune

> **A Cross-College Event Discovery & Management Platform for Pune**

EventSync Pune is a full-stack web platform designed to bring college events from across Pune onto a single platform. Students can discover, search, filter, and register for events hosted by different colleges, while organizers can create and manage events with intelligent venue conflict detection and alternative time-slot suggestions.

The platform addresses two different scheduling problems:

* 🔴 **Hard Conflict for Organizers:** Two events cannot use the same venue at overlapping times.
* 🟡 **Soft Conflict for Students:** Students are warned when registered events overlap, but they are still allowed to register because the final attendance decision belongs to them.

---

## 📌 Project Description

College campuses in Pune host hundreds of hackathons, workshops, seminars, cultural fests, competitions, sports events, and other activities every semester. However, event information is often fragmented across WhatsApp groups, Instagram pages, college websites, and notice boards.

EventSync Pune provides a centralized platform where students from participating Pune colleges can discover and register for events across different institutions.

For organizers, the platform provides event management, attendee management, venue availability checking, conflict detection, and automatic alternative time-slot suggestions.

The project's main differentiator is its **interval-scheduling-based venue conflict resolution algorithm**, rather than simply displaying a "slot unavailable" message.

---

# ✨ Key Features

### 🎯 Event Discovery

* Browse events from multiple Pune colleges
* Search events by name, college, or organizer
* Filter by:

  * Category
  * College
  * Date
* Sort events by:

  * Date
  * Popularity
  * Recently added
* Modern event cards with:

  * Event image
  * Title
  * College
  * Category
  * Date and time
  * Venue
  * Available seats

### 📝 Event Registration

* Student event registration
* Capacity management
* Registration deadline validation
* Duplicate registration prevention
* Registration cancellation
* Registration count tracking
* Waitlist/capacity handling

### 🏟️ Intelligent Venue Conflict Detection

Organizers cannot book the same venue for overlapping events.

The system checks:

```text
existingStart < requestedEnd
AND
existingEnd > requestedStart
```

If a conflict exists:

1. The booking is rejected.
2. The conflicting event is displayed.
3. Available alternative time slots are calculated.
4. Suggestions preserve the requested event duration.
5. Alternatives can be searched across the current and future days.

### ⚠️ Student Schedule Awareness

Student conflicts are handled differently.

If a student is already registered for an event and attempts to register for another event happening at the same time:

```text
⚠️ You already have another registered event during this time.
```

The student is **warned but not blocked**.

This intentionally separates:

> **Venue coordination = hard constraint**

from

> **Student attendance = personal choice**

### 🔐 Authentication & Authorization

* User registration
* JWT authentication
* bcrypt password hashing
* Protected routes
* Role-based access control
* Student, Organizer, and Admin roles

### 🔔 Notifications

Users can receive in-app notifications for:

* Registration confirmations
* Event cancellations
* Schedule overlap warnings
* Other event-related updates

Notifications include:

* Read/unread status
* Unread notification count
* Mark-as-read functionality

---

# 🛠️ Tech Stack

| Layer             | Technology                      |
| ----------------- | ------------------------------- |
| Frontend          | HTML5, CSS3, Vanilla JavaScript |
| Backend           | Node.js                         |
| API Framework     | Express.js                      |
| Database          | PostgreSQL                      |
| ORM               | Prisma                          |
| Authentication    | JWT                             |
| Password Security | bcrypt                          |
| API Architecture  | RESTful API                     |
| Styling           | CSS3, Flexbox, CSS Grid         |
| Fonts             | Google Fonts / Inter            |
| Security          | Helmet, CORS, express-validator |
| Development       | npm, Prisma CLI                 |

The project intentionally uses **Vanilla JavaScript instead of React** for the frontend.

---

# 🏗️ Project Architecture

```text
                    ┌─────────────────────┐
                    │     Frontend        │
                    │ HTML + CSS + JS     │
                    └──────────┬──────────┘
                               │
                               │ REST API
                               ▼
                    ┌─────────────────────┐
                    │      Express.js     │
                    │      REST API       │
                    └──────────┬──────────┘
                               │
              ┌────────────────┼────────────────┐
              ▼                ▼                ▼
        Controllers        Services        Middleware
              │                │                │
              └────────────────┼────────────────┘
                               ▼
                    ┌─────────────────────┐
                    │       Prisma        │
                    │        ORM          │
                    └──────────┬──────────┘
                               ▼
                    ┌─────────────────────┐
                    │     PostgreSQL      │
                    └─────────────────────┘
```

---

# 📁 Project Structure

```text
eventsync-pune/
│
├── backend/
│   │
│   ├── config/
│   │   └── database.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── eventController.js
│   │   ├── venueController.js
│   │   ├── registrationController.js
│   │   ├── collegeController.js
│   │   └── adminController.js
│   │
│   ├── middleware/
│   │   ├── auth.js
│   │   └── error.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── eventRoutes.js
│   │   ├── venueRoutes.js
│   │   ├── registrationRoutes.js
│   │   ├── collegeRoutes.js
│   │   ├── notificationRoutes.js
│   │   └── adminRoutes.js
│   │
│   ├── services/
│   │   ├── conflictService.js
│   │   └── notificationService.js
│   │
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   │
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   │
│   ├── css/
│   │   ├── style.css
│   │   ├── dashboard.css
│   │   └── responsive.css
│   │
│   ├── js/
│   │   ├── api.js
│   │   ├── auth.js
│   │   ├── events.js
│   │   └── dashboard.js
│   │
│   ├── assets/
│   │   └── images/
│   │
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── events.html
│   ├── event-details.html
│   ├── student-dashboard.html
│   ├── organizer-dashboard.html
│   ├── create-event.html
│   └── admin-dashboard.html
│
└── README.md
```

---

# 👥 User Roles

## 👨‍🎓 Student

Students can:

* Browse events
* Search and filter events
* View event details
* Register for events
* Cancel registrations
* View registered events
* Receive schedule overlap warnings
* View notifications
* Access personalized event recommendations

### Student Conflict Rule

Students are **never blocked** from registering for an overlapping event.

---

## 🧑‍💼 Organizer

Organizers can:

* Create events
* Edit events
* Cancel events
* Manage their events
* View attendee lists
* Check venue availability
* Detect venue conflicts
* View conflicting events
* Get alternative time-slot suggestions
* Monitor registration counts

### Organizer Conflict Rule

Organizers **cannot** create overlapping bookings for the same venue.

---

## 👑 Admin

Admins have platform-wide access.

They can:

* Manage users
* Manage colleges
* Manage venues
* Manage events
* View platform statistics
* Manage organizer accounts
* Monitor registrations

---

# 🎨 UI Components

EventSync Pune uses a modern, responsive interface rather than a basic CRUD-style college project.

### Core UI Components

* Navbar
* Hero section
* Event cards
* Search bar
* Filter controls
* Sort controls
* Login form
* Registration form
* Event creation form
* Event details panel
* Dashboard cards
* Statistics cards
* Notification panel
* Toast notifications
* Modal dialogs
* Loading states
* Empty states
* Conflict warning panels
* Alternative-slot suggestion cards
* Registration buttons
* Responsive navigation

### Design Principles

* Responsive design
* CSS Grid
* Flexbox
* Rounded cards
* Subtle shadows
* Smooth hover animations
* Consistent spacing
* Mobile-friendly layouts

### Color Scheme

```text
Primary Blue     #2563eb
Accent Purple   #7c3aed
Success         Green
Error           Red
Warning         Orange
```

---

# 🗄️ Database

EventSync Pune uses **PostgreSQL with Prisma ORM**.

### Main Models

```text
College
   │
   ├── Users
   └── Venues
         │
         └── Events
                │
                ├── Registrations
                └── VenueBookings

Users
   │
   ├── Registrations
   └── Notifications
```

### Database Entities

* College
* User
* Venue
* Event
* Registration
* VenueBooking
* Notification

The project specification defines fields such as event category/status, venue details, registration information, booking intervals, and notifications in the Prisma schema.

---

# 🔌 API Endpoints

## Authentication

```http
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
```

## Events

```http
GET    /api/events
GET    /api/events/:id
POST   /api/events
DELETE /api/events/:id
GET    /api/events/organizer/my
```

## Venues

```http
GET  /api/venues
GET  /api/venues/college/:collegeId
POST /api/venues/check-availability
GET  /api/venues/suggestions
```

## Registrations

```http
POST /api/registrations/events/:id/register
GET  /api/registrations/my
```

## Colleges

```http
GET /api/colleges
GET /api/colleges/:id
```

## Notifications

```http
GET /api/notifications
GET /api/notifications/unread/count
```

## Admin

```http
GET /api/admin/dashboard
GET /api/admin/users
GET /api/admin/events
```

---

# ⚙️ Installation Guide

## 1. Clone the Repository

```bash
git clone https://github.com/yourusername/eventsync-pune.git
cd eventsync-pune
```

## 2. Navigate to Backend

```bash
cd backend
```

## 3. Install Dependencies

```bash
npm install
```

## 4. Configure Environment Variables

Create a `.env` file:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/eventsync"
JWT_SECRET="your_secure_jwt_secret"
JWT_EXPIRES_IN="7d"
PORT=5000
```

> ⚠️ Never commit `.env` to GitHub.

## 5. Generate Prisma Client

```bash
npx prisma generate
```

## 6. Run Database Migration

```bash
npx prisma migrate dev --name init
```

## 7. Seed the Database

```bash
npx prisma db seed
```

## 8. Start Backend

```bash
npm run dev
```

The backend will run on:

```text
http://localhost:5000
```

## 9. Start Frontend

Open:

```text
frontend/index.html
```

in your browser.

The original project specification defines the setup flow as `npm install`, Prisma generation, migration, database seeding, `npm run dev`, and then opening the frontend.

---

# 🧪 Test Accounts

The seeded project includes test accounts for different roles.

### Admin

```text
Email: admin@eventsync.pune
Password: password123
```

### Student

```text
Email: arjun@student.dypcoe.ac.in
Password: password123
```

### Organizer

```text
Email: rahul@dypcoe.ac.in
Password: password123
```

> ⚠️ Change default passwords before using the application in production.

---

# 🏫 Seed Data

The initial database can contain Pune colleges such as:

* DY Patil
* COEP
* VIT
* PCCOE
* MIT-WPU
* AISSMS
* JSPM
* Symbiosis
* Bharati Vidyapeeth
* Modern College

The seed data is intended to include multiple venues, organizers, students, events, intentional venue conflicts, and overlapping student registrations for testing.

---

# 🧠 Conflict Resolution Algorithm

One of the main technical features of EventSync Pune is intelligent venue scheduling.

## Hard Venue Conflict

Suppose:

```text
Existing Event:
10:00 AM ───────── 12:00 PM

Requested Event:
11:00 AM ───────── 01:00 PM
```

These events overlap.

Therefore:

```text
❌ Booking Rejected
```

The system checks:

```javascript
existingStart < requestedEnd &&
existingEnd > requestedStart
```

### Adjacent Events

Adjacent events are allowed.

```text
Event A: 10:00 AM ─── 12:00 PM
Event B:                    12:00 PM ─── 02:00 PM
```

Result:

```text
✅ Valid
```

The specification explicitly defines adjacent events as allowed.

---

# 🔎 Alternative Slot Suggestions

Instead of simply returning:

```text
❌ Venue unavailable
```

EventSync Pune searches for available gaps.

For example:

```text
Requested Duration: 2 hours

10:00 ── 12:00  Existing Event
12:00 ── 02:00  FREE
02:00 ── 04:00  Existing Event
04:00 ── 06:00  FREE
```

The system can suggest:

```text
✅ 12:00 PM – 02:00 PM
✅ 04:00 PM – 06:00 PM
```

The algorithm searches the current and future days and can return up to 10 alternatives, prioritizing same-day options.

---

# ⚠️ Student Overlap Detection

Student scheduling uses a different rule.

Example:

```text
Student's Registered Event
10:00 AM ───── 12:00 PM

New Event
11:00 AM ───── 01:00 PM
```

The platform displays:

```text
⚠️ Schedule Conflict

You already have another registered event during this time.

Do you still want to register?
```

The registration is still allowed.

```text
⚠️ WARNING
     ↓
Student decides
     ↓
✅ Registration Allowed
```

This prevents the platform from making attendance decisions on behalf of students.

---

# 🔐 Security

EventSync Pune includes several security measures:

* JWT authentication
* JWT expiration
* bcrypt password hashing
* Role-based authorization
* Protected API routes
* Input validation
* Prisma ORM for database access
* CORS configuration
* Helmet security headers
* Environment variables
* `.env` excluded from version control

The project specification specifically calls for bcrypt hashing, JWT expiration, role authorization, express-validator, Prisma-based SQL injection protection, CORS, Helmet, and environment variables.

---

# 📊 Dashboard Features

## Student Dashboard

```text
┌─────────────────────────────────────┐
│ Welcome, Student 👋                 │
├─────────────────────────────────────┤
│ Registered Events                   │
│ Upcoming Events                     │
│ Recommended Events                  │
│ Notifications                       │
│ Schedule Warnings                   │
└─────────────────────────────────────┘
```

## Organizer Dashboard

```text
┌─────────────────────────────────────┐
│ Organizer Dashboard                 │
├─────────────────────────────────────┤
│ My Events                           │
│ Total Registrations                 │
│ Venue Conflicts                     │
│ Alternative Slots                   │
│ Create Event                        │
└─────────────────────────────────────┘
```

## Admin Dashboard

```text
┌─────────────────────────────────────┐
│ Admin Dashboard                     │
├─────────────────────────────────────┤
│ Total Colleges                      │
│ Total Students                      │
│ Total Organizers                    │
│ Total Events                        │
│ Total Registrations                 │
│ User Management                     │
│ Event Management                    │
└─────────────────────────────────────┘
```

---

# 📜 License

This project is intended primarily as an academic and educational project.

You may use, modify, and extend the project for learning and development purposes.

```text
MIT License
```

If this repository is intended to be released publicly, include a complete `LICENSE` file containing the official MIT License text.

---

# 🤝 Contributing

Contributions are welcome! 🎉

### Steps

1. Fork the repository.
2. Create a new branch.

```bash
git checkout -b feature/new-feature
```

3. Make your changes.
4. Test the application.
5. Commit your changes.

```bash
git commit -m "Add new feature"
```

6. Push your branch.

```bash
git push origin feature/new-feature
```

7. Open a Pull Request.

### Contribution Guidelines

* Keep the existing project architecture.
* Write clean and readable code.
* Validate API inputs.
* Add comments for complex algorithms.
* Test conflict detection before submitting changes.
* Do not commit `.env` files or credentials.

---

# 🗺️ Roadmap

## ✅ Version 1.0

* [x] Student authentication
* [x] Organizer authentication
* [x] Admin authentication
* [x] Event discovery
* [x] Event search and filtering
* [x] Event registration
* [x] Venue management
* [x] Hard venue conflict detection
* [x] Alternative time-slot suggestions
* [x] Student schedule overlap warnings
* [x] Notifications
* [x] Student dashboard
* [x] Organizer dashboard
* [x] Admin dashboard

## 🚀 Future Features

* [ ] Self-service organizer registration
* [ ] College verification system
* [ ] Email notifications
* [ ] SMS notifications
* [ ] Push notifications
* [ ] Google Calendar integration
* [ ] QR-code event check-in
* [ ] Event reminders
* [ ] Advanced recommendation system
* [ ] Event analytics
* [ ] Organizer performance analytics
* [ ] Event feedback and ratings
* [ ] Mobile application
* [ ] AI-powered event recommendations
* [ ] Map-based venue discovery
* [ ] Automated event moderation

---

# 🎯 Project Objectives

EventSync Pune aims to:

1. Centralize college event information.
2. Help students discover events across Pune.
3. Simplify event registration.
4. Prevent venue double-bookings.
5. Automatically suggest alternative venue slots.
6. Warn students about schedule overlaps.
7. Give organizers better event-management tools.
8. Provide administrators with platform-wide control.
9. Create a scalable foundation for cross-college collaboration.

---

# 🌟 What Makes EventSync Pune Different?

Typical college event applications mainly provide:

```text
Create Event
      ↓
View Event
      ↓
Register
      ↓
Done
```

EventSync Pune goes further:

```text
                EventSync Pune
                      │
          ┌───────────┴───────────┐
          ▼                       ▼
      ORGANIZER                 STUDENT
          │                       │
          ▼                       ▼
   Venue Conflict          Schedule Overlap
      Detection                Detection
          │                       │
          ▼                       ▼
   Reject Conflict            Warn User
          │                       │
          ▼                       ▼
 Suggest Alternatives       Allow Registration
```

The core distinction is the deliberate separation between **hard scheduling constraints for venues** and **soft scheduling awareness for students**. This is the project's primary technical and product-level differentiator.

---

# 📈 Future Vision

EventSync Pune can eventually become a city-wide college event ecosystem where students can discover opportunities beyond their own institution.

The long-term vision is:

```text
Multiple Pune Colleges
        ↓
Shared Event Platform
        ↓
Students + Organizers
        ↓
Event Discovery
        +
Smart Scheduling
        +
Registration
        +
Notifications
        ↓
Connected College Event Ecosystem
```

---

# 👨‍💻 Project Information

**Project Name:** EventSync Pune
**Project Type:** Full-Stack Web Application
**Domain:** College Event Management
**Location:** Pune, Maharashtra, India
**Architecture:** RESTful API
**Database:** PostgreSQL
**Backend:** Node.js + Express.js
**Frontend:** HTML5 + CSS3 + Vanilla JavaScript
**ORM:** Prisma
**Authentication:** JWT + bcrypt

---

## ⭐ Support

If you find this project useful, consider giving the repository a ⭐ on GitHub.

**EventSync Pune — Discover. Register. Connect. 🎓**
