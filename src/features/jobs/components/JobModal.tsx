import React, { useState, useEffect, useRef } from 'react';
import { Modal } from '@/components/ui/Modal';
import { JobApplication, JobTimelineEvent } from '@/features/jobs/data/mockJobs';
import {
  Building2,
  Briefcase,
  MapPin,
  Banknote,
  Calendar,
  FileText,
  Link2,
  User,
  Mail,
  AlignLeft,
  Star,
  CheckCircle,
  Plus,
  Minus,
  Upload,
  Search,
  Bold,
  Italic,
  Heading,
  List,
  ListOrdered,
  Eye,
  PenLine
} from 'lucide-react';
import styles from './JobModal.module.css';

import { uploadToCloudinary } from '@/lib/cloudinary/client';
import { useResumes } from '@/features/resumes/context/ResumesContext';
import { ResumeSelectorModal } from './ResumeSelectorModal';
import { JobDescription } from './JobDescription';

interface JobModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (job: Omit<JobApplication, 'id'> | JobApplication) => void;
  initialData?: JobApplication;
}

export const JobModal: React.FC<JobModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
  const { addResume } = useResumes();
  const [formData, setFormData] = useState<Partial<JobApplication>>({
    company: '',
    role: '',
    status: 'Saved',
    notes: '',
    location: '',
    salary: '',
    resumeUsed: 'Pending',
    resumeId: undefined,
    dateApplied: '',
    isPriority: false,
    activityText: 'Just added',
    iconColor: 'blue',
    description: '',
    contactName: '',
    contactEmail: '',
    jobUrl: '',
    isOnCampus: false,
    timeline: []
  });

  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [newResumeTitle, setNewResumeTitle] = useState('');
  const [newResumeTags, setNewResumeTags] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const descTextareaRef = useRef<HTMLTextAreaElement>(null);
  const [descTab, setDescTab] = useState<'write' | 'preview'>('write');

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      setFormData({
        company: '',
        role: '',
        status: 'Saved',
        notes: '',
        location: '',
        salary: '',
        resumeUsed: 'Pending',
        resumeId: undefined,
        dateApplied: today,
        isPriority: false,
        activityText: 'Just added',
        iconColor: 'blue',
        description: '',
        contactName: '',
        contactEmail: '',
        jobUrl: '',
        isOnCampus: false,
        timeline: [
          { date: today, title: 'Job Saved', description: 'Added to tracker.', completed: true }
        ]
      });
    }
    setUploadError(null);
    setIsUploading(false);
    setResumeFile(null);
    setNewResumeTitle('');
    setNewResumeTags('');
    setDescTab('write');
  }, [initialData, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setFormData(prev => ({ ...prev, [name]: val }));
  };

  const handleInsertFormat = (prefix: string, suffix: string = '') => {
    const textarea = descTextareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentVal = formData.description || '';
    const selected = currentVal.substring(start, end);

    let replacement = '';
    let newCursorPos = 0;

    if (selected) {
      replacement = `${prefix}${selected}${suffix}`;
      newCursorPos = start + replacement.length;
    } else {
      replacement = `${prefix}${suffix}`;
      newCursorPos = start + prefix.length;
    }

    const updated = currentVal.substring(0, start) + replacement + currentVal.substring(end);
    setFormData(prev => ({ ...prev, description: updated }));

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };

  const handleTimelineChange = (index: number, field: keyof JobTimelineEvent, value: any) => {
    setFormData(prev => {
      const timeline = [...(prev.timeline || [])];
      if (field === 'completed') {
        const isTurningOn = typeof value === 'boolean' ? value : !timeline[index].completed;
        const updatedTimeline = timeline.map((event, i) => {
          if (isTurningOn) {
            if (i <= index) return { ...event, completed: true };
          } else {
            if (i >= index) return { ...event, completed: false };
          }
          return event;
        });
        return { ...prev, timeline: updatedTimeline };
      }
      
      timeline[index] = { ...timeline[index], [field]: value };
      return { ...prev, timeline };
    });
  };

  const handleAddTimelineEvent = () => {
    setFormData(prev => ({
      ...prev,
      timeline: [...(prev.timeline || []), { date: '', title: '', description: '', completed: false }]
    }));
  };

  const handleRemoveTimelineEvent = (index: number) => {
    setFormData(prev => {
      const newTimeline = [...(prev.timeline || [])];
      newTimeline.splice(index, 1);
      return { ...prev, timeline: newTimeline };
    });
  };

  const handleDirectUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleDirectUploadChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setResumeFile(file);
    setNewResumeTitle(file.name.replace(/\.[^/.]+$/, ''));
    setNewResumeTags('');
  };

  const handleCancelFileSelection = () => {
    setResumeFile(null);
    setNewResumeTitle('');
    setNewResumeTags('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.company || !formData.role) return;
    setUploadError(null);

    let finalResumeId = formData.resumeId;
    let finalResumeUsed = formData.resumeUsed || 'Pending';

    // Upload to Cloudinary only when user submits the job application
    if (resumeFile) {
      try {
        setIsUploading(true);
        const uploaded = await uploadToCloudinary(resumeFile, 'manageme/resumes');
        
        const title = newResumeTitle.trim() || resumeFile.name.replace(/\.[^/.]+$/, '');
        const parsedTags = newResumeTags
          ? newResumeTags.split(',').map(t => t.trim()).filter(Boolean)
          : [];

        const newId = await addResume({
          title,
          pdfName: resumeFile.name,
          pdfUrl: uploaded.url,
          sourceName: '',
          sourceUrl: '',
          public_id: uploaded.public_id,
          tags: parsedTags,
          isFavorite: false,
          version: 'v1.0',
          fileSize: (resumeFile.size / 1024).toFixed(0) + ' KB'
        });

        finalResumeId = newId;
        finalResumeUsed = title;
      } catch (err: any) {
        console.error(err);
        setUploadError(err.message || 'Failed to upload new resume.');
        setIsUploading(false);
        return;
      } finally {
        setIsUploading(false);
      }
    }

    // Clean out empty stages where title, date, and description are all blank
    const cleanedTimeline = (formData.timeline || []).filter(
      (event) => (event.title || '').trim() !== '' || (event.date || '').trim() !== '' || (event.description || '').trim() !== ''
    );

    // Auto-assign icon color based on status if not strictly set, or just use selected
    let iconColor = formData.iconColor;
    if (formData.status === 'Saved') iconColor = 'purple';
    if (formData.status === 'Applied') iconColor = 'blue';
    if (formData.status === 'Interviewing') iconColor = 'yellow';
    if (formData.status === 'Offered') iconColor = 'green';
    if (formData.status === 'Rejected') iconColor = 'red';

    onSave({
      ...(formData as JobApplication),
      resumeId: finalResumeId,
      resumeUsed: finalResumeUsed,
      timeline: cleanedTimeline,
      iconColor: iconColor as any
    });
    onClose();
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={initialData ? 'Edit Application' : 'Add New Job'}
      maxWidth="1100px"
      footer={
        <div className={styles.actions}>
          <button type="button" onClick={onClose} className={styles.cancelBtn} disabled={isUploading}>Cancel</button>
          <button type="submit" form="job-form" className={styles.saveBtn} disabled={isUploading}>
            {isUploading ? 'Uploading Resume...' : initialData ? 'Save Changes' : 'Add Job'}
          </button>
        </div>
      }
    >
      {uploadError && (
        <div style={{ padding: '12px 16px', background: '#fee2e2', color: '#dc2626', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '16px', border: '1px solid #fecaca' }}>
          ⚠️ {uploadError}
        </div>
      )}
      <form id="job-form" onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.leftColumn}>
          {/* Basic Information */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>
              <Briefcase size={18} className={styles.sectionIcon} />
              Basic Information
            </h3>
            <div className={styles.formGroup}>
              <label>Company *</label>
              <div className={styles.inputWrapper}>
                <Building2 size={16} className={styles.inputIcon} />
                <input required type="text" name="company" value={formData.company} onChange={handleChange} placeholder="e.g. Google" className={styles.withIcon} />
              </div>
            </div>
            <div className={styles.formGroup}>
              <label>Role *</label>
              <div className={styles.inputWrapper}>
                <Briefcase size={16} className={styles.inputIcon} />
                <input required type="text" name="role" value={formData.role} onChange={handleChange} placeholder="e.g. Frontend Engineer" className={styles.withIcon} />
              </div>
            </div>
            <div className={styles.row}>
              <div className={styles.formGroup}>
                <label>Status</label>
                <select name="status" value={formData.status} onChange={handleChange}>
                  <option value="Saved">Saved</option>
                  <option value="Applied">Applied</option>
                  <option value="Interviewing">Interviewing</option>
                  <option value="Offered">Offered</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
              <div className={styles.formGroup}>
                <label>Location</label>
                <div className={styles.inputWrapper}>
                  <MapPin size={16} className={styles.inputIcon} />
                  <input type="text" name="location" value={formData.location} onChange={handleChange} placeholder="e.g. Remote" className={styles.withIcon} />
                </div>
              </div>
            </div>
          </div>

          {/* Resume Section */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>
              <FileText size={18} className={styles.sectionIcon} />
              Resume
            </h3>
            
            <input 
              type="file" 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              onChange={handleDirectUploadChange}
              accept=".pdf,.doc,.docx,.txt" 
            />

            <div className={styles.resumeContainer}>
              {/* If a new file is pending upload, display Title/Tags inputs and the file name */}
              {resumeFile && (
                <div className={styles.pendingUploadBlock}>
                  <div className={styles.pendingFileHeader}>
                    <span className={styles.pendingFileName}>📁 Ready to upload: {resumeFile.name}</span>
                    <button type="button" className={styles.cancelFileBtn} onClick={handleCancelFileSelection}>✕ Clear</button>
                  </div>
                  <div className={styles.pendingInputs}>
                    <div className={styles.formGroup} style={{ marginBottom: '12px' }}>
                      <label>Resume Title *</label>
                      <input 
                        type="text" 
                        value={newResumeTitle} 
                        onChange={(e) => setNewResumeTitle(e.target.value)} 
                        placeholder="e.g. Frontend Specialist" 
                        required 
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Tags (comma-separated, optional)</label>
                      <input 
                        type="text" 
                        value={newResumeTags} 
                        onChange={(e) => setNewResumeTags(e.target.value)} 
                        placeholder="e.g. React, Next.js, Senior" 
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className={styles.resumeInfoBlock}>
                <FileText size={16} className={styles.resumeInfoIcon} />
                <span className={styles.resumeStatusText}>
                  {resumeFile 
                    ? `Queued: ${newResumeTitle || resumeFile.name}`
                    : (formData.resumeUsed && formData.resumeUsed !== 'Pending' 
                      ? `Linked: ${formData.resumeUsed}` 
                      : 'No resume selected')}
                </span>
              </div>

              <div className={styles.resumeActionsGroup}>
                <button 
                  type="button" 
                  className={styles.resumeActionBtn} 
                  onClick={() => {
                    handleCancelFileSelection(); // Clear pending if selecting existing
                    setIsSelectorOpen(true);
                  }}
                  disabled={isUploading}
                >
                  <Search size={14} />
                  <span>Select Resume</span>
                </button>
                <button 
                  type="button" 
                  className={styles.resumeActionBtn} 
                  onClick={handleDirectUploadClick}
                  disabled={isUploading}
                >
                  <Upload size={14} />
                  <span>{isUploading ? 'Uploading...' : 'Upload New'}</span>
                </button>
              </div>
            </div>

            <ResumeSelectorModal
              isOpen={isSelectorOpen}
              onClose={() => setIsSelectorOpen(false)}
              selectedResumeId={formData.resumeId}
              onSelect={(id, title) => setFormData(prev => ({ ...prev, resumeId: id, resumeUsed: title }))}
            />
          </div>

          {/* Timeline Section */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>
              <CheckCircle size={18} className={styles.sectionIcon} />
              Timeline
            </h3>
            
            <div className={styles.timeline}>
              {formData.timeline?.map((event, index) => (
                <div key={index} className={styles.timelineItem}>
                  <button 
                    type="button"
                    className={styles.removeStageBtn}
                    onClick={() => handleRemoveTimelineEvent(index)}
                    title="Remove stage"
                  >
                    <Minus size={12} strokeWidth={3} />
                  </button>
                  <div className={styles.timelineLeft}>
                    <div 
                      className={`${styles.timelineDot} ${event.completed ? styles.dotCompleted : ''}`}
                      onClick={() => handleTimelineChange(index, 'completed', !event.completed)}
                    >
                      {event.completed && <CheckCircle size={10} />}
                    </div>
                    {/* Always render a line if not last, or even if last to connect to the "Add" button */}
                    <div className={styles.timelineLine} />
                  </div>
                  <div className={styles.timelineContent}>
                    <input 
                      type="text" 
                      className={styles.timelineDateInput} 
                      value={event.date} 
                      onChange={(e) => handleTimelineChange(index, 'date', e.target.value)}
                      placeholder="Date (e.g. Oct 15 or TBD)"
                    />
                    <input 
                      type="text" 
                      className={styles.timelineTitleInput} 
                      value={event.title} 
                      onChange={(e) => handleTimelineChange(index, 'title', e.target.value)}
                      placeholder="Stage Title"
                    />
                    <textarea 
                      className={styles.timelineDescInput} 
                      value={event.description} 
                      onChange={(e) => handleTimelineChange(index, 'description', e.target.value)}
                      placeholder="Description/Notes"
                      rows={2}
                    />
                  </div>
                </div>
              ))}
              
              <div className={styles.timelineItem}>
                <div className={styles.timelineLeft}>
                  <div className={styles.timelineDot} style={{ borderColor: 'transparent', background: 'transparent' }}>
                    <Plus size={16} className={styles.sectionIcon} />
                  </div>
                </div>
                <div className={styles.timelineContent} style={{ paddingBottom: 0 }}>
                  <button type="button" className={styles.addStageBtn} onClick={handleAddTimelineEvent}>
                    Add Timeline Stage
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.rightColumn}>
          {/* Job Details */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>
              <AlignLeft size={18} className={styles.sectionIcon} />
              Job Details
            </h3>
            <div className={styles.row}>
              <div className={styles.formGroup}>
                <label>Salary</label>
                <div className={styles.inputWrapper}>
                  <Banknote size={16} className={styles.inputIcon} />
                  <input type="text" name="salary" value={formData.salary} onChange={handleChange} placeholder="e.g. $150k or ₹15LPA" className={styles.withIcon} />
                </div>
              </div>
              <div className={styles.formGroup}>
                <label>Date Applied</label>
                <div className={styles.inputWrapper}>
                  <Calendar size={16} className={styles.inputIcon} />
                  <input type="text" name="dateApplied" value={formData.dateApplied} onChange={handleChange} placeholder="e.g. Oct 24" className={styles.withIcon} />
                </div>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>Job URL</label>
              <div className={styles.inputWrapper}>
                <Link2 size={16} className={styles.inputIcon} />
                <input type="url" name="jobUrl" value={formData.jobUrl} onChange={handleChange} placeholder="https://..." className={styles.withIcon} />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>Full Description</label>
              <div className={styles.descContainer}>
                <div className={styles.descTopBar}>
                  <div className={styles.descTabs}>
                    <button
                      type="button"
                      className={`${styles.descTabBtn} ${descTab === 'write' ? styles.descTabActive : ''}`}
                      onClick={() => setDescTab('write')}
                    >
                      <PenLine size={13} />
                      <span>Write</span>
                    </button>
                    <button
                      type="button"
                      className={`${styles.descTabBtn} ${descTab === 'preview' ? styles.descTabActive : ''}`}
                      onClick={() => setDescTab('preview')}
                    >
                      <Eye size={13} />
                      <span>Preview</span>
                    </button>
                  </div>

                  {descTab === 'write' && (
                    <div className={styles.descToolbar}>
                      <button
                        type="button"
                        className={styles.descToolBtn}
                        onClick={() => handleInsertFormat('**', '**')}
                        title="Bold (**text**)"
                      >
                        <Bold size={13} />
                      </button>
                      <button
                        type="button"
                        className={styles.descToolBtn}
                        onClick={() => handleInsertFormat('*', '*')}
                        title="Italic (*text*)"
                      >
                        <Italic size={13} />
                      </button>
                      <button
                        type="button"
                        className={styles.descToolBtn}
                        onClick={() => handleInsertFormat('\n### ', '')}
                        title="Heading (### Title)"
                      >
                        <Heading size={13} />
                      </button>
                      <button
                        type="button"
                        className={styles.descToolBtn}
                        onClick={() => handleInsertFormat('\n• ', '')}
                        title="Bullet list (• Item)"
                      >
                        <List size={13} />
                      </button>
                      <button
                        type="button"
                        className={styles.descToolBtn}
                        onClick={() => handleInsertFormat('\n1. ', '')}
                        title="Numbered list (1. Item)"
                      >
                        <ListOrdered size={13} />
                      </button>
                    </div>
                  )}
                </div>

                {descTab === 'write' ? (
                  <textarea
                    ref={descTextareaRef}
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Paste or type job description here... Bullet points (•, -), headings, bold text, and paragraphs will be formatted cleanly."
                    rows={8}
                    className={styles.descTextarea}
                  />
                ) : (
                  <div className={styles.descPreviewBox}>
                    <JobDescription content={formData.description} />
                  </div>
                )}
              </div>
              <span className={styles.descHint}>
                💡 Supports bullet points (•, -), section headers, Markdown (**bold**, *italic*), and links. Formatting is preserved after saving.
              </span>
            </div>
          </div>

          {/* Contact Person */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>
              <User size={18} className={styles.sectionIcon} />
              Contact Person
            </h3>
            <div className={styles.row}>
              <div className={styles.formGroup}>
                <label>Name</label>
                <div className={styles.inputWrapper}>
                  <User size={16} className={styles.inputIcon} />
                  <input type="text" name="contactName" value={formData.contactName} onChange={handleChange} placeholder="e.g. Jane Doe" className={styles.withIcon} />
                </div>
              </div>
              <div className={styles.formGroup}>
                <label>Email</label>
                <div className={styles.inputWrapper}>
                  <Mail size={16} className={styles.inputIcon} />
                  <input type="email" name="contactEmail" value={formData.contactEmail} onChange={handleChange} placeholder="jane@company.com" className={styles.withIcon} />
                </div>
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>
              <Star size={18} className={styles.sectionIcon} />
              Additional Info
            </h3>
            <div className={styles.formGroup}>
              <label>Notes</label>
              <textarea name="notes" value={formData.notes} onChange={handleChange} placeholder="Any important details, interview questions, etc..." rows={3} />
            </div>

            <label className={styles.toggleWrapper}>
              <div className={styles.toggleText}>
                <span className={styles.toggleTitle}>Mark as Priority</span>
                <span className={styles.toggleSubtitle}>Highlight this job in your tracker</span>
              </div>
              <div className={styles.toggleSwitch}>
                <input type="checkbox" name="isPriority" checked={formData.isPriority} onChange={handleChange} className={styles.toggleInput} />
                <span className={styles.toggleSlider}></span>
              </div>
            </label>

            <label className={styles.toggleWrapper}>
              <div className={styles.toggleText}>
                <span className={styles.toggleTitle}>On-Campus Application</span>
                <span className={styles.toggleSubtitle}>Tick if applied through university placements</span>
              </div>
              <div className={styles.toggleSwitch}>
                <input type="checkbox" name="isOnCampus" checked={formData.isOnCampus} onChange={handleChange} className={styles.toggleInput} />
                <span className={styles.toggleSlider}></span>
              </div>
            </label>
          </div>
        </div>
      </form>
    </Modal>
  );
};
