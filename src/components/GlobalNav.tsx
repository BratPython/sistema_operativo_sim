// src/components/GlobalNav.tsx
import React from 'react';
import './GlobalNav.css'; // Crearemos este archivo de estilos

interface GlobalNavProps {
  onHomeClick: () => void; // La función que se llamará al hacer clic
}

export function GlobalNav({ onHomeClick }: GlobalNavProps) {
  return (
    <nav className="global-nav">
      <button className="home-button" onClick={onHomeClick} />
    </nav>
  );
}