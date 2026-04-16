@echo off
echo Creating vlog editor page...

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
echo           ^<Button variant="outline" className="mb-4"^>Back to Vlog^</Button^>
echo         ^</Link^>
echo         ^<h1 className="text-3xl font-bold mb-4"^>Create New Vlog Post^</h1^>
echo         ^<input
echo           type="text"
echo           value={title}
echo           onChange={^(e^) =^> setTitle^(e.target.value^)}
echo           className="w-full p-3 mb-4 rounded bg-gray-800 border border-gray-700"
echo           placeholder="Title"
echo         /^>
echo         ^<textarea
echo           value={content}
echo           onChange={^(e^) =^> setContent^(e.target.value^)}
echo           className="w-full p-3 rounded bg-gray-800 border border-gray-700 min-h-[300px]"
echo           placeholder="Content"
echo         /^>
echo       ^</div^>
echo     ^</div^>
echo   ^)
echo }
) > app\vlog\editor\page.tsx

echo Done! File created at app\vlog\editor\page.tsx
echo.
echo Now restart your dev server:
echo 1. Press Ctrl+C to stop
echo 2. Run: npm run dev
pause
