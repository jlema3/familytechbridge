# Family Tech Bridge - MVP

## Vision
On-demand tech support for seniors with patient, senior-friendly assistance via video calls and simplified guides.

## Target Market
- Primary: Seniors (65+) struggling with technology
- Secondary: Adult children (35-55) managing their parents' tech needs

## Value Proposition
- Senior-friendly tech support specialists
- Clear communication with relatable analogies
- Focus on building confidence, not just fixing problems
- Unlimited family support or per-session pricing

## MVP Components

### Core Features (Must Have)
1. **Simple Booking System** - Easy appointment scheduling
2. **Video Call Platform** - Screen sharing for remote support
3. **Basic Payment Processing** - Subscription and one-time payments
4. **Support Ticket System** - Track issues and solutions
5. **Simple Guide Library** - Step-by-step tutorials

### Phase 2 Features (Nice to Have)
- Mobile app for seniors
- Family dashboard for adult children
- AI-powered knowledge base
- Integration with senior living facilities

## Pricing
- **Monthly Plan**: $29/month unlimited family support
- **Per Session**: $49 per one-time fix

## Success Metrics
- Customer acquisition cost < $50
- Customer satisfaction > 90%
- Monthly churn rate < 10%
- Average session resolution time < 30 minutes

## Tech Stack
- Frontend: HTML/CSS/JavaScript (simple and accessible)
- Backend: Node.js with Express
- Database: SQLite (for MVP simplicity)
- Video: Zoom/Google Meet integration
- Payments: Stripe
- Hosting: Netlify/Vercel + Railway/Heroku

## Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation
1. Clone or download this project
2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```
3. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open your browser to `http://localhost:3000`

## Core Features Implemented

### ✅ 1. Simple Booking System
- Senior-friendly form with large fonts and clear labels
- Smart time slot management
- Family member contact support
- Common tech issues dropdown
- Automatic appointment confirmation

### ✅ 2. Video Call Platform
- Pre-call setup checklist
- Simulated video call interface
- Screen sharing capability (mock)
- Senior-friendly controls and instructions
- Post-call follow-up guidance

## Project Structure
```
silver-tech-concierge-mvp/
├── README.md
├── backend/
│   ├── package.json
│   ├── server.js          # Express server with booking API
│   ├── .env.example       # Environment configuration
│   └── silver_tech.db     # SQLite database (auto-created)
└── public/
    ├── index.html         # Main booking interface
    ├── video-call.html    # Video call interface
    ├── css/
    │   └── styles.css     # Senior-friendly styles
    └── js/
        └── app.js         # Frontend JavaScript
```

## API Endpoints
- `GET /` - Main booking page
- `GET /api/available-slots?date=YYYY-MM-DD` - Get available time slots
- `POST /api/appointments` - Create new appointment
- `GET /api/appointments/:id` - Get appointment details
- `GET /api/appointments` - Get all appointments (admin)

## Testing the MVP
1. Visit `http://localhost:3000`
2. Click "Book Support Session" or "View Pricing"
3. Fill out the booking form
4. Submit to see confirmation
5. Visit `/video-call.html` to test the video interface

## Next Steps for Production
1. **Real Video Integration**: Integrate with Zoom SDK or WebRTC
2. **Payment Processing**: Add Stripe integration
3. **Email Notifications**: Set up transactional emails
4. **User Authentication**: Add login for customers and specialists
5. **Admin Dashboard**: Manage appointments and specialists
6. **Mobile Optimization**: Ensure perfect mobile experience
7. **SSL Certificate**: Secure the application
8. **Database Migration**: Move from SQLite to PostgreSQL/MySQL
