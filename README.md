# Admin Web

![CI](https://github.com/GunarsK-portfolio/admin-web/workflows/CI/badge.svg)
[![CodeRabbit](https://img.shields.io/coderabbit/prs/github/GunarsK-portfolio/admin-web?label=CodeRabbit&color=2ea44f)](https://coderabbit.ai)

Admin panel for managing portfolio content built with Vue.js.

## Features

- User authentication (login/logout)
- Role-based access control (RBAC) with resource-level permissions
- Full CRUD for skills, work experience, certifications, portfolio projects,
  and miniatures
- Messaging management (recipients CRUD, contact messages viewing)
- Profile management with avatar upload
- Image upload management with cropping
- Protected routes with authentication
- Responsive design with Naive UI
- Modern Vue 3 UI components with reusable composables
- State management with Pinia
- Vue Router for navigation

## Tech Stack

- **Framework**: Vue 3 (Composition API)
- **Build Tool**: Vite
- **UI Library**: Naive UI
- **State Management**: Pinia
- **HTTP Client**: Axios
- **Routing**: Vue Router
- **Auth**: JWT tokens

## Prerequisites

- Node.js 26.14+
- npm 12.2+

## Project Structure

```text
admin-web/
├── src/
│   ├── assets/           # Static assets
│   ├── components/       # Reusable components
│   │   └── shared/       # Shared UI components (BackButton, SearchInput, etc.)
│   ├── composables/      # Vue composables (useModal, useDataState, etc.)
│   ├── views/            # Page components (CRUD views)
│   ├── router/           # Route definitions (with auth guards)
│   ├── stores/           # Pinia stores (auth, etc.)
│   ├── services/         # API service layer
│   ├── utils/            # Utility functions (validation, CRUD helpers, etc.)
│   ├── App.vue           # Root component
│   └── main.js           # Application entry
├── public/               # Public static files
└── index.html            # HTML template
```

### Architecture Patterns

**Composables** (`src/composables/`):

- `useModal` - Modal state management for CRUD operations
- `useDataState` - Data list state (data, loading, search)
- `useViewServices` - Common services (router, message, dialog)
- `usePermissions` - RBAC permission checking (canRead, canEdit, canDelete)

**Shared Components** (`src/components/shared/`):

- `BackButton` - Consistent navigation
- `SearchInput` - Reusable search with icon
- `AddButton` - Standard add button
- `ModalFooter` - Modal cancel/save footer
- `ImageUpload` - Image drop area that checks files against the image rules
- `ImageFile` - Uploaded image with its name, size and remove button

**CRUD Helpers** (`src/utils/`):

- `crudHelpers` - Data loaders and save/delete handlers with permissions
- `fileHelpers` - File upload/delete handlers with permissions
- `validation` - Form validation rules
- `tableHelpers` - Data table renderers and sorters
- `filterHelpers` - Search filtering utilities

## Quick Start

### Using Docker Compose

```bash
# From infrastructure directory
docker compose up -d admin-web
```

### Local Development

1. Install dependencies:

```bash
npm install
```

1. Create `.env` file (copy from example):

```bash
cp .env.example .env
```

1. Run development server:

```bash
npm run dev
```

1. Access at: `http://localhost:8081`

## Available Commands

Using Task:

```bash
# Development
task dev:start           # Start development server
task install             # Install dependencies

# Build
task build               # Build for production
task preview             # Preview production build
task clean               # Clean build artifacts

# Code quality
task lint                # Run ESLint
task lint:fix            # Run ESLint and auto-fix issues
task format              # Format code with Prettier
task format:check        # Check code formatting

# Security
task security:audit      # Run npm security audit (prod deps, high/critical only)

# Docker
task docker:build        # Build Docker image
task docker:run          # Run in Docker container

# Testing
task test                # Run unit tests
task test:watch          # Run tests in watch mode
task test:coverage       # Run tests with coverage

# CI/CD
task ci:all              # Run all CI checks
```

## Testing

Unit tests use Vitest with Vue Test Utils. See [TESTING.md](TESTING.md) for details.

## Environment Variables

See [.env.example](.env.example) for all available configuration options.

## Authentication & Authorization

The app uses JWT tokens from auth-service:

1. Login via auth-service, which sets httpOnly access and refresh cookies
2. Send the cookies with every API request
3. Refresh the access token on a 401 and retry the request
4. Redirect to login when the refresh fails

Auth logic is in `src/stores/auth.js` and `src/services/auth.js`.

### Permission System

The app implements role-based access control with three permission levels per resource:

- **read** - View resources
- **edit** - Create and update resources
- **delete** - Delete resources

Permissions are enforced at multiple levels:

- **Navigation**: Sidebar menu items are shown/hidden based on read permissions
- **UI Controls**: Edit/delete buttons are conditionally rendered
- **Handlers**: CRUD helpers include `checkPermission` callbacks for defense-in-depth

Use the `usePermissions` composable:

```javascript
const { canRead, canEdit, canDelete, Resource } = usePermissions()

if (canEdit(Resource.SKILLS)) {
  // Show edit button
}
```

## Development Server

The development server runs on port 8081 and supports HTTPS if
certificates are available in `../infrastructure/docker/traefik/certs/`.
It forwards the API paths to the local stack at `https://localhost:8443`,
so the infrastructure stack must be running.

## Building for Production

```bash
task build
```

Output is in the `dist/` directory.

## Deployment

The `Dockerfile` builds the app and serves it with nginx as the non-root
`nginx` user on port 8080. Browsers keep the hashed files under `/assets/` for a
year and ask for everything else again each time.

## API Integration

The app connects to four backend services:

- **auth-service**: Authentication (login, refresh, logout)
- **admin-api**: Portfolio content management (CRUD operations)
- **files-api**: File upload/download (images, avatars)
- **messaging-api**: Contact form recipients and messages

API service configuration is in `src/services/`.

## Route Protection

Routes are protected using Vue Router navigation guards. Unauthorized
users are redirected to login page.

## Styling

The application uses Naive UI components for the user interface.

## License

[MIT](LICENSE)
