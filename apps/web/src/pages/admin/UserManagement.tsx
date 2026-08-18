// pages/admin/UserManagement.tsx
import React, { useState, useEffect, useRef } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { Avatar } from 'primereact/avatar';
import { Dialog } from 'primereact/dialog';
import { Toast } from 'primereact/toast';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { Badge } from 'primereact/badge';
import { ProgressBar } from 'primereact/progressbar';
import { ToggleButton } from 'primereact/togglebutton';
import { InputTextarea } from 'primereact/inputtextarea';
import { Calendar } from 'primereact/calendar';
import { FileUpload } from 'primereact/fileupload';
import '../../styles/UserManagement.css';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'Student' | 'Educator' | 'Admin';
  status: 'Active' | 'Suspended' | 'Pending';
  avatar?: string;
  joinedAt: string;
  lastActive: string;
  testsCompleted: number;
  accuracy: number;
  totalScore: number;
  examsEnrolled: string[];
  phone?: string;
  address?: string;
  bio?: string;
}

const MOCK_USERS: User[] = [
  {
    id: '1',
    name: 'Priya Sharma',
    email: 'priya.sharma@email.com',
    role: 'Student',
    status: 'Active',
    joinedAt: '2026-08-01',
    lastActive: '2026-08-17',
    testsCompleted: 45,
    accuracy: 78,
    totalScore: 3450,
    examsEnrolled: ['JEE', 'NEET'],
    phone: '+91 98765 43210',
    bio: 'IIT aspirant, passionate about physics',
  },
  {
    id: '2',
    name: 'Rahul Verma',
    email: 'rahul.verma@email.com',
    role: 'Educator',
    status: 'Active',
    joinedAt: '2026-07-15',
    lastActive: '2026-08-16',
    testsCompleted: 12,
    accuracy: 92,
    totalScore: 1200,
    examsEnrolled: ['JEE', 'Olympiad'],
    phone: '+91 87654 32109',
    bio: 'Mathematics educator with 5 years experience',
  },
  {
    id: '3',
    name: 'Sneha Patel',
    email: 'sneha.patel@email.com',
    role: 'Student',
    status: 'Pending',
    joinedAt: '2026-08-17',
    lastActive: '2026-08-17',
    testsCompleted: 0,
    accuracy: 0,
    totalScore: 0,
    examsEnrolled: ['NEET'],
    phone: '+91 76543 21098',
    bio: 'NEET aspirant, biology enthusiast',
  },
  {
    id: '4',
    name: 'Amit Kumar',
    email: 'amit.kumar@email.com',
    role: 'Student',
    status: 'Active',
    joinedAt: '2026-08-10',
    lastActive: '2026-08-15',
    testsCompleted: 28,
    accuracy: 65,
    totalScore: 2100,
    examsEnrolled: ['JEE', 'CBSE'],
    phone: '+91 65432 10987',
    bio: 'Dedicated learner, mathematics lover',
  },
  {
    id: '5',
    name: 'Dr. Meera Reddy',
    email: 'meera.reddy@email.com',
    role: 'Educator',
    status: 'Active',
    joinedAt: '2026-06-01',
    lastActive: '2026-08-17',
    testsCompleted: 56,
    accuracy: 88,
    totalScore: 5600,
    examsEnrolled: ['NEET', 'CBSE'],
    phone: '+91 54321 09876',
    bio: 'Biology professor with 10 years experience',
  },
  {
    id: '6',
    name: 'Vikram Singh',
    email: 'vikram.singh@email.com',
    role: 'Student',
    status: 'Suspended',
    joinedAt: '2026-07-20',
    lastActive: '2026-08-14',
    testsCompleted: 15,
    accuracy: 45,
    totalScore: 890,
    examsEnrolled: ['Olympiad'],
    phone: '+91 43210 98765',
    bio: 'Olympiad participant',
  },
  {
    id: '7',
    name: 'Ananya Reddy',
    email: 'ananya.reddy@email.com',
    role: 'Student',
    status: 'Active',
    joinedAt: '2026-08-05',
    lastActive: '2026-08-17',
    testsCompleted: 32,
    accuracy: 82,
    totalScore: 2850,
    examsEnrolled: ['JEE', 'NEET', 'Olympiad'],
    phone: '+91 32109 87654',
    bio: 'JEE Advanced aspirant',
  },
  {
    id: '8',
    name: 'Prof. Rajesh Gupta',
    email: 'rajesh.gupta@email.com',
    role: 'Admin',
    status: 'Active',
    joinedAt: '2026-01-01',
    lastActive: '2026-08-17',
    testsCompleted: 120,
    accuracy: 95,
    totalScore: 12000,
    examsEnrolled: ['JEE', 'NEET', 'CBSE', 'Olympiad'],
    phone: '+91 21098 76543',
    bio: 'Education director, 15 years experience',
  },
];

