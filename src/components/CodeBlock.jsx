import React, { useState, useEffect, useRef } from 'react';
import { copyToClipboard } from '../utils/index.js';
import { useToast } from '../context/ToastContext.jsx';
import './CodeBlock.css';

const CodeBlock = ({ code, language = '' }) => {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [highlighted, setHighlighted] = useState('');
  const codeRef = useRef(null);

  useEffect(() => {
    // Dynamically import highlight.js to avoid blocking
    import('highlight.js').then((hljs) => {
      const hljsDefault = hljs.default;
      try {
        if (language && hljsDefault.getLanguage(language)) {
          const result = hljsDefault.highlight(code, { language });
          setHighlighted(result.value);
        } else {
          const result = hljsDefault.highlightAuto(code);
          setHighlighted(result.value);
        }
      } catch {
        setHighlighted(code);
      }
    });
  }, [code, language]);

  const handleCopy = async () => {
    try {
      await copyToClipboard(code);
      setCopied(true);
      toast.success('Code copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy code.');
    }
  };

  const displayLang = language || 'plaintext';

  return (
    <div className="code-block">
      <div className="code-block__header">
        <span className="code-block__lang">{displayLang}</span>
        <button
          className="code-block__copy btn btn-ghost btn-sm"
          onClick={handleCopy}
          aria-label="Copy code"
        >
          {copied ? (
            <>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Copied
            </>
          ) : (
            <>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
              </svg>
              Copy
            </>
          )}
        </button>
      </div>
      <div className="code-block__body">
        <pre>
          <code
            ref={codeRef}
            className={`hljs ${language ? `language-${language}` : ''}`}
            dangerouslySetInnerHTML={highlighted ? { __html: highlighted } : undefined}
          >
            {!highlighted ? code : undefined}
          </code>
        </pre>
      </div>
    </div>
  );
};

export default CodeBlock;
