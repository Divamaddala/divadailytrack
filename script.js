// Initialize variables and DOM elements
let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
let categoryChart = null;
let trendChart = null;
const currentDate = new Date();

// DOM Elements
const expenseForm = document.getElementById('expense-form');
const expenseDate = document.getElementById('expense-date');
const expenseItem = document.getElementById('expense-item');
const expenseCategory = document.getElementById('expense-category');
const expenseQuantity = document.getElementById('expense-quantity');
const expensePrice = document.getElementById('expense-price');
const expensesBody = document.getElementById('expenses-body');
const totalExpenses = document.getElementById('total-expenses');
const expensePeriod = document.getElementById('expense-period');
const noExpensesMessage = document.getElementById('no-expenses-message');
const filterType = document.getElementById('filter-type');
const filterDate = document.getElementById('filter-date');
const filterMonth = document.getElementById('filter-month');
const filterYear = document.getElementById('filter-year');
const dayFilter = document.getElementById('day-filter');
const monthFilter = document.getElementById('month-filter');
const yearFilter = document.getElementById('year-filter');
const applyFilterBtn = document.getElementById('apply-filter');
const themeSwitch = document.getElementById('theme-switch');

// Set default date values
const today = new Date().toISOString().split('T')[0];
expenseDate.value = today;
filterDate.value = today;

// Set default month value (current month)
const currentMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
filterMonth.value = currentMonth;

// Populate year filter dropdown
populateYearFilter();

// Theme toggle functionality
themeSwitch.addEventListener('click', toggleTheme);
initTheme();

// Event Listeners
expenseForm.addEventListener('submit', addExpense);
applyFilterBtn.addEventListener('click', applyFilter);
filterType.addEventListener('change', toggleFilterFields);

// Initialize the app
loadExpenses();
applyFilter();

// Functions
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeSwitch.innerHTML = '<i class="fas fa-sun"></i><span>Light Mode</span>';
    } else {
        document.body.classList.remove('dark-mode');
        themeSwitch.innerHTML = '<i class="fas fa-moon"></i><span>Dark Mode</span>';
    }
}

function toggleTheme() {
    if (document.body.classList.contains('dark-mode')) {
        document.body.classList.remove('dark-mode');
        localStorage.setItem('theme', 'light');
        themeSwitch.innerHTML = '<i class="fas fa-moon"></i><span>Dark Mode</span>';
    } else {
        document.body.classList.add('dark-mode');
        localStorage.setItem('theme', 'dark');
        themeSwitch.innerHTML = '<i class="fas fa-sun"></i><span>Light Mode</span>';
    }
}

function populateYearFilter() {
    const yearSelect = document.getElementById('filter-year');
    const currentYear = new Date().getFullYear();

    // Clear existing options
    yearSelect.innerHTML = '';

    // Add options for the last 5 years and next 2 years
    for (let year = currentYear - 5; year <= currentYear + 2; year++) {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        if (year === currentYear) {
            option.selected = true;
        }
        yearSelect.appendChild(option);
    }
}

function toggleFilterFields() {
    const selectedFilter = filterType.value;

    // Hide all filter fields first
    dayFilter.style.display = 'none';
    monthFilter.style.display = 'none';
    yearFilter.style.display = 'none';

    // Show the selected filter field
    if (selectedFilter === 'day') {
        dayFilter.style.display = 'block';
    } else if (selectedFilter === 'month') {
        monthFilter.style.display = 'block';
    } else if (selectedFilter === 'year') {
        yearFilter.style.display = 'block';
    }
}

function addExpense(e) {
    e.preventDefault();

    const date = expenseDate.value;
    const item = expenseItem.value;
    const category = expenseCategory.value;
    const quantity = parseInt(expenseQuantity.value);
    const price = parseFloat(expensePrice.value);
    const total = quantity * price;
    const timestamp = new Date().toISOString();

    const expense = {
        id: Date.now().toString(),
        date,
        timestamp,
        item,
        category,
        quantity,
        price,
        total
    };

    expenses.push(expense);
    saveExpenses();

    // Reset form
    expenseForm.reset();
    expenseDate.value = today;
    expenseQuantity.value = 1;

    // Refresh the display
    applyFilter();

    // Show success message
    showNotification('Expense added successfully!', 'success');
}

function saveExpenses() {
    localStorage.setItem('expenses', JSON.stringify(expenses));
}

function loadExpenses() {
    expenses = JSON.parse(localStorage.getItem('expenses')) || [];
}

function deleteExpense(id) {
    if (confirm('Are you sure you want to delete this expense?')) {
        expenses = expenses.filter(expense => expense.id !== id);
        saveExpenses();
        applyFilter();
        showNotification('Expense deleted successfully!', 'success');
    }
}

