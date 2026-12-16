import { useState, type FormEvent } from 'react';
import { Check, Info, Plus, UserPlus } from 'lucide-react';
import type {
  InvitationRole,
  MemberRole,
  Trip,
  TripMember,
} from '../../../types/trip';
import { computeInitials } from '../../../utils/formatters';

interface MembersTabProps {
  trip: Trip;
  onAddMember: (member: TripMember) => void;
  onUpdateRole: (memberId: string, role: MemberRole) => void;
  onOpenShare: () => void;
}

const ROLE_LABELS: Record<MemberRole, string> = {
  owner: 'Trip Owner',
  admin: 'Admin',
  member: 'Member',
};

export function MembersTab({
  trip,
  onAddMember,
  onUpdateRole,
  onOpenShare,
}: MembersTabProps) {
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<InvitationRole>('member');
  const [inviteError, setInviteError] = useState('');
  const [inviteSuccess, setInviteSuccess] = useState('');

  const handleInvite = (e: FormEvent) => {
    e.preventDefault();
    setInviteError('');
    setInviteSuccess('');
    const email = inviteEmail.trim().toLowerCase();
    if (!email || !email.includes('@')) {
      setInviteError('Please enter a valid email address.');
      return;
    }

    const name = inviteName.trim() || email.split('@')[0];

    onAddMember({
      id: `mem-${Date.now()}`,
      name,
      email,
      avatarInitials: computeInitials(name),
      avatarColor: '#4D7C6B',
      role: inviteRole,
      joinedAt: 'Demo preview',
      contributionsCount: 0,
    });
    setInviteEmail('');
    setInviteName('');
    setInviteSuccess(
      `Added ${name} to this browser demo trip. Email invitations require a backend server.`
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-2xl font-semibold">
            Trip Members ({trip.members.length})
          </h3>
          <p className="text-sm text-[#60717C] dark:text-[#8E9CA5] mt-0.5">
            Everyone sharing photographs, notes, and routes in this trip.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenShare}
          className="min-h-[42px] px-4 py-2 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-white dark:bg-[#111C24] text-xs font-medium inline-flex items-center gap-1.5 hover:border-[#0E6B74] cursor-pointer self-start"
        >
          <UserPlus className="w-4 h-4 text-[#0E6B74] dark:text-[#7BC4CB]" />
          <span>Share Link / QR Code</span>
        </button>
      </div>

      {/* Honest Collaboration Availability Notice */}
      <div
        role="status"
        className="rounded-2xl border border-[#DCE6E7] dark:border-[#213742] bg-[#F4F7F7] dark:bg-[#15242B] p-4 flex items-start gap-3 text-xs text-[#354650] dark:text-[#B5C1C9]"
      >
        <Info
          className="w-4 h-4 text-[#0E6B74] dark:text-[#7BC4CB] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <p className="leading-relaxed">
          <span className="font-semibold text-[#172228] dark:text-[#F1EFEA]">
            Collaboration demo:
          </span>{' '}
          You can add sample members and preview roles locally in this browser.
          Live email invitations and multi-user trip collaboration require a
          backend.
        </p>
      </div>

      {/* Invite Form (Local Demo Preview) */}
      <form
        onSubmit={handleInvite}
        className="rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] p-5 space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-4">
            <label className="block text-xs font-medium mb-1">Friend Name</label>
            <input
              type="text"
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
              placeholder="e.g. Aarav Patel"
              className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm"
            />
          </div>
          <div className="sm:col-span-4">
            <label className="block text-xs font-medium mb-1">Email Address</label>
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="friend@example.com"
              className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium mb-1">Role</label>
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as InvitationRole)}
              className="w-full min-h-[42px] px-3 rounded-xl border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-sm"
            >
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-[#0E6B74] hover:bg-[#0A5259] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Demo</span>
            </button>
          </div>
        </div>

        {inviteError && (
          <p className="text-xs text-[#B9382C] dark:text-[#F08A7E]">
            {inviteError}
          </p>
        )}
        {inviteSuccess && (
          <p className="text-xs text-[#2E6B56] dark:text-[#7BC4CB] flex items-center gap-1.5 break-all">
            <Check className="w-3.5 h-3.5 shrink-0" />
            <span>{inviteSuccess}</span>
          </p>
        )}
      </form>

      {/* 3-Column Member Directory */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {trip.members.map((member) => (
          <div
            key={member.id}
            className="rounded-2xl border border-[#E5E2DC] dark:border-[#1E2E3A] bg-white dark:bg-[#111C24] p-5 space-y-4"
          >
            <div className="flex items-center gap-3.5">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-white text-sm font-semibold shrink-0"
                style={{ backgroundColor: member.avatarColor }}
              >
                {member.avatarInitials}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-sm truncate">{member.name}</p>
                {member.email && (
                  <p className="text-xs text-[#60717C] dark:text-[#8E9CA5] truncate">
                    {member.email}
                  </p>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-[#F0EDE6] dark:border-[#1A2833] flex items-center justify-between text-xs text-[#60717C] dark:text-[#8E9CA5] tabular-nums">
              <span>{member.contributionsCount} contributions</span>
              <span>Joined {member.joinedAt}</span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#0E6B74] dark:text-[#7BC4CB]">
                {ROLE_LABELS[member.role]}
              </span>

              {member.role !== 'owner' && (
                <select
                  aria-label={`Change role for ${member.name}`}
                  value={member.role}
                  onChange={(e) =>
                    onUpdateRole(member.id, e.target.value as MemberRole)
                  }
                  className="px-2.5 py-1 rounded-lg border border-[#D8D3C8] dark:border-[#263845] bg-[#FAF8F5] dark:bg-[#0E1820] text-xs"
                >
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                </select>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
