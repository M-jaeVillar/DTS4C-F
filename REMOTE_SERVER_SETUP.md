# Remote Server Setup Instructions

## Problem
The `.env` file is in `.gitignore`, so it wasn't uploaded to your remote server. The server is trying to use default database credentials (root@127.0.0.1) instead of your actual database credentials.

## Solution: Upload/Create .env File on Remote Server

### Option 1: Upload .env File via FileZilla (Recommended)

1. **Open FileZilla** and connect to your remote server

2. **Navigate to your Laravel root directory** on the remote server (usually `public_html`, `htdocs`, or similar)

3. **Upload your local `.env` file**:
   - In FileZilla, find your local `.env` file in the left panel
   - Drag it to the remote server's root directory (same level as `app`, `config`, `routes`, etc.)
   - Make sure it's named exactly `.env` (with the dot at the beginning)

4. **Set proper permissions** (if needed):
   - Right-click the `.env` file on the server
   - Select "File permissions"
   - Set to `644` or `600` (readable by owner, not publicly writable)

### Option 2: Create .env File Directly on Server

If you can't upload the file, create it directly on the server:

1. **Connect via SSH** (if available) or use your hosting control panel's file manager

2. **Create/edit the `.env` file** in your Laravel root directory with these contents:

```env
APP_NAME="DTS-4C"
APP_ENV=production
APP_KEY=base64:o2HEKGUROO6GzVVMiUD1F2zL7g7hqz3ZcnsGvpdy810=
APP_DEBUG=false
APP_URL=http://dts4c.fusiontechph.com

DB_CONNECTION=mysql
DB_HOST=srv490.hstgr.io
DB_PORT=3306
DB_DATABASE=u475920781_dts4c
DB_USERNAME=u475920781_dts4c
DB_PASSWORD=dts4c.4321A

SESSION_DRIVER=database
SESSION_LIFETIME=120
SESSION_ENCRYPT=true
SESSION_PATH=/
SESSION_DOMAIN=dts4c.fusiontechph.com
```

### Step 3: Clear Cache on Remote Server

After uploading/creating the `.env` file, you need to clear Laravel's cache on the remote server.

**Via SSH (if available):**
```bash
cd /path/to/your/laravel/app
php artisan config:clear
php artisan cache:clear
php artisan config:cache
```

**Via File Manager + Browser:**
1. Create a temporary file `clear_cache.php` in your `public` folder:
```php
<?php
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

\Artisan::call('config:clear');
\Artisan::call('cache:clear');
\Artisan::call('config:cache');

echo "Cache cleared! Delete this file now.";
```

2. Access it via browser: `http://dts4c.fusiontechph.com/clear_cache.php`
3. **Delete the file immediately** after running it

### Step 4: Verify

After completing the above steps, try accessing your application again. The database connection error should be resolved.

## Important Notes

- ⚠️ **Never commit `.env` to version control** - it contains sensitive information
- ✅ Always upload `.env` separately via FTP/FileZilla
- 🔒 Keep `.env` file permissions secure (644 or 600)
- 🗑️ Delete any temporary cache-clearing scripts after use

