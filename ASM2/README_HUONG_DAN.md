# Hướng Dẫn Vận Hành Backend - Dự Án SimpleQuiz API

Chào bạn! Chào mừng bạn đến với thế giới Backend. Dự án này được xây dựng trên bộ ba công nghệ rất phổ biến: **Node.js**, **Express.js**, và **MongoDB (thông qua Mongoose)** theo mô hình kiến trúc **MVC (Model - View - Controller)**. 

Dưới đây là hướng dẫn chi tiết và dễ hiểu nhất để bạn nắm được cách toàn bộ hệ thống này hoạt động.

---

## 1. Cấu Trúc Thư Mục Dự Án (Mô hình MVC)

Thư mục của bạn được chia thành các phần chuyên biệt để dễ quản lý:

```text
ASM1/
├── config/
│   └── db.js            # Cấu hình kết nối tới Cơ sở dữ liệu MongoDB
├── models/              # [M - Model] Định nghĩa cấu trúc bảng dữ liệu (Database Schema)
│   ├── Quiz.js          # Định nghĩa bảng Quiz
│   └── Question.js      # Định nghĩa bảng Question
├── controllers/         # [C - Controller] Nơi xử lý logic nghiệp vụ chính của ứng dụng
│   ├── quizController.js
│   └── questionController.js
├── routes/              # [Routes - Định tuyến] Dẫn đường các request tới các Controller tương ứng
│   ├── quizRoutes.js
│   └── questionRoutes.js
├── app.js               # File chạy chính (Entry Point) khởi động Server
├── .env                 # File chứa các biến môi trường (Port, chuỗi kết nối Database)
└── package.json         # Khai báo thư viện và các lệnh chạy dự án
```

> [!NOTE]
> Vì đây là dự án làm về **REST API** (chỉ trả về dữ liệu thô dạng JSON chứ không render giao diện HTML trực tiếp từ server) nên phần **V (View)** sẽ do phía Client (như React, Postman, hoặc Mobile App) đảm nhận. Do đó bạn sẽ không thấy thư mục `views`.

---

## 2. Vai Trò Của Từng Thành Phần

### A. Model (Mô hình dữ liệu)
Nhiệm vụ của Model là định nghĩa cấu trúc dữ liệu sẽ lưu trong MongoDB.
*   **`models/Question.js`**: Định nghĩa một câu hỏi gồm có nội dung câu hỏi (`text`), danh sách lựa chọn (`options`), từ khóa câu hỏi (`keywords`) và vị trí đáp án đúng (`correctAnswerIndex`).
*   **`models/Quiz.js`**: Định nghĩa một bài Quiz gồm tiêu đề (`title`), mô tả (`description`) và một mảng chứa danh sách ID của các câu hỏi (`questions`) liên kết tới bảng Question.

### B. Controller (Bộ điều khiển logic)
Đây là "bộ não" của ứng dụng. Khi nhận yêu cầu từ người dùng, Controller sẽ tương tác với Model để lấy hoặc ghi dữ liệu vào Database, sau đó trả dữ liệu về cho người dùng.
*   Ví dụ: Hàm `addQuestionToQuiz` trong `quizController.js` sẽ tìm Quiz trong DB, tạo Question mới, đẩy ID câu hỏi vào Quiz và lưu lại.

### C. Routes (Định tuyến)
Routes đóng vai trò như các biển chỉ đường. Nó định nghĩa các đường dẫn (URL) và phương thức (GET, POST, PUT, DELETE) mà người dùng được phép gọi.
*   Ví dụ: `router.route('/:quizId/question').post(addQuestionToQuiz);` có nghĩa là: *"Nếu có một request POST gửi tới đường dẫn `/quizzes/:quizId/question`, hãy chuyển tiếp yêu cầu đó cho hàm `addQuestionToQuiz` xử lý"*.

### D. File chạy chính (`app.js`)
File này chịu trách nhiệm:
1. Kết nối với MongoDB (`connectDB()`).
2. Cấu hình middleware để đọc dữ liệu JSON gửi lên (`express.json()`).
3. Gắn (mount) các Router chính vào ứng dụng (`app.use('/quizzes', quizRoutes)`).
4. Khởi động server chạy trên cổng 3000 (`app.listen(PORT)`).

---

## 3. Luồng Đi Của Một Request Thực Tế (Luồng Vận Hành)

Hãy tưởng tượng bạn nhấn nút **Send** trên Postman cho request: 
`POST http://localhost:3000/quizzes/6535e866fa1721/question`

