"use client";

import { useState } from 'react';
import { ClipboardDocumentCheckIcon, KeyIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

export default function PasswordWidget() {
  const [password, setPassword] = useState('');
  const [length, setLength] = useState(16);
  const [options, setOptions] = useState({
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
  });
  const [copied, setCopied] = useState(false);

  const generatePassword = () => {
    const uppercaseChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercaseChars = 'abcdefghijklmnopqrstuvwxyz';
    const numberChars = '0123456789';
    const symbolChars = '!@#$%^&*()_+~`|}{[]:;?><,./-=';

    let chars = '';
    if (options.uppercase) chars += uppercaseChars;
    if (options.lowercase) chars += lowercaseChars;
    if (options.numbers) chars += numberChars;
    if (options.symbols) chars += symbolChars;

    if (chars === '') return;

    let generatedPassword = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * chars.length);
      generatedPassword += chars[randomIndex];
    }
    setPassword(generatedPassword);
    setCopied(false);
  };

  const copyToClipboard = () => {
    if (!password) return;
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-zinc-900/50 border border-white/10 rounded-xl p-6 flex flex-col h-full justify-center">
      <div className="flex items-center gap-2 mb-8">
        <KeyIcon className="w-5 h-5 text-purple-400" />
        <h3 className="font-bold text-lg text-zinc-200">强密码生成</h3>
      </div>

      <div className="relative group mb-6">
        <div 
            className="w-full bg-black/40 border border-white/10 rounded-lg p-4 font-mono text-xl text-center break-all cursor-pointer hover:bg-black/60 hover:border-purple-500/50 transition-all"
            onClick={copyToClipboard}
        >
            {password || <span className="text-zinc-600 text-base">点击生成 →</span>}
        </div>
         {password && (
            <div className={`absolute top-2 right-2 text-xs px-2 py-1 rounded bg-zinc-800 text-white transition-opacity ${copied ? 'opacity-100' : 'opacity-0'}`}>
                Copied!
            </div>
         )}
      </div>

      <div className="space-y-4 flex-1">
         <div className="flex items-center gap-4">
            <input 
                type="range" 
                min="8" 
                max="32" 
                value={length} 
                onChange={(e) => setLength(Number(e.target.value))}
                className="flex-1 accent-purple-500 h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer"
            />
            <span className="font-mono text-zinc-400 w-8 text-right">{length}</span>
         </div>

         <div className="grid grid-cols-2 gap-2 text-sm text-zinc-400">
             {Object.keys(options).map(key => (
                 <label key={key} className="flex items-center gap-2 cursor-pointer hover:text-white select-none">
                     <input 
                        type="checkbox" 
                        checked={(options as any)[key]}
                        onChange={() => setOptions(prev => ({ ...prev, [key]: !(prev as any)[key] }))}
                        className="rounded border-zinc-700 bg-zinc-800 text-purple-500 focus:ring-purple-500 focus:ring-offset-0"
                     />
                     <span className="capitalize">{key === 'symbols' ? 'Symbols (!@#)' : key}</span>
                 </label>
             ))}
         </div>
      </div>

      <button 
        onClick={generatePassword}
        className="mt-6 w-full bg-purple-600 hover:bg-purple-500 text-white py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 shadow-lg shadow-purple-900/20 active:scale-95"
      >
        <ArrowPathIcon className="w-5 h-5" />
        生成密码
      </button>
    </div>
  );
}
