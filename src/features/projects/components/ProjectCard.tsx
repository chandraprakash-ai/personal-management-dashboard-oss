'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { 
  Star, 
  ExternalLink, 
  GitBranch, 
  BookOpen, 
  KeyRound, 
  Edit3, 
  Trash2, 
  Layers, 
  Smartphone, 
  Server, 
  BrainCircuit, 
  Terminal, 
  Box,
  ArrowRight
} from 'lucide-react';
import { Project, ProjectCategory, ProjectStatus } from '../types';
import { useProjects } from '../context/ProjectsContext';
import { KebabMenu } from '@/components/ui/KebabMenu';
import styles from './ProjectCard.module.css';

interface ProjectCardProps {
  project: Project;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const router = useRouter();
  const { 
    openEditModal, 
    deleteProject, 
    toggleFavorite 
  } = useProjects();

  const getCategoryClass = (cat: ProjectCategory) => {
    switch (cat) {
      case 'fullstack': return styles.catFullstack;
      case 'mobile': return styles.catMobile;
      case 'backend': return styles.catBackend;
      case 'ai-ml': return styles.catAimk;
      case 'devops': return styles.catDevops;
      default: return styles.catDefault;
    }
  };

  const getCategoryLabel = (cat: ProjectCategory) => {
    switch (cat) {
      case 'fullstack': return 'Fullstack';
      case 'mobile': return 'Mobile';
      case 'backend': return 'Backend';
      case 'ai-ml': return 'AI / ML';
      case 'devops': return 'DevOps';
      case 'open-source': return 'Open Source';
      default: return 'General';
    }
  };

  const getCategoryIcon = (cat: ProjectCategory) => {
    switch (cat) {
      case 'fullstack': return <Layers size={12} />;
      case 'mobile': return <Smartphone size={12} />;
      case 'backend': return <Server size={12} />;
      case 'ai-ml': return <BrainCircuit size={12} />;
      case 'devops': return <Terminal size={12} />;
      default: return <Box size={12} />;
    }
  };

  const getStatusLabel = (status: ProjectStatus) => {
    switch (status) {
      case 'live': return 'Live';
      case 'in-development': return 'Building';
      case 'maintenance': return 'Maintenance';
      case 'on-hold': return 'On Hold';
      case 'archived': return 'Archived';
    }
  };

  const getStatusClass = (status: Project['status']) => {
    switch (status) {
      case 'live': return styles.statusEdgeLive;
      case 'in-development': return styles.statusEdgeInDev;
      case 'maintenance': return styles.statusEdgeMaintenance;
      case 'on-hold': return styles.statusEdgeOnHold;
      case 'archived': return styles.statusEdgeArchived;
    }
  };

  const visibleTags = project.tags.slice(0, 4);
  const remainingCount = project.tags.length - 4;

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Delete project "${project.title}"?`)) {
      deleteProject(project.id);
    }
  };

  return (
    <article 
      className={`${styles.card} ${project.isFavorite ? styles.favoriteCard : ''}`}
      onClick={() => router.push(`/app/projects/${project.id}`)}
      style={{ cursor: 'pointer' }}
    >
      {/* Top-Left Painted Corner for Favorite */}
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

      {/* Top Header Row: Title + Type on Left, Kebab on Right */}
      <div className={styles.headerRow}>
        <div
          className={styles.titleLine}
          onClick={() => router.push(`/app/projects/${project.id}`)}
          style={{ cursor: 'pointer', flex: 1, minWidth: 0 }}
        >
          <h3 className={styles.title}>
            <span>{project.title}</span>
          </h3>
          <span className={styles.categoryPlain}>· {getCategoryLabel(project.category)}</span>
        </div>

        <div className={styles.headerActions} onClick={(e) => e.stopPropagation()}>
          <KebabMenu
            inline
            align="bottom-left"
            ariaLabel={`Options for ${project.title}`}
            items={[
              {
                label: 'Open Details',
                icon: <ExternalLink size={14} />,
                onClick: () => router.push(`/app/projects/${project.id}`),
              },
              {
                label: 'Edit Details',
                icon: <Edit3 size={14} />,
                onClick: () => openEditModal(project),
              },
              {
                label: project.isFavorite ? 'Remove Favorite' : 'Mark Favorite',
                icon: <Star size={14} fill={project.isFavorite ? '#f59e0b' : 'none'} color={project.isFavorite ? '#f59e0b' : 'currentColor'} />,
                onClick: () => toggleFavorite(project.id),
              },
              { divider: true },
              {
                label: 'Delete Project',
                icon: <Trash2 size={14} />,
                danger: true,
                onClick: handleDelete,
              },
            ]}
          />
        </div>
      </div>

      {/* Main Content Area (Clicking opens full page view) */}
      <div className={styles.mainContent} onClick={() => router.push(`/app/projects/${project.id}`)}>

        {project.tagline && (
          <p className={styles.tagline}>{project.tagline}</p>
        )}

        {project.description && (
          <p className={styles.description}>{project.description}</p>
        )}

        {project.tags.length > 0 && (
          <div className={styles.tagsRow}>
            {visibleTags.map((tag, idx) => (
              <span key={idx} className={styles.tag}>
                {tag}
              </span>
            ))}
            {remainingCount > 0 && (
              <span className={styles.moreTags}>+{remainingCount}</span>
            )}
          </div>
        )}
      </div>

      {/* Links Row */}
      {(project.demoUrl || project.repoUrl || project.docsUrl) && (
        <div className={styles.linksRow}>
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.linkBtn} ${styles.primaryLinkBtn}`}
              onClick={(e) => e.stopPropagation()}
              title="Open Live Application"
            >
              <ExternalLink size={13} />
              <span>Live Demo</span>
            </a>
          )}

          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.linkBtn}
              onClick={(e) => e.stopPropagation()}
              title="View Source Code Repository"
            >
              <GitBranch size={13} />
              <span>Repo</span>
            </a>
          )}

          {project.docsUrl && (
            <a
              href={project.docsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.linkBtn}
              onClick={(e) => e.stopPropagation()}
              title="Documentation & Specs"
            >
              <BookOpen size={13} />
              <span>Docs</span>
            </a>
          )}
        </div>
      )}

      {/* Bottom-Right Edge Status (Visible on Hover) */}
      <span className={`${styles.statusCornerEdge} ${getStatusClass(project.status)}`}>
        {getStatusLabel(project.status)}
      </span>
    </article>
  );
};
