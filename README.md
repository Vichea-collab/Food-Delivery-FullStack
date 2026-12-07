
# 🍽️ QuickEats – Food Delivery App (MERN Stack)

**QuickEats** is a modern, full-featured online food ordering platform built with the **MERN stack (MongoDB, Express.js, React, Node.js)**. It delivers a seamless experience for both users and administrators—from browsing menus and placing orders to managing products and tracking deliveries.

---

## 🚀 Live Demo

- 👨‍🍳 **User Panel:** [LIVE LINK](https://food-delivery-frontend-onfe.onrender.com)  
- 🛠️ **Admin Panel:** [LIVE LINK](https://food-delivery-admin-yjw2.onrender.com)  

User Account:
Email: vichea@gmail.com
Password: vichea123
Admin Account:
Email: admin@gmail.com
Password: admin123


---

## ✨ Features

### 👥 User Panel
- 🔐 Secure Signup/Login with **JWT Authentication**
- 🍽️ Browse and filter food items
- 🛒 Add to Cart & Place Orders
- 💳 Stripe Payment Integration
- 📦 Order Tracking Dashboard
- 🔓 Logout Functionality
- 🌐 Fully responsive design with beautiful modals and alerts

### 🛠️ Admin Panel
- 🔐 Admin Authentication
- 📦 View and manage user orders
- 🍔 CRUD operations for food/products
- 🔍 Filter/Search food items
- 🎯 Role-Based Access Control (RBAC)
- 🎨 Responsive dashboard with intuitive controls

---

## 🔐 Authentication & Security

- **JWT** for secure session management
- **Bcrypt** for password hashing
- **RBAC** for user/admin separation
- **Stripe** for safe and smooth payments
- **Multer** for image uploads

---

## 🛠 Tech Stack

| Layer       | Technologies                  |
|-------------|-------------------------------|
| Frontend    | React, Vite, CSS              |
| Backend     | Node.js, Express.js           |
| Database    | MongoDB, Mongoose             |
| Auth/Security | JWT, Bcrypt, RBAC           |
| Payments    | Stripe                        |
| File Upload | Multer                        |

---

## ⚙️ Local Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/QuickEats.git
cd QuickEats
```

### 2. Install Dependencies

```bash
# Backend
cd backend
npm install

# Admin Panel
cd ../admin
npm install

# Frontend
cd ../frontend
npm install
```

### 3. Set environment variables

Copy `backend/.env.example` to `backend/.env` and set a database URI, JWT secret, and Stripe test key. Set `FRONTEND_URL` to the storefront URL for Stripe redirects. Both Vite apps use `http://localhost:4000` in development. Set `VITE_API_URL` in either app to use a different backend.

## Run the application

Run `npm start` in `backend` and `npm run dev` in each of `frontend` and `admin`.

## Deploy to Render

The three existing Render services deploy from the `main` branch of this repository.

| Service | Root directory | Build command | Start command or publish directory |
| --- | --- | --- | --- |
| Backend web service | `backend` | `npm ci` | `npm start` |
| Storefront static site | `frontend` | `npm ci --include=dev && npm run build` | `dist` |
| Admin static site | `admin` | `npm ci --include=dev && npm run build` | `dist` |

- Set the backend health check path to `/healthz`. It returns HTTP 200 after MongoDB responds to a ping.
- Store `MONGO_URL`, `JWT_SECRET`, `SALT`, and `STRIPE_SECRET_KEY` in the backend service's Environment settings. Set `FRONTEND_URL` to `https://food-delivery-frontend-onfe.onrender.com`. Render supplies `PORT`.
- Add a rewrite from `/*` to `/index.html` on both static sites. To override their API hostname, set `VITE_API_URL` and rebuild both sites.
- Set `SEED_BUNDLED_MENU=true` on the first deploy against a new demo database to load the 32 bundled dishes. The seed records completion so restarts preserve admin changes.
- To set up the initial admin, provide `ADMIN_EMAIL` and a fresh `ADMIN_PASSWORD` with at least 12 characters. After the backend reports that the admin is ready, remove `ADMIN_PASSWORD` from Render. The startup task runs once per database.
- Configure the Stripe webhook at `https://food-delivery-backend-x3jz.onrender.com/api/order/stripe-webhook` for `checkout.session.completed` and `checkout.session.async_payment_succeeded`. Set `STRIPE_WEBHOOK_SECRET` in Render so payments are recorded even when a customer leaves before the return page loads.
- Verify the release with `/healthz`, `/api/food/list`, the storefront `/verify` route, and the admin `/dashboard` route. Use Stripe test mode to check a complete checkout.

---

## 🤝 Contributing

We welcome contributions!  
Please follow these steps:

```bash
# 1. Fork the repository
# 2. Create a feature branch
git checkout -b feature/YourFeature

# 3. Commit your changes
git commit -m 'Add new feature'

# 4. Push the branch
git push origin feature/YourFeature

# 5. Open a Pull Request
```

---

## 📬 Feedback

If you have any feedback or issues, please [open an issue](https://github.com/YOUR_USERNAME/QuickEats/issues). We'd love to hear from you!

---

## 📌 Topics

`nodejs` `express` `mongodb` `reactjs` `mongoose` `jwt-authentication` `stripe-payments` `rest-api` `vite` `mern-stack` `food-delivery-app` `responsive-design`

---

## 📄 License

This project is licensed under the [MIT License](./LICENSE).
