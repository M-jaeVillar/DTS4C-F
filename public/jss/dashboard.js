// dashboard.js - Dashboard Functionality

// Navigation handler
function navigateTo(page) {
    const onDashboard = window.location.pathname.includes('/dashboard');

    const scrollToId = (id) => {
        const el = document.getElementById(id);
        if (el) {
            // update hash for reliability, then smooth-scroll
            if (window.location.hash !== `#${id}`) {
                history.replaceState(null, '', `#${id}`);
            }
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
            window.location.href = `/dashboard#${id}`;
        }
    };

    switch (page) {
        case 'dashboard':
            window.location.href = '/dashboard';
            break;
        case 'repository':
            if (onDashboard) { scrollToId('recent-docs'); return; }
            window.location.href = '/dashboard#recent-docs';
            break;
        case 'my-docs':
            window.location.href = '/my-documents';
            break;
        case 'tracking':
            if (onDashboard) return scrollToId('stats');
            window.location.href = '/dashboard#stats';
            break;
        case 'incoming':
            window.location.href = '/handler/incoming';
            break;
        case 'to-process':
            window.location.href = '/handler/to-process';
            break;
        case 'on-hold':
            window.location.href = '/handler/on-hold';
            break;
        case 'outgoing':
            window.location.href = '/handler/outgoing';
            break;
        case 'file-handling':
        case 'hold':
            if (onDashboard) { scrollToId('pending-routes'); return; }
            window.location.href = '/dashboard#pending-routes';
            break;
        case 'activity-logs':
            window.location.href = '/admin/activity-logs';
            break;
        case 'logs':
        case 'audit-logs':
            window.location.href = '/audit-logs';
            break;
        case 'released':
            window.location.href = '/owner/released';
            break;
        case 'for-review':
            window.location.href = '/owner/for-review';
            break;
        case 'complete':
            window.location.href = '/owner/complete';
            break;
        case 'archived':
            window.location.href = '/owner/archived';
            break;
        case 'deleted':
            window.location.href = '/owner/deleted';
            break;
        case 'users':
            window.location.href = '/admin/users';
            break;
        case 'departments':
            window.location.href = '/admin/departments';
            break;
        default:
            window.location.href = '/dashboard';
    }
}

// Simple toast
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.style.position = 'fixed';
    toast.style.right = '16px';
    toast.style.bottom = '16px';
    toast.style.padding = '10px 14px';
    toast.style.borderRadius = '6px';
    toast.style.color = '#fff';
    toast.style.zIndex = 9999;
    toast.style.background = type === 'error' ? '#dc2626' : '#16a34a';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
}

async function postJson(url = '', data = {}) {
    const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': token || ''
        },
        body: JSON.stringify(data)
    });
    if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Request failed');
    }
    return res.json().catch(() => ({}));
}

async function createNewDocument() {
    const title = prompt('Enter document title');
    if (!title) return;
    try {
        await postJson('/documents/register', { title });
        showToast('Document registered');
    } catch (e) {
        console.error(e);
        showToast('Failed to register document', 'error');
    }
}

async function sendDocument(documentId, toDepartmentId, toUserId = null) {
    try {
        await postJson(`/documents/${documentId}/send`, { to_department_id: toDepartmentId, to_user_id: toUserId });
        showToast('Document sent');
    } catch (e) {
        console.error(e);
        showToast('Failed to send document', 'error');
    }
}

async function receiveRoute(routeId) {
    try {
        await postJson(`/routes/${routeId}/receive`, {});
        showToast('Document received');
        location.reload();
    } catch (e) {
        console.error(e);
        showToast('Failed to receive document', 'error');
    }
}

async function forwardDocumentToOwner(documentId) {
    try {
        await postJson(`/documents/${documentId}/forward-to-owner`, {});
        showToast('Forwarded to owner');
    } catch (e) {
        console.error(e);
        showToast('Failed to forward', 'error');
    }
}

function viewDocumentsByStatus(status) {
    if (status === 'received') navigateTo('tracking');
}

document.addEventListener('DOMContentLoaded', function() {
    const currentPath = window.location.pathname;
    document.querySelectorAll('.nav-btn').forEach(btn => {
        if (btn.dataset.page && currentPath.includes(btn.dataset.page)) {
            btn.classList.add('active');
        }
    });
    if (window.location.hash) {
        const id = window.location.hash.replace('#','');
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
});

function viewDocumentDetails(documentCode) {
    console.log('Viewing document:', documentCode);
}