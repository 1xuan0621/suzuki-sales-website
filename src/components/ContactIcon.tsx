const paths = {
  line: <><path d="M21 11c0 4.4-4 8-9 8h-1l-4 3v-4C4.1 16.7 3 14 3 11c0-4.4 4-8 9-8s9 3.6 9 8Z" /><path d="M8 10h8M8 13h5" /></>,
  phone: <path d="m7 3 3 5-2 2c1.3 2.6 3.4 4.7 6 6l2-2 5 3-1 4C10.6 21 3 13.4 3 4l4-1Z" />,
  location: <><path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  inquiry: <><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" /><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" strokeWidth="2.4" /></>,
};

export default function ContactIcon({ type, className = "h-5 w-5 shrink-0" }: { type: keyof typeof paths; className?: string }) {
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {paths[type]}
  </svg>;
}
