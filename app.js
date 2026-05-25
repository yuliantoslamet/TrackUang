// =========================================================================
// 0. FIREBASE CONFIGURATION & INITIALIZATION
// =========================================================================
const firebaseConfig = {
    apiKey: "AIzaSyDlZyNYReiggsD8nV2zbJP7lvV3PFAhkEo",
    authDomain: "trackuang-d9997.firebaseapp.com",
    projectId: "trackuang-d9997",
    storageBucket: "trackuang-d9997.firebasestorage.app",
    messagingSenderId: "780149251555",
    appId: "1:780149251555:web:d86363ccc18cd2c579d4d6",
    measurementId: "G-VQJFY4C4V6"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

let currentUser = null;
let isSignUpMode = false;
let isLoginProcessing = false;

// =========================================================================
// 1. STATE & INITIALIZATION
// =========================================================================
let transactions = [];
let currentSelectedPeriod = ""; 
let showAllTransactions = false; 
let dailyChart = null; 
let allocationChart = null; 

const translations = {
    id: {
        btnImport: "📤 Impor BRI",
        btnManual: "+ Manual",
        welcomeTitle: "Selamat Datang di TrackUang!",
        welcomeSub: "Gunakan fitur ini untuk menganalisis keuangan Anda secara otomatis...",
        searchPlaceholder: "Cari keterangan atau kategori...",
        manageTitle: "📦 Manajemen Data Tersimpan",
        manageSub: "Daftar periode yang tersimpan di cloud lokal Anda. Anda dapat menghapus data per bulan.",
        labelStartBal: "SALDO AWAL",
        labelIncome: "TOTAL MASUK",
        labelExpense: "TOTAL KELUAR",
        labelEndBal: "ESTIMASI SALDO AKHIR",
        chartDailyTitle: "Mutasi Harian",
        chartAllocTitle: "Alokasi Pengeluaran",
        listTitle: "Daftar Transaksi Terbaru",
        btnMore: "👇 Lihat Lainnya",
        btnHide: "👆 Sembunyikan",
        feedbackTitle: "Punya saran atau menemukan kendala?",
        feedbackSub: "Bantu kami meningkatkan kualitas layanan TrackUang demi kenyamanan pencatatan keuangan harian Anda yang lebih stabil, cepat, dan aman. Setiap masukan yang Anda berikan sangat berarti bagi pengembangan fitur cerdas aplikasi ini ke depannya.",
        btnFeedback: "Kirim Masukan",
        noData: "Belum ada data, silakan impor file CSV BRImo Anda",
        dataNotFound: "Data tidak ditemukan",
        chartInc: "Pendapatan",
        chartExp: "Pengeluaran",
        allPeriod: "📅 Semua Periode",
        manualModalTitle: "➕ Catat Transaksi Manual",
        manualModalSub: "Data ini akan langsung menyatu dengan grafik & periode bulanan.",
        manualLabelDate: "TANGGAL TRANSAKSI",
        manualLabelDesc: "KETERANGAN / DESKRIPSI",
        manualLabelAmount: "NOMINAL / JUMLAH (RP)",
        manualLabelType: "TIPE ARUS KAS",
        manualLabelCat: "KATEGORI TRANSAKSI",
        optExpense: "📉 Uang Keluar (Pengeluaran)",
        optIncome: "📈 Uang Masuk (Pemasukan)",
        catQris: "🛍️ Belanja (QRIS)",
        catTransfer: "💸 Transfer Keluar",
        catEwallet: "📱 Top Up E-Wallet",
        catAtm: "🏧 Tarik Tunai",
        catSalary: "💰 Pemasukan / Gaji",
        catOther: "⚙️ Lainnya",
        btnCancel: "Batal",
        btnSave: "Simpan Data",
        authLabelEmail: "ALAMAT EMAIL",
        authLabelPass: "KATA SANDI",
        authLabelConfirm: "KONFIRMASI KATA SANDI"
    },
    en: {
        btnImport: "📤 Import BRI",
        btnManual: "+ Manual",
        welcomeTitle: "Welcome to TrackUang!",
        welcomeSub: "Use this feature to analyze your finances automatically...",
        searchPlaceholder: "Search description or category...",
        manageTitle: "📦 Saved Data Management",
        manageSub: "List of periods saved in your local cloud. You can delete data by month.",
        labelStartBal: "STARTING BALANCE",
        labelIncome: "TOTAL INCOME",
        labelExpense: "TOTAL EXPENSE",
        labelEndBal: "ESTIMATED FINAL BALANCE",
        chartDailyTitle: "Daily Mutation",
        chartAllocTitle: "Expense Allocation",
        listTitle: "Recent Transactions List",
        btnMore: "👇 Load More",
        btnHide: "👆 Hide Rows",
        feedbackTitle: "Have suggestions or found issues?",
        feedbackSub: "Help us improve TrackUang service quality for a more stable, fast, and secure daily financial tracking experience. Every feedback you provide means a lot to our future smart feature developments.",
        btnFeedback: "Send Feedback",
        noData: "No data available, please import your BRImo CSV file",
        dataNotFound: "Data not found",
        chartInc: "Income",
        chartExp: "Expense",
        allPeriod: "📅 All Periods",
        manualModalTitle: "➕ Record Manual Transaction",
        manualModalSub: "This data will directly integrate with charts & monthly periods.",
        manualLabelDate: "TRANSACTION DATE",
        manualLabelDesc: "DESCRIPTION",
        manualLabelAmount: "AMOUNT (RP)",
        manualLabelType: "CASH FLOW TYPE",
        manualLabelCat: "TRANSACTION CATEGORY",
        optExpense: "📉 Money Out (Expense)",
        optIncome: "📈 Money In (Income)",
        catQris: "🛍️ Shopping (QRIS)",
        catTransfer: "💸 Transfer Out",
        catEwallet: "📱 Top Up E-Wallet",
        catAtm: "🏧 ATM Withdrawal",
        catSalary: "💰 Income / Salary",
        catOther: "⚙️ Others",
        btnCancel: "Cancel",
        btnSave: "Save Data",
        authLabelEmail: "EMAIL ADDRESS",
        authLabelPass: "PASSWORD",
        authLabelConfirm: "CONFIRM PASSWORD"
    }
};

let currentLang = localStorage.getItem("trackuang_lang") || "id";

const fileInput = document.getElementById("fileInput");
const listEl = document.getElementById("transactionList");
const dropdownToggle = document.getElementById("dropdownToggle");
const dropdownMenu = document.getElementById("dropdownMenu");
const dropdownSelectedValue = document.getElementById("dropdownSelectedValue");
const totalIncomeEl = document.getElementById("totalIncome");
const totalExpenseEl = document.getElementById("totalExpense");
const balanceEl = document.getElementById("balance");
const openingBalanceEl = document.getElementById("openingBalance");
const searchInput = document.getElementById("searchInput");
const categorySuggestions = document.getElementById("categorySuggestions"); 
const fileListContainer = document.getElementById("fileListContainer");
const manageDataSection = document.getElementById("manageDataSection");

window.onload = () => {
    const authContainer = document.getElementById("authContainer");
    const authForm = document.getElementById("authForm");
    const authTitle = document.getElementById("authTitle");
    const authSubtitle = document.getElementById("authSubtitle");
    const authSubmitBtn = document.getElementById("authSubmitBtn");
    const authSwitchLink = document.getElementById("authSwitchLink");
    const authSwitchText = document.getElementById("authSwitchText");
    const confirmPasswordWrapper = document.getElementById("confirmPasswordWrapper");
    const authConfirmPassword = document.getElementById("authConfirmPassword");
    const logoutBtn = document.getElementById("logoutBtn");

    // 1. Pantau status Login User secara Real-time
    auth.onAuthStateChanged((user) => {
        if (user) {
            currentUser = user;
            if (authContainer) authContainer.style.display = "none"; 
            if (logoutBtn) logoutBtn.style.display = "inline-flex"; 

            db.collection("users").doc(user.uid).get().then((doc) => {
                if (doc.exists && doc.data().transactions) {
                    transactions = doc.data().transactions; 
                } else {
                    transactions = []; 
                }
                
                const months = [...new Set(transactions.map(t => t.date.substring(0, 7)))].sort().reverse();
                if (months.length > 0) {
                    currentSelectedPeriod = months[0]; 
                    const monthLabel = new Date(months[0] + "-01").toLocaleDateString(currentLang === "id" ? 'id-ID' : 'en-US', { month: 'long', year: 'numeric' });
                    if (dropdownSelectedValue) dropdownSelectedValue.innerText = monthLabel;
                } else {
                    currentSelectedPeriod = "all";
                    if (dropdownSelectedValue) dropdownSelectedValue.innerText = translations[currentLang].allPeriod;
                }

                document.querySelectorAll(".skeleton").forEach(el => el.style.display = "none");
                if (openingBalanceEl) openingBalanceEl.style.display = "block";
                if (totalIncomeEl) totalIncomeEl.style.display = "block";
                if (totalExpenseEl) totalExpenseEl.style.display = "block";
                if (balanceEl) balanceEl.style.display = "block";

                updatePeriodDropdown();
                renderUI(); 
            }).catch((error) => {
                console.error("Gagal mengambil data dari cloud:", error);
            });
        } else {
            currentUser = null;
            transactions = [];
            if (dailyChart) { dailyChart.destroy(); dailyChart = null; }
            if (allocationChart) { allocationChart.destroy(); allocationChart = null; }

            if (authContainer) authContainer.style.display = "flex"; 
            if (logoutBtn) logoutBtn.style.display = "none"; 
            
            document.querySelectorAll(".skeleton").forEach(el => el.style.display = "none");
            if (openingBalanceEl) { openingBalanceEl.style.display = "block"; openingBalanceEl.innerText = "Rp. 0"; }
            if (totalIncomeEl) { totalIncomeEl.style.display = "block"; totalIncomeEl.innerText = "Rp. 0"; }
            if (totalExpenseEl) { totalExpenseEl.style.display = "block"; totalExpenseEl.innerText = "Rp. 0"; }
            if (balanceEl) { balanceEl.style.display = "block"; balanceEl.innerText = "Rp. 0"; }
            
            const chartDaily = document.getElementById("container-chart-daily");
            const chartAlloc = document.getElementById("container-chart-alloc");
            if (chartDaily) chartDaily.style.display = "none";
            if (chartAlloc) chartAlloc.style.display = "none";
            if (manageDataSection) manageDataSection.style.display = "none";
            
            renderUI();
        }
    });

    // 2. Switcher login dan register dengan validasi kolom konfirmasi password
    if (authSwitchLink) {
        authSwitchLink.addEventListener("click", (e) => {
            e.preventDefault();
            isSignUpMode = !isSignUpMode;
            
            if (isSignUpMode) {
                authTitle.innerText = "Daftar Akun TrackUang";
                authSubtitle.innerText = "Buat akun baru untuk menikmati privasi cloud pencatatan pribadi.";
                authSubmitBtn.innerText = "Daftar Akun Baru";
                authSwitchText.innerText = "Sudah punya akun?";
                authSwitchLink.innerText = "Masuk di sini";
                confirmPasswordWrapper.style.display = "flex";
                authConfirmPassword.setAttribute("required", "required");
            } else {
                authTitle.innerText = "Masuk ke TrackUang";
                authSubtitle.innerText = "Silakan masuk untuk mengakses dashboard keuangan pribadi Anda.";
                authSubmitBtn.innerText = "Masuk Sekarang";
                authSwitchText.innerText = "Belum punya akun?";
                authSwitchLink.innerText = "Daftar di sini";
                confirmPasswordWrapper.style.display = "none";
                authConfirmPassword.removeAttribute("required");
            }
            authForm.reset();
        });
    }

    // 3. Handler Submit Form Auth dengan Notifikasi Terperinci Jika Gagal
    if (authForm) {
        authForm.addEventListener("submit", (e) => {
            e.preventDefault();

            const email = document.getElementById("authEmail").value.trim();
            const password = document.getElementById("authPassword").value;

            if (isSignUpMode) {
                const confirmPassword = authConfirmPassword ? authConfirmPassword.value : "";
                if (password !== confirmPassword) {
                    const titleErr = currentLang === "id" ? "Sandi Tidak Cocok" : "Passwords Do Not Match";
                    const msgErr = currentLang === "id" ? "Kolom kata sandi dan konfirmasi kata sandi Anda tidak sama!" : "Your password and confirmation password fields do not match!";
                    showCustomAlert(titleErr, msgErr, false);
                    return;
                }

                auth.createUserWithEmailAndPassword(email, password)
                    .then((userCredential) => {
                        showCustomAlert("Pendaftaran Sukses", "Akun cloud privasi Anda berhasil dibuat!", true);
                    })
                    .catch((error) => {
                        showCustomAlert("Pendaftaran Gagal", error.message, false);
                    });
            } else {
                auth.signInWithEmailAndPassword(email, password)
                    .then((userCredential) => {
                        const successTitle = currentLang === "id" ? "Berhasil Masuk" : "Login Successful";
                        const successMsg = currentLang === "id" ? "Selamat datang kembali! Dashboard keuangan Anda sedang disiapkan." : "Welcome back! Your financial dashboard is being prepared.";
                        
                        showCustomAlert(successTitle, successMsg, true); 

                        setTimeout(() => {
                            authForm.reset();
                            const modal = document.getElementById("customAlertModal");
                            if (modal) modal.style.display = "none";
                        }, 1500);
                    })
                    .catch((error) => {
                        const alertTitle = currentLang === "id" ? "Gagal Masuk" : "Login Failed";
                        let alertMsg = error.message;
                        
                        if (error.code === "auth/wrong-password" || 
                            error.code === "auth/user-not-found" || 
                            error.code === "auth/invalid-login-credentials" || 
                            error.code === "auth/invalid-email") {
                            alertMsg = currentLang === "id" ? "Email atau kata sandi yang Anda masukkan salah. Silakan periksa kembali!" : "The email or password you entered is incorrect. Please check again!";
                        }
                        
                        showCustomAlert(alertTitle, alertMsg, false); 
                    });
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener("click", async () => {
            const msgLogout = currentLang === "id" ? "Apakah Anda yakin ingin keluar dari sesi privasi akun saat ini?" : "Are you sure you want to log out of the current private account session?";
            const konfirmasi = await showCustomConfirm(msgLogout);
            if (konfirmasi) {
                auth.signOut().then(() => {
                    localStorage.removeItem("trackuang_data"); // Bersihkan sisa cache lokal
                    currentUser = null;
                    transactions = [];
                    location.reload(); // Muat ulang halaman agar steril total
                }).catch((error) => {
                    console.error("Gagal Logout:", error);
                });
            }
        });
    }
    
    window.scrollTo(0, 0);

    const themeToggle = document.getElementById("themeToggle");
    if (themeToggle) {
        const savedTheme = localStorage.getItem("trackuang_theme") || "light";
        document.body.setAttribute("data-theme", savedTheme);
        themeToggle.innerText = savedTheme === "dark" ? "☀️" : "🌙";

        themeToggle.addEventListener("click", () => {
            const currentTheme = document.body.getAttribute("data-theme");
            const newTheme = currentTheme === "dark" ? "light" : "dark";
            
            document.body.setAttribute("data-theme", newTheme);
            localStorage.setItem("trackuang_theme", newTheme);
            themeToggle.innerText = newTheme === "dark" ? "☀️" : "🌙";
            
            if (transactions.length > 0) {
                renderUI(); 
            }
        });
    }

    const langToggle = document.getElementById("langToggle");
    if (langToggle) {
        applyLanguage();

        langToggle.addEventListener("click", () => {
            currentLang = currentLang === "id" ? "en" : "id";
            localStorage.setItem("trackuang_lang", currentLang);
            
            applyLanguage();
            updatePeriodDropdown();
            renderUI();
        });
    }

    const openManualBtn = document.getElementById("openManualBtn");
    const customManualModal = document.getElementById("customManualModal");
    const manualCancelBtn = document.getElementById("manualCancelBtn");
    const manualTransactionForm = document.getElementById("manualTransactionForm");

    if (openManualBtn && customManualModal) {
        openManualBtn.addEventListener("click", () => {
            customManualModal.style.display = "flex";
            document.getElementById("manualDate").value = new Date().toISOString().substring(0, 10);
        });

        manualCancelBtn.addEventListener("click", () => {
            customManualModal.style.display = "none";
            manualTransactionForm.reset();
        });

        manualTransactionForm.addEventListener("submit", (e) => {
            e.preventDefault(); 
            const dateValue = document.getElementById("manualDate").value;
            const descValue = document.getElementById("manualDesc").value;
            const amountValue = parseFloat(document.getElementById("manualAmount").value);
            const typeValue = document.getElementById("manualType").value;
            const categoryValue = document.getElementById("manualCategory").value;

            saveManualTransaction(dateValue, descValue, amountValue, typeValue, categoryValue);
            customManualModal.style.display = "none";
            manualTransactionForm.reset();
        });
    }

    if (history.scrollRestoration) {
        history.scrollRestoration = 'manual';
    }
};

// =========================================================================
// 2. EVENT LISTENERS
// =========================================================================
fileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => processCSV(event.target.result);
        reader.readAsText(file);
    }
});

if (searchInput) {
    searchInput.addEventListener("input", renderUI);
    searchInput.addEventListener("focus", () => {
        if (dropdownMenu) dropdownMenu.style.display = "none";
        if (dropdownToggle) dropdownToggle.classList.remove("active");
        if (transactions.length > 0) {
            categorySuggestions.style.display = "flex";
        }
    });
}

if (dropdownToggle && dropdownMenu) {
    dropdownToggle.addEventListener("click", (e) => {
        e.stopPropagation(); 
        if (categorySuggestions) categorySuggestions.style.display = "none";
        const isOpen = dropdownMenu.style.display === "flex";
        dropdownMenu.style.display = isOpen ? "none" : "flex";
        dropdownToggle.classList.toggle("active", !isOpen);
    });
}

document.addEventListener("click", (e) => {
    if (searchInput && categorySuggestions) {
        if (!searchInput.contains(e.target) && !categorySuggestions.contains(e.target)) {
            categorySuggestions.style.display = "none";
        }
    }
    if (dropdownMenu && dropdownToggle) {
        if (!dropdownToggle.contains(e.target) && !dropdownMenu.contains(e.target)) {
            dropdownMenu.style.display = "none";
            dropdownToggle.classList.remove("active");
        }
    }
});

const loadMoreBtn = document.getElementById("loadMoreBtn");
if (loadMoreBtn) {
    loadMoreBtn.addEventListener("click", () => {
        showAllTransactions = !showAllTransactions; 
        renderUI(); 
    });
}

const resetBtn = document.getElementById("resetBtn");
if (resetBtn) {
    resetBtn.addEventListener("click", async () => {
        const msgConfirm = currentLang === "id" ? "Apakah Anda yakin ingin menghapus seluruh histori data aplikasi?" : "Are you sure you want to delete all application data history?";
        const konfirmasi = await showCustomConfirm(msgConfirm);
        if (konfirmasi) {
            transactions = [];
            if (currentUser) {
                db.collection("users").doc(currentUser.uid).set({ transactions: [] }).then(() => {
                    location.reload();
                });
            }
        }
    });
}

const menuDropdownBtn = document.getElementById("menuDropdownBtn");
const navDropdownMenu = document.getElementById("navDropdownMenu");

if (menuDropdownBtn && navDropdownMenu) {
    menuDropdownBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = navDropdownMenu.style.display === "flex";
        navDropdownMenu.style.display = isOpen ? "none" : "flex";
    });
}

