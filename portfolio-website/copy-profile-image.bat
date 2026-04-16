@echo off
echo Copying profile images...
echo.

echo Source: image\profile image.jpeg
echo Destination 1: public\profile-image.jpg
echo Destination 2: public\profile-photo.jpg
echo.

if exist "image\profile image.jpeg" (
    echo Found source image!
    copy "image\profile image.jpeg" "public\profile-image.jpg"
    copy "image\profile image.jpeg" "public\profile-photo.jpg"
    echo.
    echo ✅ Success! Both images copied.
    echo.
    echo Images are now:
    echo 1. /profile-image.jpg (for about section)
    echo 2. /profile-photo.jpg (for navbar)
    echo.
    echo The images are cropped with:
    echo - scale-110 (zoomed in 10%)
    echo - object-position: center 25-30% (moved up to cut head)
) else (
    echo ❌ Source image not found: image\profile image.jpeg
    echo.
    echo Available images:
    dir image\*.*
)

echo.
pause