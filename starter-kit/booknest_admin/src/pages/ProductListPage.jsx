import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import useProductSearch from '../hooks/useProductSearch.js';
import { useToast } from '../context/ToastContext.jsx';

const LIMIT = 8;

export default function ProductListPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const q = (searchParams.get('q') || '').trim();
    const category = searchParams.get('category') || '';
    const status = searchParams.get('status') || '';
    const rawPage = searchParams.get('page');
    const pageNumber = Number(rawPage || 1);
    const page = Number.isInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1;
    const [draftQ, setDraftQ] = useState(q);
    const [categories, setCategories] = useState([]);
    const [retryKey, setRetryKey] = useState(0);
    const [selected, setSelected] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [actionError, setActionError] = useState('');
    const showToast = useToast();
    const { data, total, loading, error, resolvedKey } = useProductSearch({ q, category, status, page, limit: LIMIT }, retryKey);
    const queryKey = JSON.stringify([q, category, status, page, LIMIT]);
    const pageCount = Math.max(1, Math.ceil(total / LIMIT));

    useEffect(() => {
        const controller = new AbortController();
        api.get('/categories', { signal: controller.signal })
            .then((response) => setCategories(response.data))
            .catch((err) => {
                if (!controller.signal.aborted) setActionError(err.response?.data?.message || err.message);
            });
        return () => controller.abort();
    }, []);

    useEffect(() => {
        setDraftQ(q);
    }, [q]);

    useEffect(() => {
        const trimmed = draftQ.trim();
        if (trimmed === q) return undefined;
        const timer = setTimeout(() => {
            setSearchParams((previous) => {
                const next = new URLSearchParams(previous);
                if (trimmed) next.set('q', trimmed);
                else next.delete('q');
                next.set('page', '1');
                return next;
            });
        }, 500);
        return () => clearTimeout(timer);
    }, [draftQ, q, setSearchParams]);

    useEffect(() => {
        if (rawPage && rawPage !== String(page)) {
            setSearchParams((previous) => {
                const next = new URLSearchParams(previous);
                next.set('page', String(page));
                return next;
            }, { replace: true });
        }
    }, [rawPage, page, setSearchParams]);

    useEffect(() => {
        if (loading || error || resolvedKey !== queryKey || page <= pageCount) return;
        setSearchParams((previous) => {
            const next = new URLSearchParams(previous);
            next.set('page', String(pageCount));
            return next;
        }, { replace: true });
    }, [loading, error, resolvedKey, queryKey, page, pageCount, setSearchParams]);

    function setFilter(key, value) {
        setSearchParams((previous) => {
            const next = new URLSearchParams(previous);
            if (value) next.set(key, value);
            else next.delete(key);
            next.set('page', '1');
            return next;
        });
    }

    function setPage(nextPage) {
        setSearchParams((previous) => {
            const next = new URLSearchParams(previous);
            next.set('page', String(nextPage));
            return next;
        });
    }

    async function confirmDelete() {
        if (!selected || deleting) return;
        setDeleting(true);
        setActionError('');
        try {
            await api.delete(`/products/${selected.id}`);
            setSelected(null);
            setRetryKey((value) => value + 1);
            showToast('Đã xoá sản phẩm');
        } catch (err) {
            setActionError(err.response?.data?.message || err.message);
        } finally {
            setDeleting(false);
        }
    }

    return (
        <>
            <div className="page-heading">
                <h1>Sản phẩm</h1>
                <Link className="button button-primary" to="/products/new" data-testid="add-button">Thêm sản phẩm</Link>
            </div>
            <div className="filters">
                <label>Tìm kiếm
                    <input data-testid="search-input" value={draftQ} onChange={(event) => setDraftQ(event.target.value)} placeholder="Tên hoặc SKU" />
                </label>
                <label>Danh mục
                    <select data-testid="category-filter" value={category} onChange={(event) => setFilter('category', event.target.value)}>
                        <option value="">Tất cả</option>
                        {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                    </select>
                </label>
                <label>Trạng thái
                    <select data-testid="status-filter" value={status} onChange={(event) => setFilter('status', event.target.value)}>
                        <option value="">Tất cả</option>
                        <option value="active">Đang phát hành</option>
                        <option value="inactive">Ngừng phát hành</option>
                    </select>
                </label>
            </div>
            {actionError && <p className="error-message" role="alert">{actionError}</p>}
            {loading ? <p data-testid="loading">Đang tải sản phẩm...</p> : error ? (
                <div className="error-message" role="alert" data-testid="error-message">
                    <p>{error}</p>
                    <button type="button" className="button button-primary" onClick={() => setRetryKey((value) => value + 1)} data-testid="retry-button">Thử lại</button>
                </div>
            ) : data.length === 0 ? <p data-testid="empty-state">Không có sản phẩm</p> : (
                <ProductTable products={data} onDelete={setSelected} />
            )}
            {!loading && !error && total > 0 && (
                <div className="pagination" data-testid="pagination">
                    <button className="button button-outline" type="button" onClick={() => setPage(page - 1)} disabled={page <= 1} data-testid="page-prev">Trước</button>
                    <span data-testid="page-current">{page} / {pageCount}</span>
                    <button className="button button-outline" type="button" onClick={() => setPage(page + 1)} disabled={page >= pageCount} data-testid="page-next">Sau</button>
                </div>
            )}
            <ConfirmDialog product={selected} busy={deleting} onCancel={() => setSelected(null)} onConfirm={confirmDelete} />
        </>
    );
}