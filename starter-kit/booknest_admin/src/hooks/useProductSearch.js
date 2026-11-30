import { useEffect, useState } from 'react';
import api from '../api/axiosClient.js';

export default function useProductSearch({ q = '', category = '', status = '', page = 1, limit = 8 }, retryKey = 0) {
    const [data, setData] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [resolvedKey, setResolvedKey] = useState('');
    const queryKey = JSON.stringify([q, category, status, page, limit]);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError('');
        api.get('/products', {
            params: { q, category, status, page, limit },
            signal: controller.signal,
        }).then((response) => {
            if (controller.signal.aborted) return;
            setData(response.data.data);
            setTotal(response.data.total);
            setResolvedKey(queryKey);
        }).catch((err) => {
            if (controller.signal.aborted) return;
            setError(err.response?.data?.message || err.message);
        }).finally(() => {
            if (!controller.signal.aborted) setLoading(false);
        });
        return () => controller.abort();
    }, [q, category, status, page, limit, retryKey]);

    return { data, total, loading, error, resolvedKey };
}