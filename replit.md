# RTP Approval Workflow Manager

## Overview

The RTP Approval Workflow Manager is a multilingual web application designed for managing Request to Pay (RTP) approval processes across local and national levels in Belgium. The system serves CMC Brussels (local level) and BOT Belgium (national level), providing comprehensive workflow management, document handling, digital signatures, budget tracking, and audit trails. The application supports both French and English languages with dynamic content switching and ensures compliance through mandatory digital signatures at each workflow step.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and better development experience
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state management and caching
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent design
- **Styling**: Tailwind CSS with custom color variables and dark mode support
- **Forms**: React Hook Form with Zod validation for robust form handling
- **File Handling**: React Dropzone for drag-and-drop file uploads with progress tracking

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: Replit-based OpenID Connect (OIDC) authentication with Passport.js
- **Session Management**: Express sessions stored in PostgreSQL with connect-pg-simple
- **API Design**: RESTful endpoints with comprehensive error handling
- **File Upload**: Multer middleware for handling multipart form data

### Database Schema
- **Users Table**: Stores user profiles with role-based access (secretary, pastor, treasurer)
- **RTPs Table**: Core entity for Request to Pay records with status tracking
- **Workflow Steps**: Manages approval workflow with digital signatures
- **Attachments**: File storage metadata with validation
- **Budget Categories**: Financial tracking by organizational level
- **Audit Logs**: Comprehensive activity tracking for compliance
- **Sessions**: Secure session storage for authentication

### Authentication & Authorization
- **OpenID Connect**: Integration with Replit's authentication system
- **Role-Based Access**: Users assigned roles (secretary, pastor, treasurer) with level-specific permissions
- **Session Security**: HTTP-only cookies with configurable TTL and secure flags
- **Route Protection**: Middleware-based authentication checks on API endpoints

### Internationalization
- **Multi-language Support**: French and English with client-side language switching
- **Translation System**: JSON-based translation files with React hooks for language management
- **User Preference**: Language preference stored in user profile and localStorage

### Workflow Management
- **Status Tracking**: Multi-step approval process with defined states (draft, initiated, validation, approval, etc.)
- **Digital Signatures**: Canvas-based signature capture with base64 encoding
- **Role-Based Routing**: Workflow steps assigned to specific user roles
- **Progress Visualization**: Visual workflow progress indicators

### File Management
- **Upload Validation**: Type and size restrictions for document uploads
- **Storage**: Local file system storage with metadata in database
- **Security**: File type validation and malware prevention measures

## External Dependencies

### Database
- **Neon PostgreSQL**: Serverless PostgreSQL database for production deployment
- **Connection Pooling**: @neondatabase/serverless for optimized database connections

### Authentication Services
- **Replit Auth**: OpenID Connect provider for user authentication
- **Passport.js**: Authentication middleware for Express

### UI Libraries
- **Radix UI**: Comprehensive set of low-level UI primitives for accessibility
- **Lucide React**: Icon library for consistent iconography
- **TailwindCSS**: Utility-first CSS framework for rapid styling

### Development Tools
- **Vite**: Fast build tool with hot module replacement for development
- **TypeScript**: Type checking and enhanced developer experience
- **ESBuild**: Fast JavaScript bundler for production builds

### File Processing
- **Multer**: Multipart form data handling for file uploads
- **React Dropzone**: Enhanced file upload experience with drag-and-drop

### Validation & Forms
- **Zod**: Schema validation for both client and server
- **React Hook Form**: Performant forms with minimal re-renders
- **@hookform/resolvers**: Integration between React Hook Form and Zod

### Session & State Management
- **Connect PG Simple**: PostgreSQL session store for Express
- **TanStack React Query**: Server state management with caching and synchronization