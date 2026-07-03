import React, { useMemo } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import CodeBlock from './CodeBlock.jsx';
import './MarkdownRenderer.css';

// Configure marked with custom renderer
const createRenderer = () => {
  const renderer = new marked.Renderer();

  // Tables
  renderer.table = (header, body) =>
    `<div class="md-table-wrap"><table class="md-table"><thead>${header}</thead><tbody>${body}</tbody></table></div>`;

  // Blockquotes
  renderer.blockquote = (quote) =>
    `<blockquote class="md-blockquote">${quote}</blockquote>`;

  // Horizontal rules
  renderer.hr = () => `<hr class="md-hr"/>`;

  return renderer;
};

/**
 * Parses markdown and extracts code blocks for React rendering.
 * Other HTML is sanitized and rendered via dangerouslySetInnerHTML.
 */
const parseMarkdownParts = (raw) => {
  const codeBlockRegex = /```(\w*)\n?([\s\S]*?)```/g;
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(raw)) !== null) {
    // Text before code block
    if (match.index > lastIndex) {
      parts.push({ type: 'markdown', content: raw.slice(lastIndex, match.index) });
    }

    // Code block
    parts.push({
      type: 'code',
      language: match[1] || '',
      content: match[2].trim(),
    });

    lastIndex = match.index + match[0].length;
  }

  // Remaining text
  if (lastIndex < raw.length) {
    parts.push({ type: 'markdown', content: raw.slice(lastIndex) });
  }

  if (parts.length === 0) {
    parts.push({ type: 'markdown', content: raw });
  }

  return parts;
};

const renderer = createRenderer();
marked.use({
  renderer,
  gfm: true,
  breaks: true,
});

const MarkdownRenderer = ({ content }) => {
  const parts = useMemo(() => parseMarkdownParts(content || ''), [content]);

  return (
    <div className="markdown">
      {parts.map((part, idx) => {
        if (part.type === 'code') {
          return <CodeBlock key={idx} code={part.content} language={part.language} />;
        }

        if (!part.content.trim()) return null;

        const html = DOMPurify.sanitize(marked.parse(part.content), {
          ALLOWED_TAGS: [
            'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'del',
            'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
            'ul', 'ol', 'li',
            'a', 'img',
            'table', 'thead', 'tbody', 'tr', 'th', 'td',
            'blockquote', 'hr',
            'code', 'pre',
            'div', 'span',
          ],
          ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'class', 'target', 'rel'],
        });

        return (
          <div
            key={idx}
            className="markdown__block"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      })}
    </div>
  );
};

export default MarkdownRenderer;