document.addEventListener("click", (e) => {
    if (navDropdownMenu && menuDropdownBtn) {
        if (!menuDropdownBtn.contains(e.target) && !navDropdownMenu.contains(e.target)) {
            navDropdownMenu.style.display = "none";
        }
    }
});

// =========================================================================
// 3. CORE LOGIC (PARSING & SAVING) - PERBAIKAN STRUKTUR DATA DUPLIKAT
// =========================================================================
function processCSV(text) {
    const rows = text.split(/\r?\n/);
    if (!rows[0].toLowerCase().includes("tgl_tran")) {
        const errTitle = currentLang === "id" ? "Format Salah" : "Wrong Format";
        const errMsg = currentLang === "id" ? "Gunakan file CSV asli dari e-Statement BRImo!" : "Use the original CSV file from BRImo e-Statement!";
        showCustomAlert(errTitle, errMsg, false);
        return;
    }

    let newItemsCount = 0;
    let latestMonth = "";

    rows.forEach((row, i) => {
        if (i === 0 || row.trim() === "") return;
        const cols = row.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g)
                        ?.map(c => c.replace(/^"|"$/g, '').trim());

        if (cols && cols.length >= 18) {
            const rawDate = cols[2];
            const rawDebit = cols[8] || "0";
            const rawCredit = cols[9] || "0";
            const debit = parseFloat(rawDebit.replace(/,/g, '')) || 0;
            const credit = parseFloat(rawCredit.replace(/,/g, '')) || 0;
            const amount = debit > 0 ? debit : credit;
            const type = debit > 0 ? "expense" : "income";
            const description = cols[18] || cols[6];

            const isExist = transactions.some(t => 
                t.date === rawDate && t.amount === amount && t.description === description
            );

            if (!isExist && amount > 0) {
                transactions.push({
                    date: rawDate, 
                    description: description,
                    amount: amount,
                    type: type,
                    category: autoCategorize(description, type),
                    openingBal: parseFloat(cols[7].replace(/,/g, '')) || 0
                });
                newItemsCount++;
                latestMonth = rawDate.substring(0, 7);
            }
        }
    });

    // KUNCI PERBAIKAN: Membuka kurung pembatas agar validasi jumlah data bekerja 100% akurat
    if (newItemsCount > 0) {
        if (currentUser) {
            db.collection("users").doc(currentUser.uid).set({
                transactions: transactions
            }).then(() => {
                updatePeriodDropdown();
                if (latestMonth) {
                    currentSelectedPeriod = latestMonth;
                    const monthLabel = new Date(latestMonth + "-01").toLocaleDateString(currentLang === "id" ? 'id-ID' : 'en-US', { month: 'long', year: 'numeric' });
                    if (dropdownSelectedValue) dropdownSelectedValue.innerText = monthLabel;
                }
                
                const chartDaily = document.getElementById("container-chart-daily");
                const chartAlloc = document.getElementById("container-chart-alloc");
                if (chartDaily) chartDaily.style.display = "block";
                if (chartAlloc) chartAlloc.style.display = "flex";
                
                renderUI();
                const alertTitle = currentLang === "id" ? "Impor Berhasil" : "Import Successful";
                const alertMsg = currentLang === "id" ? `Berhasil menambah ${newItemsCount} transaksi baru ke cloud!` : `Successfully added ${newItemsCount} new transactions to cloud!`;
                showCustomAlert(alertTitle, alertMsg, true);
            }).catch((error) => {
                console.error("Gagal menyimpan ke cloud: ", error);
                showCustomAlert("Error Cloud", "Gagal mengunggah data ke database server.", false);
            });
        }
    } else {
        // Blok else ini sekarang 100% berpasangan dengan (newItemsCount > 0)
        const alertTitle = currentLang === "id" ? "Data Duplikat" : "Duplicate Data";
        const alertMsg = currentLang === "id" ? "Data sudah ada atau tidak ditemukan transaksi baru." : "Data already exists or no new transactions found.";
        showCustomAlert(alertTitle, alertMsg, false);
    }
}

