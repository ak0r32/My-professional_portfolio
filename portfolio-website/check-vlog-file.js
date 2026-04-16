const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'app', 'vlog', 'editor', 'page.tsx');

console.log('Checking file:', filePath);
console.log('File exists:', fs.existsSync(filePath));

if (fs.existsSync(filePath)) {
  const content = fs.readFileSync(filePath, 'utf8');
  console.log('File size:', content.length, 'bytes');
  console.log('\nFirst 200 characters:');
  console.log(content.substring(0, 200));
  console.log('\n...');
  console.log('\nLast 100 characters:');
  console.log(content.substring(content.length - 100));
} else {
  console.log('❌ FILE DOES NOT EXIST!');
  console.log('\nTrying to create it now...');
  
  const content = `"use client"

import React from "react"

export default function VlogEditorPage() {
  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <h1 className="text-3xl font-bold">Vlog Editor</h1>
      <p>Create your vlog post here</p>
    </div>
  )
}
`;
  
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('✅ File created!');
}
