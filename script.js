const coffeeShopMenu = {
    hotDrinks: [
        { name: "قهوة سنجل", price: 8.00 },
        { name: "قهوة دبل", price: 12.00 },
        { name: "نسكافيه", price: 10.00 },
        { name: "كابتشينو", price: 14.00 },
        { name: "كافي لاتيه فانيلا", price: 15.00 },
        { name: "كافي لاتيه بندق", price: 15.00 },
        { name: "اسبريسو سنجل", price: 7.00 },
        { name: "اسبريسو دبل", price: 10.00 }
    ],
    coldDrinks: [
        { name: "ايس كوفي", price: 13.00 },
        { name: "ايس لاتيه بندق", price: 16.00 },
        { name: "ايس لاتيه كراميل", price: 16.00 },
        { name: "ايس لاتيه فانيلا", price: 16.00 },
        { name: "ايس سبانش لاتيه", price: 18.00 },
        { name: "ايس موكا", price: 17.00 }
    ],
    sweets: [
        { name: "كريب سبيشل", price: 25.00 },
        { name: "كريب دبي", price: 35.00 },
        { name: "فوتوتشيني كريب", price: 22.00 },
        { name: "بان كيك", price: 18.00 },
        { name: "ميني بان كيك", price: 16.00 },
        { name: "حلا ريست", price: 20.00 },
        { name: "تشيز كيك بلوبيري", price: 15.00 },
        { name: "تشيز كيك لوتس", price: 15.00 },
        { name: "تشيز كيك نوتيلا", price: 15.00 }
    ]
};

const totalAvailableTables = [1, 2, 3, 4, 5];

// استخدام الإصدار 19 لربط أسماء مرسلي الحوالات وأرقام هواتفهم بالتقارير التفاعلية
let orders = JSON.parse(localStorage.getItem('cafe_orders_v19')) || [];

let currentSelectedItems = {}; 
let currentTotalPrice = 0.00;
let selectedTableNumber = "";

// عناصر الواجهة الأساسية والخريطة
const tablesMapContainer = document.getElementById('tables-map-container');
const tableNumberInput = document.getElementById('table-number');
const orderForm = document.getElementById('order-form');
const orderPriceInput = document.getElementById('order-price');
const kitchenQueue = document.getElementById('kitchen-queue');
const cashierQueue = document.getElementById('cashier-queue');
const selectedItemsList = document.getElementById('selected-items-list');

// عناصر لوحة تحكم الإدارة المالية
const adminTotalRevenue = document.getElementById('admin-total-revenue');
const adminCashRevenue = document.getElementById('admin-cash-revenue');
const adminVisaRevenue = document.getElementById('admin-visa-revenue');
const adminBankRevenue = document.getElementById('admin-bank-revenue');
const adminInvoiceCount = document.getElementById('admin-invoice-count');
const adminTotalDiscounts = document.getElementById('admin-total-discounts');
const adminTransfersTbody = document.getElementById('admin-transfers-tbody'); // التقرير الجديد المخصص لمرسلي الحوالات البنكية

// عناصر التحكم بالتنقل بالأيقونات للنادل
const categoriesRootView = document.getElementById('categories-root-view');
const itemsSubView = document.getElementById('items-sub-view');
const menuNavigationBar = document.getElementById('menu-navigation-bar');
const currentSectionTitle = document.getElementById('current-section-title');

// عناصر نافذة مراجعة البون (Modal)
const previewModal = document.getElementById('order-preview-modal');
const modalTableNumber = document.getElementById('modal-table-number');
const modalItemsTbody = document.getElementById('modal-items-tbody');
const modalTotalPrice = document.getElementById('modal-total-price');
const modalBtnEdit = document.getElementById('modal-btn-edit');
const modalBtnConfirm = document.getElementById('modal-btn-confirm');


function renderTablesMap() {
    tablesMapContainer.innerHTML = '';
    const occupiedTables = orders.filter(o => o.status === 'in-kitchen' || o.status === 'ready-to-pay').map(o => parseInt(o.table));

    totalAvailableTables.forEach(num => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'table-circle-btn';
        btn.textContent = num;

        if (occupiedTables.includes(num)) btn.classList.add('status-occupied');
        else btn.classList.add('status-empty');

        if (selectedTableNumber === String(num)) {
            btn.classList.remove('status-empty', 'status-occupied');
            btn.classList.add('status-selected');
        }

        btn.addEventListener('click', () => {
            selectedTableNumber = String(num);
            tableNumberInput.value = selectedTableNumber;
            renderTablesMap();
        });
        tablesMapContainer.appendChild(btn);
    });
}