function autoCategorize(desc, type) {
    const d = desc.toLowerCase();
    if (type === "income") return "Pemasukan";
    if (d.includes("qris")) return "Belanja (QRIS)";
    if (d.includes("atm") || d.includes("tarik")) return "Tarik Tunai";
    if (d.includes("biaya admin")) return "Biaya Admin";
    return "Lainnya";
}

// =========================================================================
// 4. UI RENDERING & MANAGEMENT
// =========================================================================
function applyLanguage() {
    const langData = translations[currentLang];
    document.querySelectorAll("[data-lang-key]").forEach(el => {
        const key = el.getAttribute("data-lang-key");
        if (langData[key]) {
            if (el.tagName === "INPUT") {
                el.placeholder = langData[key];
            } else {
                const svg = el.querySelector("svg");
                if (svg) {
                    el.innerHTML = langData[key] + " " + svg.outerHTML;
                } else {
                    el.innerText = langData[key];
                }
            }
        }
    });

    if (currentSelectedPeriod === "all" && dropdownSelectedValue) {
        dropdownSelectedValue.innerText = langData.allPeriod;
    }

    const langToggle = document.getElementById("langToggle");
    if (langToggle) langToggle.innerText = currentLang === "id" ? "EN" : "ID";
}

function updateCategorySuggestions() {
    if (!categorySuggestions) return;
    if (transactions.length === 0) {
        categorySuggestions.innerHTML = "";
        return;
    }

    const uniqueCategories = [...new Set(transactions.map(t => t.category))].sort();
    const labelTitle = currentLang === "id" ? "Saran Kategori" : "Category Suggestions";
    categorySuggestions.innerHTML = `<div class="suggestion-label">${labelTitle}</div>`;
    
    uniqueCategories.forEach(cat => {
        const item = document.createElement("div");
        item.className = "suggestion-item";
        item.innerText = cat;
        item.addEventListener("click", () => {
            searchInput.value = cat;
            renderUI(); 
            categorySuggestions.style.display = "none"; 
        });
        categorySuggestions.appendChild(item);
    });
}

