// HOAN_THIEN: dựng bố cục trang và khai báo các route theo đề (Mục 4.1, 4.2, 4.3).
// Xoá đoạn return bên dưới khi bắt đầu làm bài.
import { Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext.jsx';
import ProductListPage from './pages/ProductListPage.jsx';
import ProductFormPage from './pages/ProductFormPage.jsx';

export default function App() {
    return (
        <ToastProvider>
            <header className="site-header">BookNest Admin</header>
            <main className="page">
                <Routes>
                    <Route path="/" element={<Navigate to="/products" replace />} />
                    <Route path="/products" element={<ProductListPage />} />
                    <Route path="/products/new" element={<ProductFormPage />} />
                    <Route path="/products/:id/edit" element={<ProductFormPage />} />
                    <Route path="*" element={<Navigate to="/products" replace />} />
                </Routes>
            </main>
        </ToastProvider>
    );
}