function editExpense(id) {
    const expense = expenses.find(expense => expense.id === id);

    if (expense) {
        expenseDate.value = expense.date;
        expenseItem.value = expense.item;
        expenseCategory.value = expense.category;
        expenseQuantity.value = expense.quantity;
        expensePrice.value = expense.price;

        // Remove the expense from the array
        expenses = expenses.filter(exp => exp.id !== id);
        saveExpenses();
        applyFilter();

        // Scroll to the form
        document.querySelector('.expense-form').scrollIntoView({
            behavior: 'smooth'
        });

        showNotification('Expense ready for editing', 'info');
    }
}

function applyFilter() {
    const filterTypeValue = filterType.value;
    let filteredExpenses = [];
    let periodText = '';

    if (filterTypeValue === 'day') {
        const selectedDate = filterDate.value;
        filteredExpenses = expenses.filter(expense => expense.date === selectedDate);

        const formattedDate = new Date(selectedDate).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });

        periodText = formattedDate;
    } else if (filterTypeValue === 'month') {
        const selectedMonth = filterMonth.value;
        const [year, month] = selectedMonth.split('-');

        filteredExpenses = expenses.filter(expense => {
            const expenseDate = new Date(expense.date);
            return expenseDate.getFullYear() === parseInt(year) &&
                expenseDate.getMonth() + 1 === parseInt(month);
        });

        const formattedMonth = new Date(selectedMonth + '-01').toLocaleDateString('en-IN', {
            month: 'long',
            year: 'numeric'
        });

        periodText = formattedMonth;
    } else if (filterTypeValue === 'year') {
        const selectedYear = filterYear.value;

        filteredExpenses = expenses.filter(expense => {
            const expenseDate = new Date(expense.date);
            return expenseDate.getFullYear() === parseInt(selectedYear);
        });

        periodText = selectedYear;
    }

    displayExpenses(filteredExpenses);
    updateSummary(filteredExpenses, periodText);
    updateCharts(filteredExpenses, filterTypeValue);
}

