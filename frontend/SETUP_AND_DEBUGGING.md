# Setup and Debugging Guide - Super Admin Profile

## Quick Start

### 1. Verify Backend Is Running
```bash
# Make sure your Laravel backend is running
php artisan serve
# Should output: http://127.0.0.1:8000
```

### 2. Verify Frontend Environment
Create `.env.local` in the `frontend/` directory:
```env
VITE_API_URL=http://127.0.0.1:8000/api
```

### 3. Install Dependencies
```bash
cd frontend
npm install
```

### 4. Start Development Server
```bash
npm run dev
# Frontend will typically run on http://localhost:5173
```

### 5. Test the Profile Component
1. Navigate to the admin profile page
2. You should see a loading state briefly
3. Your profile information should load
4. Try uploading an image
5. Edit some fields and click Save

## Storage Configuration (Image Uploads)

### Ensure Storage is Writable
```bash
# In your Laravel project root
chmod -R 775 storage/app/public

# Create symbolic link if needed
php artisan storage:link
```

### Verify Storage Directory
The images should be stored at:
```
storage/app/public/profile_images/
```

After uploading, they should be accessible at:
```
http://127.0.0.1:8000/storage/profile_images/profile_{user_id}_{timestamp}.jpg
```

## Debugging Checklist

### Issue: Profile doesn't load
**Step 1**: Check console logs (F12 > Console)
```
Look for messages like:
🔄 Fetching user profile from: http://127.0.0.1:8000/api/users/me
```

**Step 2**: Open Network tab (F12 > Network)
- Find the `/api/users/me` request
- Check if status is 200
- Look at response body for data structure

**Step 3**: Verify token exists
- Open DevTools Console
- Type: `localStorage.getItem('user_token')`
- Should return a long token string, not null

**Step 4**: Check backend logs
```bash
# Laravel logs location
tail -f storage/logs/laravel.log
```

### Issue: Image upload fails silently
**Debugging**:
1. Console should show: `🚀 Uploading to server: http://127.0.0.1:8000/api/users/upload-profile-image`
2. Check Network tab for `/api/users/upload-profile-image` request
3. Verify response status and error message
4. Check backend logs for upload errors

**Common causes**:
- Storage directory not writable
- Image file too large (max 5MB)
- Wrong file type (not an image)
- Token expired

### Issue: Saved profile shows old data
**Solution**:
1. Hard refresh the page (Ctrl+F5)
2. Check localStorage: 
   ```javascript
   JSON.parse(localStorage.getItem('user_data'))
   ```
3. Verify API response in Network tab

### Issue: "Please login first" message
**Causes**:
- Token has expired
- Token was removed from localStorage
- User was logged out

**Fix**:
1. Log in again
2. Check if token is stored: `localStorage.getItem('user_token')`

## API Response Examples

### Successful Profile Fetch
```json
{
  "ok": true,
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "Super Admin",
    "department": "IT",
    "company": null,
    "status": "Active",
    "phone": "+63 912 345 6789",
    "address": "Manila, Philippines",
    "profile_image": "profile_images/profile_1_1234567890.jpg"
  }
}
```

### Successful Profile Update
```json
{
  "ok": true,
  "message": "Profile updated successfully",
  "user": {
    "id": 1,
    "name": "John Doe Updated",
    "email": "john@example.com",
    "role": "Super Admin",
    "department": "IT",
    "company": null,
    "phone": "+63 987 654 3210",
    "address": "Makati, Philippines",
    "status": "Active"
  }
}
```

### Successful Image Upload
```json
{
  "ok": true,
  "message": "Profile image uploaded successfully",
  "profile_image_url": "http://127.0.0.1:8000/storage/profile_images/profile_1_1234567890.jpg"
}
```

### Error Response Example
```json
{
  "ok": false,
  "message": "Validation failed",
  "errors": {
    "name": ["The name field is required."]
  }
}
```

## Browser Console Commands

Useful commands to test directly in browser console:

### Test API Connection
```javascript
fetch('http://127.0.0.1:8000/api/test')
  .then(r => r.json())
  .then(d => console.log(d))
```

### Check Token
```javascript
const token = localStorage.getItem('user_token')
console.log('Token:', token ? 'Present' : 'Missing')
```

### Manual Profile Fetch
```javascript
const token = localStorage.getItem('user_token')
fetch('http://127.0.0.1:8000/api/users/me', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
.then(r => r.json())
.then(d => console.log(d))
```

### Check localStorage
```javascript
console.log('User Data:', JSON.parse(localStorage.getItem('user_data')))
console.log('Token:', localStorage.getItem('user_token'))
```

## Common Response Codes

| Status | Meaning | Action |
|--------|---------|--------|
| 200 | Success | Data was processed correctly |
| 400 | Bad Request | Check request format and parameters |
| 401 | Unauthorized | Token is missing or invalid, login again |
| 403 | Forbidden | User doesn't have permission, check role |
| 404 | Not Found | Endpoint doesn't exist, check API URL |
| 422 | Validation Error | Check validation errors in response |
| 500 | Server Error | Check backend logs for details |

## File Permissions (Linux/Mac)

If image upload doesn't work:
```bash
# Navigate to project root
cd /path/to/nu-pathways

# Fix storage permissions
chmod -R 755 storage
chmod -R 755 bootstrap/cache

# Ensure web server can write
chown -R www-data:www-data storage
chown -R www-data:www-data bootstrap/cache

# Or if using docker/specific user:
chown -R $(whoami):$(whoami) storage
```

## Visual Debugging

### Enable Network Request Logging
The component logs all requests with emojis:
- 🔄 Starting fetch
- 📡 Response received
- 📦 Data parsed
- ✅ Success
- ❌ Error
- 💾 Saving
- 🚀 Uploading

Just look for these in the console!

### Performance Metrics
The component will show in console:
```
🔄 Fetching user profile from: http://127.0.0.1:8000/api/users/me
📡 Profile response status: 200
📦 Profile data: {...}
✅ Profile image loaded: http://127.0.0.1:8000/storage/profile_images/...
```

## Testing Scenarios

### Scenario 1: First-Time User
1. Fresh login
2. Component loads profile
3. No profile image (shows emoji fallback)
4. Can upload image
5. Verify localStorage has `user_token`

### Scenario 2: Edit Profile
1. Change name, phone, or address
2. Click Save
3. Verify success toast
4. Refresh page
5. Verify changes persisted

### Scenario 3: Image Upload
1. Click "Change Picture"
2. Select image file
3. See loading state
4. See success toast
5. Verify image displays immediately

### Scenario 4: Error Handling
1. Disconnect internet
2. Try to save
3. Should show error toast
4. Check console for error details
5. Reconnect and retry

## Reset Profile (if needed)
```bash
# In backend, reset user profile data
php artisan tinker

# In tinker shell:
$user = User::find(1)  # or your admin user ID
$user->update(['profile_image' => null, 'phone' => null, 'address' => null])
exit
```

## Support

If something still doesn't work:
1. Check backend logs: `storage/logs/laravel.log`
2. Check browser console for detailed error messages
3. Verify all environment variables are set
4. Ensure storage directory has correct permissions
5. Restart both backend and frontend servers

## Success Indicators

✅ Component is working correctly if:
- [ ] Profile loads within 2 seconds
- [ ] Image displays or shows fallback emoji
- [ ] Can edit text fields
- [ ] Save shows success notification
- [ ] Can upload and see image immediately
- [ ] Changes persist after page reload
- [ ] Password modal opens and closes
- [ ] No console errors (only info logs)
