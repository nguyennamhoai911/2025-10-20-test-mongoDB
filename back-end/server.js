// 1. Khai báo các thư viện cần dùng
const express = require("express"); // Thư viện để tạo API
const mongoose = require("mongoose"); // Thư viện để làm việc với MongoDB
const cors = require("cors"); // Thư viện để cho phép frontend gọi API

// 2. Khởi tạo ứng dụng Express
const app = express();
const PORT = process.env.PORT || 5000; // Cổng mà server sẽ chạy (mặc định là 5000)

// 3. Sử dụng các Middleware
// Middleware là những chức năng được chạy trước khi xử lý yêu cầu (request)
app.use(cors()); // Cho phép mọi frontend gọi đến API này
app.use(express.json()); // Giúp ứng dụng hiểu được dữ liệu JSON gửi từ frontend

// 4. Kết nối tới MongoDB
// 'mongodb://localhost:27017/my_vocabulary' là địa chỉ của MongoDB server và tên database chúng ta đã tạo
mongoose
  .connect("mongodb://localhost:27017/my_vocabulary", {
    useNewUrlParser: true, // Cấu hình để Mongoose sử dụng URL parser mới
    useUnifiedTopology: true, // Cấu hình để Mongoose sử dụng công cụ quản lý topology server mới
  })
  .then(() => console.log("✅ Connected to MongoDB!")) // Nếu kết nối thành công
  .catch((err) => console.error("❌ Could not connect to MongoDB:", err)); // Nếu có lỗi

// 5. Định nghĩa "cấu trúc" của một Từ Vựng (Schema và Model)
// Hãy nhớ, chúng ta chỉ cần một trường 'word' cho đơn giản.
const vocabularySchema = new mongoose.Schema({
  word: { type: String, required: true, unique: true }, // 'word' là chuỗi, bắt buộc, và không được trùng
});

// Tạo Model từ Schema. 'Word' sẽ là tên của Collection trong database (Mongoose sẽ tự động chuyển thành 'words')
const Word = mongoose.model("Word", vocabularySchema);

// --- 6. Các API Routes (Đường dẫn để frontend gọi) ---

// API 1: Lấy TẤT CẢ các từ vựng
// Đường dẫn: GET /api/words
app.get("/api/words", async (req, res) => {
  try {
    const allWords = await Word.find(); // Tìm tất cả các document trong collection 'words'
    res.json(allWords); // Trả về danh sách các từ vựng dưới dạng JSON
  } catch (err) {
    res.status(500).json({ message: err.message }); // Báo lỗi nếu có vấn đề
  }
});

// API 2: THÊM một từ vựng mới
// Đường dẫn: POST /api/words
// Dữ liệu gửi đến (từ frontend) sẽ có dạng: { "word": "apple" }
app.post("/api/words", async (req, res) => {
  const newWord = new Word({
    word: req.body.word, // Lấy giá trị 'word' từ dữ liệu gửi lên (body của request)
  });
  try {
    const savedWord = await newWord.save(); // Lưu từ vựng mới vào database
    res.status(201).json(savedWord); // Trả về từ vựng đã lưu và mã trạng thái 201 (Created)
  } catch (err) {
    res.status(400).json({ message: err.message }); // Báo lỗi nếu dữ liệu không hợp lệ (ví dụ: từ trùng)
  }
});

// API 3: CẬP NHẬT một từ vựng
// Đường dẫn: PATCH /api/words/:id
// :id là ID của từ vựng cần sửa (do MongoDB tự tạo khi thêm)
// Dữ liệu gửi đến (từ frontend) sẽ có dạng: { "word": "orange" }
app.patch("/api/words/:id", async (req, res) => {
  try {
    // Tìm từ vựng theo ID
    const foundWord = await Word.findById(req.params.id);
    if (foundWord == null) {
      return res.status(404).json({ message: "Không tìm thấy từ vựng này!" });
    }

    // Cập nhật trường 'word' nếu có dữ liệu mới gửi lên
    if (req.body.word != null) {
      foundWord.word = req.body.word;
    }

    const updatedWord = await foundWord.save(); // Lưu thay đổi
    res.json(updatedWord); // Trả về từ vựng đã cập nhật
  } catch (err) {
    res.status(400).json({ message: err.message }); // Báo lỗi
  }
});

// API 4: XÓA một từ vựng
// Đường dẫn: DELETE /api/words/:id
// :id là ID của từ vựng cần xóa
app.delete("/api/words/:id", async (req, res) => {
  try {
    const foundWord = await Word.findById(req.params.id);
    if (!foundWord) {
      return res.status(404).json({ message: "Không tìm thấy từ vựng này!" });
    }

    await Word.deleteOne({ _id: req.params.id }); // ✅ cách mới an toàn
    res.json({ message: "Đã xóa từ vựng thành công!" });
  } catch (err) {
    console.error("❌ Delete error:", err);
    res.status(500).json({ message: err.message });
  }
});

// 7. Khởi động Server
app.listen(PORT, () =>
  console.log(`🚀 Server is running on http://localhost:${PORT}`)
);
