# Quick Start Guide

Get the game account login system up and running in 5 minutes!

## Step 1: Install Dependencies ✅
```bash
npm install
```

Already done! This installs:
- Vue 3 - Frontend framework
- Vue Router - Navigation/routing
- Axios - API requests

## Step 2: Start Backend (Required)

Ensure your Node.js/Express backend is running:

```bash
# In your backend directory
npm start
# Should be listening on http://localhost:3000
```

### Backend Requirements
- Running at `http://localhost:3000` (or configure in `.env`)
- Implements the API endpoints from `API_SPEC.md`
- SQLite database with `users` and `saves` tables

[See API_SPEC.md for exact endpoint requirements]

## Step 3: Start Frontend
```bash
npm run dev
```

Open your browser to:
```
http://localhost:5173
```

## Step 4: Test the App

### Create Test Account
1. Click "Create account" on login page
2. Enter username: `testplayer`
3. Enter password: `test123456`
4. Click "Create Account"

### Login
1. Enter username: `testplayer`
2. Enter password: `test123456`
3. Click "Login"

### Upload a Save
1. Click "Choose Save File" or drag & drop
2. Select a `.bin`, `.save`, or `.dat` file (max 50MB)
3. File uploads to backend

### Download a Save
1. On Dashboard, find save in list
2. Click download button (📥)
3. File saves to downloads folder

### Delete a Save
1. Click delete button (🗑) next to save
2. Confirm deletion
3. Save removed from list

## Configuration

### Change Backend URL
Edit `.env`:
```env
VITE_API_URL=http://your-server.com:3000
```

### Change Port
To run on a different port:
```bash
npm run dev -- --port 3001
```

## Troubleshooting

### "Failed to connect" error
**Problem:** Frontend can't reach backend
**Solution:** 
- Verify backend is running on port 3000
- Check that `VITE_API_URL` in `.env` is correct
- Ensure backend has CORS enabled

### Blank page or styling issues
**Problem:** Page loads but looks broken
**Solution:**
- Hard refresh browser (Ctrl+Shift+R)
- Clear browser cache
- Check browser console for errors (F12)

### Can't upload files
**Problem:** Upload button doesn't work
**Solution:**
- Check file size (max 50MB)
- Verify backend `/api/save/upload` endpoint exists
- Check browser console for error details

### Stuck on login after refresh
**Problem:** After page refresh, need to login again
**Solution:**
- This is normal - tokens are in localStorage
- Browser stores token automatically
- Close and reopen browser to test persiste

## Building for Production

### Build Optimized Version
```bash
npm run build
```

Creates `dist/` folder with production-ready files.

### Deploy to Server
1. Copy `dist/*` to your web server
2. Configure web server to serve `index.html` for all routes
3. Update `.env` with production backend URL

### Nginx Example
```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

### Apache Example
```
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

## Project Structure Overview

```
src/
├── components/          # Vue components
│   ├── LoginForm.vue   # Login page
│   ├── RegisterForm.vue # Register page
│   ├── Dashboard.vue   # Main dashboard
│   └── SaveList.vue    # Save file management
├── services/           # API integration
│   ├── apiClient.js    # Axios with auth header
│   ├── authService.js  # Login/register API
│   └── saveService.js  # Save upload/download API
├── stores/             # State management
│   └── authStore.js    # User auth state
├── router.js           # Route config
├── App.vue             # Root component
├── main.js             # App entry point
└── style.css           # Global styles
```

## API Endpoints Used

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/auth/register` | Create account |
| POST | `/auth/login` | Login to account |
| GET | `/api/save/list` | Get all saves |
| POST | `/api/save/upload` | Upload new save |
| GET | `/api/save/download/:id` | Download save |
| DELETE | `/api/save/:id` | Delete save |

[See API_SPEC.md for full endpoint details]

## Key Features

✅ **Login/Register** - Create and authenticate accounts
✅ **JWT Authentication** - Secure token-based auth
✅ **Save Management** - Upload, download, delete saves
✅ **Auto-redirect** - Protected routes redirect to login
✅ **Error Handling** - User-friendly error messages
✅ **Loading States** - Visual feedback during API calls
✅ **Responsive UI** - Works on desktop (1920x1080+)
✅ **Tactical Style** - Board-game inspired design
✅ **localStorage** - Persists login across browser sessions

## Common Tasks

### Add "Remember Me" Feature
Edit `src/components/LoginForm.vue`:
```javascript
const rememberMe = ref(false);
// Pass to backend: longer token expiry if true
```

### Customize Colors
Edit `src/style.css` CSS variables:
```css
--primary-color: #00d4d4;  /* Change cyan color */
--accent-error: #ff6b6b;   /* Change error red */
```

### Add More Save Metadata
Edit `src/components/SaveList.vue`:
```javascript
// Add custom columns to save card
```

### Change Token Storage
Edit `src/services/authService.js`:
```javascript
// Replace localStorage with sessionStorage
sessionStorage.setItem('authToken', token);
```

## What's Next?

1. **Implement Backend** - Use API_SPEC.md as reference
2. **Test Locally** - Run frontend & backend together
3. **Set Up Database** - Create SQLite with users/saves tables
4. **Deploy** - Build for production with `npm run build`

## Need Help?

### Check Documentation
- `DOCUMENTATION.md` - Full feature guide
- `API_SPEC.md` - Backend API requirements
- `vite.config.js` - Build configuration

### Debug in Browser
1. Open DevTools (F12)
2. Go to Network tab
3. Watch API calls
4. Check Console for errors

### Common Issues
- **Blank page?** - Check console errors (F12)
- **Can't login?** - Verify backend URL in `.env`
- **File upload fails?** - Check browser console and backend logs
- **Token expired?** - Page redirects to login (normal)

## Production Checklist

- [ ] Backend running on production server
- [ ] Update `.env` with production backend URL
- [ ] Build frontend: `npm run build`
- [ ] Deploy `dist/` to web server
- [ ] Verify HTTPS is enabled
- [ ] Test login and save upload
- [ ] Monitor error logs on backend

Good luck with your game! 🎮
