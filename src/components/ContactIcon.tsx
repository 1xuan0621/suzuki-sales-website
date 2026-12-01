const paths = {
  line: <><path d="M21 11c0 4.4-4 8-9 8h-1l-4 3v-4C4.1 16.7 3 14 3 11c0-4.4 4-8 9-8s9 3.6 9 8Z" /><path d="M8 10h8M8 13h5" /></>,
  phone: <path d="m7 3 3 5-2 2c1.3 2.6 3.4 4.7 6 6l2-2 5 3-1 4C10.6 21 3 13.4 3 4l4-1Z" />,
  location: <><path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
};

export default function ContactIcon({ type }: { type: keyof typeof paths }) {
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {paths[type]}
  </svg>;
}
