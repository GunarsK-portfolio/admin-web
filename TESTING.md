# Testing Guide

## Overview

The admin-web uses Vitest with Vue Test Utils for unit testing Vue 3 components,
composables, stores, and utility functions. Tests never read `.env`, as CI has
none.

## Quick Commands

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run with coverage
npm run test:coverage

# Using task runner
task test
task test:watch
task test:coverage
```

## Test Files

24 test files, 338 tests

| File                        | Tests | Coverage                                                                  |
| --------------------------- | ----- | ------------------------------------------------------------------------- |
| `crudHelpers.test.js`       | 36    | dataLoader, saveHandler, a 409's message, deleteHandler, modalTitle       |
| `useErrorHandler.test.js`   | 33    | handleError, 401/403/404/500, network errors, retry mechanism             |
| `validation.test.js`        | 33    | required, email, url, hexColor, slug, dateAfter                           |
| `stores/auth.test.js`       | 32    | login/logout, checkAuthStatus, scopes, hasPermission, canRead/Edit/Delete |
| `fileHelpers.test.js`       | 26    | convertToWebP, blobToWebPFile, validateFile, upload and delete errors     |
| `tableHelpers.test.js`      | 21    | stringSorter, numberSorter, dateSorter, dateRange                         |
| `AppSidebar.test.js`        | 20    | navigation, menu options, mobile/desktop modes, permissions               |
| `useTheme.test.js`          | 17    | getStoredTheme, setStoredTheme, createThemeConfig                         |
| `dateHelpers.test.js`       | 16    | toMonthFormat, fromMonthFormat, toDateFormat                              |
| `ImageCropperModal.test.js` | 16    | props, crop once loaded, visibility sync, stencil, crop/cancel handling   |
| `useModal.test.js`          | 14    | openModal, closeModal, openEditModal, resetForm                           |
| `Login.test.js`             | 11    | initial state, handleLogin, form state management                         |
| `tokenRefresh.test.js`      | 11    | refreshToken, 401 interceptor, request queueing, duplicate guard          |
| `ModalFooter.test.js`       | 9     | default props, Create or Update, events, loading                          |
| `BackToTop.test.js`         | 8     | scroll behavior, scrollToTop, lifecycle hooks                             |
| `BackButton.test.js`        | 6     | default props, custom props, route objects                                |
| `useDataState.test.js`      | 6     | initial state, reactivity, loading flow                                   |
| `slug.test.js`              | 5     | slugify: seed titles, separators, non-ASCII, length, empty                |
| `SearchInput.test.js`       | 4     | default props, custom props, emits                                        |
| `AddButton.test.js`         | 4     | label prop, click event, component rendering                              |
| `PortfolioProjects.test.js` | 4     | the slug follows a new project's title until edited                       |
| `ImageUpload.test.js`       | 3     | format hint and note, image types only, attributes reach the upload       |
| `ImageFile.test.js`         | 2     | preview, name and size, Remove only when removable                        |
| `services/auth.test.js`     | 1     | login posts the identifier and password                                   |

## Key Testing Patterns

### Mock Setup

Global test setup in `src/__tests__/setup.js`

```javascript
// localStorage mock
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
}
Object.defineProperty(window, 'localStorage', { value: localStorageMock })

// Naive UI component stubs
config.global.stubs = {
  NInput: true,
  NButton: true,
  // ...
}
```

### Pinia Store Testing

Create fresh store per test

```javascript
import { setActivePinia, createPinia } from 'pinia'

