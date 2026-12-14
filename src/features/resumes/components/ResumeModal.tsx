'use client';

import React, { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/Modal';
import { ResumeItem } from '@/features/resumes/data/mockResumes';
import { uploadToCloudinary } from '@/lib/cloudinary/client';
import { usePlan } from '@/features/plans/context/PlanContext';
import { useResumes } from '@/features/resumes/context/ResumesContext';
import { FileText, Tag, Upload, Layers, FileCode } from 'lucide-react';
import styles from './ResumeModal.module.css';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (resume: Omit<ResumeItem, 'id' | 'dateAdded' | 'usageCount' | 'linkedJobIds'> | ResumeItem) => void;
  initialData?: ResumeItem;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData
}) => {
  const [title, setTitle] = useState('');
  const [version, setVersion] = useState('v1.0');
  const [tagsInput, setTagsInput] = useState('');
  
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);

  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { canAddMoreResumes, resumeLimit } = usePlan();
  const { resumes } = useResumes();

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      setVersion(initialData.version);
      setTagsInput(initialData.tags.join(', '));
    } else {
      setTitle('');
      setVersion('v1.0');
      setTagsInput('');
      setPdfFile(null);
      setSourceFile(null);
    }
    setErrorMsg(null);
    setIsUploading(false);
  }, [initialData, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!initialData && !canAddMoreResumes(resumes.length)) {
      setErrorMsg(`Maximum limit of ${resumeLimit} resumes reached. Please remove an older resume to upload a new one.`);
      return;
    }

    if (!title.trim()) {
      setErrorMsg('Please enter a title for the resume.');
      return;
    }

    const MAX_FILE_SIZE = 1024 * 1024; // 1MB

    if (!initialData && !pdfFile) {
      setErrorMsg('Please select a PDF resume file (max 1MB).');
      return;
    }

    if (pdfFile && pdfFile.size > MAX_FILE_SIZE) {
      setErrorMsg('PDF resume exceeds the 1MB file limit. Please select a smaller PDF.');
      return;
    }

    if (sourceFile && sourceFile.size > MAX_FILE_SIZE) {
      setErrorMsg('Source file exceeds the 1MB file limit. Please select a smaller file.');
      return;
    }

    setErrorMsg(null);
    setIsUploading(true);

    try {
      let pdfUrl = initialData?.pdfUrl || '';
      let pdfName = initialData?.pdfName || pdfFile?.name || 'Resume.pdf';
      let fileSize = initialData?.fileSize || '350 KB';
      let publicId = initialData?.public_id || '';

      let sourceUrl = initialData?.sourceUrl || '';
      let sourceName = initialData?.sourceName || sourceFile?.name || '';

      // Upload PDF to Cloudinary if new file selected (FIRST STEP before DB save)
      if (pdfFile) {
        const pdfUploaded = await uploadToCloudinary(pdfFile, 'manageme/resumes');
        pdfUrl = pdfUploaded.url;
        publicId = pdfUploaded.public_id;
        pdfName = pdfFile.name;
        fileSize = `${Math.round(pdfFile.size / 1024)} KB`;
      }

      // Upload Source file to Cloudinary if selected
      if (sourceFile) {
        const sourceUploaded = await uploadToCloudinary(sourceFile, 'manageme/resumes');
        sourceUrl = sourceUploaded.url;
        sourceName = sourceFile.name;
      }

      const parsedTags = tagsInput
        .split(',')
        .map(t => t.trim().replace(/^#/, ''))
        .filter(Boolean);

      if (initialData) {
        onSave({
          ...initialData,
          title,
          version,
          tags: parsedTags,
          pdfName,
          pdfUrl,
          public_id: publicId,
          fileSize,
          sourceName: sourceName || initialData.sourceName,
          sourceUrl: sourceUrl || initialData.sourceUrl
        });
      } else {
        onSave({
          title,
          version,
          tags: parsedTags.length > 0 ? parsedTags : ['General'],
          pdfName,
          pdfUrl,
          public_id: publicId,
          fileSize,
          sourceName,
          sourceUrl
        });
      }

      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to process resume files.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Resume Details' : 'Upload New Resume'}
      maxWidth="550px"
      footer={
        <div className={styles.actions}>
          <button type="button" onClick={onClose} className={styles.cancelBtn} disabled={isUploading}>
            Cancel
          </button>
          <button type="submit" form="resume-form" className={styles.saveBtn} disabled={isUploading}>
            {isUploading ? 'Uploading...' : initialData ? 'Save Changes' : 'Upload Resume'}
          </button>
        </div>
      }
    >
      <form id="resume-form" onSubmit={handleSubmit} className={styles.form}>
        {errorMsg && <div className={styles.errorAlert}>⚠️ {errorMsg}</div>}

        {/* Title */}
        <div className={styles.formGroup}>
          <label>Resume Title *</label>
          <div className={styles.inputWrapper}>
            <FileText size={16} className={styles.inputIcon} />
            <input
              required
              type="text"
              placeholder="e.g. Frontend Senior Specialist"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
          </div>
        </div>

        <div className={styles.row}>
          {/* Version */}
          <div className={styles.formGroup}>
            <label>Version Tag</label>
            <div className={styles.inputWrapper}>
              <Tag size={16} className={styles.inputIcon} />
              <input
                type="text"
                placeholder="e.g. v4.2 or 2026-Variant"
                value={version}
                onChange={e => setVersion(e.target.value)}
              />
            </div>
          </div>

          {/* Tags */}
          <div className={styles.formGroup}>
            <label>Tags (Comma separated)</label>
            <div className={styles.inputWrapper}>
              <Tag size={16} className={styles.inputIcon} />
              <input
                type="text"
                placeholder="Frontend, React, TypeScript"
                value={tagsInput}
                onChange={e => setTagsInput(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* PDF File Upload */}
        <div className={styles.formGroup}>
          <label>Compiled PDF File (Max 1MB) {!initialData && '*'}</label>
          <div className={styles.fileInputWrapper}>
            <input
              type="file"
              id="pdf-upload"
              accept=".pdf"
              className={styles.fileInput}
              onChange={e => setPdfFile(e.target.files?.[0] || null)}
            />
            <label htmlFor="pdf-upload" className={styles.fileLabel}>
              <Upload size={24} color="var(--brand-color)" />
              <span>{pdfFile ? pdfFile.name : initialData?.pdfName ? `Replace ${initialData.pdfName}` : 'Click to browse PDF file'}</span>
              <span style={{ fontSize: '0.72rem', opacity: 0.7 }}>Accepts .pdf files up to 1MB</span>
            </label>
          </div>
        </div>

        {/* Source File Upload (LaTeX / Word) */}
        <div className={styles.formGroup}>
          <label>Raw Source File (Optional: .tex or .docx, Max 1MB)</label>
          <div className={styles.fileInputWrapper}>
            <input
              type="file"
              id="source-upload"
              accept=".tex,.docx,.doc,.txt"
              className={styles.fileInput}
              onChange={e => setSourceFile(e.target.files?.[0] || null)}
            />
            <label htmlFor="source-upload" className={styles.fileLabel}>
              <FileCode size={24} color="#6b7280" />
              <span>{sourceFile ? sourceFile.name : initialData?.sourceName ? `Replace ${initialData.sourceName}` : 'Click to browse raw source file'}</span>
              <span style={{ fontSize: '0.72rem', opacity: 0.7 }}>Accepts LaTeX (.tex) or Word (.docx) up to 1MB</span>
            </label>
          </div>
        </div>
      </form>
    </Modal>
  );
};
