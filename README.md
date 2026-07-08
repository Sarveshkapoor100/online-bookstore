# 📚 BookNest — Online Book Store with Cloud Database

> **CBDE Micro-Project** | Full-Stack Web Application

A production-quality online bookstore with user authentication, book browsing, shopping cart, checkout, and an admin panel — powered by a cloud database.

---

## 🛠️ Tech Stack

| Layer          | Technology                          |
|----------------|-------------------------------------|
| **Frontend**   | React 18, Vite, Tailwind CSS        |
| **Backend**    | Python, Flask, REST API             |
| **Database**   | MongoDB Atlas (DBaaS)               |
| **Auth**       | JWT, bcrypt                         |
| **Images**     | Cloudinary                          |
| **Deploy**     | Frontend → Vercel, Backend → Render |
| **Container**  | Docker, Docker Compose              |

---

## 📁 Project Structure

```
online-bookstore/
├── frontend/          # React + Vite + Tailwind
│   ├── src/
│   │   ├── api/       # Axios HTTP services
│   │   ├── components/# Reusable UI components
│   │   ├── context/   # Auth & Cart state
│   │   ├── hooks/     # Custom React hooks
│   │   ├── layouts/   # Page layouts
│   │   ├── pages/     # Route-level pages
│   │   └── utils/     # Helpers & constants
│   └── Dockerfile
│
├── backend/           # Flask REST API
│   ├── app/
│   │   ├── models/    # Marshmallow schemas
│   │   ├── routes/    # API blueprints
│   │   ├── services/  # Business logic
│   │   ├── middleware/# JWT & admin guards
│   │   └── utils/     # Helpers & validators
│   ├── tests/         # Pytest test suite
│   └── Dockerfile
│
├── docker-compose.yml
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** >= 20.x
- **Python** >= 3.10
- **MongoDB Atlas** account (free tier)
- **Cloudinary** account (free tier)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/online-bookstore.git
cd online-bookstore
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your MongoDB Atlas URI, JWT secret, and Cloudinary credentials

# Run the server
python run.py
```

The API will be available at `http://localhost:5000/api`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env

# Run development server
npm run dev
```

The app will be available at `http://localhost:5173`

### 4. Create Admin User

After registering a user, manually set their role to `admin` in MongoDB Atlas:

```javascript
// In MongoDB Atlas → Collections → users → Find your user → Edit
{ "$set": { "role": "admin" } }
```

---

## 🧪 Running Tests

```bash
cd backend
pytest tests/ -v
```

---

## 🐳 Docker

```bash
# Build and run both services
docker-compose up --build

# Frontend: http://localhost:3000
# Backend:  http://localhost:5000
```

---

## 🌐 Deployment

### Frontend → Vercel

1. Push code to GitHub
2. Import repo in [Vercel](https://vercel.com)
3. Set root directory to `frontend`
4. Add env variable: `VITE_API_BASE_URL=https://your-backend.onrender.com/api`
5. Deploy

### Backend → Render

1. Push code to GitHub
2. Create a **Web Service** on [Render](https://render.com)
3. Set root directory to `backend`
4. Build command: `pip install -r requirements.txt`
5. Start command: `gunicorn run:app`
6. Add all environment variables from `.env.example`
7. Deploy

---

## 📋 API Endpoints

| Method | Endpoint                 | Auth  | Description             |
|--------|--------------------------|-------|-------------------------|
| POST   | `/api/auth/register`     | —     | Register user           |
| POST   | `/api/auth/login`        | —     | Login                   |
| GET    | `/api/auth/profile`      | User  | Get profile             |
| PUT    | `/api/auth/profile`      | User  | Update profile          |
| GET    | `/api/books`             | —     | List books              |
| GET    | `/api/books/:id`         | —     | Book details            |
| POST   | `/api/books`             | Admin | Add book                |
| PUT    | `/api/books/:id`         | Admin | Update book             |
| DELETE | `/api/books/:id`         | Admin | Delete book             |
| GET    | `/api/categories`        | —     | List categories         |
| POST   | `/api/categories`        | Admin | Create category         |
| PUT    | `/api/categories/:id`    | Admin | Update category         |
| DELETE | `/api/categories/:id`    | Admin | Delete category         |
| GET    | `/api/cart`              | User  | Get cart                |
| POST   | `/api/cart`              | User  | Add to cart             |
| PUT    | `/api/cart/:book_id`     | User  | Update quantity         |
| DELETE | `/api/cart/:book_id`     | User  | Remove item             |
| DELETE | `/api/cart`              | User  | Clear cart              |
| POST   | `/api/orders`            | User  | Place order             |
| GET    | `/api/orders`            | User  | Order history           |
| GET    | `/api/orders/:id`        | User  | Order details           |
| GET    | `/api/admin/dashboard`   | Admin | Dashboard stats         |
| GET    | `/api/admin/orders`      | Admin | All orders              |
| PUT    | `/api/admin/orders/:id`  | Admin | Update order status     |

---

## 📄 License

This project is built for educational purposes as part of a CBDE micro-project.

---

**Built with ❤️ by BookNest Team**
