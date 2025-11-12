# FileZilla Deployment Guide - DTS System

Complete guide for uploading the Document Tracking System (DTS) to a production server using FileZilla.

---

## 📋 PRE-PRODUCTION STEPS (Local Preparation)

### Step 1: Prepare Your Local Environment

1. **Ensure your local system is working correctly**
   - Test all features locally
   - Fix any bugs or issues
   - Verify database migrations are up to date

2. **Optimize for Production**
   ```bash
   # Run these commands in your local project directory
   composer install --optimize-autoloader --no-dev
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```

3. **Prepare Environment File**
   - Copy your local `.env` file to a safe location (it won't be uploaded automatically)
   - Update the `.env` file with production values:
     - `APP_ENV=production`
     - `APP_DEBUG=false`
     - `APP_URL=https://yourdomain.com` (use your actual domain)
     - Update database credentials for production server
     - Update mail settings if needed

4. **Check Files to Exclude**
   - The following should NOT be uploaded (they're in `.gitignore`):
     - `.env` (upload separately with correct permissions)
     - `node_modules/` (will be regenerated if needed)
     - `vendor/` (should be installed on server via Composer)
     - `.git/` folder
     - `storage/logs/*.log`
     - IDE files (`.vscode/`, `.idea/`, etc.)

5. **Create Storage Symlink (if needed)**
   - Ensure `storage/app/public` exists
   - The symlink will be created on the server

---

## 📤 FILEZILLA UPLOAD PROCESS

### Step 1: Connect to Your Server

1. **Open FileZilla**
   - Download from [filezilla-project.org](https://filezilla-project.org/) if not installed

2. **Set up Site Manager**
   - Click **File → Site Manager** (or press `Ctrl+S`)
   - Click **New Site** and name it (e.g., "DTS Production")
   - Enter your server details:
     - **Protocol**: FTP or SFTP (SFTP is more secure)
     - **Host**: Your server IP or domain (e.g., `ftp.yourdomain.com`)
     - **Port**: Usually `21` for FTP, `22` for SFTP
     - **Logon Type**: Normal
     - **User**: Your FTP username
     - **Password**: Your FTP password
   - Click **Connect**

3. **Alternative: Quick Connect**
   - Enter credentials in the Quickconnect bar at the top
   - Click **Quickconnect**

### Step 2: Navigate to Server Directory

1. **Find your web root directory** on the server:
   - Common names: `public_html`, `www`, `htdocs`, `httpdocs`
   - This is where your Laravel application should be installed
   - **Important**: Some hosts require Laravel files in a subdirectory, check your hosting documentation

2. **Navigate to the correct directory** in the right panel (Remote site)

### Step 3: Upload Files

#### Option A: Upload Entire Project (Recommended for First Time)

1. **Select all files and folders** in your local project (left panel) EXCEPT:
   - `node_modules/` (exclude this folder)
   - `.git/` (exclude this folder)
   - `.env` (we'll upload this separately)
   - `vendor/` (we'll install via Composer on server)

2. **Drag and drop** selected files to the server

3. **FileZilla Transfer Settings**:
   - **Transfer Type**: Binary (for images, PDFs, etc.)
   - **FileZilla will auto-detect** file types
   - For PHP files, use **Auto** or **Binary**

4. **Monitor the transfer queue** at the bottom
   - Wait for all files to upload
   - Check for any failed transfers

#### Option B: Selective Upload (For Updates)

1. **Upload only changed files**:
   - Modified PHP files in `app/`, `routes/`, `config/`
   - Updated views in `resources/views/`
   - New migrations in `database/migrations/`
   - Updated assets in `public/`

2. **Right-click → Upload** on selected files/folders

### Step 4: Upload .env File Separately

1. **Locate your production `.env` file** locally
2. **Upload it** to the server root (same level as `app/`, `config/`, etc.)
3. **Set proper permissions**:
   - Right-click `.env` file on server
   - Select **File permissions**
   - Set to `644` or `600` (recommended: `600` for better security)
   - Click **OK**

### Step 5: Upload Vendor Folder (Alternative to Composer)

**Option 1: Upload vendor folder** (if Composer is not available on server)
- Upload the entire `vendor/` folder from your local machine
- This is large but ensures all dependencies are present

**Option 2: Use Composer on server** (recommended)
- Skip uploading `vendor/`
- We'll install dependencies in post-production steps

---

## 🔧 POST-PRODUCTION STEPS (Server Configuration)

### Step 1: Set Up Directory Structure

1. **Verify file structure** on server:
   ```
   /your-web-root/
   ├── app/
   ├── bootstrap/
   ├── config/
   ├── database/
   ├── public/
   ├── resources/
   ├── routes/
   ├── storage/
   ├── vendor/ (if uploaded)
   ├── .env
   ├── artisan
   ├── composer.json
   └── composer.lock
   ```

2. **Check public directory**:
   - Ensure `public/` folder contains `index.php`
   - Verify `public/storage` symlink exists (or create it)

### Step 2: Set File Permissions

**Via FileZilla:**
1. Right-click on folders/files and select **File permissions**
2. Set the following permissions:

   ```
   Directories (folders): 755
   Files: 644
   
   Special permissions:
   - storage/: 775 (or 755)
   - storage/framework/: 775
   - storage/framework/cache/: 775
   - storage/framework/sessions/: 775
   - storage/framework/views/: 775
   - storage/logs/: 775
   - bootstrap/cache/: 775
   - .env: 600 (or 644)
   ```

**Via SSH (if available):**
```bash
cd /path/to/your/laravel/app

# Set directory permissions
find . -type d -exec chmod 755 {} \;

# Set file permissions
find . -type f -exec chmod 644 {} \;

# Set special permissions
chmod -R 775 storage bootstrap/cache
chmod 600 .env
```

### Step 3: Install Dependencies (If Not Uploaded)

**Via SSH:**
```bash
cd /path/to/your/laravel/app
composer install --optimize-autoloader --no-dev
```

**If Composer is not available:**
- Ensure you uploaded the `vendor/` folder via FileZilla

### Step 4: Generate Application Key (If Needed)

**Via SSH:**
```bash
cd /path/to/your/laravel/app
php artisan key:generate
```

**Via Browser (if SSH not available):**
1. Create a temporary file `generate_key.php` in `public/`:
```php
<?php
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

\Artisan::call('key:generate');
echo "Application key generated! Delete this file now.";
```
2. Access via browser: `https://yourdomain.com/generate_key.php`
3. **Delete the file immediately** after running

### Step 5: Run Database Migrations

**Via SSH:**
```bash
php artisan migrate --force
```

**Via Browser (if SSH not available):**
1. Create a temporary file `run_migrations.php` in `public/`:
```php
<?php
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

\Artisan::call('migrate', ['--force' => true]);
echo "Migrations completed! Delete this file now.";
```
2. Access via browser: `https://yourdomain.com/run_migrations.php`
3. **Delete the file immediately** after running

### Step 6: Create Storage Symlink

**Via SSH:**
```bash
php artisan storage:link
```

**Via Browser (if SSH not available):**
1. Create a temporary file `create_symlink.php` in `public/`:
```php
<?php
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

\Artisan::call('storage:link');
echo "Storage symlink created! Delete this file now.";
```
2. Access via browser: `https://yourdomain.com/create_symlink.php`
3. **Delete the file immediately** after running

**Manual Method (if symlink fails):**
- Create a symbolic link from `public/storage` to `storage/app/public`
- Or copy the contents if symlinks aren't supported

### Step 7: Clear and Cache Configuration

**Via SSH:**
```bash
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear

# Then cache for production
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

**Via Browser (if SSH not available):**
1. Use the existing `public/clear_cache.php` file (if present)
2. Or create one with:
```php
<?php
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

\Artisan::call('config:clear');
\Artisan::call('cache:clear');
\Artisan::call('route:clear');
\Artisan::call('view:clear');
\Artisan::call('config:cache');
\Artisan::call('route:cache');
\Artisan::call('view:cache');

echo "Cache cleared and optimized! Delete this file now.";
```
3. Access via browser: `https://yourdomain.com/clear_cache.php`
4. **Delete the file immediately** after running

### Step 8: Configure Web Server

#### For Apache (.htaccess should be in public/)

1. **Ensure `.htaccess` exists** in `public/` folder
2. **Point DocumentRoot** to `public/` directory:
   ```apache
   <VirtualHost *:80>
       ServerName yourdomain.com
       DocumentRoot /path/to/your/laravel/app/public
       
       <Directory /path/to/your/laravel/app/public>
           AllowOverride All
           Require all granted
       </Directory>
   </VirtualHost>
   ```

#### For Nginx

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /path/to/your/laravel/app/public;

    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";

    index index.php;

    charset utf-8;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location = /favicon.ico { access_log off; log_not_found off; }
    location = /robots.txt  { access_log off; log_not_found off; }

    error_page 404 /index.php;

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.2-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }

    location ~ /\.(?!well-known).* {
        deny all;
    }
}
```

### Step 9: Verify Installation

1. **Access your application** in a browser:
   - `https://yourdomain.com` or `http://yourdomain.com`

2. **Check for errors**:
   - Look for 500 errors (check `storage/logs/laravel.log`)
   - Verify database connection
   - Test user login
   - Test document upload/features

3. **Check file permissions** if you see permission errors

### Step 10: Security Hardening

1. **Delete temporary files**:
   - Remove any `generate_key.php`, `run_migrations.php`, `create_symlink.php`, `clear_cache.php` from `public/`

2. **Verify `.env` permissions**:
   - Should be `600` or `644`
   - Not publicly writable

3. **Check `storage/` and `bootstrap/cache/` permissions**:
   - Should be writable by web server

4. **Enable HTTPS** (if SSL certificate is available):
   - Update `.env`: `APP_URL=https://yourdomain.com`
   - Clear config cache: `php artisan config:clear && php artisan config:cache`

---

## 🔄 UPDATING THE SYSTEM (Future Deployments)

### Quick Update Process:

1. **Make changes locally** and test
2. **Connect via FileZilla**
3. **Upload only changed files**:
   - Modified PHP files
   - Updated views
   - New migrations
   - Updated assets
4. **Run migrations** (if any new ones):
   ```bash
   php artisan migrate
   ```
5. **Clear cache**:
   ```bash
   php artisan config:clear
   php artisan cache:clear
   php artisan view:clear
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```

---

## ⚠️ TROUBLESHOOTING

### Common Issues:

1. **500 Internal Server Error**
   - Check `storage/logs/laravel.log`
   - Verify file permissions
   - Check `.env` file exists and has correct values
   - Clear cache: `php artisan config:clear`

2. **Permission Denied Errors**
   - Set `storage/` and `bootstrap/cache/` to `775`
   - Set `.env` to `600` or `644`

3. **Database Connection Error**
   - Verify database credentials in `.env`
   - Check database server is accessible
   - Ensure database exists

4. **File Not Found Errors**
   - Verify `public/storage` symlink exists
   - Check file paths in code

5. **Composer Dependencies Missing**
   - Run `composer install` on server
   - Or upload `vendor/` folder via FileZilla

---

## 📝 CHECKLIST

### Pre-Production:
- [ ] Local system tested and working
- [ ] Production `.env` file prepared
- [ ] Files optimized for production
- [ ] Dependencies checked

### FileZilla Upload:
- [ ] Connected to server
- [ ] All files uploaded (except excluded ones)
- [ ] `.env` file uploaded separately
- [ ] File permissions set correctly

### Post-Production:
- [ ] Dependencies installed (Composer or vendor folder)
- [ ] Application key generated
- [ ] Database migrations run
- [ ] Storage symlink created
- [ ] Cache cleared and optimized
- [ ] Web server configured
- [ ] Application accessible in browser
- [ ] Temporary files deleted
- [ ] Security checks completed

---

## 🔗 Additional Resources

- [Laravel Deployment Documentation](https://laravel.com/docs/deployment)
- [FileZilla Documentation](https://wiki.filezilla-project.org/Documentation)
- Your hosting provider's documentation for server-specific requirements

---

**Note**: Always backup your production database and files before making updates!