function displayExpenses(filteredExpenses) {
    expensesBody.innerHTML = '';

    if (filteredExpenses.length === 0) {
        noExpensesMessage.style.display = 'block';
        return;
    }

    noExpensesMessage.style.display = 'none';

    // Sort expenses by date and time (newest first)
    filteredExpenses.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    filteredExpenses.forEach(expense => {
        const row = document.createElement('tr');

        // Format date and time
        const expenseDateTime = new Date(expense.timestamp);
        const formattedDate = expenseDateTime.toLocaleDateString('en-IN');
        const formattedTime = expenseDateTime.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        });

        row.innerHTML = `
            <td>${formattedDate}<br><small>${formattedTime}</small></td>
            <td>${expense.item}</td>
            <td>${expense.category}</td>
            <td>${expense.quantity}</td>
            <td>₹${expense.price.toFixed(2)}</td>
            <td>₹${expense.total.toFixed(2)}</td>
            <td>
                <button class="action-btn edit-btn" onclick="editExpense('${expense.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete-btn" onclick="deleteExpense('${expense.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;

        expensesBody.appendChild(row);
    });
}

function updateSummary(filteredExpenses, periodText) {
    const total = filteredExpenses.reduce((sum, expense) => sum + expense.total, 0);
    totalExpenses.textContent = `₹${total.toFixed(2)}`;
    expensePeriod.textContent = periodText;
}

function updateCharts(filteredExpenses, filterType) {
    updateCategoryChart(filteredExpenses);
    updateTrendChart(filteredExpenses, filterType);
}

function updateCategoryChart(filteredExpenses) {
    // Destroy existing chart if it exists
    if (categoryChart) {
        categoryChart.destroy();
    }

    // Group expenses by category
    const categoryData = {};

    filteredExpenses.forEach(expense => {
        if (categoryData[expense.category]) {
            categoryData[expense.category] += expense.total;
        } else {
            categoryData[expense.category] = expense.total;
        }
    });

    const categories = Object.keys(categoryData);
    const amounts = Object.values(categoryData);

    // Create chart
    const ctx = document.getElementById('category-chart').getContext('2d');
    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: categories,
            datasets: [{
                data: amounts,
                backgroundColor: [
                    '#4a6fa5', '#ff9800', '#4caf50', '#f44336',
                    '#9c27b0', '#2196f3', '#ffeb3b', '#795548'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-color')
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.raw || 0;
                            const total = context.chart.data.datasets[0].data.reduce((a, b) => a + b, 0);
                            const percentage = Math.round((value / total) * 100);
                            return `${label}: ₹${value.toFixed(2)} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

function updateTrendChart(filteredExpenses, filterType) {
    // Destroy existing chart if it exists
    if (trendChart) {
        trendChart.destroy();
    }

    let labels = [];
    let data = [];

    if (filterType === 'day') {
        // Group by hours for day view
        const hourlyData = {};

        // Initialize all hours with 0
        for (let i = 0; i < 24; i++) {
            const hour = i < 10 ? `0${i}:00` : `${i}:00`;
            hourlyData[hour] = 0;
        }

        filteredExpenses.forEach(expense => {
            const date = new Date(expense.timestamp);
            const hour = date.getHours();
            const hourStr = hour < 10 ? `0${hour}:00` : `${hour}:00`;

            hourlyData[hourStr] += expense.total;
        });

        labels = Object.keys(hourlyData);
        data = Object.values(hourlyData);
    } else if (filterType === 'month') {
        // Group by days for month view
        const dailyData = {};

        // Get the selected month and year
        const [year, month] = filterMonth.value.split('-');
        const daysInMonth = new Date(year, month, 0).getDate();

        // Initialize all days with 0
        for (let i = 1; i <= daysInMonth; i++) {
            const day = i < 10 ? `0${i}` : `${i}`;
            dailyData[day] = 0;
        }

        filteredExpenses.forEach(expense => {
            const date = new Date(expense.date);
            const day = date.getDate();
            const dayStr = day < 10 ? `0${day}` : `${day}`;

            dailyData[dayStr] += expense.total;
        });

        labels = Object.keys(dailyData);
        data = Object.values(dailyData);
    } else if (filterType === 'year') {
        // Group by months for year view
        const monthlyData = {
            'Jan': 0,
            'Feb': 0,
            'Mar': 0,
            'Apr': 0,
            'May': 0,
            'Jun': 0,
            'Jul': 0,
            'Aug': 0,
            'Sep': 0,
            'Oct': 0,
            'Nov': 0,
            'Dec': 0
        };

        filteredExpenses.forEach(expense => {
            const date = new Date(expense.date);
            const month = date.toLocaleString('en-US', {
                month: 'short'
            });

            monthlyData[month] += expense.total;
        });

        labels = Object.keys(monthlyData);
        data = Object.values(monthlyData);
    }

    // Create chart
    const ctx = document.getElementById('trend-chart').getContext('2d');
    trendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Expenses',
                data: data,
                backgroundColor: 'rgba(74, 111, 165, 0.2)',
                borderColor: 'rgba(74, 111, 165, 1)',
                borderWidth: 2,
                tension: 0.3,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '₹' + value;
                        },
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-color')
                    },
                    grid: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--border-color')
                    }
                },
                x: {
                    ticks: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-color')
                    },
                    grid: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--border-color')
                    }
                }
            },
            plugins: {
                legend: {
                    labels: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-color')
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return 'Expenses: ₹' + context.raw.toFixed(2);
                        }
                    }
                }
            }
        }
    });
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    // Style the notification
    notification.style.position = 'fixed';
    notification.style.bottom = '20px';
    notification.style.right = '20px';
    notification.style.padding = '10px 20px';
    notification.style.borderRadius = '5px';
    notification.style.zIndex = '1000';
    notification.style.animation = 'fadeIn 0.3s ease-out';

    // Set background color based on type
    if (type === 'success') {
        notification.style.backgroundColor = 'var(--success-color)';
    } else if (type === 'error') {
        notification.style.backgroundColor = 'var(--error-color)';
    } else {
        notification.style.backgroundColor = 'var(--primary-color)';
    }

    notification.style.color = 'white';

    // Add to body
    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Add keyframe animation for notification fadeOut
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from { opacity: 1; transform: translateY(0); }
        to { opacity: 0; transform: translateY(10px); }
    }
