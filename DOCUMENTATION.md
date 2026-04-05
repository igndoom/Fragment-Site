# Game Account Login & Save Management System

A fully-featured Vue.js web application for managing game accounts and save files, designed for PC indie games. This frontend integrates with a Node.js/Express backend for authentication and save file management.

## Features

### Authentication System
- **Login Page** - Username/password authentication with JWT tokens
- **Register Page** - Create new accounts with password validation
- **Auto-redirect** - Token-based route protection
- **Logout** - Clear authentication and return to login

### Dashboard
- **User Profile** - Display current username and account status
- **Save Management** - Upload, download, and delete game saves
- **Save History** - View all saves with timestamps and file sizes
- **File Upload** - Drag-and-drop interface for save uploads
- **Responsive Design** - Works on desktop (1920x1080 and responsive)

### UI/UX Features
- **Tactical Board-Game Style** - Grid backgrounds, retro fonts, military-inspired color scheme
- **Loading States** - Spinners for API calls
- **Error Handling** - User-friendly error messages
- **Success Messages** - Confirmations for user actions
- **Compact Layout** - Minimal, focused design

## Project Structure

```
src/
├── components/
│   ├── LoginForm.vue          # Login form component
│   ├── RegisterForm.vue       # Registration form component
│   ├── Dashboard.vue          # Main dashboard
│   ├── SaveList.vue           # Save files list and management
│   └── NotFound.vue           # 404 page
├── services/
│   ├── apiClient.js          # Axios instance with auth interceptors
│   ├── authService.js        # Auth API methods (login, register)
│   └── saveService.js        # Save upload, download, delete methods
├── stores/
│   └── authStore.js          # Auth state management (Vue reactive)
├── router.js                  # Vue Router configuration
├── App.vue                    # Root component
├── main.js                    # Entry point
└── style.css                  # Global styles
```

## Installation & Setup

### 1. Install Dependencies
```bash
npm install
```

This installs:
- **vue** - Vue.js framework
- **vue-router** - Client-side routing
- **axios** - HTTP client for API calls

### 2. Configure Backend URL
Create or edit `.env` file:

```env
VITE_API_URL=http://localhost:3000
```

Change the URL if your backend runs on a different port or server.

### 3. Start Development Server
```bash
npm run dev
```

The app will start at `http://localhost:5173` (default Vite port).

### 4. Build for Production
```bash
npm run build
```

Output goes to `dist/` directory.

## API Integration

### Expected Backend Endpoints

#### Authentication
```
POST /auth/register
  Body: { username: string, password: string }
  Response: { token: string, user: { id, username } }

POST /auth/login
  Body: { username: string, password: string }
  Response: { token: string, user: { id, username } }
```

#### Saves
```
GET /api/save/list
  Headers: Authorization: Bearer {token}
  Response: [...saves]

POST /api/save/upload
  Headers: Authorization: Bearer {token}
  Body: FormData with file
  Response: { message: string, save: { id, filename, size, updated_at } }

GET /api/save/download/:id
  Headers: Authorization: Bearer {token}
  Response: binary file data

DELETE /api/save/:id
  Headers: Authorization: Bearer {token}
  Response: { message: string }
```

### JWT Token Handling

The app automatically:
1. **Stores JWT token** in `localStorage` after login/register
2. **Adds token** to `Authorization` header for all protected requests
3. **Clears token** and redirects to login on 401 response
4. **Shows error messages** for network/validation errors

## Authentication Flow

### Login/Register → Dashboard
1. User enters credentials on login/register page
2. API call sent to backend
3. Token received and stored in `localStorage`
4. User state updated in auth store
5. Router automatically redirects to dashboard

### Dashboard → Token Expiry
1. If API returns `401` status
2. Token is cleared from `localStorage`
3. User automatically redirected to login page
4. Previous page is lost (security measure)

## State Management

The app uses Vue's `reactive()` API in `src/stores/authStore.js` for simple state management:

```javascript
const authStore = useAuthStore();
authStore.isLoggedIn.value      // Boolean
authStore.currentUser.value     // { id, username }
authStore.token.value           // JWT token string
authStore.isLoading.value       // Loading state
authStore.error.value           // Error message

// Methods
authStore.login(username, password)
authStore.register(username, password)
authStore.logout()
authStore.clearError()
```

## Styling

