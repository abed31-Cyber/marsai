import React, { createContext, useContext, useRef } from 'react';

const ScrollContext = createContext();

export function useScrollContext() {
  return useContext(ScrollContext);
}

export function ScrollProvider({ children }) {
  const agendaRef = useRef(null);
  const juryRef = useRef(null);

  const scrollToAgenda = () => {
    if (agendaRef.current) {
      agendaRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (agendaRef.current.triggerAnimation) {
        agendaRef.current.triggerAnimation();
      }
    }
  };

  const scrollToJury = () => {
    if (juryRef.current) {
      juryRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <ScrollContext.Provider value={{ agendaRef, scrollToAgenda, juryRef, scrollToJury }}>
      {children}
    </ScrollContext.Provider>
  );
}
