# Hướng Dẫn Vận Hành & Luồng Hoạt Động của ASM2

Tài liệu này giúp bạn hiểu rõ cấu trúc, cách thức hoạt động và luồng xử lý dữ liệu của dự án **Assignment 2 (Question Bank UI Client)** khi kết nối với **Assignment 1 (Backend API)**.

---

## 1. Mô Hình Kiến Trúc (Architecture)

Ứng dụng hoạt động theo mô hình **Client-Server độc lập**:

```mermaid
graph LR
    Browser(Trình duyệt - Port 5000) <-->|HTTP Requests / HTML| ASM2(UI Client - ASM2)
    ASM2 <-->|Axios Calls - JSON| ASM1(API Backend - ASM1 - Port 3000)
    ASM1 <-->|Mongoose Queries| MongoDB[(MongoDB - Port 27017)]
```

*   **ASM1 (API Server - Port 3000)**: Chỉ chịu trách nhiệm kết nối Database (MongoDB) và cung cấp dữ liệu thô dạng JSON thông qua các Endpoint RESTful.
*   **ASM2 (UI Client - Port 5000)**: Đóng vai trò là giao diện người dùng. Không kết nối trực tiếp với MongoDB mà sử dụng thư viện **Axios** để gửi request lấy dữ liệu từ ASM1, sau đó render ra file HTML để gửi về trình duyệt.

---

## 2. Cách Thức Hoạt Động của ASM1 (API Backend)

**ASM1** hoạt động như một **REST API Server độc lập** chạy trên cổng **3000**. Nó sử dụng mô hình kiến trúc **MVC (Model-View-Controller)** nhưng lược bỏ phần **View** (vì chỉ trả về JSON cho client tự xử lý hiển thị).

### A. Nhiệm vụ của từng thành phần trong ASM1:
*   **Model (`models/`)**: Định nghĩa cấu trúc dữ liệu trong MongoDB.
    *   `Question.js`: Định nghĩa các thuộc tính của câu hỏi (`text`, `options`, `keywords`, `correctAnswerIndex`).
    *   `Quiz.js`: Định nghĩa các thuộc tính của đề thi (`title`, `description`) và mảng `questions` chứa danh sách ID tham chiếu (`ref: 'Question'`) đến bảng Question.
*   **Controller (`controllers/`)**: Chứa logic xử lý nghiệp vụ chính (truy vấn cơ sở dữ liệu qua Mongoose). Ví dụ: `quizController.js` và `questionController.js` xử lý lấy danh sách quiz, lọc câu hỏi, tạo mới, cập nhật, hoặc xóa.
*   **Routes (`routes/`)**: Định nghĩa các endpoints của API (GET, POST, PUT, DELETE) để định tuyến request tới Controller tương ứng.
*   **`app.js`**: Khởi tạo ứng dụng Express, kết nối tới Database MongoDB (`SimpleQuiz`), cấu hình middleware đọc JSON và quản lý định tuyến chung.

### B. Luồng hoạt động của một API Request:
```mermaid
graph TD
    Client[Client ASM2 / Postman] -->|HTTP Request| App[app.js - Port 3000]
    App -->|Định tuyến /quizzes| Router[routes/quizRoutes.js]
    Router -->|Gọi function tương ứng| Controller[controllers/quizController.js]
    Controller -->|Thao tác dữ liệu| Model[models/Quiz.js]
    Model <-->|Mongoose Queries| MongoDB[(MongoDB - Port 27017)]
    Controller -->|Trả về JSON & Status Code| Client
```

---

## 3. Cách Phối Hợp Giữa View Engine: Handlebars & EJS

Một trong những điểm đặc biệt của ASM2 là việc sử dụng song song hai View Engine:

1.  **Handlebars (`.hbs`)**: Được cấu hình làm **Main Engine** để quản lý Layout (`views/layouts/main.hbs`) và các phần giao diện chung (Partials) gồm **`header.hbs`** (thanh điều hướng, thẻ `<head>`) và **`footer.hbs`** (thông tin bản quyền, nhúng script).
2.  **EJS (`.ejs`)**: Được dùng cho các trang chức năng nghiệp vụ cụ thể như Danh sách đề thi (`list.ejs`), Tạo mới câu hỏi (`create.ejs`), v.v.

