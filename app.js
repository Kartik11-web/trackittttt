// Modern TrackIt - Expense Tracker with Khata Feature

class ModernExpenseTracker {
    constructor() {
        this.expenses = JSON.parse(localStorage.getItem('expenses')) || [];
        this.income = JSON.parse(localStorage.getItem('income')) || [];
        this.bills = JSON.parse(localStorage.getItem('bills')) || [];
        this.khata = JSON.parse(localStorage.getItem('khata')) || [];
        this.budget = JSON.parse(localStorage.getItem('budget')) || { monthly: 0 };
        this.goals = JSON.parse(localStorage.getItem('goals')) || [];
        this.settings = JSON.parse(localStorage.getItem('settings')) || {
            currency: 'INR',
            theme: 'light'
        };
        
        this.currentEditingExpense = null;
        this.currentEditingBill = null;
        this.currentEditingKhata = null;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupTabNavigation();
        this.loadData();
        this.setupTheme();
        this.updateTimeGreeting();
    }

    setupEventListeners() {
        // Navigation tabs
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.closest('.nav-btn').dataset.tab));
        });

        // Quick actions
        document.querySelectorAll('.quick-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.target.closest('.quick-btn').dataset.action;
                this.handleQuickAction(action);
            });
        });

        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());

        // Currency selector
        document.getElementById('currencySelect').addEventListener('change', (e) => this.updateCurrency(e.target.value));

        // Add buttons
        document.getElementById('addExpenseBtn').addEventListener('click', () => this.openExpenseModal());
        document.getElementById('addBillBtn').addEventListener('click', () => this.openBillModal());
        document.getElementById('addKhataBtn').addEventListener('click', () => this.openKhataModal());

        // Modal events
        this.setupModalEvents();

        // Budget
        document.getElementById('setBudgetBtn').addEventListener('click', () => this.setBudget());

        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.filterExpenses(e.target.dataset.filter));
        });
    }

    setupModalEvents() {
        // Expense Modal
        document.getElementById('closeExpenseModal').addEventListener('click', () => this.closeExpenseModal());
        document.getElementById('cancelExpense').addEventListener('click', () => this.closeExpenseModal());
        document.getElementById('expenseForm').addEventListener('submit', (e) => this.saveExpense(e));

        // Bill Modal
        document.getElementById('closeBillModal').addEventListener('click', () => this.closeBillModal());
        document.getElementById('cancelBill').addEventListener('click', () => this.closeBillModal());
        document.getElementById('billForm').addEventListener('submit', (e) => this.saveBill(e));

        // Khata Modal
        document.getElementById('closeKhataModal').addEventListener('click', () => this.closeKhataModal());
        document.getElementById('cancelKhata').addEventListener('click', () => this.closeKhataModal());
        document.getElementById('khataForm').addEventListener('submit', (e) => this.saveKhata(e));

        // Category buttons
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.selectCategory(e.target));
        });

        // Type buttons for Khata
        document.querySelectorAll('.type-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.selectKhataType(e.target));
        });

        // Close modals when clicking outside
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeAllModals();
                }
            });
        });
    }

    setupTabNavigation() {
        const navBtns = document.querySelectorAll('.nav-btn');
        const tabContents = document.querySelectorAll('.tab-content');

        navBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const targetTab = btn.dataset.tab;
                
                // Remove active class from all nav buttons and tab contents
                navBtns.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));
                
                // Add active class to clicked button and corresponding tab
                btn.classList.add('active');
                document.getElementById(targetTab).classList.add('active');
                
                // Load tab-specific data
                this.handleTabSwitch(targetTab);
            });
        });
    }

    handleTabSwitch(tab) {
        switch(tab) {
            case 'home':
                this.loadHomeData();
                break;
            case 'expenses':
                this.loadExpensesData();
                break;
            case 'bills':
                this.loadBillsData();
                break;
            case 'khata':
                this.loadKhataData();
                break;
            case 'budget':
                this.loadBudgetData();
                break;
        }
    }

    switchTab(tabName) {
        const navBtns = document.querySelectorAll('.nav-btn');
        const tabContents = document.querySelectorAll('.tab-content');

        navBtns.forEach(btn => btn.classList.remove('active'));
        tabContents.forEach(content => content.classList.remove('active'));

        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        document.getElementById(tabName).classList.add('active');

        this.handleTabSwitch(tabName);
    }

    handleQuickAction(action) {
        switch(action) {
            case 'add-expense':
                this.openExpenseModal();
                break;
            case 'add-income':
                // Income functionality can be added later
                this.showNotification('Income feature coming soon!', 'info');
                break;
            case 'transfer':
                this.showNotification('Transfer feature coming soon!', 'info');
                break;
            case 'more':
                this.showNotification('More options coming soon!', 'info');
                break;
        }
    }

    // Theme Management
    setupTheme() {
        const savedTheme = this.settings.theme || 'light';
        document.body.className = savedTheme + '-theme';
        this.updateThemeIcon(savedTheme);
    }

    toggleTheme() {
        const currentTheme = document.body.classList.contains('dark-theme') ? 'dark' : 'light';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        document.body.className = newTheme + '-theme';
        this.settings.theme = newTheme;
        this.saveData();
        this.updateThemeIcon(newTheme);
    }

    updateThemeIcon(theme) {
        const icon = document.getElementById('themeToggle');
        icon.textContent = theme === 'light' ? '🌙' : '☀️';
    }

    updateTimeGreeting() {
        const hour = new Date().getHours();
        let greeting = 'Good Morning';
        
        if (hour >= 12 && hour < 17) {
            greeting = 'Good Afternoon';
        } else if (hour >= 17) {
            greeting = 'Good Evening';
        }
        
        document.querySelector('.greeting').textContent = greeting;
    }

    // Data Loading Functions
    loadHomeData() {
        this.updateBalanceCard();
        this.updateTodayStats();
        this.loadRecentTransactions();
        this.updateBudgetProgress();
    }

    loadExpensesData() {
        this.updateExpenseStats();
        this.loadCategoryBreakdown();
        this.renderExpenses();
    }

    loadBillsData() {
        this.updateBillsOverview();
        this.renderBills();
    }

    loadKhataData() {
        this.updateKhataOverview();
        this.renderKhataEntries();
    }

    loadBudgetData() {
        this.updateBudgetDisplay();
    }

    // Balance and Stats
    updateBalanceCard() {
        const totalIncome = this.income.reduce((sum, inc) => sum + inc.amount, 0);
        const totalExpenses = this.expenses.reduce((sum, exp) => sum + exp.amount, 0);
        const netBalance = totalIncome - totalExpenses;

        document.getElementById('netBalance').textContent = this.formatCurrency(netBalance);
        
        // Calculate monthly change (simplified)
        const monthlyIncome = this.getMonthlyIncome();
        const changeAmount = monthlyIncome > 0 ? monthlyIncome : 0;
        document.getElementById('balanceChange').textContent = `+${this.formatCurrency(changeAmount)}`;
        
        // Update color based on balance
        const balanceEl = document.getElementById('netBalance');
        if (netBalance < 0) {
            balanceEl.style.color = 'var(--danger)';
        } else {
            balanceEl.style.color = 'white';
        }
    }

    updateTodayStats() {
        const today = new Date().toISOString().split('T')[0];
        const todayExpenses = this.expenses.filter(exp => exp.date === today);
        const todaySpending = todayExpenses.reduce((sum, exp) => sum + exp.amount, 0);
        
        document.getElementById('todaySpending').textContent = this.formatCurrency(todaySpending);
        
        const monthlyIncome = this.getMonthlyIncome();
        document.getElementById('monthIncome').textContent = this.formatCurrency(monthlyIncome);
    }

    loadRecentTransactions() {
        const recentList = document.getElementById('recentTransactions');
        const allTransactions = [
            ...this.expenses.map(exp => ({...exp, type: 'expense'})),
            ...this.income.map(inc => ({...inc, type: 'income'}))
        ].sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date))
         .slice(0, 5);

        if (allTransactions.length === 0) {
            recentList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📝</div>
                    <h3>No transactions yet</h3>
                    <p>Start by adding your first expense!</p>
                </div>
            `;
            return;
        }

        recentList.innerHTML = allTransactions.map(transaction => `
            <div class="recent-item">
                <div class="recent-icon">${this.getCategoryIcon(transaction.category)}</div>
                <div class="recent-details">
                    <div class="recent-title">${transaction.title}</div>
                    <div class="recent-subtitle">${this.formatDate(transaction.date)} • ${this.formatCategory(transaction.category)}</div>
                </div>
                <div class="recent-amount ${transaction.type}">
                    ${transaction.type === 'expense' ? '-' : '+'}${this.formatCurrency(transaction.amount)}
                </div>
            </div>
        `).join('');
    }

    updateBudgetProgress() {
        const currentMonth = new Date().toISOString().slice(0, 7);
        const monthExpenses = this.expenses.filter(exp => exp.date.startsWith(currentMonth));
        const monthSpending = monthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
        const budgetTotal = this.budget.monthly || 0;

        if (budgetTotal > 0) {
            const percentage = Math.min((monthSpending / budgetTotal) * 100, 100);
            const circumference = 2 * Math.PI * 54; // radius is 54
            const strokeDashoffset = circumference - (percentage / 100) * circumference;
            
            document.getElementById('budgetCircle').style.strokeDashoffset = strokeDashoffset;
            document.getElementById('budgetPercentage').textContent = Math.round(percentage) + '%';
            
            document.getElementById('budgetTotal').textContent = this.formatCurrency(budgetTotal);
            document.getElementById('budgetSpent').textContent = this.formatCurrency(monthSpending);
            document.getElementById('budgetRemaining').textContent = this.formatCurrency(Math.max(budgetTotal - monthSpending, 0)) + ' left';
        }
    }

    // Expense Management
    openExpenseModal(expense = null) {
        this.currentEditingExpense = expense;
        const modal = document.getElementById('expenseModal');
        const title = document.getElementById('expenseModalTitle');
        const form = document.getElementById('expenseForm');

        if (expense) {
            title.textContent = 'Edit Expense';
            document.getElementById('expenseAmount').value = expense.amount;
            document.getElementById('expenseTitle').value = expense.title;
            document.getElementById('expenseDate').value = expense.date;
            document.getElementById('expenseDescription').value = expense.description || '';
            
            // Select category
            const categoryBtn = document.querySelector(`[data-category="${expense.category}"]`);
            if (categoryBtn) {
                this.selectCategory(categoryBtn);
            }
        } else {
            title.textContent = 'Add Expense';
            form.reset();
            document.getElementById('expenseDate').value = new Date().toISOString().split('T')[0];
            document.querySelectorAll('.category-btn').forEach(btn => btn.classList.remove('selected'));
            document.getElementById('expenseCategory').value = '';
        }

        modal.classList.add('show');
    }

    closeExpenseModal() {
        document.getElementById('expenseModal').classList.remove('show');
        this.currentEditingExpense = null;
    }

    selectCategory(btn) {
        document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        document.getElementById('expenseCategory').value = btn.dataset.category;
    }

    saveExpense(e) {
        e.preventDefault();
        
        const expenseData = {
            id: this.currentEditingExpense ? this.currentEditingExpense.id : Date.now().toString(),
            title: document.getElementById('expenseTitle').value,
            amount: parseFloat(document.getElementById('expenseAmount').value),
            category: document.getElementById('expenseCategory').value,
            date: document.getElementById('expenseDate').value,
            description: document.getElementById('expenseDescription').value,
            createdAt: this.currentEditingExpense ? this.currentEditingExpense.createdAt : new Date().toISOString()
        };

        if (!expenseData.category) {
            this.showNotification('Please select a category', 'error');
            return;
        }

        if (this.currentEditingExpense) {
            const index = this.expenses.findIndex(exp => exp.id === this.currentEditingExpense.id);
            this.expenses[index] = expenseData;
        } else {
            this.expenses.push(expenseData);
        }

        this.saveData();
        this.closeExpenseModal();
        this.showNotification('Expense saved successfully!', 'success');
        this.loadData();
    }

    updateExpenseStats() {
        const currentMonth = new Date().toISOString().slice(0, 7);
        const monthExpenses = this.expenses.filter(exp => exp.date.startsWith(currentMonth));
        const monthSpending = monthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
        
        document.getElementById('monthSpending').textContent = this.formatCurrency(monthSpending);
        
        const avgDaily = monthSpending / new Date().getDate();
        document.getElementById('avgDaily').textContent = this.formatCurrency(avgDaily);
    }

    loadCategoryBreakdown() {
        const categoryBreakdown = document.getElementById('categoryBreakdown');
        const categories = {};
        
        this.expenses.forEach(expense => {
            categories[expense.category] = (categories[expense.category] || 0) + expense.amount;
        });

        const categoryItems = Object.entries(categories).map(([category, amount]) => `
            <div class="category-item">
                <div class="category-icon">${this.getCategoryIcon(category)}</div>
                <div class="category-name">${this.formatCategory(category)}</div>
                <div class="category-amount">${this.formatCurrency(amount)}</div>
            </div>
        `).join('');

        categoryBreakdown.innerHTML = categoryItems || '<p>No expenses yet</p>';
    }

    renderExpenses(filter = 'all') {
        const expenseList = document.getElementById('expenseList');
        let filteredExpenses = this.expenses;

        const today = new Date();
        const todayStr = today.toISOString().split('T')[0];
        const weekAgo = new Date(today.setDate(today.getDate() - 7)).toISOString().split('T')[0];
        const monthStart = new Date().toISOString().slice(0, 7);

        switch(filter) {
            case 'today':
                filteredExpenses = this.expenses.filter(exp => exp.date === todayStr);
                break;
            case 'week':
                filteredExpenses = this.expenses.filter(exp => exp.date >= weekAgo);
                break;
            case 'month':
                filteredExpenses = this.expenses.filter(exp => exp.date.startsWith(monthStart));
                break;
        }

        if (filteredExpenses.length === 0) {
            expenseList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">💸</div>
                    <h3>No expenses found</h3>
                    <p>Add your first expense to get started!</p>
                </div>
            `;
            return;
        }

        const sortedExpenses = filteredExpenses.sort((a, b) => new Date(b.date) - new Date(a.date));

        expenseList.innerHTML = sortedExpenses.map(expense => `
            <div class="expense-item" data-id="${expense.id}">
                <div class="expense-icon">${this.getCategoryIcon(expense.category)}</div>
                <div class="expense-details">
                    <div class="expense-title">${expense.title}</div>
                    <div class="expense-meta">${this.formatCategory(expense.category)} • ${this.formatDate(expense.date)}</div>
                </div>
                <div class="expense-amount">-${this.formatCurrency(expense.amount)}</div>
                <div class="expense-actions">
                    <button class="action-btn" onclick="expenseTracker.editExpense('${expense.id}')" title="Edit">✏️</button>
                    <button class="action-btn" onclick="expenseTracker.deleteExpense('${expense.id}')" title="Delete">🗑️</button>
                </div>
            </div>
        `).join('');
    }

    editExpense(id) {
        const expense = this.expenses.find(exp => exp.id === id);
        if (expense) {
            this.openExpenseModal(expense);
        }
    }

    deleteExpense(id) {
        if (confirm('Are you sure you want to delete this expense?')) {
            this.expenses = this.expenses.filter(exp => exp.id !== id);
            this.saveData();
            this.loadData();
            this.showNotification('Expense deleted successfully!', 'success');
        }
    }

    filterExpenses(filter) {
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
        this.renderExpenses(filter);
    }

    // Bills Management
    openBillModal(bill = null) {
        this.currentEditingBill = bill;
        const modal = document.getElementById('billModal');
        const title = document.getElementById('billModalTitle');
        const form = document.getElementById('billForm');

        if (bill) {
            title.textContent = 'Edit Bill';
            document.getElementById('billTitle').value = bill.title;
            document.getElementById('billAmount').value = bill.amount;
            document.getElementById('billCategory').value = bill.category;
            document.getElementById('billDueDate').value = bill.dueDate;
            document.getElementById('billRecurring').value = bill.recurring;
        } else {
            title.textContent = 'Add Bill';
            form.reset();
            const nextMonth = new Date();
            nextMonth.setMonth(nextMonth.getMonth() + 1);
            document.getElementById('billDueDate').value = nextMonth.toISOString().split('T')[0];
        }

        modal.classList.add('show');
    }

    closeBillModal() {
        document.getElementById('billModal').classList.remove('show');
        this.currentEditingBill = null;
    }

    saveBill(e) {
        e.preventDefault();
        
        const billData = {
            id: this.currentEditingBill ? this.currentEditingBill.id : Date.now().toString(),
            title: document.getElementById('billTitle').value,
            amount: parseFloat(document.getElementById('billAmount').value),
            category: document.getElementById('billCategory').value,
            dueDate: document.getElementById('billDueDate').value,
            recurring: document.getElementById('billRecurring').value,
            status: this.currentEditingBill ? this.currentEditingBill.status : 'pending',
            createdAt: this.currentEditingBill ? this.currentEditingBill.createdAt : new Date().toISOString()
        };

        if (this.currentEditingBill) {
            const index = this.bills.findIndex(bill => bill.id === this.currentEditingBill.id);
            this.bills[index] = billData;
        } else {
            this.bills.push(billData);
        }

        this.saveData();
        this.closeBillModal();
        this.showNotification('Bill saved successfully!', 'success');
        this.loadBillsData();
    }

    updateBillsOverview() {
        const today = new Date();
        const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
        
        const dueThisWeek = this.bills.filter(bill => {
            const dueDate = new Date(bill.dueDate);
            return dueDate <= weekFromNow && bill.status === 'pending';
        });
        
        const totalAmount = this.bills.reduce((sum, bill) => sum + bill.amount, 0);
        
        document.getElementById('dueThisWeek').textContent = dueThisWeek.length;
        document.getElementById('totalBillsAmount').textContent = this.formatCurrency(totalAmount);
    }

    renderBills() {
        const billsList = document.getElementById('billsList');

        if (this.bills.length === 0) {
            billsList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📅</div>
                    <h3>No bill reminders</h3>
                    <p>Add your first bill to get started!</p>
                </div>
            `;
            return;
        }

        const sortedBills = this.bills.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

        billsList.innerHTML = sortedBills.map(bill => {
            const daysUntilDue = this.getDaysUntilDue(bill.dueDate);
            const urgencyClass = this.getBillUrgencyClass(daysUntilDue);
            const statusIcon = bill.status === 'paid' ? '✅' : '⏳';

            return `
                <div class="bill-item ${urgencyClass}" data-id="${bill.id}">
                    <div class="bill-icon">${this.getBillCategoryIcon(bill.category)}</div>
                    <div class="bill-details">
                        <div class="bill-title">${bill.title}</div>
                        <div class="bill-meta">${this.formatBillCategory(bill.category)} • Due: ${this.formatDate(bill.dueDate)}</div>
                        <div class="bill-urgency">${this.getBillUrgencyText(daysUntilDue)}</div>
                    </div>
                    <div class="bill-amount">${this.formatCurrency(bill.amount)}</div>
                    <div class="bill-status">
                        <button class="action-btn ${bill.status}" onclick="expenseTracker.markBillPaid('${bill.id}')" title="Toggle status">
                            ${statusIcon}
                        </button>
                    </div>
                    <div class="bill-actions">
                        <button class="action-btn" onclick="expenseTracker.editBill('${bill.id}')" title="Edit">✏️</button>
                        <button class="action-btn" onclick="expenseTracker.deleteBill('${bill.id}')" title="Delete">🗑️</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    editBill(id) {
        const bill = this.bills.find(bill => bill.id === id);
        if (bill) {
            this.openBillModal(bill);
        }
    }

    deleteBill(id) {
        if (confirm('Are you sure you want to delete this bill?')) {
            this.bills = this.bills.filter(bill => bill.id !== id);
            this.saveData();
            this.loadBillsData();
            this.showNotification('Bill deleted successfully!', 'success');
        }
    }

    markBillPaid(id) {
        const bill = this.bills.find(bill => bill.id === id);
        if (bill) {
            bill.status = bill.status === 'paid' ? 'pending' : 'paid';
            this.saveData();
            this.loadBillsData();
            this.showNotification(`Bill marked as ${bill.status}!`, 'success');
        }
    }

    getDaysUntilDue(dueDate) {
        const today = new Date();
        const due = new Date(dueDate);
        const diffTime = due - today;
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    getBillUrgencyClass(days) {
        if (days < 0) return 'overdue';
        if (days <= 3) return 'urgent';
        if (days <= 7) return 'warning';
        return 'normal';
    }

    getBillUrgencyText(days) {
        if (days < 0) return `${Math.abs(days)} days overdue`;
        if (days === 0) return 'Due today';
        if (days === 1) return 'Due tomorrow';
        return `${days} days remaining`;
    }

    getBillCategoryIcon(category) {
        const icons = {
            'utilities': '⚡',
            'rent': '🏠',
            'insurance': '🛡️',
            'subscription': '📱',
            'loan': '💳'
        };
        return icons[category] || '📝';
    }

    formatBillCategory(category) {
        const categories = {
            'utilities': 'Utilities',
            'rent': 'Rent',
            'insurance': 'Insurance',
            'subscription': 'Subscription',
            'loan': 'Loan'
        };
        return categories[category] || category;
    }

    // Khata Management
    openKhataModal(entry = null) {
        this.currentEditingKhata = entry;
        const modal = document.getElementById('khataModal');
        const title = document.getElementById('khataModalTitle');
        const form = document.getElementById('khataForm');

        if (entry) {
            title.textContent = 'Edit Entry';
            document.getElementById('khataPersonName').value = entry.personName;
            document.getElementById('khataAmount').value = entry.amount;
            document.getElementById('khataDate').value = entry.date;
            document.getElementById('khataNotes').value = entry.notes || '';
            
            // Select type
            const typeBtn = document.querySelector(`[data-type="${entry.type}"]`);
            if (typeBtn) {
                this.selectKhataType(typeBtn);
            }
        } else {
            title.textContent = 'Add Entry';
            form.reset();
            document.getElementById('khataDate').value = new Date().toISOString().split('T')[0];
            document.querySelectorAll('.type-btn').forEach(btn => btn.classList.remove('selected'));
            document.getElementById('khataType').value = '';
        }

        modal.classList.add('show');
    }

    closeKhataModal() {
        document.getElementById('khataModal').classList.remove('show');
        this.currentEditingKhata = null;
    }

    selectKhataType(btn) {
        document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        document.getElementById('khataType').value = btn.dataset.type;
    }

    saveKhata(e) {
        e.preventDefault();
        
        const khataData = {
            id: this.currentEditingKhata ? this.currentEditingKhata.id : Date.now().toString(),
            type: document.getElementById('khataType').value,
            personName: document.getElementById('khataPersonName').value,
            amount: parseFloat(document.getElementById('khataAmount').value),
            date: document.getElementById('khataDate').value,
            notes: document.getElementById('khataNotes').value,
            createdAt: this.currentEditingKhata ? this.currentEditingKhata.createdAt : new Date().toISOString()
        };

        if (!khataData.type) {
            this.showNotification('Please select a type', 'error');
            return;
        }

        if (this.currentEditingKhata) {
            const index = this.khata.findIndex(entry => entry.id === this.currentEditingKhata.id);
            this.khata[index] = khataData;
        } else {
            this.khata.push(khataData);
        }

        this.saveData();
        this.closeKhataModal();
        this.showNotification('Khata entry saved successfully!', 'success');
        this.loadKhataData();
    }

    updateKhataOverview() {
        const totalLent = this.khata.filter(entry => entry.type === 'lent').reduce((sum, entry) => sum + entry.amount, 0);
        const totalBorrowed = this.khata.filter(entry => entry.type === 'borrowed').reduce((sum, entry) => sum + entry.amount, 0);
        const netPosition = totalLent - totalBorrowed;

        document.getElementById('totalLent').textContent = this.formatCurrency(totalLent);
        document.getElementById('totalBorrowed').textContent = this.formatCurrency(totalBorrowed);
        document.getElementById('netPosition').textContent = this.formatCurrency(netPosition);
        
        // Update net position color
        const netEl = document.getElementById('netPosition');
        if (netPosition > 0) {
            netEl.style.color = 'var(--success)';
        } else if (netPosition < 0) {
            netEl.style.color = 'var(--danger)';
        } else {
            netEl.style.color = 'var(--text-primary)';
        }
    }

    renderKhataEntries() {
        const khataList = document.getElementById('khataList');

        if (this.khata.length === 0) {
            khataList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📖</div>
                    <h3>No khata entries</h3>
                    <p>Start tracking your lending and borrowing!</p>
                </div>
            `;
            return;
        }

        const sortedEntries = this.khata.sort((a, b) => new Date(b.date) - new Date(a.date));

        khataList.innerHTML = sortedEntries.map(entry => `
            <div class="khata-item ${entry.type}" data-id="${entry.id}">
                <div class="khata-person">👤</div>
                <div class="khata-info">
                    <div class="khata-person-name">${entry.personName}</div>
                    <div class="khata-type">
                        ${entry.type === 'lent' ? 'Money Lent' : 'Money Borrowed'} • ${this.formatDate(entry.date)}
                        ${entry.notes ? ` • ${entry.notes}` : ''}
                    </div>
                </div>
                <div class="khata-entry-amount">${entry.type === 'lent' ? '+' : '-'}${this.formatCurrency(entry.amount)}</div>
                <div class="khata-actions">
                    <button class="action-btn" onclick="expenseTracker.editKhataEntry('${entry.id}')" title="Edit">✏️</button>
                    <button class="action-btn" onclick="expenseTracker.deleteKhataEntry('${entry.id}')" title="Delete">🗑️</button>
                </div>
            </div>
        `).join('');
    }

    editKhataEntry(id) {
        const entry = this.khata.find(entry => entry.id === id);
        if (entry) {
            this.openKhataModal(entry);
        }
    }

    deleteKhataEntry(id) {
        if (confirm('Are you sure you want to delete this khata entry?')) {
            this.khata = this.khata.filter(entry => entry.id !== id);
            this.saveData();
            this.loadKhataData();
            this.showNotification('Khata entry deleted successfully!', 'success');
        }
    }

    // Budget Management
    setBudget() {
        const budgetAmount = parseFloat(document.getElementById('monthlyBudgetInput').value);
        if (budgetAmount && budgetAmount > 0) {
            this.budget.monthly = budgetAmount;
            this.saveData();
            this.updateBudgetDisplay();
            this.showNotification('Budget set successfully!', 'success');
        }
    }

    updateBudgetDisplay() {
        document.getElementById('monthlyBudgetInput').value = this.budget.monthly || '';
        this.updateBudgetProgress();
    }

    // Utility Functions
    updateCurrency(currency) {
        this.settings.currency = currency;
        this.saveData();
        this.loadData();
        this.showNotification('Currency updated!', 'success');
    }

    getMonthlyIncome() {
        const currentMonth = new Date().toISOString().slice(0, 7);
        return this.income.filter(inc => inc.date.startsWith(currentMonth)).reduce((sum, inc) => sum + inc.amount, 0);
    }

    formatCurrency(amount) {
        const symbols = { 'INR': '₹', 'USD': '$', 'EUR': '€' };
        const symbol = symbols[this.settings.currency] || '₹';
        return `${symbol}${Math.abs(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-IN', {
            month: 'short',
            day: 'numeric'
        });
    }

    formatCategory(category) {
        const categories = {
            'food': 'Food & Dining',
            'transport': 'Transportation',
            'shopping': 'Shopping',
            'entertainment': 'Entertainment',
            'bills': 'Bills & Utilities',
            'health': 'Healthcare'
        };
        return categories[category] || category;
    }

    getCategoryIcon(category) {
        const icons = {
            'food': '🍽️',
            'transport': '🚗',
            'shopping': '🛍️',
            'entertainment': '🎬',
            'bills': '💡',
            'health': '🏥'
        };
        return icons[category] || '📝';
    }

    closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('show');
        });
        this.currentEditingExpense = null;
        this.currentEditingBill = null;
        this.currentEditingKhata = null;
    }

    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 4000);
    }

    saveData() {
        localStorage.setItem('expenses', JSON.stringify(this.expenses));
        localStorage.setItem('income', JSON.stringify(this.income));
        localStorage.setItem('bills', JSON.stringify(this.bills));
        localStorage.setItem('khata', JSON.stringify(this.khata));
        localStorage.setItem('budget', JSON.stringify(this.budget));
        localStorage.setItem('goals', JSON.stringify(this.goals));
        localStorage.setItem('settings', JSON.stringify(this.settings));
    }

    loadData() {
        this.loadHomeData();
        this.loadExpensesData();
        this.loadBillsData();
        this.loadKhataData();
        this.loadBudgetData();
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.expenseTracker = new ModernExpenseTracker();
});

// Service Worker Registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(registration => console.log('SW registered'))
            .catch(registrationError => console.log('SW registration failed'));
    });
}