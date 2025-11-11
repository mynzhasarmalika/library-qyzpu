// Authentication System
class Auth {
    constructor() {
        this.currentUser = this.getCurrentUser();
    }

    // Register new user
    register(username, email, password) {
        const users = this.getUsers();
        
        // Check if user already exists
        if (users.find(u => u.email === email)) {
            return { success: false, message: 'Пользователь с таким email уже существует' };
        }

        if (users.find(u => u.username === username)) {
            return { success: false, message: 'Пользователь с таким именем уже существует' };
        }

        // Create new user (default role: 'user')
        const newUser = {
            id: this.generateId(),
            username: username.trim(),
            email: email.trim().toLowerCase(),
            password: this.hashPassword(password), // In real app, use proper hashing
            role: 'user', // 'admin' or 'user'
            createdAt: new Date().toISOString(),
            favoriteBooks: []
        };

        users.push(newUser);
        localStorage.setItem('libraryUsers', JSON.stringify(users));

        // Auto login
        this.login(email, password);
        
        return { success: true, message: 'Регистрация успешна!' };
    }

    // Login user
    login(email, password) {
        const users = this.getUsers();
        const user = users.find(u => u.email === email.toLowerCase());

        if (!user) {
            return { success: false, message: 'Неверный email или пароль' };
        }

        if (user.password !== this.hashPassword(password)) {
            return { success: false, message: 'Неверный email или пароль' };
        }

        // Set current user
        const userSession = {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role || 'user'
        };

        sessionStorage.setItem('currentUser', JSON.stringify(userSession));
        this.currentUser = userSession;

        return { success: true, message: 'Вход выполнен успешно!', user: userSession };
    }

    // Logout user
    logout() {
        sessionStorage.removeItem('currentUser');
        this.currentUser = null;
        window.location.href = 'login.html';
    }

    // Get current user
    getCurrentUser() {
        const userStr = sessionStorage.getItem('currentUser');
        if (userStr) {
            return JSON.parse(userStr);
        }
        return null;
    }

    // Check if user is logged in
    isAuthenticated() {
        return this.currentUser !== null;
    }

    // Get all users
    getUsers() {
        const users = localStorage.getItem('libraryUsers');
        return users ? JSON.parse(users) : [];
    }

    // Get user by ID
    getUserById(userId) {
        const users = this.getUsers();
        return users.find(u => u.id === userId);
    }

    // Get current user's full data
    getCurrentUserData() {
        if (!this.currentUser) return null;
        return this.getUserById(this.currentUser.id);
    }

    // Hash password (simple hash - in production use proper hashing)
    hashPassword(password) {
        // Simple hash for demo - in production use bcrypt or similar
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32bit integer
        }
        return hash.toString();
    }

    // Generate ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Require authentication (redirect if not logged in)
    requireAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = 'login.html';
            return false;
        }
        return true;
    }

    // Check if user is admin
    isAdmin() {
        if (!this.currentUser) return false;
        const userData = this.getCurrentUserData();
        return userData && userData.role === 'admin';
    }

    // Require admin role
    requireAdmin() {
        if (!this.requireAuth()) return false;
        if (!this.isAdmin()) {
            window.location.href = 'index.html';
            return false;
        }
        return true;
    }

    // Initialize default admin
    initDefaultAdmin() {
        const users = this.getUsers();
        const adminExists = users.find(u => u.role === 'admin');
        
        if (!adminExists) {
            const admin = {
                id: this.generateId(),
                username: 'admin',
                email: 'admin@library.com',
                password: this.hashPassword('admin123'),
                role: 'admin',
                createdAt: new Date().toISOString(),
                favoriteBooks: []
            };
            users.push(admin);
            localStorage.setItem('libraryUsers', JSON.stringify(users));
        }
    }
}

// Initialize auth
const auth = new Auth();

// Initialize default admin on first load
auth.initDefaultAdmin();