function showSubItemsView(categoryKey, categoryNameArabic) {
    itemsSubView.innerHTML = '';
    const itemsData = coffeeShopMenu[categoryKey];
    itemsData.forEach(item => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'menu-item-btn';
        btn.innerHTML = `<span>${item.name}</span><span class="item-price">₪${item.price.toFixed(2)}</span>`;
        btn.addEventListener('click', () => addItemToOrder(item));
        itemsSubView.appendChild(btn);
    });
    currentSectionTitle.textContent = categoryNameArabic;
    categoriesRootView.classList.add('hidden');
    menuNavigationBar.classList.remove('hidden');
    itemsSubView.classList.remove('hidden');
}

function showCategoriesView() {
    itemsSubView.classList.add('hidden');
    menuNavigationBar.classList.add('hidden');
    categoriesRootView.classList.remove('hidden');
}

function addItemToOrder(item) {
    if (!selectedTableNumber) { alert("الرجاء تحديد رقم الطاولة أولاً من الدوائر الملونة بالأعلى! 📍"); return; }
    if (currentSelectedItems[item.name]) currentSelectedItems[item.name].count += 1;
    else currentSelectedItems[item.name] = { name: item.name, price: item.price, count: 1 };
    currentTotalPrice += item.price;
    updateSelectedItemsUI();
}

function removeItemFromOrder(itemName) {
    if (currentSelectedItems[itemName]) {
        const itemPrice = currentSelectedItems[itemName].price;
        currentSelectedItems[itemName].count -= 1;
        currentTotalPrice -= itemPrice;
        if (currentSelectedItems[itemName].count === 0) delete currentSelectedItems[itemName];
        updateSelectedItemsUI();
    }
}

function updateSelectedItemsUI() {
    selectedItemsList.innerHTML = '';
    const itemsArray = Object.values(currentSelectedItems);
    if (itemsArray.length === 0) { selectedItemsList.innerHTML = '<p class="empty-list-placeholder">اختر طاولة أولاً، ثم أضف الأصناف هنا...</p>'; orderPriceInput.value = '0.00'; return; }
    itemsArray.forEach(item => {
        const row = document.createElement('div');
        row.className = 'selected-item-row';
        row.innerHTML = `<div class="item-row-info"><span class="item-row-count">${item.count}x</span><span>${escapeHtml(item.name)}</span></div><button type="button" class="btn-delete-item">🗑️</button>`;
        row.querySelector('.btn-delete-item').addEventListener('click', () => removeItemFromOrder(item.name));
        selectedItemsList.appendChild(row);
    });
    orderPriceInput.value = currentTotalPrice.toFixed(2);
}

function clearCurrentSelection() {
    currentSelectedItems = {}; currentTotalPrice = 0.00; selectedTableNumber = ""; tableNumberInput.value = "";
    updateSelectedItemsUI(); showCategoriesView(); renderTablesMap();
}

orderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!selectedTableNumber) { alert("فشلت العملية: لم يتم اختيار رقم الطاولة!"); return; }
    if (Object.keys(currentSelectedItems).length === 0) { alert("الرجاء اختيار صنف من القائمة أولاً!"); return; }
    openOrderPreviewModal();
});

function openOrderPreviewModal() {
    modalTableNumber.textContent = `طاولة ${selectedTableNumber}`;
    modalTotalPrice.textContent = `₪${currentTotalPrice.toFixed(2)}`;
    let rowsHtml = '';
    Object.values(currentSelectedItems).forEach(item => {
        rowsHtml += `<tr><td><strong>${escapeHtml(item.name)}</strong></td><td style="text-align: center; font-weight: bold; color: var(--color-waiter);">${item.count}</td><td style="color: var(--text-muted);">₪${item.price.toFixed(2)}</td></tr>`;
    });
    modalItemsTbody.innerHTML = rowsHtml;
    previewModal.classList.add('show');
}

modalBtnEdit.addEventListener('click', () => previewModal.classList.remove('show'));

