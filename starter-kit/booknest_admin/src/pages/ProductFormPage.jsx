import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductForm from '../components/ProductForm.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ProductFormPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const showToast = useToast();
    const [categories, setCategories] = useState([]);
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [retryKey, setRetryKey] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError('');
        const requests = [api.get('/categories', { signal: controller.signal })];
        if (id) requests.push(api.get(`/products/${id}`, { signal: controller.signal }));
        Promise.all(requests).then(([categoryResponse, productResponse]) => {
            if (controller.signal.aborted) return;
            setCategories(categoryResponse.data);
            setProduct(id ? productResponse.data : null);
        }).catch((err) => {
            if (controller.signal.aborted) return;
            setError(err.response?.status === 404 ? 'Không tìm thấy sản phẩm' : (err.response?.data?.message || err.message));
        }).finally(() => {
            if (!controller.signal.aborted) setLoading(false);
        });
        return () => controller.abort();
    }, [id, retryKey]);

    function saved(message) {
        showToast(message);
        navigate('/products');
    }

    return (
        <>
            <div className="page-heading">
                <h1>{id ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
                <Link to="/products" className="button button-outline">Về danh sách</Link>
            </div>
            {loading ? <p data-testid="loading">Đang tải form...</p> : error ? (
                <div className="error-message" role="alert" data-testid="error-message">
                    <p>{error}</p>
                    <button type="button" className="button button-primary" data-testid="retry-button" onClick={() => setRetryKey((value) => value + 1)}>Thử lại</button>
                </div>
            ) : (
                <ProductForm product={product} categories={categories} onSaved={saved} />
            )}
        </>
    );
}