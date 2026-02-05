// ===================================
// URBAN DASHBOARD - COMPLETE JS v2
// ===================================

// ========== DATA STORAGE ==========
let salesData = [];
let propertyTypeData = [];
let projects = [
  { name: "Green Heights", builder: "Urban Group", progress: 100, status: "Completed" },
  { name: "Urban Nest", builder: "Urban Group", progress: 65, status: "Ongoing – Dec 2026" },
  { name: "Skyline Plaza", builder: "Urban Group", progress: 20, status: "Upcoming – 2027" }
];
let leads = [];

// Chart instances
let salesChart = null;
let revenueChart = null;
let propertyChart = null;

// Property type options
const PROPERTY_TYPES = ['1 BHK', '2 BHK', '3 BHK', 'Plot', 'Commercial', 'Villa', 'Shop'];

// ========== NAVIGATION ==========
function showSection(sectionName) {
  const sections = document.querySelectorAll('.section');
  sections.forEach(section => section.style.display = 'none');
  
  document.getElementById(sectionName).style.display = 'block';
  
  const navItems = document.querySelectorAll('.sidebar nav li');
  navItems.forEach(item => item.classList.remove('active'));
  event.target.closest('li').classList.add('active');
  
  if (sectionName === 'analytics') {
    setTimeout(initCharts, 100);
  }
  
  if (sectionName === 'projects') {
    renderProjects();
  }
}

// ========== SIDEBAR TOGGLE ==========
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  sidebar.classList.toggle('sidebar-collapsed');
}

// ========== SALES DATA MANAGEMENT ==========
function addSalesRow() {
  const tableBody = document.getElementById('tableBody');
  const emptyRow = document.getElementById('emptyRow');
  
  if (emptyRow) {
    emptyRow.remove();
  }
  
  const rowIndex = salesData.length;
  
  // Create new empty row with editable fields
  const row = document.createElement('tr');
  row.id = `salesRow_${rowIndex}`;
  row.innerHTML = `
    <td>
      <input type="text" class="table-input" placeholder="e.g., Jan 2025" 
             onchange="updateSalesData(${rowIndex}, 'month', this.value)">
    </td>
    <td>
      <select class="table-input" onchange="updateSalesData(${rowIndex}, 'propertyType', this.value)">
        <option value="">Select Type</option>
        ${PROPERTY_TYPES.map(type => `<option value="${type}">${type}</option>`).join('')}
      </select>
    </td>
    <td>
      <input type="number" class="table-input" placeholder="0" 
             onchange="updateSalesData(${rowIndex}, 'units', this.value)">
    </td>
    <td>
      <input type="number" step="0.1" class="table-input" placeholder="0.0" 
             onchange="updateSalesData(${rowIndex}, 'revenue', this.value)">
    </td>
    <td>
      <button class="btn-small btn-danger" onclick="deleteSalesRow(${rowIndex})">Delete</button>
    </td>
  `;
  
  tableBody.appendChild(row);
  
  // Add to data array
  salesData.push({ 
    month: '', 
    propertyType: '', 
    units: 0, 
    revenue: 0 
  });
  
  showNotification('New row added! Fill in the details', 'success');
}

function updateSalesData(index, field, value) {
  if (!salesData[index]) return;
  
  if (field === 'month') {
    salesData[index].month = value;
  } else if (field === 'propertyType') {
    salesData[index].propertyType = value;
    // Auto-update property type distribution
    updatePropertyTypeDistribution();
  } else if (field === 'units') {
    salesData[index].units = parseFloat(value) || 0;
    // Auto-update property type distribution
    updatePropertyTypeDistribution();
  } else if (field === 'revenue') {
    salesData[index].revenue = parseFloat(value) || 0;
  }
  
  updateCharts();
  updateDashboardStats();
  showNotification('Data updated! Charts refreshed', 'success');
}

