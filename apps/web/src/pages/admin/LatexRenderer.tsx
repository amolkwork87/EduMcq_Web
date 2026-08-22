import React, { useEffect, useRef } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface LatexRendererProps {
  content: string;
  className?: string;
  displayMode?: boolean;
  throwOnError?: boolean;
  errorColor?: string;
  maxLength?: number;
}

/**
 * Renders LaTeX content using KaTeX
 * Supports:
 * - Inline math: $...$
 * - Display math: $$...$$
 * - Plain text (passthrough)
 */
const LatexRenderer: React.FC<LatexRendererProps> = ({
  content,
  className = '',
  displayMode = false,
  throwOnError = false,
  errorColor = '#cc0000',
  maxLength,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Render LaTeX to HTML
  const renderLatex = (text: string): string => {
    if (!text) return '';

    try {
      let result = text;

      // Handle display math $$...$$
      result = result.replace(/\$\$(.*?)\$\$/gs, (_, math) => {
        try {
          return katex.renderToString(math, {
            displayMode: true,
            throwOnError,
            errorColor,
          });
        } catch (err) {
          console.warn('KaTeX display math error:', err);
          return `$$${math}$$`;
        }
      });

      // Handle inline math $...$
      result = result.replace(/\$(.*?)\$/g, (_, math) => {
        try {
          return katex.renderToString(math, {
            displayMode: false,
            throwOnError,
            errorColor,
          });
        } catch (err) {
          console.warn('KaTeX inline math error:', err);
          return `$${math}$`;
        }
      });

      // Handle plain text (newlines to <br>)
      result = result.replace(/\n/g, '<br />');

      return result;
    } catch (err) {
      console.error('LaTeX rendering error:', err);
      return text;
    }
  };

  // Handle content truncation
  const getDisplayContent = (text: string): string => {
    if (!text) return '';
    if (maxLength && text.length > maxLength) {
      return text.substring(0, maxLength) + '…';
    }
    return text;
  };

  // Render on mount and when content changes
  useEffect(() => {
    if (containerRef.current && content) {
      const displayContent = getDisplayContent(content);
      const html = renderLatex(displayContent);
      containerRef.current.innerHTML = html;
    }
  }, [content, maxLength, throwOnError, errorColor]);

  // If content is empty, show nothing
  if (!content) {
    return null;
  }

  // If content has no LaTeX, render as plain text
  const hasLatex = content.includes('$');
  if (!hasLatex) {
    const displayContent = getDisplayContent(content);
    return (
      <span className={`latex-renderer plain-text ${className}`}>
        {displayContent}
      </span>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`latex-renderer ${displayMode ? 'display-mode' : 'inline-mode'} ${className}`}
      data-content={content}
    />
  );
};

// Memoized version for performance
export const MemoizedLatexRenderer = React.memo(LatexRenderer);

export default LatexRenderer;