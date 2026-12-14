import React from 'react';
import styles from './JobDescription.module.css';

interface JobDescriptionProps {
  content?: string | null;
  className?: string;
}

type InlineToken =
  | { type: 'text'; value: string }
  | { type: 'bold'; value: string }
  | { type: 'italic'; value: string }
  | { type: 'code'; value: string }
  | { type: 'link'; text: string; url: string }
  | { type: 'url'; url: string };

type Block =
  | { type: 'heading'; level: number; text: string }
  | { type: 'sectionHeader'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'paragraph'; text: string };

function tokenizeInline(text: string): InlineToken[] {
  // Matches markdown links [text](url), raw urls, bold **text**, italic *text*, code `code`
  const regex = /(\[(.*?)\]\((https?:\/\/[^\s)]+)\))|(https?:\/\/[^\s<]+)|(\*\*(.*?)\*\*)|(\*(.*?)\*)|(`([^`]+)`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const tokens: InlineToken[] = [];

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }

    if (match[1]) {
      // [text](url)
      tokens.push({ type: 'link', text: match[2], url: match[3] });
    } else if (match[4]) {
      // raw URL
      tokens.push({ type: 'url', url: match[4] });
    } else if (match[5]) {
      // **bold**
      tokens.push({ type: 'bold', value: match[6] });
    } else if (match[7]) {
      // *italic*
      tokens.push({ type: 'italic', value: match[8] });
    } else if (match[9]) {
      // `code`
      tokens.push({ type: 'code', value: match[10] });
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return tokens;
}

function renderInline(text: string): React.ReactNode {
  const tokens = tokenizeInline(text);
  if (tokens.length === 1 && tokens[0].type === 'text') {
    return tokens[0].value;
  }

  return tokens.map((tok, i) => {
    switch (tok.type) {
      case 'bold':
        return <strong key={i} className={styles.bold}>{tok.value}</strong>;
      case 'italic':
        return <em key={i} className={styles.italic}>{tok.value}</em>;
      case 'code':
        return <code key={i} className={styles.code}>{tok.value}</code>;
      case 'link':
        return (
          <a key={i} href={tok.url} target="_blank" rel="noopener noreferrer" className={styles.link}>
            {tok.text || tok.url}
          </a>
        );
      case 'url':
        return (
          <a key={i} href={tok.url} target="_blank" rel="noopener noreferrer" className={styles.link}>
            {tok.url}
          </a>
        );
      default:
        return <React.Fragment key={i}>{tok.value}</React.Fragment>;
    }
  });
}

function parseBlocks(content: string): Block[] {
  const lines = content.split(/\r?\n/);
  const blocks: Block[] = [];
  let currentList: { type: 'ul' | 'ol'; items: string[] } | null = null;

  function flushList() {
    if (currentList) {
      blocks.push(currentList);
      currentList = null;
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      flushList();
      continue;
    }

    // Heading: # H1, ## H2, ### H3, #### H4
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      flushList();
      blocks.push({ type: 'heading', level: headingMatch[1].length, text: headingMatch[2] });
      continue;
    }

    // Bullet list item: •, -, *, ▪, ▫, ✓
    const bulletMatch = trimmed.match(/^([•\-\*▪▫✓])\s*(.+)$/);
    if (bulletMatch) {
      if (!currentList || currentList.type !== 'ul') {
        flushList();
        currentList = { type: 'ul', items: [] };
      }
      currentList.items.push(bulletMatch[2]);
      continue;
    }

    // Numbered list item: 1., 2), etc.
    const numMatch = trimmed.match(/^(\d+[\.\)])\s*(.+)$/);
    if (numMatch) {
      if (!currentList || currentList.type !== 'ol') {
        flushList();
        currentList = { type: 'ol', items: [] };
      }
      currentList.items.push(numMatch[2]);
      continue;
    }

    // Section header heuristic: lines ending with : that are relatively short (e.g. 'Responsibilities:', 'Key Requirements:')
    if (trimmed.endsWith(':') && trimmed.length < 70 && !trimmed.includes('.')) {
      flushList();
      blocks.push({ type: 'sectionHeader', text: trimmed });
      continue;
    }

    // Regular paragraph line
    flushList();
    blocks.push({ type: 'paragraph', text: rawLine });
  }

  flushList();
  return blocks;
}

export const JobDescription: React.FC<JobDescriptionProps> = ({ content, className }) => {
  if (!content || !content.trim()) {
    return <p className={styles.emptyState}>No job description provided.</p>;
  }

  const blocks = parseBlocks(content);

  return (
    <div className={`${styles.container} ${className || ''}`}>
      {blocks.map((block, idx) => {
        switch (block.type) {
          case 'heading': {
            const Tag = block.level === 1 ? 'h2' : block.level === 2 ? 'h3' : 'h4';
            const headingClass =
              block.level === 1
                ? styles.heading1
                : block.level === 2
                ? styles.heading2
                : styles.heading3;
            return (
              <Tag key={idx} className={headingClass}>
                {renderInline(block.text)}
              </Tag>
            );
          }
          case 'sectionHeader':
            return (
              <h4 key={idx} className={styles.sectionHeader}>
                {renderInline(block.text)}
              </h4>
            );
          case 'ul':
            return (
              <ul key={idx} className={styles.bulletList}>
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx} className={styles.listItem}>
                    {renderInline(item)}
                  </li>
                ))}
              </ul>
            );
          case 'ol':
            return (
              <ol key={idx} className={styles.numberedList}>
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx} className={styles.listItem}>
                    {renderInline(item)}
                  </li>
                ))}
              </ol>
            );
          case 'paragraph':
            return (
              <p key={idx} className={styles.paragraph}>
                {renderInline(block.text)}
              </p>
            );
          default:
            return null;
        }
      })}
    </div>
  );
};