modalBtnConfirm.addEventListener('click', () => {
    const newOrder = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        table: selectedTableNumber,
        itemsArray: Object.values(currentSelectedItems), 
        time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
        status: 'in-kitchen'
    };
    orders.push(newOrder);
    saveAndRefresh();
    clearCurrentSelection();
    previewModal.classList.remove('show');
});

function saveAndRefresh() {
    localStorage.setItem('cafe_orders_v19', JSON.stringify(orders));
    renderTablesMap();
    renderKitchenScreen();
    renderCashierScreen();
    renderAdminDashboard();
}

function renderKitchenScreen() {
    kitchenQueue.innerHTML = '';
    const kitchenOrders = orders.filter(o => o.status === 'in-kitchen');
    if (kitchenOrders.length === 0) { kitchenQueue.innerHTML = '<p class="empty-msg">المطبخ فارغ حالياً</p>'; return; }
    kitchenOrders.forEach(order => {
        const card = document.createElement('div'); card.className = 'order-card';
        let kitchenRowsHtml = '';
        order.itemsArray.forEach(item => {
            kitchenRowsHtml += `<tr><td>${escapeHtml(item.name)}</td><td style="text-align: center; font-weight: bold; font-size: 1.1rem; color: var(--color-kitchen);">${item.count}</td><td style="color: var(--text-muted); font-size: 0.85rem;">${order.time}</td></tr>`;
        });
        card.innerHTML = `
            <div class="card-top"><span class="table-badge" style="font-size: 1.1rem; padding: 6px 16px;">طاولة ${order.table}</span><span class="order-time" style="color: var(--color-kitchen); font-weight: bold;">طلب جديد 🔔</span></div>
            <div class="order-details"><table class="kitchen-table"><thead><tr><th>الصنف</th><th style="text-align: center;">الكمية</th><th>الوقت</th></tr></thead><tbody>${kitchenRowsHtml}</tbody></table></div>
            <button onclick="moveOrderToCashier(${order.id})" class="btn btn-ready">✓ جاهز! أرسل للمحاسب</button>
        `;
        kitchenQueue.appendChild(card);
    });
}

function moveOrderToCashier(orderId) {
    orders = orders.map(order => { if (order.id === orderId) order.status = 'ready-to-pay'; return order; });
    saveAndRefresh();
}


// ==========================================
// شاشة المحاسب مع إظهار وإخفاء حقول الحوالة البنكية ديناميكياً
// ==========================================
function renderCashierScreen() {
    cashierQueue.innerHTML = '';
    const billOrders = orders.filter(o => o.status === 'ready-to-pay');
    if (billOrders.length === 0) { cashierQueue.innerHTML = '<p class="empty-msg">لا توجد فواتير بانتظار الدفع</p>'; return; }

    const mergedBills = {};
    billOrders.forEach(order => {
        if (!mergedBills[order.table]) mergedBills[order.table] = { table: order.table, ids: [order.id], itemsMap: {}, totalPrice: 0 };
        else mergedBills[order.table].ids.push(order.id);
        
        order.itemsArray.forEach(item => {
            if (mergedBills[order.table].itemsMap[item.name]) mergedBills[order.table].itemsMap[item.name].count += item.count;
            else mergedBills[order.table].itemsMap[item.name] = { name: item.name, price: item.price, count: item.count };
            mergedBills[order.table].totalPrice += (item.price * item.count);
        });
    });

    Object.values(mergedBills).forEach(bill => {
        const card = document.createElement('div'); card.className = 'order-card';
        let tableRowsHtml = '';
        Object.values(bill.itemsMap).forEach(item => {
            tableRowsHtml += `<tr><td>${escapeHtml(item.name)}</td><td>₪${item.price.toFixed(2)}</td><td style="text-align: center; font-weight: bold;">${item.count}</td><td>₪${(item.price * item.count).toFixed(2)}</td></tr>`;
        });

        card.innerHTML = `
            <div class="card-top"><span class="table-badge">طاولة ${bill.table}</span><span class="order-time">حساب مجمع</span></div>
            <div class="order-details">
                <table class="invoice-table"><thead><tr><th>الصنف</th><th>السعر</th><th style="text-align: center;">العدد</th><th>الإجمالي</th></tr></thead><tbody>${tableRowsHtml}</tbody></table>
            </div>
            
            <div class="payment-method-row">
                <label for="payment-type-${bill.table}">💳 طريقة السداد والتحصيل:</label>
                <select id="payment-type-${bill.table}" class="select-payment-type" onchange="toggleBankFields('${bill.table}')">
                    <option value="cash">💵 نقدي (كاش)</option>
                    <option value="visa">💳 بطاقة فيزا</option>
                    <option value="bank">🏦 حوالة بنكية</option>
                </select>
            </div>

            <div id="bank-fields-container-${bill.table}" class="bank-details-fields hidden">
                <div class="bank-field-group">
                    <label>✍️ اسم الشخص المرسل للحوالة الكامل:</label>
                    <input type="text" id="bank-sender-name-${bill.table}" placeholder="أدخل اسم العميل ثلاثي">
                </div>
                <div class="bank-field-group">
                    <label>📱 رقم الموبايل:</label>
                    <input type="tel" id="bank-sender-phone-${bill.table}" placeholder="05xxxxxxxx">
                </div>
            </div>

            <div class="discount-control-box">
                <div class="discount-input-row">
                    <label>قيمة الخصم المباشر (شيكل):</label>
                    <input type="number" id="discount-cash-${bill.table}" min="0" max="10" value="0" step="1" oninput="calculateFixedDiscount('${bill.table}', ${bill.totalPrice})">
                </div>
                <div class="price-summary-box">
                    <div>الحساب الإجمالي للفاتورة: ₪<span>${bill.totalPrice.toFixed(2)}</span></div>
                    <div class="final-price-tag">الصافي النهائي للدفع: ₪<span id="net-price-${bill.table}">${bill.totalPrice.toFixed(2)}</span></div>
                </div>
            </div>
            <button onclick="closeCombinedTable('${bill.table}', [${bill.ids.join(',')}], ${bill.totalPrice})" class="btn btn-pay">💳 دفع الفاتورة وتصفير الطاولة</button>
        `;
        cashierQueue.appendChild(card);
    });
}

