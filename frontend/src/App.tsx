import { useEffect, useState } from 'react';

export default function App() {
  const [status, setStatus] = useState('...');

  useEffect(() => {
    fetch('http://localhost:3000/api/health')
      .then((r) => r.json())
      .then((d) => setStatus(d.status))
      .catch(() => setStatus('erreur'));
  }, []);

  return <h1>TaskFlow — API : {status}</h1>;
}