function updatePeriodDropdown() {
    const months = [...new Set(transactions.map(t => t.date.substring(0, 7)))].sort().reverse();
    if (manageDataSection) {
        manageDataSection.style.display = months.length > 0 ? "block" : "none";
    }

    if (!dropdownMenu) return;
    dropdownMenu.innerHTML = ""; 

    const allOpt = document.createElement("div");
    allOpt.className = `dropdown-item ${currentSelectedPeriod === "all" ? "selected" : ""}`;
    allOpt.innerText = translations[currentLang].allPeriod;
    allOpt.addEventListener("click", () => selectPeriodAction("all", translations[currentLang].allPeriod));
    dropdownMenu.appendChild(allOpt);

    months.forEach(m => {
        const item = document.createElement("div");
        const monthLabel = new Date(m + "-01").toLocaleDateString(currentLang === "id" ? 'id-ID' : 'en-US', { month: 'long', year: 'numeric' });
        item.className = `dropdown-item ${currentSelectedPeriod === m ? "selected" : ""}`;
        item.innerText = monthLabel;
        item.addEventListener("click", () => selectPeriodAction(m, monthLabel));
        dropdownMenu.appendChild(item);
    });

    if (!currentSelectedPeriod || (currentSelectedPeriod !== "all" && !months.includes(currentSelectedPeriod))) {
        if (months.length > 0) {
            currentSelectedPeriod = months[0];
            const monthLabel = new Date(months[0] + "-01").toLocaleDateString(currentLang === "id" ? 'id-ID' : 'en-US', { month: 'long', year: 'numeric' });
            if (dropdownSelectedValue) dropdownSelectedValue.innerText = monthLabel;
        } else {
            currentSelectedPeriod = "all";
            if (dropdownSelectedValue) dropdownSelectedValue.innerText = translations[currentLang].allPeriod;
        }
    }
    
    updateCategorySuggestions(); 
    renderFileManager(months);
}

