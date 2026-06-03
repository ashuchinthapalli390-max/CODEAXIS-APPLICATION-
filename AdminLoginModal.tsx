/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Eye, EyeOff, Lock, X } from 'lucide-react';

interface AdminLoginModalProps {
  onClose: () => void;
  onLoginSuccess: () => void;
}

export default function AdminLoginModal({ onClose, onLoginSuccess }: AdminLoginModalProps) {
  const [passkey, setPasskey] = useState('');
  const [showPasskey, setShowPasskey] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passkey.trim()) return;

    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ passkey }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        onLoginSuccess();
        onClose();
      } else {
        setError(data.error || 'Invalid passkey. Access denied.');
      }
    } catch (err) {
      setError('Communication error. Server unreachable.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
      <div 
        className="w-full max-w-sm glass-panel p-6 rounded-2xl relative border-t-2 border-t-red-500 transform scale-100 transition-transform duration-300 shadow-2xl"
        id="admin-login-dialog"
      >
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors cursor-pointer"
          id="close-login-btn"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="flex flex-col items-center mb-6 mt-2">
          <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center border border-red-500/20 mb-3">
            <Lock className="w-5 h-5 text-red-500 neon-text-red" />
          </div>
          <h2 className="text-xl font-bold font-sans text-white tracking-tight">Admin Gatekeeper</h2>
          <p className="text-xs text-gray-400 mt-1">Authorized Codexa Staff Only</p>
        </div>

        {/* Error message */}
        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded-lg mb-4 text-center animate-pulse">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wider">
              Enter Admin Passkey
            </label>
            <div className="relative">
              <input
                type={showPasskey ? 'text' : 'password'}
                className="w-full px-3.5 py-2.5 bg-black/60 border border-gray-800 rounded-xl text-white text-sm font-mono placeholder:text-gray-600 focus:outline-none focus:border-red-500 shadow-inner"
                placeholder="Passkey"
                value={passkey}
                onChange={(e) => setPasskey(e.target.value)}
                id="admin-passkey-input"
                disabled={loading}
                autoFocus
              />
              <button
                type="button"
                className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-300"
                onClick={() => setShowPasskey(!showPasskey)}
                id="toggle-visibility-btn"
              >
                {showPasskey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 bg-red-600 text-white font-semibold text-sm rounded-xl cursor-pointer hover:bg-red-500 transition-colors shadow-lg active:scale-95 disabled:opacity-50"
            disabled={loading}
            id="admin-login-submit-btn"
          >
            {loading ? 'Decrypting Session...' : 'Unlock Console'}
          </button>
        </form>
      </div>
    </div>
  );
}
