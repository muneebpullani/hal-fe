import { ProtectedRoute } from '../components/ProtectedRoute';
import { ChatInterface } from '../components/chat';
import { createMetaByKey } from '../lib/utils/page-titles';

export const meta = createMetaByKey('CHATS');

export default function Chats() {
  return (
    <ProtectedRoute>
      <ChatInterface />
    </ProtectedRoute>
  );
} 