Luồng xử lý sẽ đi qua các bước sau:

```mermaid
graph TD
    A[Client/Postman gửi Request POST] --> B[app.js đón nhận yêu cầu]
    B -->|Đường dẫn bắt đầu bằng /quizzes| C[routes/quizRoutes.js]
    C -->|So khớp phương thức POST và đuôi /:quizId/question| D[controllers/quizController.js: addQuestionToQuiz]
    D -->|Tương tác| E[models/Question.js & models/Quiz.js]
    E -->|Truy vấn dữ liệu| F[(MongoDB Database: SimpleQuiz)]
    F -->|Trả lại dữ liệu đã lưu| E
    E -->|Gửi kết quả| D
    D -->|Trả về JSON & Status Code 201| A
```

1.  **Bước 1**: Request đi vào file **`app.js`**. Vì đường dẫn bắt đầu bằng `/quizzes`, `app.js` sẽ chuyển tiếp request này vào file định tuyến **`routes/quizRoutes.js`**.
2.  **Bước 2**: Trong `routes/quizRoutes.js`, hệ thống kiểm tra và thấy phương thức là `POST` và đuôi đường dẫn khớp với cấu trúc `/:quizId/question`. Nó sẽ gọi hàm **`addQuestionToQuiz`** trong file **`controllers/quizController.js`**.
3.  **Bước 3**: Hàm `addQuestionToQuiz` thực hiện:
    *   Lấy mã `quizId` từ URL (`req.params.quizId`) để tìm Quiz tương ứng trong cơ sở dữ liệu MongoDB.
    *   Đọc nội dung câu hỏi gửi lên từ Body (`req.body`).
    *   Gọi Model **`Question.create()`** để lưu câu hỏi mới vào MongoDB.
    *   Sau khi lưu câu hỏi thành công, lấy `_id` của câu hỏi đó đẩy vào mảng `questions` của Quiz, sau đó lưu Quiz lại bằng `quiz.save()`.
4.  **Bước 4**: Controller trả về cho client dữ liệu câu hỏi vừa tạo dưới dạng JSON kèm theo mã trạng thái `201 Created`.

---

## 4. Hướng Dẫn Cách Chạy và Tự Kiểm Tra Dự Án

### Bước 1: Khởi động Server
Mở terminal tại thư mục dự án và chạy lệnh:
```bash
npm run dev
```
*(Lệnh này sử dụng thư viện `nodemon` để tự động khởi động lại server mỗi khi bạn chỉnh sửa và lưu code).*

### Bước 2: Chuẩn bị Cơ sở dữ liệu
Khi server chạy, nó sẽ tự động tạo cơ sở dữ liệu có tên là `SimpleQuiz` trong MongoDB cục bộ của bạn (địa chỉ `mongodb://127.0.0.1:27017`).

### Bước 3: Sử dụng Postman để kiểm thử
Bạn hãy import file `SimpleQuiz_API_Collection.postman_collection.json` vào Postman và chạy các request theo thứ tự logic sau để thấy dữ liệu thay đổi:

1.  **Tạo Quiz**: Chạy request **Create a Quiz** -> Lấy mã ID trả về từ màn hình kết quả (ở nửa dưới).
2.  **Thêm Câu Hỏi**: Chọn request **Add a Single Question to Quiz** hoặc **Add Multiple Questions to Quiz (Bulk)**:
    *   Thay thế ID vừa copy vào mục `quizId` (trong tab **Params** -> **Path Variables** ở nửa trên màn hình Postman).
    *   Nhập nội dung câu hỏi ở tab **Body** (dạng JSON) rồi bấm **Send**.
3.  **Xem Kết Quả**: Chạy request **Get All Quizzes** -> Bạn sẽ thấy bài Quiz của mình đã xuất hiện và mảng `questions` đã được tự động liên kết hiển thị chi tiết nội dung các câu hỏi bạn vừa thêm.
4.  **Kiểm tra tính năng Lọc**: Chạy request **Get Filtered Populated Quiz (Capital Questions Only)** để kiểm tra tính năng lọc chỉ lấy các câu hỏi có chứa từ `"capital"`.

Hy vọng tài liệu này giúp bạn hiểu rõ hơn cách vận hành backend! Nếu có chỗ nào chưa rõ trong quá trình học, cứ hỏi mình nhé! Chúc bạn học tốt! 🚀
