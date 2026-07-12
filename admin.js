let orders = JSON.parse(localStorage.getItem('cafe_orders_v19')) || [];

const adminTotalRevenue = document.getElementById('admin-total-revenue');
const adminCashRevenue = document.getElementById('admin-cash-revenue');
const adminVisaRevenue = document.getElementById('admin-visa-revenue');
const adminBankRevenue = document.getElementById('admin-bank-revenue');
const adminInvoiceCount = document.getElementById('admin-invoice-count');
const adminTotalDiscounts = document.getElementById('admin-total-discounts');

// عناصر جدول التقارير الجديد المطور
const adminReportTitle = document.getElementById('admin-report-title');
const adminReportThead = document.getElementById('admin-report-thead');
const adminReportTbody = document.getElementById('admin-report-tbody');

// متغير لحفظ حالة التصفية المحددة حالياً من قبل المدير (القيمة الافتراضية لعرض الكل)
let currentFilterType = "all";

function renderAdminDashboard() {
    // إعادة قراءة البيانات من الكاشير للتأكد من المزامنة التامة
    orders = JSON.parse(localStorage.getItem('cafe_orders_v19')) || [];
    
    const paidOrders = orders.filter(o => o.status === 'paid');
    let totalGeneralRevenue = 0, cashRevenueSum = 0, visaRevenueSum = 0, bankRevenueSum = 0, totalDiscountsSum = 0;

    // حساب إجماليات البطاقات العلوية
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
        }
    });

    // تحديث الأرقام داخل البطاقات العلوية
    adminTotalRevenue.textContent = totalGeneralRevenue.toFixed(2);
    adminCashRevenue.textContent = cashRevenueSum.toFixed(2);
    adminVisaRevenue.textContent = visaRevenueSum.toFixed(2);
    adminBankRevenue.textContent = bankRevenueSum.toFixed(2);
    adminInvoiceCount.textContent = paidOrders.length;
    adminTotalDiscounts.textContent = totalDiscountsSum.toFixed(2);

    // تحديث وعرض الجدول التفصيلي بناءً على التصفية النشطة حالياً
    buildDetailedReportTable(paidOrders);
}

