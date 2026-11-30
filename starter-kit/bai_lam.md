# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 02
- **Họ tên:** Lê Hoaàng Xuân Vinh
- **Lớp:** K24-CNTT3
- **Link repository:** https://github.com/Megood1210/-K24-CNTT3_Frontend_DanhGiaNangLuc
- **Hệ điều hành (Windows/macOS):** Windows 
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** 
- **Phiên bản Node.js (gõ `node -v`):** v22.18.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Dừng API thường bằng Ctrl+C, chạy npm run api:cham.
2. Tạm cho trang danh sách dùng src/ai/useProductSearch_ai.js.
3. Gõ "tieu", đợi hơn 500 ms để request bắt đầu.
4. Đổi nhanh thành "robot" và đợi hai request hoàn tất.
5. Sau khi quan sát, đổi lại import sang src/hooks/useProductSearch.js.
```

Kết quả hiển thị:

```text
[Điền từ khóa đang nằm trong ô tìm kiếm và tên sản phẩm thực tế hiện ra.
Chỉ ghi điều em đã nhìn thấy khi chạy thử hook cũ.]
```

Kết quả đúng:

```text
Khi ô tìm kiếm là "robot", danh sách phải theo kết quả của "robot";
response của "tieu" cũ không được ghi đè kết quả mới.
```

#### b) Vì sao hook hiển thị sai

Hook AI gốc không hủy request cũ khi từ khóa thay đổi. Nếu request "tieu" trả về sau request "robot", nó vẫn gọi setData/setTotal và có thể ghi đè danh sách của từ khóa mới. Việc chỉ thêm dependency cho useEffect không bảo đảm response đến đúng thứ tự.

#### c) Hook đã sửa

Mã hiện tại tạo `src/hooks/useProductSearch.js` và trang danh sách import hook này. Trong cleanup của `useEffect`, `AbortController` hủy request cũ; trước khi cập nhật state còn kiểm `signal.aborted`. Cần chạy lại tình huống ở ý a với hook mới và ghi kết quả thực tế vào nhật ký kiểm chứng bên dưới.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

Không sử dụng AI trong Pha 2

## Ghi chú (không tính điểm)

Mã hiện tại dùng `trim()` cho từ khóa chỉ gồm khoảng trắng; `page=-3` được đưa về trang 1 và `page=999` được giới hạn theo tổng số trang. [Thay câu này bằng kết quả kiểm tra thực tế nếu em đã thử các URL đó.]
