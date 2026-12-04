const strokePaths = {
  line: <><path d="M21 11c0 4.4-4 8-9 8h-1l-4 3v-4C4.1 16.7 3 14 3 11c0-4.4 4-8 9-8s9 3.6 9 8Z" /><path d="M8 10h8M8 13h5" /></>,
  phone: <path d="m7 3 3 5-2 2c1.3 2.6 3.4 4.7 6 6l2-2 5 3-1 4C10.6 21 3 13.4 3 4l4-1Z" />,
  location: <><path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  inquiry: <><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" /><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" strokeWidth="2.4" /></>,
};

const fillPaths = {
  facebook: <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3Z" />,
  threads: <path d="M15.4 11.4c-.1-.1-.2-.1-.3-.2-.2-2.2-1.4-3.5-3.6-3.5-1.3 0-2.4.6-3 1.5l1.5 1c.4-.6 1-.9 1.6-.9.9 0 1.5.4 1.7 1.3-.6-.1-1.3-.1-2-.1-2.1.1-3.5 1.3-3.4 3.1.1 1.7 1.4 2.8 3.2 2.7 1.5-.1 2.4-.7 3-1.8.4-.7.6-1.5.6-2.4.7.4 1.2 1.1 1.2 2 0 1.7-1.4 3.1-3.7 3.1-2.8 0-4.8-1.9-4.8-5.1 0-3.3 2-5.3 4.9-5.3 1.9 0 3.4.8 4.2 2.2l1.6-1C17.1 5.1 15 4 12.3 4 8.3 4 5.5 6.8 5.5 11.2c0 4.3 2.8 7 6.8 7 3.5 0 5.7-2.2 5.7-5 0-1.9-.9-3.3-2.6-4.1v2.3Zm-3.6 3.5c-.9.1-1.6-.4-1.7-1.1 0-.8.6-1.3 1.7-1.4.6 0 1.2 0 1.7.2-.1 1.5-.7 2.2-1.7 2.3Z" />,
};

export type ContactIconType = keyof typeof strokePaths | keyof typeof fillPaths;

export default function ContactIcon({ type, className = "h-5 w-5 shrink-0" }: { type: ContactIconType; className?: string }) {
  if (type in fillPaths) {
    return <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className={className} fill="currentColor">
      {fillPaths[type as keyof typeof fillPaths]}
    </svg>;
  }
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {strokePaths[type as keyof typeof strokePaths]}
  </svg>;
}
