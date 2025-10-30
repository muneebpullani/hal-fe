import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { Label } from '~/components/ui/label';
import { WebChatMessageHistory } from '~/components/chat-monitor/WebChatMessageHistory';
import { WebChatSessionInfo } from '~/components/chat-monitor/WebChatSessionInfo';
import { WebChatStats } from '~/components/chat-monitor/WebChatStats';

export default function WebChatTestPage() {
  const [userId, setUserId] = useState('web_reg_64217aa66b08');
  const [firebaseUid, setFirebaseUid] = useState('');
  const [userType, setUserType] = useState<'guest' | 'registered'>('registered');

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Web Chat Message History Test</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="userId">User ID / Session ID</Label>
              <Input
                id="userId"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="e.g., web_reg_64217aa66b08"
              />
            </div>
            <div>
              <Label htmlFor="firebaseUid">Firebase UID (Optional)</Label>
              <Input
                id="firebaseUid"
                value={firebaseUid}
                onChange={(e) => setFirebaseUid(e.target.value)}
                placeholder="Firebase UID"
              />
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button
              variant={userType === 'guest' ? 'default' : 'outline'}
              onClick={() => setUserType('guest')}
            >
              Guest User
            </Button>
            <Button
              variant={userType === 'registered' ? 'default' : 'outline'}
              onClick={() => setUserType('registered')}
            >
              Registered User
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Message History */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Message History</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <WebChatMessageHistory
              userId={userId}
              firebaseUid={firebaseUid || undefined}
              userType={userType}
              className="h-[600px]"
            />
          </CardContent>
        </Card>

        {/* Session Info */}
        <Card>
          <CardHeader>
            <CardTitle>Session Information</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <WebChatSessionInfo
              sessionId={userId}
              className="h-[600px]"
            />
          </CardContent>
        </Card>
      </div>

      {/* Stats */}
      <WebChatStats />
    </div>
  );
}






