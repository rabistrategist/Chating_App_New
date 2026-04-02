# AI Chatting App

A modern, real-time AI-powered chatting application built with React and Node.js. This app allows users to engage in conversations with AI assistants, manage chat history, and authenticate securely.

## Features

- **User Authentication**: Secure login and registration with support for local accounts and Google OAuth.
- **AI Chat Integration**: Powered by OpenAI and Google Generative AI for intelligent responses.
- **Chat Management**: Create, view, and manage multiple chat sessions with persistent message history.
- **Real-time Messaging**: Seamless chat experience with a responsive UI.
- **Responsive Design**: Built with Tailwind CSS for a mobile-friendly interface.
- **Secure API**: JWT-based authentication and protected routes.

## Tech Stack

### Frontend
- **React**: JavaScript library for building user interfaces.
- **React Router**: Declarative routing for React.
- **Tailwind CSS**: Utility-first CSS framework for styling.
- **FontAwesome**: Icon library for UI elements.
- **Google OAuth**: Third-party authentication via Google.

### Backend
- **Node.js**: JavaScript runtime for server-side development.
- **Express**: Web application framework for Node.js.
- **Prisma**: ORM for database management with PostgreSQL.
- **JWT**: JSON Web Tokens for secure authentication.
- **bcrypt**: Password hashing for security.
- **OpenAI API**: Integration for AI-powered responses.
- **Google Generative AI**: Alternative AI service for chat functionality.

### Database
- **PostgreSQL**: Relational database for data persistence.

## Workflow

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- PostgreSQL database
- API keys for OpenAI and Google Generative AI

### Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd ai-chatting-app
   ```

2. **Set up the backend**:
   - Navigate to the server directory:
     ```bash
     cd server
     ```
   - Install dependencies:
     ```bash
     npm install
     ```
   - Set up environment variables: Create a `.env` file in the `server` directory with the following:
     ```
     DATABASE_URL="postgresql://username:password@localhost:5432/dbname"
     JWT_SECRET="your-jwt-secret"
     GOOGLE_CLIENT_ID="your-google-client-id"
     GOOGLE_CLIENT_SECRET="your-google-client-secret"
     OPENAI_API_KEY="your-openai-api-key"
     GOOGLE_GENERATIVE_AI_API_KEY="your-google-generative-ai-api-key"
     ```
   - Run database migrations:
     ```bash
     npx prisma migrate dev
     ```
   - Generate Prisma client:
     ```bash
     npx prisma generate
     ```

3. **Set up the frontend**:
   - Navigate to the myapp directory:
     ```bash
     cd ../myapp
     ```
   - Install dependencies:
     ```bash
     npm install
     ```
   - Set up environment variables: Create a `.env` file in the `myapp` directory with:
     ```
     REACT_APP_API_URL="http://localhost:5000"
     REACT_APP_GOOGLE_CLIENT_ID="your-google-client-id"
     ```

### Running the Application

1. **Start the backend server**:
   - From the `server` directory:
     ```bash
     npm run dev
     ```
   - The server will run on `http://localhost:5000`.

2. **Start the frontend**:
   - From the `myapp` directory:
     ```bash
     npm start
     ```
   - The app will open in your browser at `http://localhost:3000`.

### Building for Production

- **Frontend**:
  ```bash
  cd myapp
  npm run build
  ```

- **Backend**: Ensure environment variables are set for production and run:
  ```bash
  cd server
  npm start
  ```

## Project Structure

```
ai-chatting-app/
├── myapp/                 # Frontend React application
│   ├── public/
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── context/       # React context for state management
│   │   ├── pages/         # Page components
│   │   └── routes/        # Route protection
│   └── package.json
├── server/                # Backend Node.js application
│   ├── controllers/       # Route handlers
│   ├── middlewares/       # Custom middlewares
│   ├── prisma/            # Database schema and migrations
│   ├── routes/            # API routes
│   ├── utils/             # Utility functions
│   └── package.json
└── README.md
```

## API Endpoints

- **Authentication**: `/api/auth/login`, `/api/auth/register`, `/api/auth/google`
- **Users**: `/api/users/profile`
- **Chats**: `/api/chats`, `/api/chats/:id/messages`

## Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature-name`.
3. Commit changes: `git commit -m 'Add feature'`.
4. Push to the branch: `git push origin feature-name`.
5. Open a pull request.

## License

This project is licensed under the ISC License. See the LICENSE file for details.

## Author

Muhammad Rabi
