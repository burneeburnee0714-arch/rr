# Atlas — Task Management System

React (frontend) + Node.js/Express (backend) + MySQL дээр бүтсэн даалгаврын удирдлагын систем.

## Боломжууд

- Бүртгүүлэх, нэвтрэх (JWT token)
- Төсөл (Projects) болон даалгавар (Tasks) нэмэх, харах, засах, устгах (CRUD)
- Даалгаврыг төлөв (Todo / In Progress / Done) болон ач холбогдлоор (Low / Medium / High) шүүх
- Даалгавраас хайх
- Dashboard, Calendar, Analytics, Activity хуудас
- Хэрэглэгч зөвхөн өөрийн өгөгдлийг харна (authorization)

## Технологи

| Хэсэг | Технологи |
|---|---|
| Frontend | React, TypeScript, React Router, CRACO |
| Backend | Node.js, Express, JWT, bcrypt |
| Өгөгдлийн сан | MySQL (XAMPP / phpMyAdmin) |

## Төслийн бүтэц

```
atlas-react/
├── backend/
│   ├── middleware/      # JWT шалгах middleware
│   ├── migrations/      # Хүснэгт үүсгэх migration файлууд
│   ├── routes/          # auth.js, projects.js, tasks.js
│   ├── db.js            # Өгөгдлийн сангийн холболт
│   ├── migrate.js       # Migration ажиллуулагч
│   ├── server.js        # Серверийн үндсэн файл
│   └── .env.example     # Тохиргооны жишээ
├── public/
├── src/
│   ├── components/      # Sidebar, Topbar, TaskTable гэх мэт
│   ├── pages/           # Login, Register, MyTasks, Projects, ...
│   └── App.tsx
└── package.json
```

## Урьдчилсан шаардлага

- [Node.js](https://nodejs.org) 18 буюу түүнээс дээш
- [XAMPP](https://www.apachefriends.org) (MySQL + phpMyAdmin)
- Git

## Суулгах заавар

### 1. Repo татах

```bash
git clone https://github.com/burneeburnee0714-arch/rr.git
cd rr/atlas-react
```

### 2. Өгөгдлийн сан бэлдэх

1. XAMPP Control Panel дээр **MySQL**-ийг Start хийнэ.
2. `http://localhost/phpmyadmin` нээгээд `atlasnew` нэртэй сан үүсгэнэ (`utf8mb4_general_ci`).

### 3. Backend ажиллуулах

```bash
cd backend
npm install
cp .env.example .env      # Windows: copy .env.example .env
```

`.env` файлыг засна:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=atlasnew
JWT_SECRET=ямар_нэг_урт_нууц_тэмдэгт_мөр
CLIENT_URL=http://localhost:3000
```

> Хувьсагчийн нэрс `.env.example` доторх нэртэй ижил байх ёстой.

Хүснэгтүүдийг үүсгээд серверийг асаана:

```bash
npm run migrate
npm start
```

`Backend http://localhost:5000 дээр ажиллаж байна` гарвал бэлэн. Шалгах: `http://localhost:5000/api/health`

### 4. Frontend ажиллуулах

Шинэ терминал нээгээд:

```bash
cd atlas-react        # төслийн үндсэн хавтас
npm install
npm start
```

Браузер дээр `http://localhost:3000` нээгдэнэ.

## API жагсаалт

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Тайлбар | Token |
|---|---|---|---|
| GET | `/health` | Серверийн төлөв шалгах | Үгүй |
| POST | `/auth/register` | Бүртгүүлэх (`name`, `email`, `password` ≥ 6 тэмдэгт) | Үгүй |
| POST | `/auth/login` | Нэвтрэх, `token` буцаана | Үгүй |
| GET / POST | `/projects` | Төслүүдийг харах / нэмэх | Тийм |
| GET / POST | `/tasks` | Даалгавруудыг харах / нэмэх | Тийм |
| PUT / DELETE | `/tasks/:id` | Даалгавар засах / устгах | Тийм |

Token шаардлагатай хүсэлтэд header нэмнэ:

```
Authorization: Bearer <token>
```

### Жишээ

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.mn","password":"123456"}'
```

PowerShell дээр:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:5000/api/auth/login `
  -ContentType "application/json" `
  -Body '{"email":"test@example.mn","password":"123456"}'
```

## Өгөгдлийн сангийн бүтэц

| Хүснэгт | Үндсэн талбарууд |
|---|---|
| `users` | id, name, email, password (hash), created_at |
| `projects` | id, name, user_id → users.id |
| `tasks` | id, title, status, priority, project_id → projects.id, user_id → users.id |

## Түгээмэл алдаа

| Алдаа | Шийдэл |
|---|---|
| `Unable to connect to the remote server` | Backend ажиллаж байгаа эсэхийг шалгана. Командыг backend-ийн терминал дээр биш, **шинэ терминал** дээр ажиллуулна. |
| Хүснэгт үүсэхгүй | XAMPP дээр MySQL асаалттай эсэх, `.env` дахь `DB_NAME` зөв эсэхийг шалгана. |
| `Нууц үг хамгийн багадаа 6 тэмдэгт` | 6 ба түүнээс дээш тэмдэгттэй нууц үг оруулна. |
| CORS алдаа | `.env` дахь `CLIENT_URL` нь frontend-ийн хаягтай таарч байгаа эсэхийг шалгана. |

## Зохиогч

burneeburnee0714-arch