function selectPeriodAction(value, label) {
    currentSelectedPeriod = value;
    if (dropdownSelectedValue) dropdownSelectedValue.innerText = label;
    if (dropdownMenu) dropdownMenu.style.display = "none";
    if (dropdownToggle) dropdownToggle.classList.remove("active");
    renderUI(); 
}

function renderFileManager(months) {
    if (!fileListContainer) return;
    fileListContainer.innerHTML = "";
    
    for (const m of months) {
        const monthLabel = new Date(m + "-01").toLocaleDateString(currentLang === "id" ? 'id-ID' : 'en-US', { month: 'long', year: 'numeric' });
        const fileTag = document.createElement("div");
        fileTag.className = "file-tag"; 

        const textSpan = document.createElement("span");
        textSpan.innerText = monthLabel;

        const delBtn = document.createElement("button");
        delBtn.className = "btn-delete-file";
        delBtn.innerText = "✕";

        delBtn.addEventListener("click", async () => {
            const msgConfirm = currentLang === "id" ? `Apakah Anda yakin ingin menghapus seluruh data bulan ${monthLabel}?` : `Are you sure you want to delete all data for ${monthLabel}?`;
            const konfirmasi = await showCustomConfirm(msgConfirm);
            
            if (konfirmasi) {
                transactions = transactions.filter(t => !t.date.startsWith(m));
                
                if (currentUser) {
                    db.collection("users").doc(currentUser.uid).set({
                        transactions: transactions
                    }).then(() => {
                        if (currentSelectedPeriod === m) {
                            const remainingMonths = [...new Set(transactions.map(t => t.date.substring(0, 7)))].sort().reverse();
                            if (remainingMonths.length > 0) {
                                currentSelectedPeriod = remainingMonths[0];
                                const label = new Date(remainingMonths[0] + "-01").toLocaleDateString(currentLang === "id" ? 'id-ID' : 'en-US', { month: 'long', year: 'numeric' });
                                if (dropdownSelectedValue) dropdownSelectedValue.innerText = label;
                            } else {
                                currentSelectedPeriod = "all";
                                if (dropdownSelectedValue) dropdownSelectedValue.innerText = translations[currentLang].allPeriod;
                            }
                        }
                        
                        updatePeriodDropdown();
                        renderUI();
                        
                        if (transactions.length === 0) {
                            const chartDaily = document.getElementById("container-chart-daily");
                            const chartAlloc = document.getElementById("container-chart-alloc");
                            if (chartDaily) chartDaily.style.display = "none";
                            if (chartAlloc) chartAlloc.style.display = "none";
                            if (dailyChart) { dailyChart.destroy(); dailyChart = null; }
                            if (allocationChart) { allocationChart.destroy(); allocationChart = null; }
                        }
                    }).catch((error) => {
                        console.error("Gagal menghapus data di cloud: ", error);
                    });
                }
            }
        });

        fileTag.appendChild(textSpan);
        fileTag.appendChild(delBtn);
        fileListContainer.appendChild(fileTag);
    }
}

