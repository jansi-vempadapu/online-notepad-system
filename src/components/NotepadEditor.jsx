import React, { useState, useEffect } from 'react';
import { Save, ArrowLeft, Share2, Copy, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NotepadEditor = ({ notepadId, onNavigate }) => {
  const { user } = useAuth();
  const [notepad, setNotepad] = useState(null);
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);

  useEffect(() => {
    loadNotepad();
  }, [notepadId]);

  const loadNotepad = () => {
    // Check if it's a guest notepad first
    const guestNotepad = localStorage.getItem('guestNotepad');
    if (guestNotepad && !user) {
      const guest = JSON.parse(guestNotepad);
      setNotepad(guest);
      setTitle(guest.title);
      setContent(guest.content);
      setIsPublic(guest.isPublic);
      return;
    }

    const allNotepads = JSON.parse(localStorage.getItem('notepads') || '[]');
    const found = allNotepads.find(n => n.id === parseInt(notepadId));
    
    if (found) {
      setNotepad(found);
      setTitle(found.title);
      setContent(found.content);
      setIsPublic(found.isPublic);
    }
  };

  const saveNotepad = async () => {
    if (!user) {
      alert('Please login to save changes');
      return;
    }

    setIsSaving(true);
    
    const allNotepads = JSON.parse(localStorage.getItem('notepads') || '[]');
    
    if (notepad) {
      // Update existing notepad
      const updatedNotepads = allNotepads.map(n => 
        n.id === notepad.id 
          ? { ...n, title, content, isPublic, updatedAt: new Date().toISOString() }
          : n
      );
      localStorage.setItem('notepads', JSON.stringify(updatedNotepads));
    }
    
    setLastSaved(new Date());
    setIsSaving(false);
    
    // Show success message
    setTimeout(() => setLastSaved(null), 3000);
  };

  const copyShareCode = () => {
    if (notepad && notepad.code) {
      navigator.clipboard.writeText(notepad.code);
      alert('Share code copied to clipboard!');
    }
  };

  const togglePublic = async () => {
    if (!user) {
      alert('Please login to change visibility');
      return;
    }
    
    const newPublicState = !isPublic;
    setIsPublic(newPublicState);
    
    const allNotepads = JSON.parse(localStorage.getItem('notepads') || '[]');
    const updatedNotepads = allNotepads.map(n => 
      n.id === notepad.id 
        ? { ...n, isPublic: newPublicState }
        : n
    );
    localStorage.setItem('notepads', JSON.stringify(updatedNotepads));
  };

  if (!notepad) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500">Notepad not found</p>
          <button
            onClick={() => onNavigate('home')}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => user ? onNavigate('dashboard') : onNavigate('home')}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>Back</span>
            </button>
            
            <div className="flex items-center space-x-3">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-xl font-semibold bg-transparent border-none focus:outline-none focus:ring-0 text-gray-900"
                placeholder="Untitled Notepad"
                disabled={!user}
              />
              {notepad.code && (
                <span className="text-sm text-gray-500 font-mono bg-gray-100 px-2 py-1 rounded">
                  {notepad.code}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {lastSaved && (
              <span className="text-sm text-green-600">
                Saved at {lastSaved.toLocaleTimeString()}
              </span>
            )}
            
            {user && (
              <>
                <button
                  onClick={togglePublic}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                    isPublic 
                      ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {isPublic ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  <span>{isPublic ? 'Public' : 'Private'}</span>
                </button>

                {isPublic && (
                  <button
                    onClick={copyShareCode}
                    className="flex items-center space-x-2 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                  >
                    <Share2 className="h-4 w-4" />
                    <span>Share</span>
                  </button>
                )}

                <button
                  onClick={saveNotepad}
                  disabled={isSaving}
                  className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  <span>{isSaving ? 'Saving...' : 'Save'}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Editor */}
      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={user ? "Start writing your notes..." : "You can view this notepad but need to login to edit it."}
            className="w-full h-96 p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono text-sm leading-relaxed"
            disabled={!user}
          />
          
          {!user && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-yellow-800">
                You are viewing this notepad as a guest. 
                <button
                  onClick={() => onNavigate('login')}
                  className="ml-2 text-blue-600 hover:text-blue-800 underline"
                >
                  Login
                </button>
                {' '}or{' '}
                <button
                  onClick={() => onNavigate('signup')}
                  className="text-blue-600 hover:text-blue-800 underline"
                >
                  Sign up
                </button>
                {' '}to create your own copy and make changes.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotepadEditor;