'use client';
import { useState } from 'react';
export default function Copy({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return <button type="button" onClick={() => navigator.clipboard.writeText(text).then(() => setDone(true))}>{done ? 'Copied' : 'Copy payment ID'}</button>;
}