const ROLE_OPTIONS = [
  { label: 'All Roles', value: null },
  { label: 'Student', value: 'Student' },
  { label: 'Educator', value: 'Educator' },
  { label: 'Admin', value: 'Admin' },
];

const STATUS_OPTIONS = [
  { label: 'All Status', value: null },
  { label: 'Active', value: 'Active' },
  { label: 'Suspended', value: 'Suspended' },
  { label: 'Pending', value: 'Pending' },
];

const UserManagement: React.FC = () => {
  const toast = useRef<Toast>(null);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState<Partial<User>>({
    name: '',
    email: '',
    role: 'Student',
    status: 'Active',
    phone: '',
    bio: '',
  });

  useEffect(() => {
    setAnimateIn(true);
  }, []);

  const filteredUsers = users.filter(user => {
    const matchSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchRole = !roleFilter || user.role === roleFilter;
    const matchStatus = !statusFilter || user.status === statusFilter;
    return matchSearch && matchRole && matchStatus;
  });

  const openNewUser = () => {
    setFormData({
      name: '',
      email: '',
      role: 'Student',
      status: 'Active',
      phone: '',
      bio: '',
    });
    setIsEditing(false);
    setDialogVisible(true);
  };

  const openEditUser = (user: User) => {
    setFormData(user);
    setIsEditing(true);
    setDialogVisible(true);
  };

  const saveUser = () => {
    if (!formData.name || !formData.email) {
      toast.current?.show({
        severity: 'error',
        summary: 'Validation Error',
        detail: 'Name and email are required',
        life: 3000,
      });
      return;
    }

    if (isEditing && selectedUser) {
      setUsers(prev => prev.map(u => 
        u.id === selectedUser.id ? { ...u, ...formData as User } : u
      ));
      toast.current?.show({
        severity: 'success',
        summary: 'Updated',
        detail: 'User updated successfully',
        life: 3000,
      });
    } else {
      const newUser: User = {
        id: Date.now().toString(),
        ...formData as User,
        joinedAt: new Date().toISOString().split('T')[0],
        lastActive: new Date().toISOString().split('T')[0],
        testsCompleted: 0,
        accuracy: 0,
        totalScore: 0,
        examsEnrolled: [],
      };
      setUsers(prev => [newUser, ...prev]);
      toast.current?.show({
        severity: 'success',
        summary: 'Created',
        detail: 'User created successfully',
        life: 3000,
      });
    }

    setDialogVisible(false);
  };

  const deleteUser = (user: User) => {
    confirmDialog({
      message: `Are you sure you want to delete "${user.name}"?`,
      header: 'Delete User',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        setUsers(prev => prev.filter(u => u.id !== user.id));
        toast.current?.show({
          severity: 'success',
          summary: 'Deleted',
          detail: 'User deleted successfully',
          life: 3000,
        });
      },
    });
  };

  const toggleUserStatus = (user: User) => {
    const newStatus = user.status === 'Active' ? 'Suspended' : 'Active';
    setUsers(prev => prev.map(u => 
      u.id === user.id ? { ...u, status: newStatus } : u
    ));
    toast.current?.show({
      severity: 'info',
      summary: `User ${newStatus}`,
      detail: `${user.name} has been ${newStatus.toLowerCase()}`,
      life: 3000,
    });
  };

  // Stats
  const stats = [
    {
      label: 'Total Users',
      value: users.length,
      icon: 'pi pi-users',
      color: 'blue',
    },
    {
      label: 'Active Users',
      value: users.filter(u => u.status === 'Active').length,
      icon: 'pi pi-check-circle',
      color: 'green',
    },
    {
      label: 'Pending',
      value: users.filter(u => u.status === 'Pending').length,
      icon: 'pi pi-clock',
      color: 'orange',
    },
    {
      label: 'Educators',
      value: users.filter(u => u.role === 'Educator').length,
      icon: 'pi pi-graduation-cap',
      color: 'purple',
    },
  ];

  // Table templates
  const statusBody = (row: User) => {
    const statusMap = {
      'Active': { severity: 'success', icon: 'pi pi-check-circle' },
      'Suspended': { severity: 'danger', icon: 'pi pi-times-circle' },
      'Pending': { severity: 'warning', icon: 'pi pi-clock' },
    };
    const status = statusMap[row.status as keyof typeof statusMap] || statusMap['Pending'];
    return (
      <Tag 
        value={row.status} 
        severity={status.severity as any}
        icon={status.icon}
        className="status-tag"
      />
    );
  };

  const roleBody = (row: User) => {
    const roleMap = {
      'Student': { severity: 'info', icon: 'pi pi-user' },
      'Educator': { severity: 'success', icon: 'pi pi-graduation-cap' },
      'Admin': { severity: 'danger', icon: 'pi pi-shield' },
    };
    const role = roleMap[row.role as keyof typeof roleMap] || roleMap['Student'];
    return (
      <Tag 
        value={row.role} 
        severity={role.severity as any}
        icon={role.icon}
        className="role-tag"
      />
    );
  };

  const nameBody = (row: User) => {
    return (
      <div className="name-cell">
        <Avatar 
          label={row.name[0]} 
          shape="circle" 
          size="normal"
          className="user-avatar"
          style={{ backgroundColor: getAvatarColor(row.name) }}
        />
        <div className="name-info">
          <div className="name-text">{row.name}</div>
          <div className="name-email">{row.email}</div>
        </div>
      </div>
    );
  };

  const getAvatarColor = (name: string) => {
    const colors = ['#667eea', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899'];
    const index = name.length % colors.length;
    return colors[index];
  };

  const performanceBody = (row: User) => {
    return (
      <div className="performance-cell">
        <div className="performance-row">
          <span className="performance-label">Accuracy</span>
          <div className="performance-bar-wrapper">
            <ProgressBar 
              value={row.accuracy} 
              showValue={false} 
              className={`performance-bar ${row.accuracy >= 80 ? 'high' : row.accuracy >= 60 ? 'medium' : 'low'}`}
            />
          </div>
          <span className="performance-value">{row.accuracy}%</span>
        </div>
        <div className="performance-detail">
          <span>📝 {row.testsCompleted} tests</span>
          <span>⭐ {row.totalScore.toLocaleString()} pts</span>
        </div>
      </div>
    );
  };

  const actionsBody = (row: User) => {
    return (
      <div className="table-actions">
        <Button
          icon="pi pi-pencil"
          severity="info"
          text
          rounded
          size="small"
          onClick={() => openEditUser(row)}
          tooltip="Edit"
          tooltipOptions={{ position: 'top' }}
        />
        <Button
          icon={row.status === 'Active' ? 'pi pi-ban' : 'pi pi-check'}
          severity={row.status === 'Active' ? 'warning' : 'success'}
          text
          rounded
          size="small"
          onClick={() => toggleUserStatus(row)}
          tooltip={row.status === 'Active' ? 'Suspend' : 'Activate'}
          tooltipOptions={{ position: 'top' }}
        />
        <Button
          icon="pi pi-trash"
          severity="danger"
          text
          rounded
          size="small"
          onClick={() => deleteUser(row)}
          tooltip="Delete"
          tooltipOptions={{ position: 'top' }}
        />
      </div>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className={`manage-users ${animateIn ? 'fade-in' : ''}`}>
      <Toast ref={toast} />
      <ConfirmDialog />

      {/* ========== HEADER ========== */}
      <div className="users-header">
        <div className="header-left">
          <div className="header-icon">
            <i className="pi pi-users" />
          </div>
          <div className="header-text">
            <h1 className="page-title">User Management</h1>
            <p className="page-subtitle">
              Manage users, roles, and permissions
            </p>
          </div>
        </div>
        <div className="header-actions">
          <Badge 
            value={`${users.filter(u => u.status === 'Active').length} active`} 
            severity="info"
            className="status-badge"
          />
          <Button
            label="Add User"
            icon="pi pi-plus"
            className="btn-primary"
            onClick={openNewUser}
          />
        </div>
      </div>

      {/* ========== STATS ========== */}
      <div className="users-stats">
        {stats.map((stat) => (
          <div key={stat.label} className="stat-card">
            <div className={`stat-icon ${stat.color}`}>
              <i className={stat.icon} />
            </div>
            <div className="stat-content">
              <span className="stat-label">{stat.label}</span>
              <span className="stat-value">{stat.value}</span>
            </div>
          </div>
        ))}
      </div>

      {/* ========== FILTERS ========== */}
      <div className="filters-section">
        <div className="filters-wrapper">
          <div className="search-wrapper">
            <i className="pi pi-search search-icon" />
            <InputText
              placeholder="Search users by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          <Dropdown
            value={roleFilter}
            options={ROLE_OPTIONS}
            onChange={(e) => setRoleFilter(e.value)}
            placeholder="Filter by Role"
            className="filter-dropdown"
            showClear
          />
          <Dropdown
            value={statusFilter}
            options={STATUS_OPTIONS}
            onChange={(e) => setStatusFilter(e.value)}
            placeholder="Filter by Status"
            className="filter-dropdown"
            showClear
          />
        </div>
        <div className="filter-results">
          <span className="results-count">
            Showing {filteredUsers.length} of {users.length} users
          </span>
        </div>
      </div>

      {/* ========== USERS TABLE ========== */}
      <Card className="table-card">
        <DataTable
          value={filteredUsers}
          size="small"
          stripedRows
          className="users-table"
          scrollable
          scrollHeight="500px"
          paginator
          rows={10}
          rowsPerPageOptions={[5, 10, 25, 50]}
        >
          <Column 
            header="#" 
            body={(_, options) => options.rowIndex + 1}
            style={{ width: '50px' }}
          />
          <Column 
            header="User" 
            body={nameBody} 
            style={{ minWidth: '200px' }} 
          />
          <Column 
            header="Role" 
            body={roleBody} 
            style={{ width: '120px' }} 
          />
          <Column 
            header="Status" 
            body={statusBody} 
            style={{ width: '120px' }} 
          />
          <Column 
            header="Performance" 
            body={performanceBody} 
            style={{ minWidth: '200px' }} 
          />
          <Column 
            field="examsEnrolled" 
            header="Exams" 
            style={{ width: '150px' }}
            body={(row) => (
              <div className="exams-cell">
                {row.examsEnrolled.map(exam => (
                  <Tag key={exam} value={exam} className="exam-tag" />
                ))}
                {row.examsEnrolled.length === 0 && <span className="text-color-secondary">None</span>}
              </div>
            )}
          />
          <Column 
            field="lastActive" 
            header="Last Active" 
            style={{ width: '110px' }}
            body={(row) => formatDate(row.lastActive)}
          />
          <Column 
            header="Actions" 
            body={actionsBody} 
            style={{ width: '120px' }} 
          />
        </DataTable>
      </Card>

      {/* ========== EDIT/CREATE DIALOG ========== */}
      <Dialog
        header={isEditing ? 'Edit User' : 'Add New User'}
        visible={dialogVisible}
        style={{ width: '600px', maxWidth: '95vw' }}
        onHide={() => setDialogVisible(false)}
        className="user-form-dialog"
        closable
      >
        <div className="user-form">
          <div className="form-group">
            <label className="form-label required">Full Name</label>
            <InputText
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Enter full name..."
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label required">Email</label>
            <InputText
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              placeholder="Enter email address..."
              className="form-input"
              type="email"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Role</label>
              <Dropdown
                value={formData.role}
                options={ROLE_OPTIONS.filter(o => o.value !== null)}
                onChange={(e) => setFormData(prev => ({ ...prev, role: e.value }))}
                className="form-dropdown"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <Dropdown
                value={formData.status}
                options={STATUS_OPTIONS.filter(o => o.value !== null)}
                onChange={(e) => setFormData(prev => ({ ...prev, status: e.value }))}
                className="form-dropdown"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <InputText
              value={formData.phone}
              onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
              placeholder="Enter phone number..."
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Bio</label>
            <InputTextarea
              value={formData.bio}
              onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
              placeholder="Write a brief bio..."
              rows={3}
              className="form-textarea"
            />
          </div>

          <div className="form-actions">
            <Button
              label="Cancel"
              icon="pi pi-times"
              onClick={() => setDialogVisible(false)}
              className="p-button-text"
            />
            <Button
              label={isEditing ? 'Update User' : 'Create User'}
              icon={isEditing ? 'pi pi-save' : 'pi pi-user-plus'}
              className="btn-primary"
              onClick={saveUser}
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
};

export default UserManagement;