function deleteSalesRow(index) {
  if (!confirm('Delete this entry?')) return;
  
  const row = document.getElementById(`salesRow_${index}`);
  if (row) row.remove();
  
  salesData.splice(index, 1);
  
  // Re-render to fix indices
  renderSalesTable();
  updatePropertyTypeDistribution();
  updateCharts();
  showNotification('Entry deleted', 'success');
}

function renderSalesTable() {
  const tableBody = document.getElementById('tableBody');
  tableBody.innerHTML = '';
  
  if (salesData.length === 0) {
    tableBody.innerHTML = `
      <tr id="emptyRow">
        <td colspan="5">
          <div class="empty-state">
            <div class="empty-state-icon">📊</div>
            <div class="empty-state-text">No data entered yet</div>
            <div class="empty-state-subtext">Click "Add Sale Entry" to start entering data. Charts will update automatically!</div>
          </div>
        </td>
      </tr>
    `;
    return;
  }
  
  salesData.forEach((data, index) => {
    const row = document.createElement('tr');
    row.id = `salesRow_${index}`;
    row.innerHTML = `
      <td>
        <input type="text" class="table-input" value="${data.month}" 
               onchange="updateSalesData(${index}, 'month', this.value)">
      </td>
      <td>
        <select class="table-input" onchange="updateSalesData(${index}, 'propertyType', this.value)">
          <option value="">Select Type</option>
          ${PROPERTY_TYPES.map(type => 
            `<option value="${type}" ${data.propertyType === type ? 'selected' : ''}>${type}</option>`
          ).join('')}
        </select>
      </td>
      <td>
        <input type="number" class="table-input" value="${data.units}" 
               onchange="updateSalesData(${index}, 'units', this.value)">
      </td>
      <td>
        <input type="number" step="0.1" class="table-input" value="${data.revenue}" 
               onchange="updateSalesData(${index}, 'revenue', this.value)">
      </td>
      <td>
        <button class="btn-small btn-danger" onclick="deleteSalesRow(${index})">Delete</button>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

// ========== PROPERTY TYPE DISTRIBUTION ==========
function addPropertyTypeRow() {
  const tableBody = document.getElementById('propertyTypeBody');
  const emptyRow = document.getElementById('emptyPropertyRow');
  
  if (emptyRow) {
    emptyRow.remove();
  }
  
  const rowIndex = propertyTypeData.length;
  
  const row = document.createElement('tr');
  row.id = `propertyRow_${rowIndex}`;
  row.innerHTML = `
    <td>
      <select class="table-input" onchange="updatePropertyType(${rowIndex}, 'type', this.value)">
        <option value="">Select Type</option>
        ${PROPERTY_TYPES.map(type => `<option value="${type}">${type}</option>`).join('')}
      </select>
    </td>
    <td>
      <input type="number" class="table-input" placeholder="0" 
             onchange="updatePropertyType(${rowIndex}, 'units', this.value)">
    </td>
    <td>
      <button class="btn-small btn-danger" onclick="deletePropertyTypeRow(${rowIndex})">Delete</button>
    </td>
  `;
  
  tableBody.appendChild(row);
  
  propertyTypeData.push({ type: '', units: 0 });
  
  showNotification('New property type added!', 'success');
}

function updatePropertyType(index, field, value) {
  if (!propertyTypeData[index]) return;
  
  if (field === 'type') {
    propertyTypeData[index].type = value;
  } else if (field === 'units') {
    propertyTypeData[index].units = parseFloat(value) || 0;
  }
  
  updateCharts();
  showNotification('Property type updated! Pie chart refreshed', 'success');
}

function deletePropertyTypeRow(index) {
  if (!confirm('Delete this property type?')) return;
  
  const row = document.getElementById(`propertyRow_${index}`);
  if (row) row.remove();
  
  propertyTypeData.splice(index, 1);
  
  renderPropertyTypeTable();
  updateCharts();
  showNotification('Property type deleted', 'success');
}

function renderPropertyTypeTable() {
  const tableBody = document.getElementById('propertyTypeBody');
  tableBody.innerHTML = '';
  
  if (propertyTypeData.length === 0) {
    tableBody.innerHTML = `
      <tr id="emptyPropertyRow">
        <td colspan="3">
          <div class="empty-state">
            <div class="empty-state-icon">🏠</div>
            <div class="empty-state-text">No property types yet</div>
            <div class="empty-state-subtext">Add property types to track distribution in pie chart</div>
          </div>
        </td>
      </tr>
    `;
    return;
  }
  
  propertyTypeData.forEach((data, index) => {
    const row = document.createElement('tr');
    row.id = `propertyRow_${index}`;
    row.innerHTML = `
      <td>
        <select class="table-input" onchange="updatePropertyType(${index}, 'type', this.value)">
          <option value="">Select Type</option>
          ${PROPERTY_TYPES.map(type => 
            `<option value="${type}" ${data.type === type ? 'selected' : ''}>${type}</option>`
          ).join('')}
        </select>
      </td>
      <td>
        <input type="number" class="table-input" value="${data.units}" 
               onchange="updatePropertyType(${index}, 'units', this.value)">
      </td>
      <td>
        <button class="btn-small btn-danger" onclick="deletePropertyTypeRow(${index})">Delete</button>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

// Auto-update property type distribution from sales data
function updatePropertyTypeDistribution() {
  const distribution = {};
  
  salesData.forEach(sale => {
    if (sale.propertyType && sale.units > 0) {
      if (!distribution[sale.propertyType]) {
        distribution[sale.propertyType] = 0;
      }
      distribution[sale.propertyType] += sale.units;
    }
  });
  
  // Update property type data
  propertyTypeData = Object.keys(distribution).map(type => ({
    type: type,
    units: distribution[type]
  }));
  
  renderPropertyTypeTable();
}

// ========== CHARTS MANAGEMENT ==========
function initCharts() {
  if (salesChart) salesChart.destroy();
  if (revenueChart) revenueChart.destroy();
  if (propertyChart) propertyChart.destroy();
  
  // Group sales data by month
  const monthlyData = {};
  salesData.forEach(sale => {
    if (!monthlyData[sale.month]) {
      monthlyData[sale.month] = { units: 0, revenue: 0 };
    }
    monthlyData[sale.month].units += sale.units;
    monthlyData[sale.month].revenue += sale.revenue;
  });
  
  const months = Object.keys(monthlyData);
  const units = months.map(m => monthlyData[m].units);
  const revenues = months.map(m => monthlyData[m].revenue);
  
  // Sales Chart (Line)
  const salesCtx = document.getElementById('salesChart');
  if (salesCtx) {
    salesChart = new Chart(salesCtx, {
      type: 'line',
      data: {
        labels: months.length > 0 ? months : ['No Data'],
        datasets: [{
          label: 'Units Sold',
          data: units.length > 0 ? units : [0],
          borderColor: '#6366f1',
          backgroundColor: 'rgba(99, 102, 241, 0.1)',
          borderWidth: 3,
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true, position: 'top' }
        },
        scales: {
          y: { beginAtZero: true }
        }
      }
    });
  }
  
  // Revenue Chart (Bar)
  const revenueCtx = document.getElementById('revenueChart');
  if (revenueCtx) {
    revenueChart = new Chart(revenueCtx, {
      type: 'bar',
      data: {
        labels: months.length > 0 ? months : ['No Data'],
        datasets: [{
          label: 'Revenue (₹ Cr)',
          data: revenues.length > 0 ? revenues : [0],
          backgroundColor: '#10b981',
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true, position: 'top' }
        },
        scales: {
          y: { beginAtZero: true }
        }
      }
    });
  }
  
  // Property Type Chart (Pie) - from property type table
  const propertyCtx = document.getElementById('propertyChart');
  if (propertyCtx) {
    const types = propertyTypeData.map(p => p.type).filter(t => t);
    const values = propertyTypeData.map(p => p.units);
    
    propertyChart = new Chart(propertyCtx, {
      type: 'pie',
      data: {
        labels: types.length > 0 ? types : ['No Data'],
        datasets: [{
          data: values.length > 0 ? values : [1],
          backgroundColor: [
            '#6366f1',
            '#10b981',
            '#f59e0b',
            '#ef4444',
            '#0ea5e9',
            '#8b5cf6',
            '#ec4899'
          ]
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' }
        }
      }
    });
  }
}

function updateCharts() {
  // Group sales data by month
  const monthlyData = {};
  salesData.forEach(sale => {
    if (sale.month) {
      if (!monthlyData[sale.month]) {
        monthlyData[sale.month] = { units: 0, revenue: 0 };
      }
      monthlyData[sale.month].units += sale.units;
      monthlyData[sale.month].revenue += sale.revenue;
    }
  });
  
  const months = Object.keys(monthlyData);
  const units = months.map(m => monthlyData[m].units);
  const revenues = months.map(m => monthlyData[m].revenue);
  
  // Update Sales Chart
  if (salesChart) {
    salesChart.data.labels = months.length > 0 ? months : ['No Data'];
    salesChart.data.datasets[0].data = units.length > 0 ? units : [0];
    salesChart.update();
  }
  
  // Update Revenue Chart
  if (revenueChart) {
    revenueChart.data.labels = months.length > 0 ? months : ['No Data'];
    revenueChart.data.datasets[0].data = revenues.length > 0 ? revenues : [0];
    revenueChart.update();
  }
  
  // Update Property Chart
  if (propertyChart) {
    const types = propertyTypeData.map(p => p.type).filter(t => t);
    const values = propertyTypeData.map(p => p.units);
    
    propertyChart.data.labels = types.length > 0 ? types : ['No Data'];
    propertyChart.data.datasets[0].data = values.length > 0 ? values : [1];
    propertyChart.update();
  }
}

// ========== DASHBOARD STATS UPDATE ==========
function updateDashboardStats() {
  const totalRev = salesData.reduce((sum, s) => sum + s.revenue, 0).toFixed(1);
  const totalRevEl = document.getElementById('totalRevenue');
  if (totalRevEl) {
    totalRevEl.textContent = `₹${totalRev} Cr`;
  }
  
  const totalLeadsEl = document.getElementById('totalLeads');
  if (totalLeadsEl) {
    totalLeadsEl.textContent = leads.length;
  }
}

// ========== PROJECT MANAGEMENT ==========
function renderProjects() {
  const statusGrid = document.querySelector('.status-grid');
  if (!statusGrid) return;
  
  statusGrid.innerHTML = '';
  
  projects.forEach((project, index) => {
    const projectCard = document.createElement('div');
    projectCard.className = 'project-card';
    projectCard.innerHTML = `
      <h4>${project.name}</h4>
      <p>Builder: ${project.builder}</p>
      <div class="progress-bar">
        <div class="progress-fill" style="width: ${project.progress}%"></div>
      </div>
      <small>${project.status}</small>
      <div style="margin-top: 1rem; display: flex; gap: 0.5rem;">
        <button class="btn-small btn-primary" onclick="editProject(${index})">Edit</button>
        <button class="btn-small btn-danger" onclick="deleteProject(${index})">Delete</button>
      </div>
    `;
    statusGrid.appendChild(projectCard);
  });
  
  const addCard = document.createElement('div');
  addCard.className = 'project-card add-project-card';
  addCard.innerHTML = `
    <div style="text-align: center; padding: 2rem;">
      <div style="font-size: 3rem; margin-bottom: 1rem;">➕</div>
      <button class="btn btn-primary" onclick="addProject()">Add New Project</button>
    </div>
  `;
  statusGrid.appendChild(addCard);
}

function addProject() {
  const name = prompt("Project Name:");
  if (!name) return;
  
  const builder = prompt("Builder Name:", "Urban Group");
  if (!builder) return;
  
  const progress = prompt("Progress (0-100):", "0");
  const progressNum = parseInt(progress) || 0;
  
  const status = prompt("Status:", "Upcoming");
  if (!status) return;
  
  projects.push({ name, builder, progress: progressNum, status });
  
  renderProjects();
  showNotification('Project added successfully!', 'success');
}

function editProject(index) {
  const project = projects[index];
  
  const name = prompt("Project Name:", project.name);
  if (name) project.name = name;
  
  const builder = prompt("Builder Name:", project.builder);
  if (builder) project.builder = builder;
  
  const progress = prompt("Progress (0-100):", project.progress);
  if (progress !== null) project.progress = parseInt(progress) || 0;
  
  const status = prompt("Status:", project.status);
  if (status) project.status = status;
  
  renderProjects();
  showNotification('Project updated!', 'success');
}

function deleteProject(index) {
  if (!confirm('Delete this project?')) return;
  
  projects.splice(index, 1);
  renderProjects();
  showNotification('Project deleted', 'success');
}

// ========== LEADS MANAGEMENT ==========
function addLead(event) {
  event.preventDefault();
  
  const name = document.getElementById('leadName').value;
  const phone = document.getElementById('leadPhone').value;
  const email = document.getElementById('leadEmail').value;
  const propertyType = document.getElementById('leadPropertyType').value;
  const budget = document.getElementById('leadBudget').value;
  const location = document.getElementById('leadLocation').value;
  const message = document.getElementById('leadMessage').value;
  
  leads.push({
    name, phone, email, propertyType, budget, location, message,
    date: new Date().toLocaleDateString()
  });
  
  renderLeads();
  updateDashboardStats();
  event.target.reset();
  showNotification('Lead added successfully!', 'success');
}

function renderLeads() {
  const tableBody = document.getElementById('leadsTableBody');
  if (!tableBody) return;
  
  tableBody.innerHTML = '';
  
  if (leads.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="5">
          <div class="empty-state">
            <div class="empty-state-icon">📩</div>
            <div class="empty-state-text">No leads yet</div>
            <div class="empty-state-subtext">Add your first lead using the form above</div>
          </div>
        </td>
      </tr>
    `;
    return;
  }
  
  leads.forEach(lead => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${lead.name}</td>
      <td>${lead.phone}</td>
      <td>${lead.propertyType}</td>
      <td>${lead.budget}</td>
      <td>${lead.location}</td>
    `;
    tableBody.appendChild(row);
  });
}

// ========== NOTIFICATIONS ==========
function showNotification(message, type = 'success') {
  const notification = document.getElementById('notification');
  const notificationText = document.getElementById('notificationText');
  const notificationIcon = document.getElementById('notificationIcon');
  
  notificationText.textContent = message;
  
  if (type === 'success') {
    notificationIcon.textContent = '✓';
    notification.style.background = 'linear-gradient(135deg, #10b981, #059669)';
  } else if (type === 'error') {
    notificationIcon.textContent = '✕';
    notification.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
  }
  
  notification.classList.add('show');
  
  setTimeout(() => {
    notification.classList.remove('show');
  }, 3000);
}

// ========== LOGOUT ==========
function logout() {
  if (confirm('Are you sure you want to logout?')) {
    showNotification('Logging out...', 'success');
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1000);
  }
}

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', function() {
  // Initialize with sample data
  salesData = [
    { month: 'Jan 2025', propertyType: '2 BHK', units: 15, revenue: 2.1 },
    { month: 'Jan 2025', propertyType: '3 BHK', units: 8, revenue: 1.5 },
    { month: 'Feb 2025', propertyType: '2 BHK', units: 18, revenue: 2.5 },
    { month: 'Feb 2025', propertyType: 'Plot', units: 5, revenue: 0.8 }
  ];
  
  // Auto-calculate property type distribution
  updatePropertyTypeDistribution();
  
  // Render tables
  renderSalesTable();
  
  // Update stats
  updateDashboardStats();
  
  showNotification('Dashboard loaded successfully!', 'success');
});