// دالة تفاعلية لإظهار الخانات عند اختيار حوالة بنكية فقط وإخفائها في الكاش والفيزا
function toggleBankFields(tableNum) {
    const paymentType = document.getElementById(`payment-type-${tableNum}`).value;
    const container = document.getElementById(`bank-fields-container-${tableNum}`);
    
    if (paymentType === 'bank') {
        container.classList.remove('hidden');
    } else {
        container.classList.add('hidden');
    }
}

function calculateFixedDiscount(tableNum, originalPrice) {
    const discountInput = document.getElementById(`discount-cash-${tableNum}`);
    const netPriceDisplay = document.getElementById(`net-price-${tableNum}`);
    let discountAmount = parseFloat(discountInput.value) || 0;
    if (discountAmount > 10) { alert("تنبيه: الحد الأقصى المسموح للخصم هو 10 شيكل!"); discountAmount = 10; discountInput.value = 10; }
    if (discountAmount < 0) { discountAmount = 0; discountInput.value = 0; }
    netPriceDisplay.textContent = (originalPrice - discountAmount).toFixed(2);
}

function closeCombinedTable(tableNum, originalIdsArray, totalPrice) {
    const discountInput = document.getElementById(`discount-cash-${tableNum}`);
    const paymentSelect = document.getElementById(`payment-type-${tableNum}`);
    
    const discountAmount = parseFloat(discountInput.value) || 0;
    const selectedPaymentMethod = paymentSelect.value;
    const finalNetPrice = totalPrice - discountAmount;

    let senderName = "";
    let senderPhone = "";

    // التحقق من إدخال البيانات الإلزامية إذا كانت الطريقة حوالة بنكية
    if (selectedPaymentMethod === 'bank') {
        senderName = document.getElementById(`bank-sender-name-${tableNum}`).value.trim();
        senderPhone = document.getElementById(`bank-sender-phone-${tableNum}`).value.trim();

        if (!senderName || !senderPhone) {
            alert("🛑 خطأ تدقيق مالي: لتوثيق الحوالة البنكية بنجاح، يجب ملء 'اسم المرسل' و 'رقم الموبايل' أولاً!");
            return;
        }
    }

    if (confirm(`تأكيد استلام الحساب وإخلاء الطاولة ${tableNum}؟`)) {
        orders = orders.map(order => {
            if (originalIdsArray.includes(order.id)) {
                order.status = 'paid';
                order.paymentMethod = selectedPaymentMethod;
                order.recordedDiscount = discountAmount / originalIdsArray.length;
                order.recordedNetPaid = (order.itemsArray.reduce((sum, item) => sum + (item.price * item.count), 0)) - order.recordedDiscount;
                
                // حفظ البيانات المحددة للهوية للحوالة في البون المالي المعني
                if (selectedPaymentMethod === 'bank') {
                    order.bankSenderName = senderName;
                    order.bankSenderPhone = senderPhone;
                }
            }
            return order;
        });
        saveAndRefresh();
    }
}


