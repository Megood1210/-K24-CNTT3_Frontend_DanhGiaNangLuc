import {Link} from 'react-router-dom';
import {categoryNames} from '../data/sample.js';

const money = new Intl.NumberFormat('vi-VN');

export default function ProductRow({product, onDelete}) {
    const active = product.status === 'active';
    return (
        <tr data-testid="product-row">
            <td data-label="Tên">{product.name}</td>
            <td data-label="SKU">{product.sku}</td>
            <td data-label="Danh mục">{categoryNames[product.category] || product.category}</td>
            <td data-label="Giá">{money.format(product.price)} đ</td>
            <td data-label="Tồn kho">
                {product.stock === 0 ? <span className="out-of-stock">Hết sách</span> : product.stock}
            </td>
            <td data-label="Trạng thái">
        <span className={`status ${active ? 'status-active' : 'status-inactive'}`} data-testid="product-status">
          {active ? 'Đang phát hành' : 'Ngừng phát hành'}
        </span>
            </td>
            <td data-label="Thao tác">
        <span className="row-actions">
          <Link className="button button-outline" to={`/products/${product.id}/edit`}
                data-testid="edit-button">Sửa</Link>
          <button className="button button-danger" type="button" onClick={() => onDelete?.(product)}
                  data-testid="delete-button">Xoá</button>
        </span>
            </td>
        </tr>
    );
}