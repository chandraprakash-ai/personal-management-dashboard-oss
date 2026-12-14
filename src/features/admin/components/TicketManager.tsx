'use client';

import React, { useState, useMemo } from 'react';
import {
  Search,
  Mail,
  Trash2,
  Eye,
  CheckCircle2,
  Clock,
  AlertCircle,
  Copy,
  Check,
  ExternalLink,
  HelpCircle,
  Filter,
  X,
} from 'lucide-react';
import { AdminInquiry, TicketStatus } from '../types';
import styles from '@/app/admin/Admin.module.css';

interface TicketManagerProps {
  inquiries: AdminInquiry[];
  isLoading: boolean;
  needsSqlGrant?: boolean;
  grantSqlHint?: string;
  onRefresh: () => Promise<void>;
}

export const TicketManager: React.FC<TicketManagerProps> = ({
  inquiries,
  isLoading,
  needsSqlGrant,
  grantSqlHint,
  onRefresh,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [selectedTicket, setSelectedTicket] = useState<AdminInquiry | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);

  // Filter inquiries
  const filteredInquiries = useMemo(() => {
    return inquiries.filter(item => {
      const matchesSearch =
        !searchQuery ||
        item.ticket_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.message.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchesCategory = categoryFilter === 'all' || item.category.toLowerCase() === categoryFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [inquiries, searchQuery, statusFilter, categoryFilter]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopySql = () => {
    if (grantSqlHint) {
      navigator.clipboard.writeText(grantSqlHint);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2000);
    }
  };

  const handleStatusChange = async (ticketId: string, newStatus: TicketStatus) => {
    setUpdatingId(ticketId);
    try {
      const res = await fetch('/api/admin/inquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId, status: newStatus }),
      });
      if (res.ok) {
        if (selectedTicket && selectedTicket.ticket_id === ticketId) {
          setSelectedTicket({ ...selectedTicket, status: newStatus });
        }
        await onRefresh();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to update ticket status');
      }
    } catch (e: any) {
      alert(e.message || 'Network error updating ticket');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteTicket = async (ticketId: string) => {
    if (!confirm(`Are you sure you want to delete ticket ${ticketId}? This action cannot be undone.`)) {
      return;
    }

    setDeletingId(ticketId);
    try {
      const res = await fetch(`/api/admin/inquiries?ticketId=${encodeURIComponent(ticketId)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        if (selectedTicket && selectedTicket.ticket_id === ticketId) {
          setSelectedTicket(null);
        }
        await onRefresh();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to delete ticket');
      }
    } catch (e: any) {
      alert(e.message || 'Network error deleting ticket');
    } finally {
      setDeletingId(null);
    }
  };

  const getStatusBadge = (status: TicketStatus) => {
    switch (status) {
      case 'Open':
        return <span className={`${styles.badge} ${styles.badgeOpen}`}>Open</span>;
      case 'In Progress':
        return <span className={`${styles.badge} ${styles.badgeInProgress}`}>In Progress</span>;
      case 'Resolved':
        return <span className={`${styles.badge} ${styles.badgeResolved}`}>Resolved</span>;
      case 'Closed':
        return <span className={`${styles.badge} ${styles.badgeClosed}`}>Closed</span>;
      default:
        return <span className={styles.badge}>{status}</span>;
    }
  };

  const categories = useMemo(() => {
    const set = new Set<string>();
    inquiries.forEach(i => {
      if (i.category) set.add(i.category);
    });
    return Array.from(set);
  }, [inquiries]);

  return (
    <div>
      {/* Filter and Search Bar */}
      <div className={styles.controlsBar}>
        <div className={styles.searchBox}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search tickets by ID, email, or message keyword..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className={styles.searchInput}
          />
        </div>

        <div className={styles.filterGroup}>
          <select
            className={styles.filterSelect}
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>

          {categories.length > 0 && (
            <select
              className={styles.filterSelect}
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Tickets Table */}
      <div className={styles.tableContainer}>
        {isLoading ? (
          <div className={styles.emptyState}>
            <Clock size={28} className={styles.spinning} style={{ margin: '0 auto 12px auto', color: 'var(--brand-color)' }} />
            <p>Loading support tickets...</p>
          </div>
        ) : filteredInquiries.length === 0 ? (
          <div className={styles.emptyState}>
            <HelpCircle size={36} style={{ color: 'var(--text-muted)' }} />
            <div className={styles.emptyStateTitle}>No support tickets found</div>
            <p className={styles.emptyStateText}>
              {searchQuery || statusFilter !== 'all' || categoryFilter !== 'all'
                ? 'No tickets match your active search filters. Try clearing your search.'
                : 'There are currently no support inquiries submitted in the database.'}
            </p>
          </div>
        ) : (
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>Status</th>
                <th>Sender</th>
                <th>Category</th>
                <th>Subject</th>
                <th>Received</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInquiries.map(ticket => {
                const isUpdating = updatingId === ticket.ticket_id;
                const isDeleting = deletingId === ticket.ticket_id;

                const replyMailto = `mailto:${ticket.email}?subject=${encodeURIComponent(
                  `Re: [${ticket.ticket_id}] ${ticket.subject}`
                )}&body=${encodeURIComponent(
                  `Hi,\n\nRegarding your ManageMe support inquiry (${ticket.ticket_id}):\n\n`
                )}`;

                return (
                  <tr key={ticket.ticket_id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontFamily: 'monospace', fontWeight: 600, fontSize: '0.8rem' }}>
                          {ticket.ticket_id}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(ticket.ticket_id, ticket.ticket_id)}
                          title="Copy Ticket ID"
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '2px' }}
                        >
                          {copiedId === ticket.ticket_id ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
                        </button>
                      </div>
                    </td>

                    <td>{getStatusBadge(ticket.status)}</td>

                    <td>
                      <a
                        href={`mailto:${ticket.email}`}
                        style={{ color: 'var(--brand-color)', textDecoration: 'none', fontWeight: 500 }}
                      >
                        {ticket.email}
                      </a>
                    </td>

                    <td>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {ticket.category || 'General'}
                      </span>
                    </td>

                    <td>
                      <div style={{ maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 500 }}>
                        {ticket.subject || 'Support Request'}
                      </div>
                    </td>

                    <td>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {new Date(ticket.created_at).toLocaleDateString()}
                      </span>
                    </td>

                    <td>
                      <div className={styles.actionBtnGroup} style={{ justifyContent: 'flex-end' }}>
                        {/* View details */}
                        <button
                          type="button"
                          className={styles.smallBtn}
                          onClick={() => setSelectedTicket(ticket)}
                          title="View Ticket Details"
                        >
                          <Eye size={13} />
                          <span>View</span>
                        </button>

                        {/* Reply via email */}
                        <a
                          href={replyMailto}
                          className={styles.smallBtn}
                          title="Reply to user via Email"
                        >
                          <Mail size={13} />
                          <span>Reply</span>
                        </a>

                        {/* Status Toggle Dropdown */}
                        <select
                          value={ticket.status}
                          disabled={isUpdating}
                          onChange={e => handleStatusChange(ticket.ticket_id, e.target.value as TicketStatus)}
                          className={styles.smallBtn}
                          style={{ cursor: 'pointer' }}
                        >
                          <option value="Open">Open</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                          <option value="Closed">Closed</option>
                        </select>

                        {/* Delete button */}
                        <button
                          type="button"
                          className={`${styles.smallBtn} ${styles.dangerBtn}`}
                          disabled={isDeleting}
                          onClick={() => handleDeleteTicket(ticket.ticket_id)}
                          title="Delete Ticket"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Ticket Details Modal */}
      {selectedTicket && (
        <div className={styles.modalBackdrop} onClick={() => setSelectedTicket(null)}>
          <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.95rem' }}>
                  {selectedTicket.ticket_id}
                </span>
                {getStatusBadge(selectedTicket.status)}
              </div>
              <button
                type="button"
                className={styles.closeModalBtn}
                onClick={() => setSelectedTicket(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.88rem' }}>
              <div>
                <strong style={{ color: 'var(--text-secondary)', marginRight: '6px' }}>From:</strong>
                <a href={`mailto:${selectedTicket.email}`} style={{ color: 'var(--brand-color)' }}>
                  {selectedTicket.email}
                </a>
              </div>
              <div>
                <strong style={{ color: 'var(--text-secondary)', marginRight: '6px' }}>Category:</strong>
                <span>{selectedTicket.category || 'General'}</span>
              </div>
              <div>
                <strong style={{ color: 'var(--text-secondary)', marginRight: '6px' }}>Subject:</strong>
                <span style={{ fontWeight: 600 }}>{selectedTicket.subject}</span>
              </div>
              <div>
                <strong style={{ color: 'var(--text-secondary)', marginRight: '6px' }}>Received:</strong>
                <span style={{ color: 'var(--text-muted)' }}>
                  {new Date(selectedTicket.created_at).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Message Body */}
            <div
              style={{
                background: 'var(--bg-input)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
                padding: '1rem',
                fontSize: '0.9rem',
                lineHeight: 1.6,
                maxHeight: '260px',
                overflowY: 'auto',
                whiteSpace: 'pre-wrap',
                marginBottom: '1.5rem',
              }}
            >
              {selectedTicket.message}
            </div>

            {/* Action Bar in Modal */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Status:</span>
                {(['Open', 'In Progress', 'Resolved', 'Closed'] as TicketStatus[]).map(st => (
                  <button
                    key={st}
                    type="button"
                    className={styles.smallBtn}
                    style={{
                      background: selectedTicket.status === st ? 'var(--brand-color)' : 'var(--bg-card)',
                      color: selectedTicket.status === st ? '#ffffff' : 'var(--text-primary)',
                      borderColor: selectedTicket.status === st ? 'var(--brand-color)' : 'var(--border-subtle)',
                    }}
                    onClick={() => handleStatusChange(selectedTicket.ticket_id, st)}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <a
                href={`mailto:${selectedTicket.email}?subject=${encodeURIComponent(
                  `Re: [${selectedTicket.ticket_id}] ${selectedTicket.subject}`
                )}`}
                className={styles.smallBtn}
                style={{ background: 'var(--brand-color)', color: '#fff', borderColor: 'var(--brand-color)', fontWeight: 600 }}
              >
                <Mail size={14} />
                <span>Reply via Email</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