// دالة بناء وتوليد الجدول التفصيلي ديناميكياً حسب اختيار نوع الإيراد
function buildDetailedReportTable(paidOrders) {
    if (!adminReportThead || !adminReportTbody) return;

    adminReportTbody.innerHTML = '';
    
    // 1. تحديد الطلبات المشمولة بالتقرير الحالي
    let filteredOrders = paidOrders;
    if (currentFilterType !== "all") {
        filteredOrders = paidOrders.filter(o => o.paymentMethod === currentFilterType || (currentFilterType === 'cash' && !o.paymentMethod));
    }

    // 2. ضبط عناوين الأعمدة في الجدول (Thead) بناءً على الفلتر المختار
    if (currentFilterType === 'bank') {
        adminReportTitle.textContent = "🏦 كشف تدقيق وإيرادات الحوالات البنكية المكتملة";
        adminReportThead.innerHTML = `
            <tr>
                <th>🕒 الوقت</th>
                <th>📍 الطاولة</th>
                <th>✍️ اسم مرسل الحوالة</th>
                <th>📱 رقم الموبايل</th>
                <th>🧾 الأصناف والكميات المطلوبة</th>
                <th>💰 الخصم</th>
                <th>💵 الصافي المستلم</th>
            </tr>
        `;
    } else {
        // تحديد النص المناسب للعنوان
        if (currentFilterType === 'cash') adminReportTitle.textContent = "💵 كشف تفصيلي بجميع المبيعات النقدية (الكاش)";
        else if (currentFilterType === 'visa') adminReportTitle.textContent = "💳 كشف تفصيلي بمبيعات بطاقات الشبكة (الفيزا)";
        else adminReportTitle.textContent = "📋 كشف إجمالي مبيعات الوردية (جميع طرق الدفع)";

        adminReportThead.innerHTML = `
            <tr>
                <th>🕒 الوقت</th>
                <th>📍 الطاولة</th>
                <th>💳 طريقة الدفع</th>
                <th>🧾 الأصناف والكميات التفصيلية</th>
                <th>📦 عدد القطع</th>
                <th>💰 الخصم</th>
                <th>💵 الصافي المستلم</th>
            </tr>
        `;
    }

    // 3. التحقق من خلو السجلات
    if (filteredOrders.length === 0) {
        const columnsCount = currentFilterType === 'bank' ? 7 : 7;
        adminReportTbody.innerHTML = `<tr><td colspan="${columnsCount}" class="empty-table-msg" style="text-align: center; padding: 25px; color: var(--text-muted);">🕵️ لا توجد أي سجلات مالية متطابقة في الوردية الحالية بعد.</td></tr>`;
        return;
    }

    // 4. تعبئة الأسطر الحية للجدول
    filteredOrders.forEach(order => {
        const tr = document.createElement('tr');
        
        // تجهيز نصوص الأصناف وإجمالي عدد المنتجات في الطلب
        const itemsText = order.itemsArray.map(item => `${item.name} (${item.count})`).join(' ، ');
        const totalItemsCount = order.itemsArray.reduce((sum, item) => sum + item.count, 0);
        const discount = order.recordedDiscount || 0;
        const netPaid = order.recordedNetPaid || 0;

        // طباعة الخلايا حسب نوع الفلتر المختار لضمان الوضوح التام
        if (currentFilterType === 'bank') {
            tr.innerHTML = `
                <td style="color: var(--text-muted); font-size: 0.85rem;">${order.time}</td>
                <td><span class="table-badge" style="padding: 4px 10px;">طاولة ${order.table}</span></td>
                <td style="color: #10b981; font-weight: bold;">${escapeHtml(order.bankSenderName || 'غير مسجل')}</td>
                <td style="color: #3b82f6; font-weight: bold;">${escapeHtml(order.bankSenderPhone || '-')}</td>
                <td style="text-align: right; font-size: 0.85rem; max-width: 300px; white-space: normal; line-height: 1.4;">${escapeHtml(itemsText)}</td>
                <td style="color: #ef4444;">₪${discount.toFixed(2)}</td>
                <td style="font-weight: bold; color: #f59e0b;">₪${netPaid.toFixed(2)}</td>
            `;
        } else {
            // تحديد أيقونة ونوع طريقة السداد نصياً
            let paymentMethodLabel = "💵 نقدي";
            if (order.paymentMethod === 'visa') paymentMethodLabel = "💳 فيزا";
            if (order.paymentMethod === 'bank') paymentMethodLabel = "🏦 حوالة";

            tr.innerHTML = `
                <td style="color: var(--text-muted); font-size: 0.85rem;">${order.time}</td>
                <td><span class="table-badge" style="padding: 4px 10px;">طاولة ${order.table}</span></td>
                <td style="font-weight: 600; font-size: 0.85rem;">${paymentMethodLabel}</td>
                <td style="text-align: right; font-size: 0.85rem; max-width: 350px; white-space: normal; line-height: 1.4;">${escapeHtml(itemsText)}</td>
                <td style="font-weight: bold;">${totalItemsCount}</td>
                <td style="color: #ef4444;">₪${discount.toFixed(2)}</td>
                <td style="font-weight: bold; color: #10b981;">₪${netPaid.toFixed(2)}</td>
            `;
        }
        
        adminReportTbody.appendChild(tr);
    });
}

// دالة وسيطة يتم استدعاؤها عند الضغط على أي بطاقة مالية علوية لتحديث التصفية فوراً
window.filterFinancialReport = function(type) {
    currentFilterType = type;
    renderAdminDashboard(); // إعادة رسم البيانات وفق الاختيار الجديد
}

window.resetDailyRevenue = function() {
    if (confirm("⚠️ هل أنت متأكد من تصفير وإغلاق جميع حسابات الوردية اليومية؟")) {
        orders = orders.filter(o => o.status !== 'paid');
        localStorage.setItem('cafe_orders_v19', JSON.stringify(orders));
        renderAdminDashboard();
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
    renderAdminDashboard();
});