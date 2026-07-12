// مكتبة الأصوات التفاعلية للنظام
// دالة توليد نغمات رقمية ذكية مباشرة من المتصفح (مضمونة العمل 100% وبدون روابط خارجية)
function playSystemSound(actionType) {
    try {
        // إنشاء سياق صوتي من المتصفح
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        const ctx = new AudioContext();
        
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        // تخصيص النغمة حسب نوع الإجراء
        if (actionType === 'toKitchen') {
            // نغمة ناعمة دافئة لإرسال المطبخ
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(587.33, ctx.currentTime); // نغمة D5
            gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
            oscillator.start(ctx.currentTime);
            oscillator.stop(ctx.currentTime + 0.15);
        } 
        else if (actionType === 'toCashier') {
            // نغمة مزدوجة سريعة لتنبيه الكاشير بالجاهزية
            oscillator.type = 'triangle';
            oscillator.frequency.setValueAtTime(880, ctx.currentTime); // نغمة A5
            gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
            oscillator.start(ctx.currentTime);
            
            // النغمة الثانية المكملة بعد 80 ملي ثانية
            setTimeout(() => {
                const osc2 = ctx.createOscillator();
                const gain2 = ctx.createGain();
                osc2.type = 'triangle';
                osc2.frequency.setValueAtTime(1174.66, ctx.currentTime); // نغمة D6
                osc2.connect(gain2);
                gain2.connect(ctx.destination);
                gain2.gain.setValueAtTime(0.15, ctx.currentTime);
                gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
                osc2.start(ctx.currentTime);
                osc2.stop(ctx.currentTime + 0.15);
            }, 80);
            
            oscillator.stop(ctx.currentTime + 0.1);
        } 
        else if (actionType === 'paid') {
            // نغمة تصاعدية مبهجة للنجاح المالي والدفع
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
            oscillator.frequency.exponentialRampToValueAtTime(1046.50, ctx.currentTime + 0.25); // C6
            gainNode.gain.setValueAtTime(0.12, ctx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
            oscillator.start(ctx.currentTime);
            oscillator.stop(ctx.currentTime + 0.3);
        }
    } catch (e) {
        console.log("المتصفح يحظر الصوت حتى يتفاعل المستخدم أولاً:", e);
    }
}

// دالة توليد التنبيهات البصرية التي تظهر وتختفي تلقائياً
function showNotification(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast-notification toast-${type}`;
    
    let icon = '🔔';
    if (type === 'success') icon = '✅';
    if (type === 'warning') icon = '💳';
    
    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    container.appendChild(toast);
    
    // إزالة التنبيه من الـ DOM بعد انتهاء الحركة تماماً (3 ثوانٍ)
    setTimeout(() => { toast.remove(); }, 3000);
}

// كائن المنيو الجديد والمعدل كلياً حسب تفاصيل أقسامك وأسعارك
const coffeeShopMenu = {
    hotDrinks: [
        { name: "قهوة اسبريسو (صغير)", price: 10.00 },
        { name: "قهوة اسبريسو (كبير)", price: 15.00 },
        { name: "قهوة تركية (صغير)", price: 8.00 },
        { name: "قهوة تركية (كبير)", price: 10.00 },
        { name: "نسكافيه", price: 8.00 },
        { name: "كابتشينو", price: 8.00 },
        { name: "شاي", price: 8.00 },
        { name: "اعشاب طبيعية", price: 8.00 },
        { name: "شاي لاتيه", price: 8.00 },
        { name: "شوكو", price: 8.00 },
        { name: "امريكانو", price: 20.00 },
        { name: "هوت شوكلت / نوتيلا", price: 20.00 }
    ],
    coldCoffeeDrinks: [
        { name: "ايس كوفي", price: 20.00 },
        { name: "ايس لاتيه (بندق/كراميل/فانيلا)", price: 20.00 },
        { name: "ايس سبانش لاتيه", price: 20.00 },
        { name: "ايس موكا", price: 20.00 },
        { name: "ايس كراميل ميكاتو", price: 20.00 },
        { name: "ايس (فانيلا/لوتس/بستاشيو)", price: 20.00 }
    ],
    coldDrinks: [
        { name: "مشروبات غازية", price: 8.00 },
        { name: "عصائر طبيعية (صغير)", price: 15.00 },
        { name: "عصائر طبيعية (كبير)", price: 20.00 },
        { name: "موهيتو (بطيخ/توت/بلوبيري..)", price: 20.00 },
        { name: "ميلك شيك (نوتيلا/لوتس/اوريو..)", price: 20.00 }
    ],
    sweets: [
        { name: "كريب سبشل", price: 25.00 },
        { name: "كريب دبي", price: 25.00 },
        { name: "فوتشيني كريب", price: 30.00 },
        { name: "بان كيك", price: 25.00 },
        { name: "ميني بان كيك", price: 25.00 },
        { name: "حلا ريست", price: 30.00 },
        { name: "تشيز كيك (نوتيلا/لوتس/بلوبيري)", price: 25.00 },
        { name: "كنافة نوتيلا", price: 30.00 },
        { name: "موس شوكلت", price: 15.00 },
        { name: "حلا (نوتيلا/لوتس/توت)", price: 15.00 }
    ],
    kunafaAndIceCream: [
        { name: "ايس كريم كلاسيك", price: 15.00 },
        { name: "ايس كريم سبشل", price: 20.00 },
        { name: "كنافة بالايس كريم (عسل ومكسرات/لوتس..)", price: 25.00 }
    ]
};

// مصفوفة تعريف الأقسام الرئيسية الجديدة مع الأيقونات وطريقة العرض المحسنة
const menuCategories = [
    { key: "hotDrinks", name: "مشروبات ساخنة", icon: "☕" },
    { key: "coldCoffeeDrinks", name: "مشروبات باردة بالقهوة", icon: "🥤" },
    { key: "coldDrinks", name: "مشروبات باردة", icon: "🧋" },
    { key: "sweets", name: "حلويات", icon: "🍰" },
    { key: "kunafaAndIceCream", name: "كنافة وآيس كريم", icon: "🍨" }
];

// تحديث عدد الطاولات المتاحة في الصالة إلى 20 طاولة
const totalAvailableTables = [
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 
    11, 12, 13, 14, 15, 16, 17, 18, 19, 20
];

let orders = JSON.parse(localStorage.getItem('cafe_orders_v19')) || [];

let currentSelectedItems = {}; 
let currentTotalPrice = 0.00;
let selectedTableNumber = "";

const tablesMapContainer = document.getElementById('tables-map-container');
const tableNumberInput = document.getElementById('table-number');
const orderForm = document.getElementById('order-form');
const orderPriceInput = document.getElementById('order-price');
const kitchenQueue = document.getElementById('kitchen-queue');
const cashierQueue = document.getElementById('cashier-queue');
const selectedItemsList = document.getElementById('selected-items-list');

const categoriesRootView = document.getElementById('categories-root-view');
const itemsSubView = document.getElementById('items-sub-view');
const menuNavigationBar = document.getElementById('menu-navigation-bar');
const currentSectionTitle = document.getElementById('current-section-title');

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

// دالة بناء وعرض الأقسام الرئيسية بالطريقة الجديدة والألوان الأفضل
function renderCategories() {
    // نستخدم حاوية عرض الأقسام الحالية المتاحة في الكود
    if (!categoriesRootView) return;
    
    categoriesRootView.innerHTML = '';
    categoriesRootView.className = 'categories-container'; // لتفعيل ستايلات الـ CSS الجديدة المحدثة
    
    menuCategories.forEach((cat) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'category-btn';
        btn.innerHTML = `<span class="cat-icon">${cat.icon}</span> <span class="cat-name">${cat.name}</span>`;
        
        btn.addEventListener('click', () => {
            showSubItemsView(cat.key, cat.name);
        });
        
        categoriesRootView.appendChild(btn);
    });
}

function showSubItemsView(categoryKey, categoryNameArabic) {
    itemsSubView.innerHTML = '';
    const itemsData = coffeeShopMenu[categoryKey] || [];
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
    renderCategories(); // إعادة بناء الأزرار الرئيسية لضمان ظهورها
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
    
    // تشغيل التنبيه البصري والصوت المضمون
    playSystemSound('toKitchen');
    showNotification(`تم إرسال طلب طاولة ${selectedTableNumber} للمطبخ بنجاح!`, 'info');
    
    clearCurrentSelection();
    previewModal.classList.remove('show');
});

function saveAndRefresh() {
    localStorage.setItem('cafe_orders_v19', JSON.stringify(orders));
    renderTablesMap();
    renderKitchenScreen();
    renderCashierScreen();
}

function renderKitchenScreen() {
    kitchenQueue.innerHTML = '';
    const kitchenOrders = orders.filter(o => o.status === 'in-kitchen');
    
    if (kitchenOrders.length === 0) { 
        kitchenQueue.innerHTML = '<p class="empty-msg">المطبخ فارغ حالياً</p>'; 
        return; 
    }
    
    kitchenOrders.forEach(order => {
        const card = document.createElement('div'); 
        card.className = 'order-card';
        card.style.display = 'flex';
        card.style.flexDirection = 'column';
        card.style.justifyContent = 'space-between';
        card.style.marginBottom = '15px';
        
        let kitchenRowsHtml = '';
        order.itemsArray.forEach(item => {
            kitchenRowsHtml += `<tr>
                <td style="padding: 8px 4px; border-bottom: 1px solid var(--panel-border); text-align: right;">${escapeHtml(item.name)}</td>
                <td style="padding: 8px 4px; border-bottom: 1px solid var(--panel-border); text-align: center; font-weight: bold; font-size: 1.1rem; color: var(--color-kitchen);">${item.count}</td>
                <td style="padding: 8px 4px; border-bottom: 1px solid var(--panel-border); color: var(--text-muted); font-size: 0.85rem; text-align: left;">${order.time}</td>
            </tr>`;
        });
        
        card.innerHTML = `
            <div style="width: 100%;">
                <div class="card-top" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                    <span class="table-badge" style="font-size: 1.1rem; padding: 6px 16px; background: rgba(255,255,255,0.08); border-radius: 20px; font-weight: 700;">طاولة ${order.table}</span>
                    <span class="order-time blink-alert" style="font-weight: bold; color: var(--color-kitchen);">طلب جديد 🔔</span>
                </div>
                <div class="order-details" style="margin-bottom: 15px;">
                    <table class="kitchen-table" style="width: 100%; border-collapse: collapse;">
                        <thead>
                            <tr style="border-bottom: 1px solid var(--panel-border);">
                                <th style="text-align: right; color: var(--text-muted); padding-bottom: 6px;">الصنف</th>
                                <th style="text-align: center; color: var(--text-muted); padding-bottom: 6px;">الكمية</th>
                                <th style="text-align: left; color: var(--text-muted); padding-bottom: 6px;">الوقت</th>
                            </tr>
                        </thead>
                        <tbody>${kitchenRowsHtml}</tbody>
                    </table>
                </div>
            </div>
            <button onclick="moveOrderToCashier(${order.id})" class="btn btn-ready" style="width: 100%; padding: 12px; background: #10b981; color: white; border: none; border-radius: 12px; font-weight: 700; cursor: pointer; margin-top: auto;">
                ✓ جاهز! أرسل للمحاسب
            </button>
        `;
        kitchenQueue.appendChild(card);
    });
}

function moveOrderToCashier(orderId) {
    let targetTable = "";
    orders = orders.map(order => { 
        if (order.id === orderId) {
            order.status = 'ready-to-pay'; 
            targetTable = order.table;
        }
        return order; 
    });
    saveAndRefresh();
    
    playSystemSound('toCashier');
    showNotification(`الطلب جاهز! تم ترحيل طاولة ${targetTable} للمحاسب 🎯`, 'warning');
}

let selectedCashierTable = "";

function renderCashierScreen() {
    cashierQueue.innerHTML = '';
    const billOrders = orders.filter(o => o.status === 'ready-to-pay');
    
    if (billOrders.length === 0) { 
        cashierQueue.innerHTML = '<p class="empty-msg">لا توجد فواتير معلقة بانتظار الدفع حالياً 🎉</p>'; 
        selectedCashierTable = ""; 
        return; 
    }

    const mergedBills = {};
    billOrders.forEach(order => {
        if (!mergedBills[order.table]) {
            mergedBills[order.table] = { table: order.table, ids: [order.id], itemsMap: {}, totalPrice: 0 };
        } else {
            mergedBills[order.table].ids.push(order.id);
        }
        
        order.itemsArray.forEach(item => {
            if (mergedBills[order.table].itemsMap[item.name]) {
                mergedBills[order.table].itemsMap[item.name].count += item.count;
            } else {
                mergedBills[order.table].itemsMap[item.name] = { name: item.name, price: item.price, count: item.count };
            }
            mergedBills[order.table].totalPrice += (item.price * item.count);
        });
    });

    const selectorContainer = document.createElement('div');
    selectorContainer.className = 'cashier-tables-selector';
    
    const selectorLabel = document.createElement('label');
    selectorLabel.className = 'block-label';
    selectorLabel.textContent = '🎯 اختر طاولة لعرض فاتورتها الحية:';
    selectorContainer.appendChild(selectorLabel);

    const buttonsFlex = document.createElement('div');
    buttonsFlex.className = 'cashier-buttons-flex';

    Object.keys(mergedBills).forEach(tableNum => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `cashier-table-btn ${selectedCashierTable === tableNum ? 'active' : ''}`;
        btn.innerHTML = `🍽️ طاولة ${tableNum}`;
        btn.addEventListener('click', () => {
            selectedCashierTable = tableNum;
            renderCashierScreen();
        });
        buttonsFlex.appendChild(btn);
    });
    
    selectorContainer.appendChild(buttonsFlex);
    cashierQueue.appendChild(selectorContainer);

    if (selectedCashierTable && mergedBills[selectedCashierTable]) {
        const bill = mergedBills[selectedCashierTable];
        const card = document.createElement('div'); 
        card.className = 'order-card active-bill-card';
        
        let tableRowsHtml = '';
        Object.values(bill.itemsMap).forEach(item => {
            tableRowsHtml += `<tr>
                <td>${escapeHtml(item.name)}</td>
                <td>₪${item.price.toFixed(2)}</td>
                <td style="text-align: center; font-weight: bold;">${item.count}</td>
                <td>₪${(item.price * item.count).toFixed(2)}</td>
            </tr>`;
        });

        card.innerHTML = `
            <div class="card-top"><span class="table-badge" style="background: var(--color-cashier); color: #000;">تفاصيل فاتورة: طاولة ${bill.table}</span></div>
            <div class="order-details">
                <table class="invoice-table">
                    <thead><tr><th>الصنف</th><th>السعر</th><th style="text-align: center;">العدد</th><th>الإجمالي</th></tr></thead>
                    <tbody>${tableRowsHtml}</tbody>
                </table>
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
            <button onclick="handleCashierPayment('${bill.table}', [${bill.ids.join(',')}], ${bill.totalPrice})" class="btn btn-pay">💳 إغلاق الفاتورة وتحصيل المبلغ</button>
        `;
        cashierQueue.appendChild(card);
    } else {
        const placeholder = document.createElement('p');
        placeholder.className = 'empty-list-placeholder';
        placeholder.style.marginTop = '20px';
        placeholder.textContent = '◀️ الرجاء النقر فوق أحد أزرار الطاولات بالأعلى لعرض حسابها تفصيلياً.';
        cashierQueue.appendChild(placeholder);
    }
}

window.handleCashierPayment = function(tableNum, idsArray, totalPrice) {
    closeCombinedTable(tableNum, idsArray, totalPrice);
    selectedCashierTable = ""; 
    saveAndRefresh();
}

window.toggleBankFields = function(tableNum) {
    const paymentType = document.getElementById(`payment-type-${tableNum}`).value;
    const container = document.getElementById(`bank-fields-container-${tableNum}`);
    if (paymentType === 'bank') container.classList.remove('hidden');
    else container.classList.add('hidden');
}

window.calculateFixedDiscount = function(tableNum, originalPrice) {
    const discountInput = document.getElementById(`discount-cash-${tableNum}`);
    const netPriceDisplay = document.getElementById(`net-price-${tableNum}`);
    let discountAmount = parseFloat(discountInput.value) || 0;
    if (discountAmount > 10) { alert("تنبيه: الحد الأقصى المسموح للخصم هو 10 شيكل!"); discountAmount = 10; discountInput.value = 10; }
    if (discountAmount < 0) { discountAmount = 0; discountInput.value = 0; }
    netPriceDisplay.textContent = (originalPrice - discountAmount).toFixed(2);
}

window.closeCombinedTable = function(tableNum, originalIdsArray, totalPrice) {
    const discountInput = document.getElementById(`discount-cash-${tableNum}`);
    const paymentSelect = document.getElementById(`payment-type-${tableNum}`);
    
    const discountAmount = parseFloat(discountInput.value) || 0;
    const selectedPaymentMethod = paymentSelect.value;

    let senderName = ""; let senderPhone = "";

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
                
                if (selectedPaymentMethod === 'bank') {
                    order.bankSenderName = senderName;
                    order.bankSenderPhone = senderPhone;
                }
            }
            return order;
        });
        
        playSystemSound('paid');
        showNotification(`تم تصفير طاولة ${tableNum} وإغلاق الفاتورة بنجاح! 💵`, 'success');
        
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

window.showSubItemsView = showSubItemsView;
window.showCategoriesView = showCategoriesView;
window.clearCurrentSelection = clearCurrentSelection;

document.addEventListener('DOMContentLoaded', () => {
    showCategoriesView();
    saveAndRefresh();
});