@echo off
echo ========================================
echo CREATING VLOG EDITOR PAGE
echo ========================================
echo.

REM Delete the editor folder completely
echo Step 1: Removing old editor folder...
if exist "app\vlog\editor" (
    rmdir /s /q "app\vlog\editor"
    echo Old folder removed
) else (
    echo No old folder to remove
)

REM Create fresh editor folder
echo.
echo Step 2: Creating fresh editor folder...
mkdir "app\vlog\editor"
echo Folder created

REM Create the page.tsx file
echo.
echo Step 3: Creating page.tsx file...
(
echo "use client"
echo.
echo import { useState } from "react"
echo import { Button } from "@/components/ui/button"
echo import Link from "next/link"
echo.
echo export default function VlogEditorPage^(^) {
echo   const [title, setTitle] = useState^("^"^)
echo   const [content, setContent] = useState^("^"^)
echo.
echo   return ^(
echo     ^<div className="min-h-screen bg-gray-900 text-white p-8"^>
echo       ^<div className="max-w-4xl mx-auto"^>
echo         ^<Link href="/vlog"^>
echo           ^<Button variant="outline" className="mb-4 border-gray-700"^>
echo             Back to Vlog
echo           ^</Button^>
echo         ^</Link^>
echo         ^<h1 className="text-3xl font-bold mb-4"^>Create New Vlog Post^</h1^>
echo         ^<div className="space-y-4"^>
echo           ^<input
echo             type="text"
echo             value={title}
echo             onChange={^(e^) =^> setTitle^(e.target.value^)}
echo             className="w-full p-3 rounded bg-gray-800 border border-gray-700 text-white"
echo             placeholder="Post title"
echo           /^>
echo           ^<textarea
echo             value={content}
echo             onChange={^(e^) =^> setContent^(e.target.value^)}
echo             className="w-full p-3 rounded bg-gray-800 border border-gray-700 text-white min-h-[300px]"
echo             placeholder="Post content"
echo           /^>
echo           ^<Button className="bg-blue-500"^>Publish^</Button^>
echo         ^</div^>
echo       ^</div^>
echo     ^</div^>
echo   ^)
echo }
) > "app\vlog\editor\page.tsx"

echo File created!

REM Verify the file was created
echo.
echo Step 4: Verifying file...
if exist "app\vlog\editor\page.tsx" (
    echo ✓ File exists!
    for %%A in ("app\vlog\editor\page.tsx") do echo ✓ File size: %%~zA bytes
) else (
    echo ✗ ERROR: File was not created!
    pause
    exit /b 1
)

echo.
echo ========================================
echo SUCCESS! File created successfully
echo ========================================
echo.
echo Now do these steps:
echo 1. Stop your dev server ^(Ctrl+C^)
echo 2. Run: rmdir /s /q .next
echo 3. Run: npm run dev
echo 4. Go to: http://localhost:3000/vlog/editor
echo.
pause
