import {useEffect, useState} from 'react';
import api from '../api/axiosClient.js';

const EMPTY = {name: '', sku: '', category: '', price: '', stock: '', status: 'active'};
const SKU = /^[A-Z]{2}-\d{5}$/;

function validate(values, categories) {
    const errors = {};
    const name = values.name.trim();
    if (name.length < 3 || name.length > 100)
        errors.name = 'Tên phải dài từ 3 đến 100 ký tự';
    if (!SKU.test(values.sku))
        errors.sku = 'SKU có dạng AB-12345';
    if (!categories.some((item) => item.id === values.category))
        errors.category = 'Hãy chọn danh mục';
    if (values.price.trim() === '' || !Number.isFinite(Number(values.price)) || Number(values.price) <= 0)
        errors.price = 'Giá phải lớn hơn 0';
    if (values.stock.trim() === '' || !Number.isInteger(Number(values.stock)) || Number(values.stock) < 0)
        errors.stock = 'Tồn kho phải là số nguyên không âm';
    return errors;
}

export default function ProductForm({product, categories, onSaved}) {
    const [values, setValues] = useState(product || EMPTY);
    const [errors, setErrors] = useState({});
    const [generalError, setGeneralError] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        setValues(product ? {
            name: product.name,
            sku: product.sku,
            category: product.category,
            price: String(product.price),
            stock: String(product.stock),
            status: product.status,
        } : EMPTY);
        setErrors({});
        setGeneralError('');
    }, [product]);

    function change(event) {
        const {name, value} = event.target;
        setValues((current) => ({...current, [name]: value}));
        setErrors((current) => ({...current, [name]: ''}));
    }

    async function submit(event) {
        event.preventDefault();
        if (saving) return;
        const nextErrors = validate(values, categories);
        setErrors(nextErrors);
        setGeneralError('');
        if (Object.keys(nextErrors).length) return;
        const payload = {
            name: values.name.trim(),
            sku: values.sku,
            category: values.category,
            price: Number(values.price),
            stock: Number(values.stock),
            status: values.status,
        };
        setSaving(true);
        try {
            if (product) await api.put(`/products/${product.id}`, payload);
            else await api.post('/products', payload);
            onSaved(product ? 'Đã cập nhật sản phẩm' : 'Đã thêm sản phẩm');
        } catch (err) {
            const message = err.response?.data?.message || err.message;
            const field = err.response?.data?.field;
            if (field && ['name', 'sku', 'category', 'price', 'stock'].includes(field)) {
                setErrors((current) => ({...current, [field]: message}));
            } else if (err.response?.status === 404) {
                setGeneralError('Không tìm thấy sản phẩm');
            } else {
                setGeneralError(message);
            }
        } finally {
            setSaving(false);
        }
    }

    return (
        <form className="product-form" onSubmit={submit} noValidate data-testid="product-form">

            {generalError && <p className="error-message" role="alert">{generalError}</p>}
            <label htmlFor="name">Tên</label>
            <input id="name" name="name" value={values.name} onChange={change}/>
            {errors.name && <p className="field-error" data-testid="field-error-name">{errors.name}</p>}

            <label htmlFor="sku">SKU</label>
            <input id="sku" name="sku" value={values.sku} onChange={change}/>
            {errors.sku && <p className="field-error" data-testid="field-error-sku">{errors.sku}</p>}

            <label htmlFor="category">Danh mục</label>
            <select id="category" name="category" value={values.category} onChange={change}>
                <option value="">Chọn danh mục</option>
                {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
            {errors.category && <p className="field-error" data-testid="field-error-category">{errors.category}</p>}

            <label htmlFor="price">Giá</label>
            <input id="price" name="price" type="number" min="0" step="any" value={values.price} onChange={change}/>
            {errors.price && <p className="field-error" data-testid="field-error-price">{errors.price}</p>}

            <label htmlFor="stock">Tồn kho</label>
            <input id="stock" name="stock" type="number" min="0" step="1" value={values.stock} onChange={change}/>
            {errors.stock && <p className="field-error" data-testid="field-error-stock">{errors.stock}</p>}

            <label htmlFor="status">Trạng thái</label>
            <select id="status" name="status" value={values.status} onChange={change}>
                <option value="active">Đang phát hành</option>
                <option value="inactive">Ngừng phát hành</option>
            </select>
            <button className="button button-primary" type="submit" disabled={saving} data-testid="submit-button">
                {saving ? 'Đang lưu...' : 'Lưu sản phẩm'}
            </button>
        </form>
    );
}