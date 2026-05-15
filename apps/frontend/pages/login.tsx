import React, { useState } from 'react';
import { auth } from '../lib/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setMessage('Signed in');
    } catch (err: any) {
      setMessage(err.message || 'Error');
    }
  }

  async function register(e: React.FormEvent) {
    e.preventDefault();
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      setMessage('Account created');
    } catch (err: any) {
      setMessage(err.message || 'Error');
    }
  }

  return (
    <main style={{padding:40,fontFamily:'sans-serif'}}>
      <h1>Login</h1>
      <form onSubmit={signIn} style={{display:'grid',gap:8,maxWidth:360}}>
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="email" />
        <input value={password} onChange={e=>setPassword(e.target.value)} placeholder="password" type="password" />
        <div style={{display:'flex',gap:8}}>
          <button type="submit">Sign in</button>
          <button onClick={register}>Register</button>
        </div>
      </form>
      <p>{message}</p>
    </main>
  );
}
