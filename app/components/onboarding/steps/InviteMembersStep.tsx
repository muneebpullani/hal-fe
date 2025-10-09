import { useState } from 'react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Card } from '../../ui/card';
import { Users, Plus, CheckCircle } from 'lucide-react';

interface InviteMembersStepProps {
  onNext: () => void;
  onSkip: () => void;
}

interface TeamMember {
  id: string;
  email: string;
  role: string;
}

export function InviteMembersStep({ onNext, onSkip }: InviteMembersStepProps) {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [currentEmail, setCurrentEmail] = useState('teammate@company.com');
  const [currentRole, setCurrentRole] = useState('agent');

  const addMember = () => {
    if (currentEmail.trim()) {
      const newMember: TeamMember = {
        id: Date.now().toString(),
        email: currentEmail.trim(),
        role: currentRole,
      };
      setMembers(prev => [...prev, newMember]);
      setCurrentEmail('');
      setCurrentRole('agent');
    }
  };

  const removeMember = (id: string) => {
    setMembers(prev => prev.filter(member => member.id !== id));
  };

  const benefits = [
    'Agents can escalate complex queries to humans',
    'Monitor conversations and agent performance',
    'Collaborate on improving agent responses',
  ];

  return (
    <div>
      <div className="flex items-center mb-6">
        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mr-4">
          <Users className="w-5 h-5 text-gray-600" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Invite Team Members</h2>
          <p className="text-gray-600">
            Add teammates who will monitor conversations and handle human handoffs. This step is optional.
          </p>
        </div>
      </div>

      <Card className="p-6">
        <div className="mb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Why add team members?</h3>
          <ul className="space-y-2">
            {benefits.map((benefit, index) => (
              <li key={index} className="flex items-start">
                <CheckCircle className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                <span className="text-gray-600">{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <div className="flex space-x-4">
            <div className="flex-1">
              <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                value={currentEmail}
                onChange={(e) => setCurrentEmail(e.target.value)}
                placeholder="teammate@company.com"
                className="mt-1"
              />
            </div>
            <div className="w-32">
              <Label htmlFor="role" className="text-sm font-medium text-gray-700">
                Role
              </Label>
              <Select value={currentRole} onValueChange={setCurrentRole}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="agent">Agent</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="viewer">Viewer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button
                onClick={addMember}
                className="px-3 py-2 bg-gray-900 hover:bg-gray-800"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {members.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-gray-700">Team Members</h4>
              {members.map((member) => (
                <div key={member.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium text-gray-600">
                        {member.email.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{member.email}</p>
                      <p className="text-xs text-gray-500 capitalize">{member.role}</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeMember(member.id)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ×
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      <div className="flex justify-end space-x-4 mt-6">
        <Button 
          variant="outline" 
          onClick={onSkip}
        >
          Skip for Now
        </Button>
        <Button 
          onClick={onNext}
          className="bg-gray-900 hover:bg-gray-800"
        >
          Continue Solo
        </Button>
      </div>
    </div>
  );
}
