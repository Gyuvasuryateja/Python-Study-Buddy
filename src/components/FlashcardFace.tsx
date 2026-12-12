interface FlashcardFaceProps {
  content: string;
}

export function FlashcardFace({ content }: FlashcardFaceProps) {
  const parts = content.split(/(```[a-zA-Z0-9_-]*[ \t]*\r?\n[\s\S]*?```)/g).filter(Boolean);

  return (
    <div className="w-full max-w-2xl mx-auto space-y-3 text-left">
      {parts.map((part, idx) => {
        if (part.startsWith('```')) {
          const code = part
            .replace(/^```[a-zA-Z0-9_-]*[ \t]*\r?\n?/, '')
            .replace(/\r?\n?```$/, '')
            .trimEnd();
          return (
            <pre
              key={idx}
              className="w-full p-4 bg-slate-900 text-slate-100 rounded-md overflow-x-auto text-xs font-mono leading-relaxed"
            >
              <code>{code}</code>
            </pre>
          );
        }

        const trimmed = part.trim();
        if (!trimmed) return null;

        return (
          <p
            key={idx}
            className="text-sm font-medium text-slate-900 leading-relaxed whitespace-pre-wrap"
          >
            {trimmed}
          </p>
        );
      })}
    </div>
  );
}