### Color Scheme (Tactical Board-Game Style)
- **Primary Cyan** - `#00d4d4`
- **Dark Background** - `#0f1419`
- **Card Background** - `#131820`
- **Border Color** - `#2d3f5f`
- **Text Primary** - `#e0e0e0`
- **Text Secondary** - `#8899cc`
- **Accent Error** - `#ff6b6b`
- **Accent Success** - `#6bff6b`

### Font
- **Monospace** - `'Courier New', monospace` (for tactical feel)

### Grid Background
- Subtle tactical grid overlay using CSS gradients
- 40x40px grid pattern on cards

## Customization

### Change API URL
Edit `.env`:
```env
VITE_API_URL=https://your-api-server.com
```

### Modify Colors
Edit `src/style.css` CSS variables or component `<style>` sections.

### Add More Save Metadata
Edit `src/components/SaveList.vue` and `src/services/saveService.js` to display additional save info.

### Modify Validation Rules
Edit login/register components:
- `src/components/LoginForm.vue`
- `src/components/RegisterForm.vue`

## Error Handling

### Login/Register Errors
- Empty fields validation
- Password mismatch (register only)
- API error messages displayed to user
- Loading state while processing

### Save Management Errors
- File size validation (50MB max)
- Network error handling
- 401 token expiry handling
- User-friendly error messages

### Network Failures
- Axios interceptors catch all errors
- User sees which action failed
- Retry options provided

## Testing with Mock Data (Backend not ready)

### Mock Login
Edit `src/services/authService.js`:
```javascript
// In login method after validation:
return Promise.resolve({
  token: 'fake-jwt-token',
  user: { id: 1, username: 'testuser' }
});
```

### Mock Saves List
Edit `src/services/saveService.js`:
```javascript
const mockSaves = [
  { id: 1, filename: 'Save 1.bin', size: 1024000, updated_at: new Date().toISOString() },
  { id: 2, filename: 'Save 2.bin', size: 2048000, updated_at: new Date().toISOString() }
];
return Promise.resolve(mockSaves);
```

## Browser Compatibility

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Requires ES6+ support
- localStorage must be enabled

## Performance

- **Lazy load routes** - Not implemented (small project) but routes can be lazy-loaded:
```javascript
// In router.js
component: () => import('../components/Dashboard.vue')
```

- **Token caching** - Tokens stored in localStorage for persistence
- **Optimized API calls** - Single requests per action
- **Responsive grid** - Fluid layout adapts to screen size

## Security Considerations

⚠️ **Note**: This is a frontend-only solution. Security depends on backend implementation:

1. **JWT tokens in localStorage** - Accessible via JavaScript (XSS risk)
   - Consider `httpOnly` cookies with backend support
   - Implement CSRF protection
   - Sanitize user inputs on backend

2. **Password transmission** - Sent over HTTPS (assume backend enforces this)
   - Always use HTTPS in production
   - Never log passwords

3. **Save file validation** - Currently only size-checked
   - Backend should validate file authenticity
   - Implement rate limiting for uploads
   - Scan for malicious content

## Future Enhancements

- [ ] "Remember me" checkbox for longer token expiry
- [ ] Save search/filter functionality
- [ ] Dark/light mode toggle
- [ ] Multi-language support
- [ ] User profile page with change password
- [ ] Save backup/restore functionality
- [ ] Bulk operations on saves
- [ ] Activity log / audit trail
- [ ] Two-factor authentication
- [ ] Settings page for account preferences

## Troubleshooting

### App shows blank page
- Check browser console for errors
- Ensure `.env` file exists with `VITE_API_URL`
- Verify Vue Router is installed: `npm install vue-router`

### Login fails with "Failed to connect"
- Backend API not running on `http://localhost:3000`
- Check `.env` file for correct API URL
- Verify CORS is enabled on backend

### Saves not loading
- User might not be authenticated (check token in localStorage)
- Backend `/api/save/list` endpoint doesn't exist
- Token might be expired (auto-redirect to login)

### Styling looks wrong
- Clear browser cache (Ctrl+Shift+Delete)
- Check that `style.css` is loaded (browser DevTools)
- Verify no CSS errors in console

## License

This is a school project for a PC-only indie game. Modify and use as needed.

## Support

For issues or questions about the API integration:
1. Check backend logs for errors
2. Verify request/response in browser Network tab
3. Ensure backend endpoints match this documentation
