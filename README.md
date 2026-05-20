# Homework 10: JWT Authentication & Authorization

A secure Node.js backend application built with Express and JWT. It implements user login, token-based authentication, account management, role-based access control, and session extension via a refresh token mechanism.

## Prerequisites

- Node.js (v24 or higher)

## Installation & Setup

1. Navigate to the project folder:
   `cd hw10-jwt`

2. Install the required dependencies:
   `npm install`

## Running the Application

Start the development server:
`npm run dev`

The server will be running at http://localhost:3333

## API Endpoints

- POST /login — Authenticates a user and generates a JWT token valid for 15 minutes.
- POST /update-email — Updates the authenticated user's email address. Requires Authorization: Bearer <token> in headers.
- POST /delete-account — Deletes the authenticated user account from the system. Requires Authorization: Bearer <token> in headers.
- POST /update-role — Updates any user's role. Requires Authorization: Bearer <token> in headers with admin privileges.
- POST /refresh-token — Validates the current token and issues a brand new JWT token to extend the session. Requires Authorization: Bearer <token> in headers.
