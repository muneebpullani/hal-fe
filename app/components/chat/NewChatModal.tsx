import { useState } from 'react';

interface NewChatModalProps {
  onClose: () => void;
  onCreate: (data: { platform: string; contact: string; message: string }) => void;
}

export function NewChatModal({ onClose, onCreate }: NewChatModalProps) {
  const [platform, setPlatform] = useState('whatsapp');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="relative bg-gray-50 border-1 border-outline/40 rounded-lg shadow-xl w-full max-w-md mx-2 p-0">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-700 focus:outline-none text-xl"
          aria-label="Close"
        >
          &times;
        </button>
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-6 text-gray-900 text-center">Start New Chat</h2>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Platform</label>
            <select
              value={platform}
              onChange={e => setPlatform(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50 text-gray-700"
            >
              <option value="whatsapp">WhatsApp</option>
              <option value="facebook">Facebook</option>
              <option value="instagram">Instagram</option>
              <option value="telegram">Telegram</option>
              <option value="web">Web</option>
              <option value="email">Email</option>
            </select>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Contact</label>
            <input
              type="text"
              value={contact}
              onChange={e => setContact(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50 text-gray-900"
              placeholder="Phone, username, or email"
            />
          </div>
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50 text-gray-900 resize-none min-h-[80px]"
              placeholder="Type your message..."
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => onCreate({ platform, contact, message })}
              className="btn-success"
              disabled={!contact || !message}
              style={{ opacity: !contact || !message ? 0.6 : 1 }}
            >
              Start Chat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
} 