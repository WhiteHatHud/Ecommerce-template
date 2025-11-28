# 📦 Hud Courses Commerce Platform (HCCP)

> A modern, full-stack e-commerce platform for selling online courses with integrated payment processing, AI chatbot, and comprehensive admin tools.

[![Next.js](https://img.shields.io/badge/Next.js-14.1-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109-009688?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Python](https://img.shields.io/badge/Python-3.11+-blue?style=flat-square&logo=python)](https://www.python.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

---

## ✨ Features

### 🛒 **E-Commerce Core**
- Course catalog with search and filtering
- Multi-item shopping cart
- Stripe checkout integration
- Enrollment management
- User dashboard

### 💳 **Payment Processing**
- Stripe payment gateway
- Webhook handling for payment events
- PayNow QR code donations
- Receipt generation

### 🤖 **AI-Powered FAQ**
- Gemini Flash chatbot integration
- FAQ-focused responses
- Natural language processing

### 🔐 **Authentication & Security**
- Clerk authentication
- JWT-based API security
- Role-based access control (User/Admin)

### 👨‍💼 **Admin Dashboard**
- Course management (CRUD operations)
- Session scheduling with recurrence
- Enrollment tracking
- Donation confirmation
- User management

### 📅 **Session Management**
- Single and recurring sessions
- Calendar invite generation (.ics files)
- Timezone support
- Meeting URL integration

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────┐
│         Next.js Frontend (Port 3000)        │
│  ┌────────────┐  ┌────────────┐            │
│  │   Clerk    │  │  Supabase  │            │
│  │    Auth    │  │   Client   │            │
│  └────────────┘  └────────────┘            │
│  ┌────────────┐  ┌────────────┐            │
│  │   Stripe   │  │   Gemini   │            │
│  │     JS     │  │     AI     │            │
│  └────────────┘  └────────────┘            │
└─────────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────┐
│        FastAPI Backend (Port 8000)          │
│  ┌────────────┐  ┌────────────┐            │
│  │    API     │  │  Business  │            │
│  │  Endpoints │  │   Logic    │            │
│  └────────────┘  └────────────┘            │
└─────────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────┐
│          Supabase PostgreSQL DB             │
│  courses | sessions | cart | enrollments    │
│  payments | donations | users | faqs        │
└─────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Python 3.11+
- PostgreSQL (via Supabase)
- Clerk account
- Stripe account
- Google Cloud (for Gemini API)

### Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Ecommerce-template
   ```

2. **Setup Frontend**
   ```bash
   cd frontend
   cp ../.env.local.example .env.local
   # Edit .env.local with your credentials
   npm install
   npm run dev
   ```

3. **Setup Backend**
   ```bash
   cd backend
   cp ../.env.backend.example .env
   # Edit .env with your credentials
   pip install -r requirements.txt
   uvicorn app.main:app --reload
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

---

## 🐳 Docker Deployment

### Single-Container Deployment (Railway/Cloud)

```bash
# Build the Docker image
docker build -f docker/Dockerfile -t hccp:latest .

# Run the container
docker run -p 3000:3000 -p 8000:8000 --env-file .env hccp:latest
```

### Environment Variables
See `.env.local.example` and `.env.backend.example` for required configuration.

---

## 📁 Project Structure

```
hccp/
├── backend/                 # FastAPI application
│   ├── app/
│   │   ├── api/            # API endpoints
│   │   ├── core/           # Configuration & utilities
│   │   └── models/         # Data models
│   └── requirements.txt
│
├── frontend/               # Next.js application
│   ├── app/               # App router pages
│   ├── components/        # React components
│   ├── lib/              # Utilities
│   └── package.json
│
├── docker/               # Docker configuration
│   ├── Dockerfile
│   └── supervisord.conf
│
└── README.md
```

---

## 🛣️ Development Roadmap

- ✅ **Phase 1**: Project scaffold and configuration
- ⏳ **Phase 2**: Backend foundation (API endpoints, database)
- ⏳ **Phase 3**: Frontend foundation (pages, Clerk integration)
- ⏳ **Phase 4**: Checkout & enrollment flow
- ⏳ **Phase 5**: Admin dashboard
- ⏳ **Phase 6**: AI chatbot & final polish

---

## 📚 API Documentation

Once the backend is running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### Key Endpoints

**User**
- `GET /api/user/me` - Get current user
- `PATCH /api/user/me` - Update profile

**Courses**
- `GET /api/courses` - List all courses
- `GET /api/courses/{id}` - Get course details
- `GET /api/courses/{id}/sessions` - Get course sessions

**Cart & Checkout**
- `GET /api/cart` - View cart
- `POST /api/cart/items` - Add to cart
- `POST /api/cart/checkout` - Initiate checkout

**Enrollments**
- `GET /api/enrollments/me` - My enrollments
- `POST /api/enrollments/{id}/calendar` - Download .ics

**Admin** (requires admin role)
- Course, session, user, and donation management

---

## 🔧 Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Auth**: Clerk
- **State**: Zustand
- **Forms**: React Hook Form + Zod
- **Payments**: Stripe.js

### Backend
- **Framework**: FastAPI
- **Language**: Python 3.11+
- **Database**: Supabase (PostgreSQL)
- **ORM**: SQLAlchemy
- **Auth**: JWT (Clerk verification)
- **Payments**: Stripe SDK
- **AI**: Google Generative AI (Gemini)

### DevOps
- **Containerization**: Docker
- **Process Manager**: Supervisord
- **Deployment**: Railway-ready

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- Built with ❤️ for the education community
- Powered by cutting-edge technologies
- Designed for scalability and maintainability

---

## 📞 Support

For questions or support, please open an issue on GitHub.

---

**Status**: Phase 1 Complete - Ready for Phase 2 Development

**Next Steps**: Begin implementing backend API endpoints and database models (Phase 2)
