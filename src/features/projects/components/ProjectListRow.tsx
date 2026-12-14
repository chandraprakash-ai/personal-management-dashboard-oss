'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { 
  ExternalLink, 
  GitBranch, 
  Edit3, 
  Trash2, 
  KeyRound 
} from 'lucide-react';
import { Project } from '../types';
import { useProjects } from '../context/ProjectsContext';
import styles from './ProjectListRow.module.css';

interface ProjectListRowProps {
  project: Project;
}

export const ProjectListRow: React.FC<ProjectListRowProps> = ({ project }) => {
  const router = useRouter();
  const { 
    openEditModal, 
    deleteProject, 
    toggleFavorite 
  } = useProjects();

  const getStatusColor = (status: Project['status']) => {
    switch (status) {
      case 'live': return '#10b981';
      case 'in-development': return '#3b82f6';
      case 'maintenance': return '#f59e0b';
      case 'on-hold': return '#a855f7';
      default: return '#64748b';
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Delete project "${project.title}"?`)) {
      deleteProject(project.id);
    }
  };

  return (
    <div className={styles.row} onClick={() => router.push(`/app/projects/${project.id}`)}>
      <button
        type="button"
        className={`${styles.cornerRibbon} ${project.isFavorite ? styles.cornerRibbonActive : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          toggleFavorite(project.id);
        }}
        title={project.isFavorite ? 'Remove from favorites' : 'Mark as favorite'}
        aria-label={project.isFavorite ? 'Remove from favorites' : 'Mark as favorite'}
      />

      {/* Title */}
      <div className={styles.titleArea}>
        <div className={styles.titleText}>
          <span className={styles.title}>{project.title}</span>
          {project.tagline && (
            <span className={styles.tagline}>{project.tagline}</span>
          )}
        </div>
      </div>

      {/* Category */}
      <div style={{ textTransform: 'capitalize', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
        {project.category}
      </div>

      {/* Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: 600 }}>
        <span 
          style={{ 
            width: '8px', 
            height: '8px', 
            borderRadius: '50%', 
            background: getStatusColor(project.status) 
          }} 
        />
        <span style={{ textTransform: 'capitalize', color: 'var(--text-secondary)' }}>
          {project.status.replace('-', ' ')}
        </span>
      </div>

      {/* Tags */}
      <div className={styles.tagsCell}>
        {project.tags.slice(0, 3).map((tag, idx) => (
          <span key={idx} className={styles.tagPill}>
            {tag}
          </span>
        ))}
        {project.tags.length > 3 && (
          <span className={styles.tagPill}>+{project.tags.length - 3}</span>
        )}
      </div>

      {/* Direct Links */}
      <div className={styles.linksCell}>
        {project.demoUrl && (
          <a
            href={project.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.iconLink}
            onClick={(e) => e.stopPropagation()}
            title="Live Demo"
          >
            <ExternalLink size={14} />
          </a>
        )}
        {project.repoUrl && (
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.iconLink}
            onClick={(e) => e.stopPropagation()}
            title="Repository"
          >
            <GitBranch size={14} />
          </a>
        )}
        <div 
          style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: 'var(--text-muted)' }}
          title={`${project.credentialCount || 0} credentials`}
        >
          <KeyRound size={13} />
          <span>{project.credentialCount || 0}</span>
        </div>
      </div>

      {/* Actions */}
      <div className={styles.actionsCell}>
        <button
          type="button"
          className={styles.actionBtn}
          onClick={(e) => {
            e.stopPropagation();
            openEditModal(project);
          }}
          title="Edit Project"
        >
          <Edit3 size={15} />
        </button>

        <button
          type="button"
          className={`${styles.actionBtn} ${styles.deleteBtn}`}
          onClick={handleDelete}
          title="Delete Project"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
};