beforeEach(() => {
  setActivePinia(createPinia())
})
```

### Vue Component Testing

Mount with stubs

```javascript
const wrapper = mount(SearchInput, {
  props: { modelValue: 'test' },
  global: {
    stubs: { NInput: true, NIcon: true },
  },
})
```

### Composable Testing

Direct function calls

```javascript
const { form, openModal, closeModal } = useModal(defaultValues)
openModal()
expect(form.value).toEqual(defaultValues)
```

### Mocking Browser APIs (Image, Canvas)

For image processing tests, jsdom doesn't support actual image loading or canvas
operations. Use mocks:

```javascript
// Mock Image class - must be constructor function, not arrow function
window.Image = function () {
  this.width = 100
  this.height = 100
  this.onload = null
  const self = this
  Object.defineProperty(this, 'src', {
    set() {
      setTimeout(() => self.onload?.(), 0)
    },
  })
}

// Mock Canvas
const mockCanvas = {
  width: 0,
  height: 0,
  getContext: vi.fn(() => ({ drawImage: vi.fn() })),
  toBlob: vi.fn((callback) => callback(new Blob(['mock'], { type: 'image/webp' }))),
}
vi.spyOn(document, 'createElement').mockImplementation((tag) => {
  if (tag === 'canvas') return mockCanvas
  return document.createElement(tag)
})
```

## Test Categories

### Utility Functions (`src/utils/`)

- Validation rules (required, email, url, hex colors, slug, dateAfter)
- Slugs from titles (slugify)
- Date formatting and parsing (toMonthFormat, fromMonthFormat, toDateFormat)
- CRUD helpers (createDataLoader, createSaveHandler, createDeleteHandler)
- Table helpers (string/number/date sorters, date range renderer)
- File helpers (WebP conversion, size formatting, validation, request errors)
- String normalization

### Composables (`src/composables/`)

- `useModal` - Modal state and form management
- `useDataState` - List view data state
- `useTheme` - Theme detection, storage, and configuration
- `useErrorHandler` - Error handling, HTTP status codes, retry mechanism, notifications
- `usePermissions` - Permission checking wrapper (tested via auth store)

### Services (`src/services/`)

- `tokenRefresh` - Token refresh mechanism, 401 interceptor, request queueing
- `auth` - Login request body

### Stores (`src/stores/`)

- `auth` - Authentication state, login/logout flows, scopes, permission checks

### Views (`src/views/`)

- `Login` - Login form, authentication handling
- `PortfolioProjects` - Slug of a new and a saved project

### Components (`src/components/`)

- `SearchInput` - Search input with v-model
- `AddButton` - Button for adding new items
- `BackButton` - Navigation back button
- `BackToTop` - Scroll-to-top button
- `ModalFooter` - Modal save/cancel actions
- `ImageCropperModal` - Image cropping with vue-advanced-cropper
- `ImageUpload` - Image drop area with the image rules
- `ImageFile` - Uploaded image with its name, size and remove button
- `AppSidebar` - Navigation sidebar with permission-based menu

## Test Structure

```text
src/
├── __tests__/
│   └── setup.js                  # Global test setup
├── utils/
│   ├── validation.test.js
│   ├── slug.test.js
│   ├── dateHelpers.test.js
│   ├── crudHelpers.test.js
│   ├── tableHelpers.test.js
│   └── fileHelpers.test.js
├── composables/
│   ├── useModal.test.js
│   ├── useDataState.test.js
│   ├── useTheme.test.js
│   └── useErrorHandler.test.js
├── services/
│   ├── auth.test.js
│   └── tokenRefresh.test.js
├── stores/
│   └── auth.test.js
├── views/
│   ├── Login.test.js
│   └── PortfolioProjects.test.js
└── components/
    ├── layout/
    │   └── AppSidebar.test.js
    └── shared/
        ├── SearchInput.test.js
        ├── AddButton.test.js
        ├── BackButton.test.js
        ├── BackToTop.test.js
        ├── ModalFooter.test.js
        ├── ImageCropperModal.test.js
        ├── ImageUpload.test.js
        └── ImageFile.test.js
```

## Contributing Tests

1. Follow naming: `<filename>.test.js` next to source file
2. Use descriptive `describe` and `it` blocks
3. Mock external dependencies (localStorage, router, services)
4. Test both success and error scenarios
5. Verify with: `npm test`
