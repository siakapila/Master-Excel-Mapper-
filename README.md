# Excel Column Mapper

A powerful, entirely client-side React web application designed to seamlessly map, merge, and extract data from Excel spreadsheets. Say goodbye to manual copy-pasting and macro-heavy workbooks!

## 🚀 Features

The application supports two primary workflows, easily toggled via the navigation tabs:

### 1. Merge with Template
Upload a raw client data file and a standardized template file, then easily map the columns.
- **Visual Column Mapping:** See the template columns and select which client columns correspond to them via intuitive dropdowns.
- **Auto-Match Magic:** Click a single button to automatically pair columns that share the same name (case-insensitive).
- **Processing Controls:** Choose to hide unmapped columns or limit the number of rows processed.

### 2. Extract Columns
Need just a few columns from a massive dataset? This mode makes it instant.
- **Flexible Extraction:** Upload a single data file and type the columns you want to extract.
- **Smart Parsing:** You can specify columns by their exact header name (e.g., `Email, First Name`) or by their 1-indexed column number (e.g., `1, 3, 5`), or even a mix of both!

### 🔒 100% Secure & Client-Side
Your sensitive spreadsheet data never leaves your computer. All parsing, processing, and file generation happens entirely in your browser memory using the powerful SheetJS library.

## 🛠️ Tech Stack

- **Framework:** [React](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Excel Processing:** [SheetJS (xlsx)](https://sheetjs.com/)

## 🏃‍♂️ Getting Started

To run this project locally on your machine:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/siakapila/Master-Excel-Mapper-.git
   cd Master-Excel-Mapper-
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to `http://localhost:5173/` (or the URL provided in your terminal).

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
