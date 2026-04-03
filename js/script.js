// Konfigurasi Format Rupiah
const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number);
};

// Ambil elemen DOM
const form = document.getElementById('transaction-form');
const itemName = document.getElementById('item-name');
const itemAmount = document.getElementById('item-amount');
const itemCategory = document.getElementById('item-category');
const transactionList = document.getElementById('transaction-list');
const balanceDisplay = document.getElementById('balance');
const budgetLimitInput = document.getElementById('budget-limit');
const budgetWarning = document.getElementById('budget-warning');
const sortSelect = document.getElementById('sort-select');
const themeToggle = document.getElementById('theme-toggle');

// State Aplikasi
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let budgetLimit = localStorage.getItem('budgetLimit') || 0;
let isDarkMode = localStorage.getItem('theme') === 'dark';
let expenseChart; 

// Inisialisasi Aplikasi
function init() {
    budgetLimitInput.value = budgetLimit > 0 ? budgetLimit : '';
    applyTheme();
    updateUI();
}

// Menangani Submit Form
form.addEventListener('submit', (e) => {
    e.preventDefault();

    const transaction = {
        id: Date.now(),
        name: itemName.value,
        amount: parseInt(itemAmount.value),
        category: itemCategory.value
    };

    transactions.push(transaction);
    saveData();
    updateUI();
    form.reset();
});

// Fungsi Hapus Transaksi
function deleteTransaction(id) {
    transactions = transactions.filter(transaction => transaction.id !== id);
    saveData();
    updateUI();
}

// Menangani Perubahan Batas Anggaran
budgetLimitInput.addEventListener('input', (e) => {
    budgetLimit = e.target.value;
    localStorage.setItem('budgetLimit', budgetLimit);
    checkBudget();
});

// Menangani Sorting
sortSelect.addEventListener('change', updateUI);

// Menangani Mode Gelap
themeToggle.addEventListener('click', () => {
    isDarkMode = !isDarkMode;
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    applyTheme();
    updateChart(); // Render ulang warna teks chart
});

function applyTheme() {
    if (isDarkMode) {
        document.body.setAttribute('data-theme', 'dark');
        themeToggle.innerText = '☀️ Mode Terang';
    } else {
        document.body.removeAttribute('data-theme');
        themeToggle.innerText = '🌙 Mode Gelap';
    }
}

// Simpan ke Local Storage
function saveData() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Perbarui Tampilan UI secara Keseluruhan
function updateUI() {
    renderList();
    updateBalance();
    updateChart();
}

// Render Daftar Transaksi (Sesuai Layout Gambar)
function renderList() {
    transactionList.innerHTML = '';

    let sortedTransactions = [...transactions];
    const sortValue = sortSelect.value;
    
    if (sortValue === 'terbesar') {
        sortedTransactions.sort((a, b) => b.amount - a.amount);
    } else if (sortValue === 'terkecil') {
        sortedTransactions.sort((a, b) => a.amount - b.amount);
    } // "terbaru" adalah default

    sortedTransactions.forEach(transaction => {
        const li = document.createElement('li');
        li.className = 'transaction-item';
        
        // Struktur HTML dibuat persis mirip gambar yang kamu kirim
        li.innerHTML = `
            <div class="item-details">
                <span class="item-name">${transaction.name}</span>
                <span class="item-amount">${formatRupiah(transaction.amount)}</span>
                <span class="item-category">${transaction.category}</span>
            </div>
            <button class="delete-btn" onclick="deleteTransaction(${transaction.id})">Delete</button>
        `;
        transactionList.appendChild(li);
    });
}

// Update Saldo dan Cek Limit
function updateBalance() {
    const total = transactions.reduce((acc, curr) => acc + curr.amount, 0);
    balanceDisplay.innerText = formatRupiah(total);
    checkBudget(total);
}

function checkBudget(totalAmount) {
    const total = totalAmount !== undefined ? totalAmount : transactions.reduce((acc, curr) => acc + curr.amount, 0);
    
    if (budgetLimit > 0 && total > budgetLimit) {
        balanceDisplay.classList.add('over-budget');
        budgetWarning.classList.remove('hidden');
    } else {
        balanceDisplay.classList.remove('over-budget');
        budgetWarning.classList.add('hidden');
    }
}

// Render Grafik (Chart.js)
function updateChart() {
    const ctx = document.getElementById('expense-chart').getContext('2d');
    
    const categoryTotals = { Food: 0, Transport: 0, Fun: 0 };
    transactions.forEach(t => {
        if(categoryTotals[t.category] !== undefined) {
            categoryTotals[t.category] += t.amount;
        }
    });

    const dataValues = [categoryTotals.Food, categoryTotals.Transport, categoryTotals.Fun];
    const textColor = isDarkMode ? '#ffffff' : '#333333';

    if (expenseChart) {
        expenseChart.destroy();
    }

    if (transactions.length === 0) {
        return;
    }

    expenseChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Food', 'Transport', 'Fun'],
            datasets: [{
                data: dataValues,
                // Warna Hijau (Food), Biru (Transport), Oranye (Fun) disesuaikan dengan gambar
                backgroundColor: ['#2ecc71', '#3498db', '#e67e22'], 
                borderWidth: isDarkMode ? 0 : 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom', // Legend ditaruh di bawah seperti gambar
                    labels: { color: textColor, boxWidth: 20 }
                }
            }
        }
    });
}

// Jalankan saat pertama kali dimuat
init();