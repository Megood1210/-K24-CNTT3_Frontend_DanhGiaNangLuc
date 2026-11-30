export default function ConfirmDialog({ product, busy, onCancel, onConfirm }) {
    if (!product) return null;
    return (
        <div className="dialog-backdrop">
            <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title" data-testid="confirm-dialog">
                <h2 id="confirm-title">Xoá sản phẩm</h2>
                <p>Bạn muốn xoá “{product.name}”?</p>
                <div className="dialog-actions">
                    <button type="button" className="button button-outline" onClick={onCancel} disabled={busy} data-testid="confirm-no">Hủy</button>
                    <button type="button" className="button button-primary" onClick={onConfirm} disabled={busy} data-testid="confirm-yes">
                        {busy ? 'Đang xoá...' : 'Đồng ý'}
                    </button>
                </div>
            </div>
        </div>
    );
}