function renderUI() {
    const filterMonth = currentSelectedPeriod; 
    const keyword = searchInput ? searchInput.value.toLowerCase() : "";

    const filtered = transactions.filter(t => {
        const matchMonth = (filterMonth === "all" || t.date.startsWith(filterMonth));
        const matchKeyword = (
            t.description.toLowerCase().includes(keyword) || 
            t.category.toLowerCase().includes(keyword)
        );
        return matchMonth && matchKeyword;
    });

    listEl.innerHTML = "";
    const sorted = filtered.sort((a,b) => new Date(b.date) - new Date(a.date));

    if (sorted.length === 0) {
        listEl.innerHTML = `<li style="text-align:center; padding:20px; color:#999;">${translations[currentLang].dataNotFound}</li>`;
        const containerBtn = document.getElementById("loadMoreContainer");
        if (containerBtn) containerBtn.style.display = "none";
    } else {
        const displayData = showAllTransactions ? sorted : sorted.slice(0, 5);

        displayData.forEach(trx => {
            const li = document.createElement("li");
            li.className = "fade-in-item";
            li.style.cssText = "display: flex; justify-content: space-between; padding: 12px; border-bottom: 1px solid #eee; font-size: 14px;";
            const color = trx.type === 'income' ? '#10b981' : '#ef4444';
            
            li.innerHTML = `
                <div>
                    <small style="color:#888">${trx.date}</small><br>
                    <strong>${trx.description}</strong><br>
                    <span style="font-size: 10px; background: #f0f0f0; padding: 2px 6px; border-radius: 4px; color: #555;">${trx.category}</span>
                </div>
                <div style="color:${color}; font-weight:800; align-self:center">
                    ${trx.type === 'income' ? '+' : '-'} ${trx.amount.toLocaleString('id-ID')}
                </div>
            `;
            listEl.appendChild(li);
        });

        const containerBtn = document.getElementById("loadMoreContainer");
        const btnMore = document.getElementById("loadMoreBtn");
        if (containerBtn && btnMore) {
            if (sorted.length > 5) {
                containerBtn.style.display = "block";
                btnMore.innerText = showAllTransactions ? translations[currentLang].btnHide : translations[currentLang].btnMore;
            } else {
                containerBtn.style.display = "none";
            }
        }
    }

    let inc = 0, exp = 0;
    filtered.forEach(t => t.type === 'income' ? inc += t.amount : exp += t.amount);
    
    const monthData = transactions.filter(t => filterMonth === "all" ? true : t.date.startsWith(filterMonth));
    const sortedMonth = monthData.sort((a,b) => new Date(a.date) - new Date(b.date));
    const startBal = sortedMonth.length > 0 ? sortedMonth[0].openingBal : 0;

    if (openingBalanceEl) openingBalanceEl.innerText = "Rp. " + startBal.toLocaleString('id-ID');
    if (totalIncomeEl) totalIncomeEl.innerText = "Rp. " + inc.toLocaleString('id-ID');
    if (totalExpenseEl) totalExpenseEl.innerText = "Rp. " + exp.toLocaleString('id-ID');
    if (balanceEl) balanceEl.innerText = "Rp. " + (startBal + inc - exp).toLocaleString('id-ID');

    const chartDaily = document.getElementById("container-chart-daily");
    const chartAlloc = document.getElementById("container-chart-alloc");
    if (filtered.length > 0) {
        if (chartDaily) chartDaily.style.display = "block";
        if (chartAlloc) chartAlloc.style.display = "flex";
        renderMutationChart(filtered); 
        renderAllocationChart(filtered);
    } else {
        if (chartDaily) chartDaily.style.display = "none";
        if (chartAlloc) chartAlloc.style.display = "none";
        if (dailyChart) { dailyChart.destroy(); dailyChart = null; }
        if (allocationChart) { allocationChart.destroy(); allocationChart = null; }
    }
}

