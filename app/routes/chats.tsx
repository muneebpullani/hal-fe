import { ProtectedRoute } from '../components/ProtectedRoute';
import { ChatInterface } from '../components/chat';

export default function Chats() {
  return (
    <ProtectedRoute>
      <ChatInterface />
    </ProtectedRoute>
  );
} 