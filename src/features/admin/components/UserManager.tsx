'use client';

import React, { useState, useMemo } from 'react';
import {
  Search,
  Clock,
  Users,
  Check,
  Eye,
  AlertTriangle,
} from 'lucide-react';
import { AdminUser, UserRole, PlanTier } from '../types';
import { UserDetailDrawer } from './UserDetailDrawer';
import { UserAvatar } from './UserAvatar';
import styles from '@/app/admin/Admin.module.css';

interface UserManagerProps {
  users: AdminUser[];
  isLoading: boolean;
  currentAdminId?: string;
  onRefresh: () => Promise<void>;
}

export const UserManager: React.FC<UserManagerProps> = ({
  users,
  isLoading,
  currentAdminId,
  onRefresh,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [planFilter, setPlanFilter] = useState<string>('all');
  const [quotaFilter, setQuotaFilter] = useState<string>('all');
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);
  const [inspectUser, setInspectUser] = useState<AdminUser | null>(null);

  const currentAdmin = useMemo(() => users.find(u => u.id === currentAdminId), [users, currentAdminId]);
  const currentAdminEmail = currentAdmin?.email || '';
  const currentAdminProvider = currentAdmin?.provider || 'email';

  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        user.email.toLowerCase().includes(q) ||
        user.fullName.toLowerCase().includes(q);

      const matchesRole = roleFilter === 'all' || user.role === roleFilter;
      const matchesPlan = planFilter === 'all' || user.plan === planFilter;
      const matchesQuota =
        quotaFilter === 'all' ||
        (quotaFilter === 'overlimit' && user.isOverLimit) ||
        (quotaFilter === 'normal' && !user.isOverLimit);

      return matchesSearch && matchesRole && matchesPlan && matchesQuota;
    });
  }, [users, searchQuery, roleFilter, planFilter, quotaFilter]);

  const handleUpdateUser = async (
    userId: string,
    updates: { role?: UserRole; plan?: PlanTier; isBeta?: boolean; authConfirmation?: string }
  ) => {
    setUpdatingUserId(userId);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, ...updates }),
      });
      const data = await res.json();
      if (res.ok) {
        await onRefresh();
      } else {
        throw new Error(data.error || 'Failed to update user attributes');
      }
    } catch (err: any) {
      alert(err.message || 'Network error updating user attributes');
      throw err;
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleDeleteUser = async (userId: string, email: string, authConfirmation?: string) => {
    if (userId === currentAdminId) {
      alert('You cannot delete your own active administrator account.');
      return;
    }

    setDeletingUserId(userId);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, authConfirmation }),
      });
      const data = await res.json();
      if (res.ok) {
        await onRefresh();
      } else {
        throw new Error(data.error || 'Failed to delete user account');
      }
    } catch (err: any) {
      alert(err.message || 'Network error deleting user');
      throw err;
    } finally {
      setDeletingUserId(null);
    }
  };

  return (
    <div>
      {/* Controls Bar */}
      <div className={styles.controlsBar}>
        <div className={styles.searchBox}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search users by name or email address..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className={styles.searchInput}
          />
        </div>

        <div className={styles.filterGroup}>
          <select
            className={styles.filterSelect}
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value)}
          >
            <option value="all">All Roles</option>
            <option value="admin">Admins Only</option>
            <option value="user">Regular Users Only</option>
          </select>

          <select
            className={styles.filterSelect}
            value={planFilter}
            onChange={e => setPlanFilter(e.target.value)}
          >
            <option value="all">All Plans</option>
            <option value="pro">Pro Plan</option>
            <option value="free">Free Plan</option>
          </select>

          <select
            className={styles.filterSelect}
            value={quotaFilter}
            onChange={e => setQuotaFilter(e.target.value)}
          >
            <option value="all">All Quota Statuses</option>
            <option value="overlimit">⚠️ Over Plan Limit Only</option>
            <option value="normal">Within Limits Only</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className={styles.tableContainer}>
        {isLoading ? (
          <div className={styles.emptyState}>
            <Clock size={28} className={styles.spinning} style={{ margin: '0 auto 12px auto', color: 'var(--brand-color)' }} />
            <p>Loading registered accounts...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className={styles.emptyState}>
            <Users size={36} style={{ color: 'var(--text-muted)' }} />
            <div className={styles.emptyStateTitle}>No accounts found</div>
            <p className={styles.emptyStateText}>
              {searchQuery || roleFilter !== 'all' || planFilter !== 'all'
                ? 'No registered users match your search criteria.'
                : 'No accounts have been registered yet.'}
            </p>
          </div>
        ) : (
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Plan Tier</th>
                <th>Beta Access</th>
                <th>Registered</th>
                <th>Last Sign In</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(user => {
                const isCurrent = user.id === currentAdminId;

                return (
                  <tr
                    key={user.id}
                    onClick={() => setInspectUser(user)}
                    className={styles.clickableRow}
                    title="Click row to inspect user details"
                  >
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: '220px' }}>
                        <UserAvatar src={user.avatarUrl} name={user.fullName} size={36} />
                        <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                          <div
                            style={{
                              fontWeight: 600,
                              color: 'var(--text-primary)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                            }}
                          >
                            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {user.fullName}
                            </span>
                            {isCurrent && (
                              <span
                                style={{
                                  fontSize: '0.65rem',
                                  padding: '1px 5px',
                                  borderRadius: '4px',
                                  background: 'rgba(99, 102, 241, 0.1)',
                                  color: 'var(--brand-color)',
                                  fontWeight: 600,
                                  flexShrink: 0,
                                }}
                              >
                                YOU
                              </span>
                            )}
                          </div>
                          <div
                            style={{
                              fontSize: '0.78rem',
                              color: 'var(--text-muted)',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {user.email} • <span style={{ textTransform: 'capitalize' }}>{user.provider}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className={`${styles.badge} ${user.role === 'admin' ? styles.badgeAdmin : styles.badgeUser}`}>
                        {user.role === 'admin' ? 'Admin' : 'User'}
                      </span>
                    </td>

                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className={`${styles.badge} ${user.plan === 'pro' ? styles.badgePro : styles.badgeFree}`}>
                          {user.plan === 'pro' ? 'PRO' : 'FREE'}
                        </span>
                        {user.isOverLimit && (
                          <span
                            style={{
                              fontSize: '0.68rem',
                              padding: '1px 6px',
                              borderRadius: '9999px',
                              background: 'rgba(239, 68, 68, 0.12)',
                              color: '#ef4444',
                              fontWeight: 700,
                              border: '1px solid rgba(239, 68, 68, 0.3)',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '3px',
                            }}
                            title="Resource limits exceeded for this plan"
                          >
                            <AlertTriangle size={11} /> Over Limit
                          </span>
                        )}
                      </div>
                    </td>

                    <td>
                      {user.isBeta ? (
                        <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Check size={12} /> Beta Tester
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Standard</span>
                      )}
                    </td>

                    <td>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {new Date(user.createdAt).toLocaleDateString()}
                      </span>
                    </td>

                    <td>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {user.lastSignInAt ? new Date(user.lastSignInAt).toLocaleDateString() : 'Never'}
                      </span>
                    </td>

                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className={styles.smallBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          setInspectUser(user);
                        }}
                        title="Inspect user profile and security privileges"
                      >
                        <Eye size={13} />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* User Detail Slide-Over Drawer */}
      {inspectUser && (
        <UserDetailDrawer
          user={inspectUser}
          onClose={() => setInspectUser(null)}
          onUpdateUser={async (userId, updates) => {
            await handleUpdateUser(userId, updates);
            setInspectUser(prev => prev && prev.id === userId ? { ...prev, ...updates } : prev);
          }}
          onDeleteUser={async (userId, email, authConfirmation) => {
            await handleDeleteUser(userId, email, authConfirmation);
            setInspectUser(null);
          }}
          currentAdminId={currentAdminId}
          currentAdminEmail={currentAdminEmail}
          currentAdminProvider={currentAdminProvider}
        />
      )}
    </div>
  );
};
