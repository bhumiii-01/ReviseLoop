import { useEffect, useRef } from 'react';

// The native <dialog> element handles focus and the Escape key for us.
export default function Modal({ onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog ref={ref} onClose={onClose}>
      <button className="close" aria-label="Close" onClick={onClose}>✕</button>
      {children}
    </dialog>
  );
}