`;
document.head.appendChild(style);

// Export functionality
document.addEventListener('DOMContentLoaded', function() {
    // Add export button to the expense list section
    const expenseListHeader = document.querySelector('.expense-list h2');
    const exportBtn = document.createElement('button');
    exportBtn.innerHTML = '<i class="fas fa-download"></i> Export Data';
    exportBtn.className = 'export-btn';
    exportBtn.style.marginLeft = '10px';
    exportBtn.style.fontSize = '0.8rem';
    exportBtn.style.padding = '5px 10px';
    exportBtn.style.backgroundColor = 'var(--accent-color)';

    exportBtn.addEventListener('click', exportExpensesData);
    expenseListHeader.appendChild(exportBtn);
});

function exportExpensesData() {
    // Get the current filtered expenses
    const filterTypeValue = filterType.value;
    let filteredExpenses = [];
    let periodText = '';

    if (filterTypeValue === 'day') {
        const selectedDate = filterDate.value;
        filteredExpenses = expenses.filter(expense => expense.date === selectedDate);
        periodText = new Date(selectedDate).toLocaleDateString('en-IN');
    } else if (filterTypeValue === 'month') {
        const selectedMonth = filterMonth.value;
        const [year, month] = selectedMonth.split('-');

        filteredExpenses = expenses.filter(expense => {
            const expenseDate = new Date(expense.date);
            return expenseDate.getFullYear() === parseInt(year) &&
                expenseDate.getMonth() + 1 === parseInt(month);
        });

        periodText = new Date(selectedMonth + '-01').toLocaleDateString('en-IN', {
            month: 'long',
            year: 'numeric'
        });
    } else if (filterTypeValue === 'year') {
        const selectedYear = filterYear.value;

        filteredExpenses = expenses.filter(expense => {
            const expenseDate = new Date(expense.date);
            return expenseDate.getFullYear() === parseInt(selectedYear);
        });

        periodText = selectedYear;
    }

    if (filteredExpenses.length === 0) {
        showNotification('No data to export!', 'error');
        return;
    }

    // Create CSV content
    let csvContent = 'Date,Time,Item,Category,Quantity,Price (₹),Total (₹)\n';

    filteredExpenses.forEach(expense => {
        const expenseDateTime = new Date(expense.timestamp);
        const formattedDate = expenseDateTime.toLocaleDateString('en-IN');
        const formattedTime = expenseDateTime.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        });

        csvContent += `${formattedDate},${formattedTime},"${expense.item}","${expense.category}",${expense.quantity},${expense.price.toFixed(2)},${expense.total.toFixed(2)}\n`;
    });

    // Create a download link
    const blob = new Blob([csvContent], {
        type: 'text/csv;charset=utf-8;'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Expenses_${periodText.replace(/\s/g, '_')}.csv`);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showNotification('Data exported successfully!', 'success');
}

// Add backup and restore functionality
document.addEventListener('DOMContentLoaded', function() {
    // Add backup and restore buttons to the footer
    const footer = document.querySelector('footer');
    const backupContainer = document.createElement('div');
    backupContainer.className = 'backup-container';
    backupContainer.style.marginTop = '15px';
    backupContainer.style.display = 'flex';
    backupContainer.style.justifyContent = 'center';
    backupContainer.style.gap = '10px';

    const backupBtn = document.createElement('button');
    backupBtn.innerHTML = '<i class="fas fa-save"></i> Backup Data';
    backupBtn.className = 'backup-btn';
    backupBtn.style.fontSize = '0.8rem';
    backupBtn.style.padding = '5px 10px';
    backupBtn.style.backgroundColor = 'var(--primary-color)';

    const restoreBtn = document.createElement('button');
    restoreBtn.innerHTML = '<i class="fas fa-upload"></i> Restore Data';
    restoreBtn.className = 'restore-btn';
    restoreBtn.style.fontSize = '0.8rem';
    restoreBtn.style.padding = '5px 10px';
    restoreBtn.style.backgroundColor = 'var(--secondary-color)';

    backupBtn.addEventListener('click', backupData);
    restoreBtn.addEventListener('click', restoreData);

    backupContainer.appendChild(backupBtn);
    backupContainer.appendChild(restoreBtn);
    footer.appendChild(backupContainer);
});

function backupData() {
    const data = {
        expenses: expenses,
        version: '1.0',
        timestamp: new Date().toISOString()
    };

    const jsonData = JSON.stringify(data);
    const blob = new Blob([jsonData], {
        type: 'application/json'
    });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `ExpensesBackup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();

    URL.revokeObjectURL(url);
    showNotification('Backup created successfully!', 'success');
}

function restoreData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';

    input.onchange = e => {
        const file = e.target.files[0];

        if (!file) {
            return;
        }

        const reader = new FileReader();

        reader.onload = function(event) {
            try {
                const data = JSON.parse(event.target.result);

                if (!data.expenses || !Array.isArray(data.expenses)) {
                    throw new Error('Invalid backup file format');
                }

                if (confirm(`Are you sure you want to restore ${data.expenses.length} expenses? This will replace your current data.`)) {
                    expenses = data.expenses;
                    saveExpenses();
                    applyFilter();
                    showNotification('Data restored successfully!', 'success');
                }
            } catch (error) {
                showNotification('Error restoring data: ' + error.message, 'error');
            }
        };

        reader.readAsText(file);
    };

    input.click();
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Set default filter to current date
    applyFilter();

    // Check for dark mode preference
    initTheme();
});