// ==========================================
// لوحة المدير العام والتقرير المخصص للحوالات البنكية بأسماء العملاء
// ==========================================
function renderAdminDashboard() {
    const paidOrders = orders.filter(o => o.status === 'paid');
    let totalGeneralRevenue = 0, cashRevenueSum = 0, visaRevenueSum = 0, bankRevenueSum = 0, totalDiscountsSum = 0;

    adminTransfersTbody.innerHTML = ''; // تصفير التقرير القديم لبنائه بشكل نظيف
    let bankTransfersCount = 0;

    paidOrders.forEach(order => {
        const netPaid = order.recordedNetPaid || 0;
        totalGeneralRevenue += netPaid;
        totalDiscountsSum += (order.recordedDiscount || 0);

        if (order.paymentMethod === 'cash' || !order.paymentMethod) {
            cashRevenueSum += netPaid;
        } else if (order.paymentMethod === 'visa') {
            visaRevenueSum += netPaid;
        } else if (order.paymentMethod === 'bank') {
            bankRevenueSum += netPaid;

            // بناء وحقن سطر في التقرير المخصص للحوالات البنكية لكل بون مستلم
            bankTransfersCount++;
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="color: var(--text-muted); font-size: 0.8rem;">${order.time}</td>
                <td><span class="table-badge" style="padding: 2px 8px; font-size:0.75rem;">طاولة ${order.table}</span></td>
                <td><strong>${escapeHtml(order.bankSenderName || 'غير مسجل')}</strong></td>
                <td style="color: var(--color-waiter); font-weight: bold;">${escapeHtml(order.bankSenderPhone || '-')}</td>
                <td style="font-weight: bold; color: #f59e0b;">₪${netPaid.toFixed(2)}</td>
            `;
            adminTransfersTbody.appendChild(tr);
        }
    });

    // حالة عدم وجود أي حوالات بنكية مسجلة اليوم
    if (bankTransfersCount === 0) {
        adminTransfersTbody.innerHTML = `<tr><td colspan="5" class="empty-table-msg">🕵️ لا توجد أي حوالات بنكية مسجلة في الوردية الحالية بعد.</td></tr>`;
    }

    // تحديث بطاقات الأرقام والمؤشرات
    adminTotalRevenue.textContent = totalGeneralRevenue.toFixed(2);
    adminCashRevenue.textContent = cashRevenueSum.toFixed(2);
    adminVisaRevenue.textContent = visaRevenueSum.toFixed(2);
    adminBankRevenue.textContent = bankRevenueSum.toFixed(2);
    adminInvoiceCount.textContent = paidOrders.length;
    adminTotalDiscounts.textContent = totalDiscountsSum.toFixed(2);
}

function resetDailyRevenue() {
    if (confirm("⚠️ هل أنت متأكد من تصفير وإغلاق جميع حسابات الوردية اليومية؟")) {
        orders = orders.filter(o => o.status !== 'paid');
        saveAndRefresh();
    }
}

function escapeHtml(text) {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
    return text.replace(/[&<>"']/g, function(m) { return map[m]; });
}

const themeToggleBtn = document.getElementById('theme-toggle-btn');
const currentTheme = localStorage.getItem('cafe_theme') || 'dark';
if (currentTheme === 'light') { document.body.classList.add('light-mode'); themeToggleBtn.textContent = '☀️ الوضع النهاري'; }
themeToggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    let theme = document.body.classList.contains('light-mode') ? 'light' : 'dark';
    themeToggleBtn.textContent = theme === 'light' ? '☀️ الوضع النهاري' : '🌙 الوضع الليلي';
    localStorage.setItem('cafe_theme', theme);
});

document.addEventListener('DOMContentLoaded', () => {
    showCategoriesView();
    saveAndRefresh();
});