// =========================================================================
// 5. CORE LOGIC FOR CHART
// =========================================================================
function renderMutationChart(filteredTransactions) {
    const ctx = document.getElementById('dailyMutationChart');
    if (!ctx) return;
    if (dailyChart) dailyChart.destroy();

    let labels = [];
    let incomeData = [];
    let expenseData = [];

    if (currentSelectedPeriod === "all") {
        const monthlySummary = {};
        filteredTransactions.forEach(t => {
            const monthKey = t.date.substring(0, 7); 
            if (!monthlySummary[monthKey]) monthlySummary[monthKey] = { income: 0, expense: 0 };
            if (t.type === 'income') monthlySummary[monthKey].income += t.amount;
            if (t.type === 'expense') monthlySummary[monthKey].expense += t.amount;
        });

        labels = Object.keys(monthlySummary).sort();
        labels.forEach(m => {
            const labelName = new Date(m + "-01").toLocaleDateString(currentLang === "id" ? 'id-ID' : 'en-US', { month: 'short', year: 'numeric' });
            labels[labels.indexOf(m)] = labelName; 
            incomeData.push(monthlySummary[m].income);
            expenseData.push(monthlySummary[m].expense);
        });
    } else {
        const dailySummary = {};
        filteredTransactions.forEach(t => {
            if (!dailySummary[t.date]) dailySummary[t.date] = { income: 0, expense: 0 };
            if (t.type === 'income') dailySummary[t.date].income += t.amount;
            if (t.type === 'expense') dailySummary[t.date].expense += t.amount;
        });

        const sortedDates = Object.keys(dailySummary).sort();
        sortedDates.forEach(date => {
            labels.push(date.substring(8, 10)); 
            incomeData.push(dailySummary[date].income);
            expenseData.push(dailySummary[date].expense);
        });
    }

    if (labels.length === 0) return;

    dailyChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: translations[currentLang].chartInc,
                    data: incomeData,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.05)',
                    borderWidth: 3,
                    tension: 0.3,
                    fill: true
                },
                {
                    label: translations[currentLang].chartExp,
                    data: expenseData,
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.05)',
                    borderWidth: 3,
                    tension: 0.3,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    labels: { font: { family: 'Plus Jakarta Sans', weight: 'bold', size: 11 } }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return (context.dataset.label || '') + ': Rp ' + context.parsed.y.toLocaleString('id-ID');
                        }
                    }
                }
            },
            scales: {
                x: { 
                    grid: { display: false },
                    ticks: { color: document.body.getAttribute("data-theme") === "dark" ? "#94a3b8" : "#64748b" }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: document.body.getAttribute("data-theme") === "dark" ? "#94a3b8" : "#64748b",
                        callback: function(value) {
                            if (value >= 1000000) return (value / 1000000) + ' Jt';
                            if (value >= 1000) return (value / 1000) + ' Rb';
                            return value;
                        }
                    }
                }
            }
        }
    });
}

