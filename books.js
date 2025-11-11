// Books Management System
class BooksManager {
    constructor() {
        this.books = this.loadBooks();
    }

    // Load all books from storage
    loadBooks() {
        const books = localStorage.getItem('libraryBooks');
        return books ? JSON.parse(books) : [];
    }

    // Save books to storage
    saveBooks() {
        localStorage.setItem('libraryBooks', JSON.stringify(this.books));
    }

    // Get all books (public library)
    getAllBooks() {
        return this.books;
    }

    // Get book by ID
    getBookById(bookId) {
        return this.books.find(b => b.id === bookId);
    }

    // Add book (admin only)
    addBook(bookData) {
        if (!auth.isAdmin()) {
            return { success: false, message: 'Только администраторы могут добавлять книги' };
        }

        const book = {
            id: Utils.generateId(),
            title: bookData.title.trim(),
            author: bookData.author.trim(),
            year: bookData.year || null,
            genre: bookData.genre || 'Не указан',
            description: bookData.description.trim() || 'Описание отсутствует',
            isbn: bookData.isbn || null,
            pages: bookData.pages || null,
            rating: 0,
            ratings: [],
            comments: [],
            createdAt: new Date().toISOString(),
            addedBy: auth.currentUser.id
        };

        this.books.unshift(book);
        this.saveBooks();

        return { success: true, message: 'Книга успешно добавлена!', book };
    }

    // Delete book (admin only)
    deleteBook(bookId) {
        if (!auth.isAdmin()) {
            return { success: false, message: 'Только администраторы могут удалять книги' };
        }

        const book = this.getBookById(bookId);
        if (!book) {
            return { success: false, message: 'Книга не найдена' };
        }

        this.books = this.books.filter(b => b.id !== bookId);
        this.saveBooks();

        return { success: true, message: 'Книга удалена' };
    }

    // Update book (admin only)
    updateBook(bookId, bookData) {
        if (!auth.isAdmin()) {
            return { success: false, message: 'Только администраторы могут редактировать книги' };
        }

        const book = this.getBookById(bookId);
        if (!book) {
            return { success: false, message: 'Книга не найдена' };
        }

        book.title = bookData.title.trim();
        book.author = bookData.author.trim();
        book.year = bookData.year || null;
        book.genre = bookData.genre || 'Не указан';
        book.description = bookData.description.trim() || 'Описание отсутствует';
        book.isbn = bookData.isbn || null;
        book.pages = bookData.pages || null;
        book.updatedAt = new Date().toISOString();

        this.saveBooks();

        return { success: true, message: 'Книга обновлена', book };
    }

    // Add comment (users can comment)
    addComment(bookId, commentText) {
        if (!auth.isAuthenticated()) {
            return { success: false, message: 'Необходима авторизация' };
        }

        const book = this.getBookById(bookId);
        if (!book) {
            return { success: false, message: 'Книга не найдена' };
        }

        const userData = auth.getCurrentUserData();

        const comment = {
            id: Utils.generateId(),
            text: commentText.trim(),
            author: userData.username,
            authorId: userData.id,
            date: new Date().toISOString()
        };

        if (!book.comments) {
            book.comments = [];
        }

        book.comments.push(comment);
        this.saveBooks();

        return { success: true, message: 'Комментарий добавлен', comment };
    }

    // Delete comment (user can delete own, admin can delete any)
    deleteComment(bookId, commentId) {
        if (!auth.isAuthenticated()) {
            return { success: false, message: 'Необходима авторизация' };
        }

        const book = this.getBookById(bookId);
        if (!book || !book.comments) {
            return { success: false, message: 'Комментарий не найден' };
        }

        const comment = book.comments.find(c => c.id === commentId);
        if (!comment) {
            return { success: false, message: 'Комментарий не найден' };
        }

        const userData = auth.getCurrentUserData();
        // User can delete own comment, admin can delete any
        if (comment.authorId !== userData.id && !auth.isAdmin()) {
            return { success: false, message: 'Нет прав на удаление этого комментария' };
        }

        book.comments = book.comments.filter(c => c.id !== commentId);
        this.saveBooks();

        return { success: true, message: 'Комментарий удален' };
    }

    // Add rating (users can rate)
    addRating(bookId, rating) {
        if (!auth.isAuthenticated()) {
            return { success: false, message: 'Необходима авторизация' };
        }

        const book = this.getBookById(bookId);
        if (!book) {
            return { success: false, message: 'Книга не найдена' };
        }

        const userData = auth.getCurrentUserData();

        if (!book.ratings) {
            book.ratings = [];
        }

        // Check if user already rated
        const existingRating = book.ratings.find(r => r.userId === userData.id);
        if (existingRating) {
            existingRating.rating = rating;
        } else {
            book.ratings.push({
                userId: userData.id,
                username: userData.username,
                rating: rating
            });
        }

        // Calculate average rating
        if (book.ratings.length > 0) {
            const sum = book.ratings.reduce((acc, r) => acc + r.rating, 0);
            book.rating = Math.round((sum / book.ratings.length) * 10) / 10;
        }

        this.saveBooks();

        return { success: true, message: 'Оценка обновлена' };
    }

    // Filter books
    filterBooks(books, searchTerm, genreFilter) {
        let filtered = [...books];

        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(book =>
                book.title.toLowerCase().includes(term) ||
                book.author.toLowerCase().includes(term) ||
                (book.isbn && book.isbn.toLowerCase().includes(term))
            );
        }

        if (genreFilter) {
            filtered = filtered.filter(book => book.genre === genreFilter);
        }

        return filtered;
    }

    // Get user's rating for a book
    getUserRating(bookId) {
        if (!auth.isAuthenticated()) return 0;
        const book = this.getBookById(bookId);
        if (!book || !book.ratings) return 0;
        const userData = auth.getCurrentUserData();
        const userRating = book.ratings.find(r => r.userId === userData.id);
        return userRating ? userRating.rating : 0;
    }
}

// Initialize books manager
const booksManager = new BooksManager();
