import {createContext, useContext, useEffect, useState} from 'react';

const ToastContext = createContext(null);

export function ToastProvider({children}) {
    const [toast, setToast] = useState('');
    useEffect(() => {
        if (!toast)
            return undefined;
        const timer = setTimeout(() => setToast(''), 4000);
        return () => clearTimeout(timer);
    }, [toast]);
    return (
        <ToastContext.Provider value={setToast}>
            {children}
            {toast && <div className="toast" role="status" data-testid="toast">{toast}</div>}
        </ToastContext.Provider>
    );
}

export function useToast() {
    return useContext(ToastContext);
}