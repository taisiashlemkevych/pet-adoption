# Pet Adoption

A web application that helps users discover dog breeds, explore pets, and manage pet adoption. Users can browse breed information, search and filter the catalog, save favorite breeds, create their own pet listings, and submit adoption applications.

## Team Members and Responsibilities

The project was developed by three team members.

| Team Member | Responsibilities |
|---|---|
| **Шлемкевич Таїсія** | Project configuration, Dog API integration, breed and group repositories, breed catalog, server-side pagination, search, filtering, sorting, URL synchronization, and lazy-loaded routes. |
| **Ситнікова Ліана** | Breed details page, favorites functionality, Pinia store with persistence, favorites page, reusable UI components, and breed details prefetching. |
| **Сидор Анатолій** | Pet entity, Pinia store and CRUD operations, pet listings and details pages, pet creation and editing forms, and adoption applications workflow. |

## Deployment

**Live application:** https://pet-adoption-one-chi.vercel.app

## Project Board
https://github.com/users/taisiashlemkevych/projects/1

## Technology Stack

- **Vue 3** — Composition API and `<script setup>`
- **TypeScript** — static typing
- **Vite** — development server and build tool
- **Vue Router** — application routing
- **Pinia** — state management
- **PrimeVue** — UI components
- **Axios** — HTTP requests
- **SCSS + BEM** — styling
- **VeeValidate + Zod** — form validation
- **ESLint** — code quality
- **Husky** — pre-commit hooks
- **GitHub Actions** — CI

## API

The application uses [Dog API v2](https://dogapi.dog/docs/api-v2).

**Base URL:**

```text
https://dogapi.dog/api/v2
```

The API provides:
- Dog breeds and their information.
- Breed groups.
- Server-side pagination.

Since the API does not provide name-based search, the application implements breed search, filtering by group, and sorting on the client side.

User-created pets and adoption applications are managed as client-owned entities and stored locally.


### Breed Catalog
- Browse dog breeds from Dog API.
- Search breeds by name with debounce.
- Filter breeds by group.
- Sort breeds alphabetically.
- Navigate through paginated results.
- Synchronize search, filters, and sorting with URL query parameters.
- Open detailed breed information.

### Favorites
- Add breeds to favorites.
- Remove breeds from favorites.
- View saved favorites.
- Persist favorites between page reloads.

### Pet Management
- Browse user-created pet listings.
- View individual pet details.
- Create and edit pet listings.
- Delete pet listings.
- Persist pet data using localStorage.

### Adoption Applications
- Submit adoption applications.
- Validate user input.
- View and manage submitted applications.
- Persist application data using localStorage.

## Additional Features

- Lazy-loaded routes.
- Navigation guard for unsaved form changes.
- Prefetching breed details when hovering over breed cards.
- KeepAlive for preserving page state.
- Responsive design.
- Loading, error, empty, and success states.
- Dark theme with a light/dark mode toggle.

## Project Architecture

The application follows the **Feature-Sliced Design (FSD)** methodology.

### Layer Responsibilities

- **app** — application initialization, providers, routing, and global styles.
- **pages** — pages associated with application routes.
- **widgets** — large reusable interface blocks.
- **features** — user actions and application functionality.
- **entities** — domain models, repositories, stores, and entity-related components.
- **shared** — reusable UI components and common infrastructure.

Each slice exposes its public API through an `index.ts` file. Dependencies follow the FSD layer hierarchy.

## State Management

The application separates server state from client-owned state.

### Server State

Breed information and breed groups are retrieved from Dog API v2.

- Axios instance is configured in `src/shared/api/`.
- API requests are handled by repositories in `src/entities/breed/api/`.
- DTO-to-model mapping is implemented in `src/entities/breed/model/`.

### Client State

Client-owned data is managed using Pinia stores.

| Store | Responsibility | Persistence |
|---|---|---|
| Favorites store | Saved favorite breeds | localStorage |
| Pet store | User-created pets and CRUD operations | localStorage |
| Application store | Adoption applications | localStorage |

## Form Validation

VeeValidate and Zod are used to validate user input.

Validation is implemented for:
- Pet creation and editing forms.
- Adoption application forms.

Validation errors are displayed near the corresponding fields.

## Getting Started

### Requirements

- Node.js
- npm

### Installation

1. Clone the repository:

```bash
git clone https://github.com/taisiashlemkevych/pet-adoption
```

2. Navigate to the project directory:

```bash
cd pet-adoption
```

3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the local URL displayed in the terminal, usually:

```text
http://localhost:5173/
```

No API key is required for the default Dog API configuration.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build the application |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |
| `npm run type-check` | Run TypeScript checks |

## Code Quality and CI

The project uses Husky pre-commit hooks to run:
- ESLint.
- TypeScript type checking.

GitHub Actions is used for automated project checks, including linting, type checking, and production build.

## Git Workflow

The team follows GitHub Flow.

1. Each task is implemented in a separate branch created from the latest `main`.
2. Changes are divided into logical commits.
3. A Pull Request is opened from the feature branch into `main`.
4. Another team member reviews and approves the changes.
5. Changes are merged after approval and successful checks.