### Cách thức hoạt động:
*   Trong file `app.js` của ASM2, cả hai công cụ đều được khai báo:
    ```javascript
    app.engine('hbs', engine({ ... })); // Đăng ký Handlebars
    app.engine('ejs', require('ejs').renderFile); // Đăng ký EJS
    ```
*   Khi bạn truy cập `/quizzes`, Router sẽ render trang EJS:
    ```javascript
    res.render('quiz/list.ejs', { quizzes: data });
    ```
*   Trang EJS này sẽ nhúng (include) phần khung Handlebars (`header.hbs` và `footer.hbs`):
    ```html
    <%- include('../partials/header.hbs') %>
    <!-- Nội dung chính của trang bằng EJS -->
    <%- include('../partials/footer.hbs') %>
    ```
    *Nhờ đó, mã HTML chung của trang được tái sử dụng qua Handlebars partials, trong khi logic hiển thị vòng lặp hoặc form động sử dụng cú pháp EJS.*

---

## 4. Luồng Xử Lý Dữ Liệu (CRUD Data Flow)

Hãy lấy ví dụ về hành động **Tạo mới một Đề thi (Create Quiz)** để hiểu luồng đi của dữ liệu:

```mermaid
sequenceDiagram
    participant User as Trình duyệt (Port 5000)
    participant Client as ASM2 UI (Port 5000)
    participant API as ASM1 Backend (Port 3000)
    participant DB as MongoDB (Port 27017)

    User->>Client: 1. Truy cập GET /quizzes/create
    Client-->>User: Renders form Tạo mới Quiz (create.ejs)
    User->>Client: 2. Submit Form (POST /quizzes với title, description)
    Note over Client: Router nhận dữ liệu từ req.body
    Client->>API: 3. Gửi POST request qua Axios tới http://localhost:3000/quizzes
    Note over API: API xử lý dữ liệu và lưu vào database
    API->>DB: Mongoose: Quiz.create()
    DB-->>API: Trả về bản ghi đã tạo
    API-->>Client: 4. Trả về status 201 + JSON dữ liệu Quiz vừa tạo
    Note over Client: Thiết lập Flash Message thành công
    Client-->>User: 5. Redirect về GET /quizzes (Kèm Toast báo thành công)
```

---

## 5. Các Công Nghệ Trọng Tâm Được Sử Dụng

### A. Giao thức HTTP/Form & `method-override`
Mặc định, các Form trong HTML chỉ hỗ trợ hai phương thức gửi là **`GET`** và **`POST`**. Để thực hiện các hành động Cập nhật (`PUT`) và Xóa (`DELETE`) chuẩn RESTful API:
*   Chúng ta sử dụng thư viện **`method-override`**.
*   Trong Form HTML, ta gửi request POST kèm theo query param `?_method=PUT` hoặc `?_method=DELETE`:
    ```html
    <form action="/quizzes/<%= id %>?_method=DELETE" method="POST" class="delete-form">
      <button type="submit">Xóa</button>
    </form>
    ```
*   Middleware `method-override` trong `app.js` sẽ chặn request này và chuyển hướng nó đến router tương ứng (`router.put()` hoặc `router.delete()`).

### B. Flash Message & Session (`express-session` & `connect-flash`)
Để hiển thị các thông báo nhanh (như "Thêm thành công!", "Xóa thành công!") sau khi chuyển trang:
1.  **Session**: Lưu trữ thông tin thông báo tạm thời trên Server.
2.  **Flash**: Tạo tin nhắn dạng "chỉ hiển thị một lần" (đọc xong tự xóa khỏi session).
3.  **res.locals**: Biến thông báo được chuyển vào `res.locals` trong `app.js` để mọi file view đều tự đọc được:
    ```javascript
    app.use((req, res, next) => {
      res.locals.success_msg = req.flash('success_msg');
      res.locals.error_msg = req.flash('error_msg');
      next();
    });
    ```

### C. Giao diện Đẹp Với SweetAlert2
Thay vì hiển thị các thông báo lỗi và hộp thoại thô sơ của trình duyệt:
*   **Toast (Thông báo nổi)**: SweetAlert2 được tích hợp ở cuối file `footer.hbs` để tự động lắng nghe biến `success_msg` hoặc `error_msg` từ server và bắn ra Toast ở góc trên bên phải màn hình.
*   **Confirm Modal (Hộp thoại xác nhận)**: Lắng nghe sự kiện submit của tất cả các form có class `.delete-form` để hiển thị Modal xác nhận xóa hiện đại, có nút nhấn lựa chọn an toàn.
