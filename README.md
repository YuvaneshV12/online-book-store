# 📚 Online Bookstore – Spring Boot + MySQL + JWT + HTML/CSS/JS

![Preview](https://i.ibb.co/3y2Dc2wt/Screenshot-11-12-2025-14335-localhost.jpg)

A complete **Online Bookstore Application** built using:

- **Spring Boot 3**
- **Spring Security (JWT Authentication)**
- **MySQL Database**
- **HTML, CSS, JavaScript (Vanilla)**
- **REST API for User & Admin**
- **Admin Dashboard for Book CRUD + Order Management**
- **User Dashboard for Browsing, Cart, Checkout**

This project supports **role-based access** — only Admin can manage books & view orders, while Users can purchase books through a server-side cart.

---

## 🚀 Features

### 👤 **Authentication**
- Sign up & Login using Email/Password  
- JWT Token stored in `localStorage`  
- Role-based redirect (`ADMIN` → `/admin`, `USER` → `/dashboard`)  

### 🛒 **User Features**
- Browse books  
- Add to cart (server-side cart tied to user)  
- Update/remove cart items  
- Checkout → Order generated  
- View personal orders  

### 🛠 **Admin Features**
- Add/Edit/Delete Books  
- View all orders  
- Dedicated Admin Dashboard  
- CRUD through REST API  

### 🗄 **Backend Architecture**
- Spring Boot Layered Architecture  
- Controllers, Services, Repositories  
- Entities mapped using JPA  
- Data stored in MySQL  

---

## 🧰 Tech Stack

| Layer | Tools Used |
|-------|------------|
| Backend | Spring Boot, Spring Security, JWT, JPA |
| Database | MySQL |
| Frontend | HTML, CSS, JavaScript |
| Build Tool | Maven |

---

## 📦 How to Run the Project

### **1️⃣ Clone the repository**
```bash
git clone https://github.com/YuvaneshV12/online-book-store.git
cd your-repo