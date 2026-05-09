import { Info, CheckCircle2, XCircle } from 'lucide-react';
import { useState, createContext, useContext, ReactNode } from 'react';

type FlashType = 'success' | 'error' | 'info';

interface FlashMessage {
  id: number;
  message: string;
  type: FlashType;
}

interface FlashContextType {
  flash: FlashMessage | null;
  setFlash: (message: string, type: FlashType) => void;
  clearFlash: () => void;
}

const FlashContext = createContext<FlashContextType | undefined>(undefined);

export function FlashProvider({ children }: { children: ReactNode }) {
  const [flash, setFlashState] = useState<FlashMessage | null>(null);

  const setFlash = (message: string, type: FlashType) => {
    setFlashState({ id: Date.now(), message, type });
    setTimeout(() => {
      setFlashState(null);
    }, 5000);
  };

  const clearFlash = () => setFlashState(null);

  return (
    <FlashContext.Provider value={{ flash, setFlash, clearFlash }}>
      {children}
    </FlashContext.Provider>
  );
}

export function useFlash() {
  const context = useContext(FlashContext);
  if (!context) throw new Error("useFlash must be used within FlashProvider");
  return context;
}

export function FlashMessageComponent() {
  const { flash, clearFlash } = useFlash();

  if (!flash) return null;

  return (
    <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg flex items-center gap-3 w-80 translate-y-0 transition-transform ${
      flash.type === 'success' ? 'bg-success text-white' : 
      flash.type === 'error' ? 'bg-danger text-white' : 
      'bg-primary text-white'
    }`}>
      {flash.type === 'success' && <CheckCircle2 className="w-5 h-5 flex-shrink-0" />}
      {flash.type === 'error' && <XCircle className="w-5 h-5 flex-shrink-0" />}
      {flash.type === 'info' && <Info className="w-5 h-5 flex-shrink-0" />}
      <p className="flex-1 text-sm font-medium">{flash.message}</p>
      <button onClick={clearFlash} className="text-white/80 hover:text-white pb-1 focus:outline-none">
        &times;
      </button>
    </div>
  );
}
