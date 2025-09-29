# Horror Anthology Game

## Overview

This is a 3D horror anthology game built with React Three Fiber (R3F) and Express. Players create customizable characters based on classic horror movie tropes (Jock, Virgin, Party Girl, Nerd, Final Girl) and navigate through different horror-themed chapters. The game features a sanity system, combat mechanics, character progression with leveling and experience, and persistent save/load functionality.

The application follows a full-stack architecture with a React-based 3D frontend using Three.js and an Express backend with PostgreSQL database for game state persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React 18 with TypeScript for UI components
- React Three Fiber (@react-three/fiber) for 3D rendering and game world
- React Three Drei (@react-three/drei) for 3D utilities and helpers
- React Three Postprocessing for visual effects
- Vite as the build tool and development server
- Tailwind CSS for styling with custom theming
- Radix UI for accessible component primitives
- Zustand (implied by store pattern) for state management

**State Management Pattern:**
The application uses custom stores located in `client/src/lib/stores/` for managing game state:
- `useGame` - Game phase management (character creation → chapter selection → gameplay)
- `useCharacter` - Character stats, appearance, inventory, and progression
- `useChapter` - Chapter selection and completion tracking
- `useSanity` - Sanity meter system affecting gameplay
- `useCombat` - Enemy spawning and combat mechanics
- `useAudio` - Sound effects and music management
- `useSaveGame` - Integration with backend save/load API

**3D Rendering Architecture:**
- Canvas-based 3D world using React Three Fiber
- KeyboardControls for WASD + interaction keys
- Component-based 3D entities (Player, Enemy, ShadowSystem, SanityPhantoms)
- GLSL shader support via vite-plugin-glsl
- Support for 3D models (GLTF/GLB) and audio files

**Game Flow:**
1. Character creation phase with trope selection and appearance customization
2. Chapter selection from anthology of horror scenarios
3. Active gameplay with 3D exploration, combat, and sanity mechanics
4. Save/load system with 5 save slots

### Backend Architecture

**Technology Stack:**
- Express.js server with TypeScript
- Node.js runtime with ESM modules
- Vite middleware integration for development HMR
- Custom request logging middleware

**API Design:**
RESTful endpoints prefixed with `/api`:
- `POST /api/save-game` - Persist game state to database
- `GET /api/load-game/:saveSlot` - Retrieve saved game data
- Additional CRUD operations through `storage` interface

**Request Flow:**
1. JSON body parsing middleware
2. URL-encoded form data support
3. Custom logging middleware for API requests
4. Route handlers access storage interface for database operations
5. Vite middleware for serving frontend in development
6. Static file serving for production builds

### Data Storage

**Database:**
- PostgreSQL via Neon serverless driver (@neondatabase/serverless)
- Drizzle ORM for type-safe database operations
- Schema-first design with migrations in `./migrations`

**Schema Design (shared/schema.ts):**

*Users Table:*
- Stores user credentials (username/password)
- Primary key: serial ID
- Demo user (ID: 1) created on server startup

*Game Progress Table:*
- Multiple save slots per user (1-5)
- Character metadata: name, trope, appearance (JSON), position (x,y,z)
- Game state: current chapter, sanity level, player level, experience
- Inventory and chapter progress stored as JSON strings
- Playtime tracking in minutes
- Timestamps for creation and updates

*Chapter Completions Table:*
- References game_progress records
- Tracks completion time and sanity level at completion
- Historical record of player progress through chapters

**Storage Interface Pattern:**
Abstract `IStorage` interface implemented by `PostgreSQLStorage` class:
- Provides CRUD operations for users and game saves
- Encapsulates database queries using Drizzle ORM
- Upsert pattern for save games (insert or update based on user + slot)
- Cascading deletes and foreign key relationships

### External Dependencies

**Database Service:**
- Neon PostgreSQL (serverless)
- Connection via DATABASE_URL environment variable
- Connection pooling with node-postgres (pg) library

**3D Graphics Libraries:**
- Three.js (via React Three Fiber)
- React Three Drei for cameras, controls, loaders
- React Three Postprocessing for effects
- GLSL shader compilation support

**UI Component Library:**
- Radix UI primitives for accessibility
- Custom Tailwind-themed components in `client/src/components/ui/`
- Class variance authority (CVA) for component variants
- Lucide React for icons

**Development Tools:**
- TypeScript for type safety across client/server/shared code
- ESBuild for server bundling
- Vite for client bundling and HMR
- TSX for running TypeScript server code
- Drizzle Kit for database migrations

**Font Management:**
- @fontsource/inter for typography
- Font JSON assets for Three.js text rendering

**Query Management:**
- TanStack Query (@tanstack/react-query) for API data fetching
- Custom query client with credential handling
- 401 error handling strategies

**Build and Deployment:**
The application uses separate build processes:
- Client: Vite builds to `dist/public`
- Server: ESBuild bundles to `dist/index.js`
- Production mode serves static files from dist/public
- Development mode uses Vite middleware for HMR

**Path Aliasing:**
- `@/*` maps to `client/src/*`
- `@shared/*` maps to `shared/*`
- Consistent across TypeScript, Vite, and build tools