function renderAllocationChart(filteredTransactions) {
    const ctx = document.getElementById('allocationChart');
    if (!ctx) return;
    if (allocationChart) allocationChart.destroy();

    const expenses = filteredTransactions.filter(t => t.type === 'expense');
    const categoryTotals = {};
    expenses.forEach(t => {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });

    const labels = Object.keys(categoryTotals);
    const dataValues = Object.values(categoryTotals);

    if (labels.length === 0) return;
    const themeColors = ['#5d5fef', '#ec4899', '#ef4444', '#f59e0b', '#64748b', '#06b6d4'];

    allocationChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: dataValues,
                backgroundColor: themeColors,
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: { 
                        color: document.body.getAttribute("data-theme") === "dark" ? "#f8fafc" : "#1e1b4b",
                        font: { family: 'Plus Jakarta Sans', weight: 'bold', size: 11 } 
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let total = context.dataset.data.reduce((a, b) => a + b, 0);
                            let percentage = ((context.parsed / total) * 100).toFixed(1);
                            return ` ${context.label}: Rp ${context.parsed.toLocaleString('id-ID')} (${percentage}%)`;
                        }
                    }
                }
            },
            cutout: '65%'
        }
    });
}

// =========================================================================
// 6. CUSTOM MODAL HELPER FUNCTIONS & MANUAL TRANSACTION HANDLING
// =========================================================================
function showCustomAlert(title, message, isSuccess = true) {
    const modal = document.getElementById("customAlertModal");
    const iconBox = document.getElementById("alertIcon");
    document.getElementById("alertTitle").innerText = title;
    document.getElementById("alertMessage").innerText = message;
    
    if (isSuccess) {
        iconBox.style.background = "#f0fdf4";
        iconBox.style.color = "#10b981";
        iconBox.innerText = "✨";
    } else {
        iconBox.style.background = "#fef2f2";
        iconBox.style.color = "#ef4444";
        iconBox.innerText = "⚠️";
    }
    modal.style.display = "flex";
    document.getElementById("alertCloseBtn").onclick = () => modal.style.display = "none";
}

function showCustomConfirm(message) {
    return new Promise((resolve) => {
        const modal = document.getElementById("customConfirmModal");
        document.getElementById("confirmMessage").innerText = message;
        modal.style.display = "flex";
        
        document.getElementById("confirmYesBtn").onclick = () => {
            modal.style.display = "none";
            resolve(true);
        };
        document.getElementById("confirmCancelBtn").onclick = () => {
            modal.style.display = "none";
            resolve(false);
        };
    });
}

function saveManualTransaction(date, description, amount, type, category) {
    let lastOpeningBal = 0;
    if (transactions.length > 0) {
        lastOpeningBal = transactions[transactions.length - 1].openingBal;
    }

    const newTransaction = {
        date: date,               
        description: description, 
        amount: amount,
        type: type,               
        category: category,
        openingBal: lastOpeningBal 
    };

    transactions.push(newTransaction);
    transactions.sort((a, b) => new Date(a.date) - new Date(b.date));

    if (currentUser) {
        db.collection("users").doc(currentUser.uid).set({
            transactions: transactions
        }).then(() => {
            updatePeriodDropdown();

            const inputMonth = date.substring(0, 7); 
            currentSelectedPeriod = inputMonth;

            if (dropdownSelectedValue) {
                const monthLabel = new Date(inputMonth + "-01").toLocaleDateString(currentLang === "id" ? 'id-ID' : 'en-US', { month: 'long', year: 'numeric' });
                dropdownSelectedValue.innerText = monthLabel;
            }

            renderUI();
            const alertTitle = currentLang === "id" ? "Berhasil Dicatat" : "Successfully Recorded";
            const alertMsg = currentLang === "id" ? "Transaksi manual Anda berhasil ditambahkan ke database cloud!" : "Your manual transaction has been successfully added to the cloud database!";
            showCustomAlert(alertTitle, alertMsg, true);
        }).catch((error) => {
            console.error("Gagal menyimpan data manual ke cloud: ", error);
        });
    }
}