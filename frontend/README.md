# Library Management Frontend

React-based interface for the library management system.

## Features

- 📚 Book catalog
- ➕ Add books
- ✏️ Edit books
- 🗑️ Delete books
- 🔍 Search by title, author, ISBN, or publisher

## Installation & Development

1. Move into the frontend folder:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm start
```

The app runs at http://localhost:3000 and proxies API requests to the backend at http://localhost:8080.

## Production Build

```bash
npm run build
```

The optimized build output is generated in the `build` directory and can be served by Spring Boot (e.g., copy to `src/main/resources/static`).


