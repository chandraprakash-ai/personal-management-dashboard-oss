'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { Project, ProjectCategory, ProjectStatus } from '../types';
import { useProjects } from '../context/ProjectsContext';
import styles from './ProjectModal.module.css';

export const ProjectModal: React.FC = () => {
  const { isModalOpen, editingProject, closeModal, addProject, updateProject } = useProjects();
  const titleInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('fullstack');
  const [status, setStatus] = useState<ProjectStatus>('in-development');
  const [tags, setTags] = useState<string[]>([]);
  const [currentTagInput, setCurrentTagInput] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [docsUrl, setDocsUrl] = useState('');
  const [notes, setNotes] = useState('');

  // Populate form if editing
  useEffect(() => {
    if (editingProject) {
      setTitle(editingProject.title || '');
      setTagline(editingProject.tagline || '');
      setDescription(editingProject.description || '');
      setCategory(editingProject.category || 'fullstack');
      setStatus(editingProject.status || 'in-development');
      setTags(editingProject.tags || []);
      setRepoUrl(editingProject.repoUrl || '');
      setDemoUrl(editingProject.demoUrl || '');
      setDocsUrl(editingProject.docsUrl || '');
      setNotes(editingProject.notes || '');
    } else {
      setTitle('');
      setTagline('');
      setDescription('');
      setCategory('fullstack');
      setStatus('in-development');
      setTags(['Next.js', 'TypeScript']);
      setRepoUrl('');
      setDemoUrl('');
      setDocsUrl('');
      setNotes('');
    }
  }, [editingProject, isModalOpen]);

  useEffect(() => {
    if (isModalOpen) {
      setTimeout(() => {
        titleInputRef.current?.focus();
      }, 50);
    }
  }, [isModalOpen]);

  if (!isModalOpen) return null;

  const handleAddTag = (val: string) => {
    const trimmed = val.trim().replace(/^,+|,+$/g, '');
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
    }
    setCurrentTagInput('');
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddTag(currentTagInput);
    } else if (e.key === 'Backspace' && !currentTagInput && tags.length > 0) {
      setTags(tags.slice(0, -1));
    }
  };

  const removeTag = (indexToRemove: number) => {
    setTags(tags.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingProject) {
      updateProject({
        ...editingProject,
        title: title.trim(),
        tagline: tagline.trim() || undefined,
        description: description.trim() || undefined,
        category,
        status,
        tags,
        repoUrl: repoUrl.trim() || undefined,
        demoUrl: demoUrl.trim() || undefined,
        docsUrl: docsUrl.trim() || undefined,
        notes: notes.trim() || undefined,
      });
    } else {
      addProject({
        title: title.trim(),
        tagline: tagline.trim() || undefined,
        description: description.trim() || undefined,
        category,
        status,
        tags,
        repoUrl: repoUrl.trim() || undefined,
        demoUrl: demoUrl.trim() || undefined,
        docsUrl: docsUrl.trim() || undefined,
        notes: notes.trim() || undefined,
        isFavorite: false,
      });
    }

    closeModal();
  };

  return (
    <div className={styles.backdrop} onClick={closeModal}>
      <div 
        className={styles.modal} 
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.titleArea}>
            <h2 className={styles.title}>
              {editingProject ? 'Edit Project' : 'New Project'}
            </h2>
            <p className={styles.subtitle}>
              {editingProject 
                ? 'Update your project links, category, and tech stack.' 
                : 'Track a new side-project, repository, or deployed service.'}
            </p>
          </div>
          <button 
            type="button" 
            className={styles.closeBtn} 
            onClick={closeModal}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className={styles.form}>
          {/* Project Title */}
          <div className={styles.formGroup}>
            <label className={styles.label}>
              <span>Project Title</span>
              <span className={styles.required}>*</span>
            </label>
            <input
              ref={titleInputRef}
              type="text"
              className={styles.input}
              placeholder="e.g. ManageMe SaaS, PulseTracker App"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          {/* Tagline */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Tagline</label>
            <input
              type="text"
              className={styles.input}
              placeholder="e.g. Developer productivity hub & job pipeline tracker"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
            />
          </div>

          {/* Category & Status Row */}
          <div className={styles.row2}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Category</label>
              <select
                className={styles.select}
                value={category}
                onChange={(e) => setCategory(e.target.value as ProjectCategory)}
              >
                <option value="fullstack">Fullstack Web</option>
                <option value="mobile">Mobile App</option>
                <option value="backend">API &amp; Backend</option>
                <option value="ai-ml">AI / ML</option>
                <option value="devops">DevOps &amp; CLI</option>
                <option value="open-source">Open Source</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Status</label>
              <select
                className={styles.select}
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
              >
                <option value="live">🚀 Live / Production</option>
                <option value="in-development">🔨 In Development</option>
                <option value="maintenance">🛠️ Maintenance</option>
                <option value="on-hold">⏸️ On Hold</option>
                <option value="archived">📦 Archived</option>
              </select>
            </div>
          </div>

          {/* Tech Stack Interactive Tags */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Tech Stack Tags (press Enter to add)</label>
            <div className={styles.tagContainer}>
              {tags.map((tag, idx) => (
                <span key={idx} className={styles.tagBadge}>
                  <span>{tag}</span>
                  <button
                    type="button"
                    className={styles.tagRemoveBtn}
                    onClick={() => removeTag(idx)}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
              <input
                type="text"
                className={styles.tagInput}
                placeholder={tags.length === 0 ? 'Type tag and hit Enter (e.g. Next.js, Rust)' : 'Add more...'}
                value={currentTagInput}
                onChange={(e) => setCurrentTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                onBlur={() => {
                  if (currentTagInput.trim()) {
                    handleAddTag(currentTagInput);
                  }
                }}
              />
            </div>
          </div>

          {/* URLs */}
          <div className={styles.row2}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Live Demo URL</label>
              <input
                type="url"
                className={styles.input}
                placeholder="https://example.com"
                value={demoUrl}
                onChange={(e) => setDemoUrl(e.target.value)}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>GitHub / Repo URL</label>
              <input
                type="url"
                className={styles.input}
                placeholder="https://github.com/user/repo"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
              />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Documentation / Spec URL</label>
            <input
              type="url"
              className={styles.input}
              placeholder="https://docs.example.com"
              value={docsUrl}
              onChange={(e) => setDocsUrl(e.target.value)}
            />
          </div>

          {/* Description */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Description &amp; Architecture Notes</label>
            <textarea
              className={styles.textarea}
              placeholder="Key architecture notes, deployment topology, or purpose of the project..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Footer Actions */}
          <div className={styles.footer}>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={closeModal}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.submitBtn}
              disabled={!title.trim()}
            >
              {editingProject ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
